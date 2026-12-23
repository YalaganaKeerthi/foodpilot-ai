
from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import text

from database import engine
from auth import get_current_user
from safety import validate_dish
from delivery import calculate_eta

router = APIRouter(
    prefix="/api/cart",
    tags=["Shopping Cart"]
)


# Request schemas
class AddCartRequest(BaseModel):
    dish_id: str
    quantity: int = Field(default=1, ge=1, le=50)


class UpdateCartRequest(BaseModel):
    quantity: int = Field(ge=1, le=50)


# Lock user to prevent simultaneous cart changes
def lock_user(connection, user_id):

    user = connection.execute(
        text("""
            SELECT * FROM users
            WHERE id = :id
            FOR UPDATE
        """),
        {"id": str(user_id)}
    ).mappings().first()

    if not user:
        raise HTTPException(404, "User not found")

    return dict(user)


# Fetch dish details
def fetch_dish(connection, dish_id):

    dish = connection.execute(
        text("""
            SELECT d.*,
                   r.name AS restaurant_name,
                   r.city,
                   r.lat,
                   r.lng,
                   r.is_open
            FROM dishes d
            JOIN restaurants r
                ON d.restaurant_id = r.id
            WHERE d.id = :dish_id
        """),
        {"dish_id": dish_id}
    ).mappings().first()

    if not dish:
        raise HTTPException(404, "Dish not found")

    return dict(dish)


# Validate dish before adding to cart
def validate_cart_dish(dish, user):

    if dish["city"].lower() != user["city"].lower():
        raise HTTPException(
            400,
            "Restaurant is outside your delivery city"
        )

    safety = validate_dish(dish, user)

    if not safety["allowed"]:
        raise HTTPException(
            status_code=400,
            detail={
                "message": "SafePlate blocked this item",
                "reasons": safety["reasons"]
            }
        )


# Invalidate previous order previews
def invalidate_previews(connection, user_id):

    connection.execute(
        text("""
            UPDATE order_confirmations
            SET expires_at = NOW()
            WHERE user_id = :user_id
                AND used = FALSE
                AND expires_at > NOW()
        """),
        {"user_id": str(user_id)}
    )


# Read cart and calculate totals
def read_cart(connection, user):

    rows = connection.execute(
        text("""
            SELECT
                d.*,
                c.quantity,
                r.name AS restaurant_name,
                r.city,
                r.lat,
                r.lng,
                r.is_open
            FROM cart_items c
            JOIN dishes d ON c.dish_id = d.id
            JOIN restaurants r
                ON d.restaurant_id = r.id
            WHERE c.user_id = :user_id
            ORDER BY c.created_at, d.id
        """),
        {"user_id": str(user["id"])}
    ).mappings().all()

    items = []
    total = 0
    max_eta = 0
    all_safe = True

    for row in rows:

        dish = dict(row)

        safety = validate_dish(dish, user)

        if dish["city"].lower() != user["city"].lower():
            safety["allowed"] = False
            safety["reasons"].append(
                "Outside your delivery city"
            )

        if not safety["allowed"]:
            all_safe = False

        price = float(dish["price"])
        subtotal = round(price * dish["quantity"], 2)

        delivery = calculate_eta(user, dish)

        max_eta = max(
            max_eta,
            delivery["eta_minutes"]
        )

        total += subtotal

        items.append({
            "dish_id": dish["id"],
            "name": dish["name"],
            "restaurant_id": dish["restaurant_id"],
            "restaurant_name": dish["restaurant_name"],
            "quantity": dish["quantity"],
            "unit_price": price,
            "subtotal": subtotal,
            "veg_type": dish["veg_type"],
            "allergens": dish["allergens"],
            "eta_minutes": delivery["eta_minutes"],
            "safety": safety
        })

    total = round(total, 2)
    budget = float(user["budget"])

    return {
        "items": items,
        "item_count": sum(i["quantity"] for i in items),
        "total": total,
        "budget": budget,
        "remaining_budget": round(budget - total, 2),
        "within_budget": total <= budget,
        "eta_minutes": max_eta,
        "all_items_safe": all_safe,
        "requires_extra_confirmation": total > 2000
    }


