
import json
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException
from fastapi.encoders import jsonable_encoder
from pydantic import BaseModel, Field, StrictBool
from sqlalchemy import text

from database import engine
from auth import get_current_user
from cart import lock_user, read_cart, invalidate_previews


router = APIRouter(
    prefix="/api/orders",
    tags=["Order Management"]
)


# Request schemas
class PreviewRequest(BaseModel):
    delivery_address: str = Field(min_length=1, max_length=500)


class ConfirmOrderRequest(BaseModel):
    confirmation_id: UUID
    confirmed: StrictBool = False
    extra_confirmed: StrictBool = False

class CancelOrderRequest(BaseModel):
    confirmed: StrictBool = False
# Validate cart before checkout
def validate_checkout(cart):

    if not cart["items"]:
        raise HTTPException(400, "Your cart is empty")

    if not cart["all_items_safe"]:
        raise HTTPException(
            400,
            detail={
                "message": "SafePlate blocked checkout",
                "unsafe_items": [
                    item for item in cart["items"]
                    if not item["safety"]["allowed"]
                ]
            }
        )

    if not cart["within_budget"]:
        raise HTTPException(
            400,
            detail={
                "message": "Order exceeds your budget",
                "total": cart["total"],
                "budget": cart["budget"],
                "excess": round(
                    cart["total"] - cart["budget"], 2
                )
            }
        )


# Generate secure order preview
def preview_order(user, delivery_address):

    delivery_address = delivery_address.strip()

    if not delivery_address:
        raise HTTPException(400, "Delivery address is required")

    with engine.begin() as connection:

        user = lock_user(connection, user["id"])

        cart = read_cart(connection, user)

        validate_checkout(cart)

        invalidate_previews(connection, user["id"])

        snapshot = {
            "cart": jsonable_encoder(cart),
            "delivery_address": delivery_address,
            "city": user["city"]
        }

        confirmation = connection.execute(
            text("""
                INSERT INTO order_confirmations (
                    user_id,
                    cart_snapshot,
                    total,
                    requires_extra_confirmation,
                    expires_at
                )
                VALUES (
                    :user_id,
                    CAST(:snapshot AS jsonb),
                    :total,
                    :extra_confirmation,
                    NOW() + INTERVAL '5 minutes'
                )
                RETURNING id, expires_at
            """),
            {
                "user_id": str(user["id"]),
                "snapshot": json.dumps(snapshot),
                "total": cart["total"],
                "extra_confirmation":
                    cart["requires_extra_confirmation"]
            }
        ).mappings().one()

        return {
            "message": "Order preview generated",
            "status": "AWAITING_CONFIRMATION",
            "confirmation_id": str(confirmation["id"]),
            "expires_at": confirmation["expires_at"],
            "delivery_address": delivery_address,
            "city": user["city"],
            "cart": cart,
            "requires_confirmation": True,
            "requires_extra_confirmation":
                cart["requires_extra_confirmation"],
            "order_placed": False
        }


# Confirm and place order
def place_order(
    user,
    confirmation_id,
    confirmed=False,
    extra_confirmed=False
):

    if confirmed is not True:
        raise HTTPException(
            400,
            "Explicit user confirmation is required"
        )

    with engine.begin() as connection:

        user = lock_user(connection, user["id"])

        confirmation = connection.execute(
            text("""
                SELECT *,
                       expires_at <= NOW() AS expired
                FROM order_confirmations
                WHERE id = :id
                    AND user_id = :user_id
                FOR UPDATE
            """),
            {
                "id": str(confirmation_id),
                "user_id": str(user["id"])
            }
        ).mappings().first()

        if not confirmation:
            raise HTTPException(
                404,
                "Confirmation not found"
            )

        if confirmation["used"]:
            raise HTTPException(
                409,
                "Confirmation already used"
            )

        if confirmation["expired"]:
            raise HTTPException(
                400,
                "Confirmation expired. Generate a new preview."
            )

        if (
            confirmation["requires_extra_confirmation"]
            and extra_confirmed is not True
        ):
            raise HTTPException(
                400,
                "Additional confirmation is required for orders above Rs. 2000"
            )

        # Recheck cart safety and budget
        cart = read_cart(connection, user)

        validate_checkout(cart)

        snapshot = confirmation["cart_snapshot"]

        # Detect changes since preview
        if (
            jsonable_encoder(cart) != snapshot["cart"]
            or user["city"] != snapshot["city"]
        ):
            raise HTTPException(
                409,
                "Order details changed. Generate a new preview."
            )

        # Create order
        order = connection.execute(
            text("""
                INSERT INTO orders (
                    user_id,
                    confirmation_id,
                    total,
                    delivery_address,
                    eta_minutes,
                    status
                )
                VALUES (
                    :user_id,
                    :confirmation_id,
                    :total,
                    :delivery_address,
                    :eta_minutes,
                    'PLACED'
                )
                RETURNING id, created_at
            """),
            {
                "user_id": str(user["id"]),
                "confirmation_id": str(confirmation_id),
                "total": cart["total"],
                "delivery_address":
                    snapshot["delivery_address"],
                "eta_minutes": cart["eta_minutes"]
            }
        ).mappings().one()

        order_id = str(order["id"])

        # Store ordered items
        for item in cart["items"]:

            connection.execute(
                text("""
                    INSERT INTO order_items (
                        order_id,
                        dish_id,
                        dish_name,
                        quantity,
                        unit_price,
                        restaurant_id
                    )
                    VALUES (
                        :order_id,
                        :dish_id,
                        :dish_name,
                        :quantity,
                        :unit_price,
                        :restaurant_id
                    )
                """),
                {
                    "order_id": order_id,
                    "dish_id": item["dish_id"],
                    "dish_name": item["name"],
                    "quantity": item["quantity"],
                    "unit_price": item["unit_price"],
                    "restaurant_id":
                        item["restaurant_id"]
                }
            )

        # Consume confirmation
        connection.execute(
            text("""
                UPDATE order_confirmations
                SET used = TRUE
                WHERE id = :id
            """),
            {"id": str(confirmation_id)}
        )

        # Clear cart after successful order
        connection.execute(
            text("""
                DELETE FROM cart_items
                WHERE user_id = :user_id
            """),
            {"user_id": str(user["id"])}
        )

        invalidate_previews(connection, user["id"])

        return {
            "message": "Order placed successfully",
            "order_id": order_id,
            "status": "PLACED",
            "items": cart["items"],
            "total": cart["total"],
            "delivery_address":
                snapshot["delivery_address"],
            "eta_minutes": cart["eta_minutes"],
            "created_at": order["created_at"],
            "order_placed": True
        }


