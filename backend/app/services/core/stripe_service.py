import logging
import stripe
from fastapi import HTTPException, status
from sqlalchemy.orm import Session

from app.core.config import settings
from app.models.user import ProcessedStripeEvent, User
from app.schemas.stripe import (
    CancelSubscriptionResponse,
    CheckoutSessionResponse,
    CreateCheckoutSessionRequest,
    SubscriptionStatusResponse,
    WebhookStatusResponse,
)

logger = logging.getLogger(__name__)

stripe.api_key = settings.STRIPE_SECRET_KEY
webhook_secret = settings.STRIPE_WEBHOOK_SECRET

PRICES = {
    "pro": {
        "monthly": settings.STRIPE_PRICE_PRO_MONTHLY,
        "yearly": settings.STRIPE_PRICE_PRO_YEARLY,
    },
    "premium": {
        "monthly": settings.STRIPE_PRICE_PREMIUM_MONTHLY,
        "yearly": settings.STRIPE_PRICE_PREMIUM_YEARLY,
    },
}


class StripeService:
    """Encapsulates Stripe billing, checkout, cancellation, and webhook handling."""

    def __init__(self, db: Session):
        self.db = db

    @staticmethod
    def _get_tier_from_price_id(price_id: str) -> str | None:
        """Given a Stripe price ID, return 'pro' or 'premium', or None."""
        for tier_name, cycles in PRICES.items():
            if price_id in (cycles.get("monthly"), cycles.get("yearly")):
                return tier_name
        return None

    def _mark_event_processed(self, event_id: str) -> None:
        """Record a Stripe event as processed for idempotency."""
        try:
            self.db.add(ProcessedStripeEvent(event_id=event_id))
            self.db.commit()
        except Exception:
            self.db.rollback()

    def create_checkout_session(
        self, current_user: User, payload: CreateCheckoutSessionRequest
    ) -> CheckoutSessionResponse:
        if not stripe.api_key:
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail="Stripe is not configured on the server.",
            )

        price_id = PRICES[payload.tier][payload.billingCycle]
        if not price_id:
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Price ID not configured on the server.",
            )

        frontend_url = settings.FRONTEND_BASE_URL or "http://localhost:5173"

        try:
            customer_id = current_user.stripe_customer_id
            if not customer_id:
                customer = stripe.Customer.create(
                    email=current_user.email,
                    metadata={"mylex_user_id": current_user.id},
                )
                customer_id = customer.id
                current_user.stripe_customer_id = customer_id
                self.db.commit()

            checkout_session = stripe.checkout.Session.create(
                payment_method_types=["card"],
                line_items=[{"price": price_id, "quantity": 1}],
                mode="subscription",
                success_url=f"{frontend_url}/app/premium?success=true",
                cancel_url=f"{frontend_url}/app/premium?canceled=true",
                client_reference_id=current_user.id,
                customer=customer_id,
            )
            return CheckoutSessionResponse(url=checkout_session.url)
        except Exception as e:
            logger.error(f"Error creating checkout session: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error creating checkout session.",
            )

    def handle_webhook(
        self, payload: bytes, sig_header: str | None
    ) -> WebhookStatusResponse:
        try:
            event = stripe.Webhook.construct_event(
                payload, sig_header, webhook_secret
            )
        except ValueError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid payload"
            )
        except stripe.error.SignatureVerificationError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid signature"
            )

        existing = (
            self.db.query(ProcessedStripeEvent)
            .filter(ProcessedStripeEvent.event_id == event["id"])
            .first()
        )
        if existing:
            logger.info(f"Skipping already processed event: {event['id']}")
            return WebhookStatusResponse(status="success")

        event_type = event["type"]

        try:
            if event_type == "checkout.session.completed":
                session = event["data"]["object"]
                if session.get("payment_status") != "paid":
                    logger.warning(
                        f"Checkout completed but payment_status is '{session.get('payment_status')}', skipping tier upgrade."
                    )
                    self._mark_event_processed(event["id"])
                    return WebhookStatusResponse(status="success")

                user_id = session.get("client_reference_id")
                if user_id:
                    user = self.db.query(User).filter(User.id == user_id).first()
                    if user:
                        user.stripe_customer_id = session.get("customer")
                        user.stripe_subscription_id = session.get("subscription")

                        line_items = stripe.checkout.Session.list_line_items(
                            session["id"]
                        )
                        if line_items and line_items.data:
                            price_id = line_items.data[0].price.id
                            tier = self._get_tier_from_price_id(price_id)
                            if tier:
                                user.subscription_tier = tier
                                logger.info(f"User {user_id} upgraded to '{tier}'")

                        self.db.commit()

            elif event_type == "customer.subscription.deleted":
                subscription = event["data"]["object"]
                customer_id = subscription.get("customer")
                user = (
                    self.db.query(User)
                    .filter(User.stripe_customer_id == customer_id)
                    .first()
                )
                if user:
                    user.subscription_tier = "free"
                    user.stripe_subscription_id = None
                    self.db.commit()
                    logger.info(
                        f"User {user.id} downgraded to 'free' (subscription deleted)"
                    )

            elif event_type == "customer.subscription.updated":
                subscription = event["data"]["object"]
                customer_id = subscription.get("customer")
                sub_status = subscription.get("status")

                user = (
                    self.db.query(User)
                    .filter(User.stripe_customer_id == customer_id)
                    .first()
                )
                if user:
                    if sub_status in (
                        "canceled",
                        "unpaid",
                        "past_due",
                        "incomplete_expired",
                    ):
                        user.subscription_tier = "free"
                        user.stripe_subscription_id = None
                        logger.info(
                            f"User {user.id} downgraded to 'free' (subscription status: {sub_status})"
                        )
                    elif sub_status == "active":
                        items = subscription.get("items", {}).get("data", [])
                        if items:
                            price_id = items[0].get("price", {}).get("id")
                            tier = self._get_tier_from_price_id(price_id)
                            if tier:
                                user.subscription_tier = tier
                                user.stripe_subscription_id = subscription.get("id")
                                logger.info(
                                    f"User {user.id} subscription updated to '{tier}'"
                                )
                    self.db.commit()

            elif event_type == "invoice.payment_failed":
                invoice = event["data"]["object"]
                customer_id = invoice.get("customer")
                attempt_count = invoice.get("attempt_count", 0)

                user = (
                    self.db.query(User)
                    .filter(User.stripe_customer_id == customer_id)
                    .first()
                )
                if user and attempt_count >= 3:
                    user.subscription_tier = "free"
                    user.stripe_subscription_id = None
                    self.db.commit()
                    logger.warning(
                        f"User {user.id} downgraded to 'free' after {attempt_count} failed payment attempts"
                    )

            self._mark_event_processed(event["id"])

        except Exception as e:
            self.db.rollback()
            logger.error(
                f"Error processing Stripe webhook event '{event_type}': {e}"
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Webhook processing error",
            )

        return WebhookStatusResponse(status="success")

    def cancel_subscription(self, current_user: User) -> CancelSubscriptionResponse:
        if current_user.subscription_tier == "free":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No tienes una suscripción activa para cancelar.",
            )

        if not current_user.stripe_subscription_id:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="No se encontró una suscripción de Stripe asociada a tu cuenta.",
            )

        try:
            stripe.Subscription.cancel(current_user.stripe_subscription_id)
            current_user.subscription_tier = "free"
            current_user.stripe_subscription_id = None
            self.db.commit()
            logger.info(f"User {current_user.id} cancelled their subscription")
            return CancelSubscriptionResponse(
                status="success",
                detail="Tu suscripción ha sido cancelada exitosamente.",
                subscription_tier="free",
            )
        except stripe.error.InvalidRequestError as e:
            current_user.subscription_tier = "free"
            current_user.stripe_subscription_id = None
            self.db.commit()
            logger.warning(
                f"Stripe subscription already cancelled for user {current_user.id}: {e}"
            )
            return CancelSubscriptionResponse(
                status="success",
                detail="Tu suscripción ya estaba cancelada.",
                subscription_tier="free",
            )
        except Exception as e:
            self.db.rollback()
            logger.error(
                f"Error cancelling subscription for user {current_user.id}: {e}"
            )
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Error al cancelar la suscripción. Inténtalo de nuevo.",
            )

    @staticmethod
    def get_subscription_status(current_user: User) -> SubscriptionStatusResponse:
        return SubscriptionStatusResponse(
            subscription_tier=current_user.subscription_tier,
            has_active_subscription=current_user.stripe_subscription_id is not None,
        )