# Reusable function for viewing cart
def view_cart(user):

    with engine.connect() as connection:
        return read_cart(connection, user)


# Reusable function for adding items
def add_to_cart(user, dish_id, quantity=1):

    if not 1 <= quantity <= 50:
        raise HTTPException(422, "Invalid quantity")

    with engine.begin() as connection:

        user = lock_user(connection, user["id"])

        dish = fetch_dish(connection, dish_id)

        validate_cart_dish(dish, user)

        existing = connection.execute(
            text("""
                SELECT quantity
                FROM cart_items
                WHERE user_id = :user_id
                    AND dish_id = :dish_id
            """),
            {
                "user_id": str(user["id"]),
                "dish_id": dish_id
            }
        ).scalar()

        new_quantity = (existing or 0) + quantity

        if new_quantity > 50:
            raise HTTPException(
                400,
                "Maximum quantity is 50 per dish"
            )

        connection.execute(
            text("""
                INSERT INTO cart_items (
                    user_id, dish_id, quantity
                )
                VALUES (
                    :user_id, :dish_id, :quantity
                )
                ON CONFLICT (user_id, dish_id)
                DO UPDATE SET quantity = EXCLUDED.quantity
            """),
            {
                "user_id": str(user["id"]),
                "dish_id": dish_id,
                "quantity": new_quantity
            }
        )

        invalidate_previews(connection, user["id"])

        return {
            "message": "Item added successfully",
            "cart": read_cart(connection, user)
        }


# Add item endpoint
@router.post("/add")
def add_item(
    data: AddCartRequest,
    user=Depends(get_current_user)
):

    return add_to_cart(
        user,
        data.dish_id,
        data.quantity
    )


# View cart endpoint
@router.get("")
def get_cart(user=Depends(get_current_user)):

    return view_cart(user)


# Update item quantity
@router.put("/{dish_id}")
def update_item(
    dish_id: str,
    data: UpdateCartRequest,
    user=Depends(get_current_user)
):

    with engine.begin() as connection:

        user = lock_user(connection, user["id"])

        dish = fetch_dish(connection, dish_id)

        validate_cart_dish(dish, user)

        result = connection.execute(
            text("""
                UPDATE cart_items
                SET quantity = :quantity
                WHERE user_id = :user_id
                    AND dish_id = :dish_id
            """),
            {
                "quantity": data.quantity,
                "user_id": str(user["id"]),
                "dish_id": dish_id
            }
        )

        if result.rowcount == 0:
            raise HTTPException(404, "Item not in cart")

        invalidate_previews(connection, user["id"])

        return {
            "message": "Quantity updated",
            "cart": read_cart(connection, user)
        }


# Remove individual item
@router.delete("/{dish_id}")
def remove_item(
    dish_id: str,
    user=Depends(get_current_user)
):

    with engine.begin() as connection:

        user = lock_user(connection, user["id"])

        result = connection.execute(
            text("""
                DELETE FROM cart_items
                WHERE user_id = :user_id
                    AND dish_id = :dish_id
            """),
            {
                "user_id": str(user["id"]),
                "dish_id": dish_id
            }
        )

        if result.rowcount == 0:
            raise HTTPException(404, "Item not in cart")

        invalidate_previews(connection, user["id"])

        return {
            "message": "Item removed",
            "cart": read_cart(connection, user)
        }


# Clear entire cart
@router.delete("")
def clear_cart(user=Depends(get_current_user)):

    with engine.begin() as connection:

        user = lock_user(connection, user["id"])

        connection.execute(
            text("""
                DELETE FROM cart_items
                WHERE user_id = :user_id
            """),
            {"user_id": str(user["id"])}
        )

        invalidate_previews(connection, user["id"])

    return {"message": "Cart cleared successfully"}