# Order preview endpoint
@router.post("/preview")
def create_preview(
    data: PreviewRequest,
    user=Depends(get_current_user)
):

    return preview_order(
        user,
        data.delivery_address
    )


# Order confirmation endpoint
@router.post("/confirm")
def confirm_order(
    data: ConfirmOrderRequest,
    user=Depends(get_current_user)
):

    return place_order(
        user,
        data.confirmation_id,
        data.confirmed,
        data.extra_confirmed
    )


# Order history endpoint
@router.get("")
def get_orders(user=Depends(get_current_user)):

    with engine.connect() as connection:

        orders = connection.execute(
            text("""
                SELECT *
                FROM orders
                WHERE user_id = :user_id
                ORDER BY created_at DESC
            """),
            {"user_id": str(user["id"])}
        ).mappings().all()

        return {
            "count": len(orders),
            "orders": [dict(order) for order in orders]
        }


# Individual order details endpoint
@router.get("/{order_id}")
def get_order(
    order_id: UUID,
    user=Depends(get_current_user)
):

    with engine.connect() as connection:

        order = connection.execute(
            text("""
                SELECT *
                FROM orders
                WHERE id = :order_id
                    AND user_id = :user_id
            """),
            {
                "order_id": str(order_id),
                "user_id": str(user["id"])
            }
        ).mappings().first()

        if not order:
            raise HTTPException(404, "Order not found")

        items = connection.execute(
            text("""
                SELECT *
                FROM order_items
                WHERE order_id = :order_id
            """),
            {"order_id": str(order_id)}
        ).mappings().all()

        return {
            "order": dict(order),
            "items": [dict(item) for item in items]
        }
@router.get("/{order_id}/track")
def track_order(order_id: UUID, user=Depends(get_current_user)):

    with engine.connect() as connection:

        order = connection.execute(
            text("""
                SELECT id, status, total, delivery_address,
                       eta_minutes, created_at, cancelled_at
                FROM orders
                WHERE id = :order_id
                AND user_id = :user_id
            """),
            {
                "order_id": str(order_id),
                "user_id": str(user["id"])
            }
        ).mappings().first()

        if not order:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        return {
            "order_id": str(order["id"]),
            "status": order["status"],
            "total": float(order["total"]),
            "delivery_address": order["delivery_address"],
            "eta_minutes": (
                0 if order["status"] == "CANCELLED"
                else order["eta_minutes"]
            ),
            "created_at": order["created_at"],
            "cancelled_at": order["cancelled_at"]
        }
def cancel_order(order_id: UUID, user, confirmed=False):

    if confirmed is not True:
        raise HTTPException(
            status_code=400,
            detail="Explicit cancellation confirmation is required"
        )

    with engine.begin() as connection:

        order = connection.execute(
            text("""
                SELECT id, status
                FROM orders
                WHERE id = :order_id
                AND user_id = :user_id
                FOR UPDATE
            """),
            {
                "order_id": str(order_id),
                "user_id": str(user["id"])
            }
        ).mappings().first()

        if not order:
            raise HTTPException(
                status_code=404,
                detail="Order not found"
            )

        if order["status"] == "CANCELLED":
            raise HTTPException(
                status_code=409,
                detail="Order already cancelled"
            )

        if order["status"] != "PLACED":
            raise HTTPException(
                status_code=400,
                detail="Order cannot be cancelled at this stage"
            )

        cancelled_order = connection.execute(
            text("""
                UPDATE orders
                SET status = 'CANCELLED',
                    cancelled_at = NOW()
                WHERE id = :order_id
                AND user_id = :user_id
                RETURNING id, status, cancelled_at
            """),
            {
                "order_id": str(order_id),
                "user_id": str(user["id"])
            }
        ).mappings().one()

        return {
            "message": "Order cancelled successfully",
            "order_id": str(cancelled_order["id"]),
            "status": cancelled_order["status"],
            "cancelled_at": cancelled_order["cancelled_at"]
        }
@router.post("/{order_id}/cancel")
def cancel_order_endpoint(
    order_id: UUID,
    data: CancelOrderRequest,
    user=Depends(get_current_user)
):

    return cancel_order(
        order_id=order_id,
        user=user,
        confirmed=data.confirmed
    )