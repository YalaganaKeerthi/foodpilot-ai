from uuid import UUID
from pydantic import StrictBool
from mcp.server.transport_security import TransportSecuritySettings

from config import MCP_ALLOWED_HOSTS, MCP_ALLOWED_ORIGINS
from orders import preview_order as backend_preview_order
from orders import place_order as backend_place_order
from orders import track_order as backend_track_order
from orders import cancel_order as backend_cancel_order
from mcp.server.fastmcp import FastMCP
from mcp.server.fastmcp.server import Context
from fastapi import HTTPException
from fastapi.security import HTTPAuthorizationCredentials
from fastapi.encoders import jsonable_encoder
from typing import Annotated
from pydantic import Field

from auth import get_current_user

from cart import add_to_cart as backend_add_to_cart
from cart import view_cart as backend_view_cart

from commerce import get_restaurants as backend_get_restaurants
from commerce import get_menu as backend_get_menu
from commerce import search_food as backend_search_food



mcp = FastMCP(
    name="FoodPilot AI",

    instructions=(
        "FoodPilot AI is an intelligent and safety-aware "
        "food ordering assistant. Respect dietary preferences, "
        "food allergies, delivery location and user budget. "
        "Never recommend dishes marked unsafe. "
        "Never place an order without explicit user confirmation."
    ),

    stateless_http=True,

    json_response=True,

    streamable_http_path="/mcp",

    transport_security=TransportSecuritySettings(
        enable_dns_rebinding_protection=True,

        allowed_hosts=MCP_ALLOWED_HOSTS,

        allowed_origins=MCP_ALLOWED_ORIGINS
    )
)


# =====================================
# AUTHENTICATION
# =====================================

def get_mcp_user(ctx: Context):

    request = ctx.request_context.request

    if request is None:
        raise ValueError("Authentication request unavailable")

    authorization = request.headers.get("authorization", "")

    scheme, _, token = authorization.partition(" ")

    if scheme.lower() != "bearer" or not token.strip():
        raise ValueError("Bearer authentication is required")

    credentials = HTTPAuthorizationCredentials(
        scheme="Bearer",
        credentials=token.strip()
    )

    try:
        return get_current_user(credentials)

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# USER PROFILE TOOL
# =====================================

@mcp.tool()
def get_user_profile(ctx: Context) -> dict:
    user = get_mcp_user(ctx)

    return {
        "id": str(user["id"]),
        "name": user["name"],
        "city": user["city"],
        "diet": user["diet"],
        "allergens": user["allergens"],
        "budget": float(user["budget"])
    }


# =====================================
# RESTAURANT SEARCH TOOL
# =====================================

@mcp.tool()
def search_restaurants(
    ctx: Context,
    cuisine: str | None = None,
    min_rating: Annotated[float, Field(ge=0, le=5)] = 0,
    limit: Annotated[int, Field(ge=1, le=100)] = 20,
    offset: Annotated[int, Field(ge=0)] = 0
) -> dict:
    """
    Find open restaurants in the authenticated user's city.

    Args:
        cuisine: Optional cuisine preference.
        min_rating: Minimum restaurant rating from 0 to 5.
        limit: Maximum number of restaurants to return.
        offset: Zero-based index of the first matching result.

    Restaurant availability does not guarantee that every
    dish matches the user's dietary or allergy restrictions.
    Use get_menu or search_food to check suitable dishes.
    """

    user = get_mcp_user(ctx)

    try:
        restaurants = backend_get_restaurants(
            cuisine=cuisine,
            min_rating=min_rating,
            user=user
        )

        from commerce import build_search_page
        results = build_search_page(restaurants, limit, offset, key="restaurants")

        return jsonable_encoder({
            "city": user["city"],
            **results,
        })

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# RESTAURANT MENU TOOL
# =====================================

@mcp.tool()
def get_menu(
    ctx: Context,
    restaurant_id: str,
    safe_only: bool = True
) -> dict:
    """
    Retrieve the menu of a restaurant in the user's city.

    Args:
        restaurant_id: Unique restaurant ID.
        safe_only: Return only dishes that pass SafePlate
                   validation. Enabled by default.

    Never recommend dishes marked unsafe.
    """

    user = get_mcp_user(ctx)

    try:
        menu = backend_get_menu(
            restaurant_id=restaurant_id,
            user=user
        )

        results = [
            dish for dish in menu
            if not safe_only or dish["safety"]["allowed"]
        ]

        return jsonable_encoder({
            "restaurant_id": restaurant_id,
            "total_dishes": len(menu),
            "safe_dishes": sum(
                1 for dish in menu
                if dish["safety"]["allowed"]
            ),
            "count": len(results),
            "safe_only": safe_only,
            "menu": results
        })

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# PERSONALIZED FOOD SEARCH TOOL
# =====================================

