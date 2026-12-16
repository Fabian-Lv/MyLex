from pydantic import BaseModel, Field
from typing import Literal, Optional


class CreateCheckoutSessionRequest(BaseModel):
    tier: Literal["pro", "premium"]
    billingCycle: Literal["monthly", "yearly"]


class CheckoutSessionResponse(BaseModel):
    url: str


class WebhookStatusResponse(BaseModel):
    status: str = "success"


class CancelSubscriptionResponse(BaseModel):
    status: str
    detail: str
    subscription_tier: str


class SubscriptionStatusResponse(BaseModel):
    subscription_tier: str
    has_active_subscription: bool
