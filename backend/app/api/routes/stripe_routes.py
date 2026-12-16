from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.models.user import User
from app.schemas.stripe import (
    CancelSubscriptionResponse,
    CheckoutSessionResponse,
    CreateCheckoutSessionRequest,
    SubscriptionStatusResponse,
    WebhookStatusResponse,
)
from app.services.core.stripe_service import StripeService

router = APIRouter()


def get_stripe_service(db: Session = Depends(get_db)) -> StripeService:
    return StripeService(db)


@router.post("/create-checkout-session", response_model=CheckoutSessionResponse)
def create_checkout_session(
    request: Request,
    data: CreateCheckoutSessionRequest,
    current_user: User = Depends(get_current_user),
    service: StripeService = Depends(get_stripe_service),
):
    return service.create_checkout_session(current_user, data)


@router.post("/webhook", response_model=WebhookStatusResponse)
async def stripe_webhook(
    request: Request,
    service: StripeService = Depends(get_stripe_service),
):
    payload = await request.body()
    sig_header = request.headers.get("stripe-signature")
    return service.handle_webhook(payload, sig_header)


@router.post("/cancel-subscription", response_model=CancelSubscriptionResponse)
def cancel_subscription(
    current_user: User = Depends(get_current_user),
    service: StripeService = Depends(get_stripe_service),
):
    return service.cancel_subscription(current_user)


@router.get("/subscription-status", response_model=SubscriptionStatusResponse)
def get_subscription_status(
    current_user: User = Depends(get_current_user),
):
    return StripeService.get_subscription_status(current_user)