@mcp.tool()
def search_food(
    ctx: Context,
    cuisine: str | None = None,
    dish_name: Annotated[
        str, Field(min_length=1, max_length=100)
    ] | None = None,
    max_price: Annotated[float, Field(gt=0)] | None = None,
    max_eta: Annotated[int, Field(gt=0)] | None = None,
    min_rating: Annotated[float, Field(ge=0, le=5)] = 0,
    min_spice: Annotated[int, Field(ge=0, le=5)] = 0,
    limit: Annotated[int, Field(ge=1, le=100)] = 20,
    offset: Annotated[int, Field(ge=0)] = 0
) -> dict:
    """
    Discover personalized food recommendations.

    Automatically respects the authenticated user's city,
    dietary preferences, allergies and budget.

    Args:
        cuisine: Optional cuisine preference.
        dish_name: Optional dish name or keyword, such as
                   masala dosa, biryani, pizza or paneer.
                   Matching is case-insensitive.
        max_price: Maximum price per dish in INR.
        max_eta: Maximum estimated delivery time in minutes.
        min_rating: Minimum dish rating from 0 to 5.
        min_spice: Minimum spice level from 0 to 5.
        limit: Maximum number of matching dishes.
        offset: Zero-based index of the first matching result.

    Results include estimated delivery time and match reasons.
    """

    user = get_mcp_user(ctx)

    try:
        results = backend_search_food(
            user=user,
            cuisine=cuisine,
            dish_name=dish_name,
            max_price=max_price,
            max_eta=max_eta,
            min_rating=min_rating,
            min_spice=min_spice,
            limit=limit,
            offset=offset,
            include_total=True
        )

        return jsonable_encoder({
            "city": user["city"],
            "budget": float(user["budget"]),
            **results,
        })

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# ADD TO CART TOOL
# =====================================

@mcp.tool()
def add_to_cart(
    ctx: Context,
    dish_id: str,
    quantity: Annotated[int, Field(ge=1, le=50)] = 1
) -> dict:
    """
    Add a dish to the authenticated user's shopping cart.

    Automatically checks dietary restrictions, allergens,
    restaurant availability and delivery city.

    Args:
        dish_id: Unique dish ID from the menu.
        quantity: Number of portions between 1 and 50.
    """

    user = get_mcp_user(ctx)

    try:
        result = backend_add_to_cart(
            user=user,
            dish_id=dish_id,
            quantity=quantity
        )

        return jsonable_encoder(result)

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# VIEW CART TOOL
# =====================================

@mcp.tool()
def view_cart(ctx: Context) -> dict:
    """
    View the authenticated user's shopping cart, including
    items, quantities, total price, remaining budget,
    estimated delivery time and food safety status.
    """

    user = get_mcp_user(ctx)

    try:
        return jsonable_encoder(backend_view_cart(user))

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error

# =====================================
# ORDER PREVIEW TOOL
# =====================================

@mcp.tool()
def preview_order(
    ctx: Context,
    delivery_address: Annotated[
        str, Field(min_length=1, max_length=500)
    ]
) -> dict:
    """
    Generate an order preview without placing an order.

    Validates cart safety, dietary restrictions,
    allergens and budget.

    Returns a confirmation ID, total price, delivery
    address, estimated delivery time and expiry time.

    Show the complete preview to the user and request
    explicit confirmation before calling place_order.
    """

    user = get_mcp_user(ctx)

    try:
        result = backend_preview_order(
            user=user,
            delivery_address=delivery_address
        )

        return jsonable_encoder(result)

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# PLACE ORDER TOOL
# =====================================

@mcp.tool()
def place_order(
    ctx: Context,
    confirmation_id: UUID,
    confirmed: StrictBool = False,
    extra_confirmed: StrictBool = False
) -> dict:
    """
    Place an order using a valid order confirmation ID.

    Call this tool only after the user explicitly approves
    the order preview.

    Orders above Rs. 2000 require additional confirmation.

    Never assume confirmation from a food search,
    recommendation or add-to-cart request.
    """

    user = get_mcp_user(ctx)

    try:
        result = backend_place_order(
            user=user,
            confirmation_id=confirmation_id,
            confirmed=confirmed,
            extra_confirmed=extra_confirmed
        )

        return jsonable_encoder(result)

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# TRACK ORDER TOOL
# =====================================

@mcp.tool()
def track_order(
    ctx: Context,
    order_id: UUID
) -> dict:
    """
    Retrieve the authenticated user's order status,
    total price, delivery address and estimated
    delivery time.

    Only orders belonging to the authenticated user
    can be accessed.
    """

    user = get_mcp_user(ctx)

    try:
        result = backend_track_order(
            order_id=order_id,
            user=user
        )

        return jsonable_encoder(result)

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error


# =====================================
# CANCEL ORDER TOOL
# =====================================


# =====================================
# CANCEL ORDER TOOL
# =====================================

@mcp.tool()
def cancel_order(
    ctx: Context,
    order_id: UUID,
    confirmed: StrictBool = False
) -> dict:
    """
    Cancel an order belonging to the authenticated user.

    Obtain explicit user approval before cancellation.
    Only orders with PLACED status can be cancelled.
    Duplicate cancellations are rejected.
    """

    user = get_mcp_user(ctx)

    if confirmed is not True:
        raise ValueError(
            "Explicit cancellation confirmation is required"
        )

    try:

        result = backend_cancel_order(
            order_id=order_id,
            user=user,
            confirmed=confirmed
        )

        return jsonable_encoder(result)

    except HTTPException as error:
        raise ValueError(str(error.detail)) from error
