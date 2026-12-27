
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import text

from database import engine
from auth import get_current_user
from safety import validate_dish
from delivery import calculate_eta

router = APIRouter(
    prefix="/api",
    tags=["Commerce"]
)


def build_search_page(items, limit, offset=0, key="results"):
    """Paginate already-filtered results; keep the real matching total."""
    if not 1 <= limit <= 100 or offset < 0:
        raise ValueError("Invalid search pagination")
    total = len(items)
    page = items[offset:offset + limit]
    next_offset = offset + len(page)
    has_more = next_offset < total
    return {
        "count": len(page),
        "total_count": total,
        "offset": offset,
        "limit": limit,
        "has_more": has_more,
        "next_offset": next_offset if has_more else None,
        key: page,
    }


# Personalized food search

def search_food(
    user,
    cuisine=None,
    max_price=None,
    max_eta=None,
    min_rating=0,
    min_spice=0,
    limit=20,
    dish_name=None,
    offset=0,
    include_total=False
):

    budget = float(user["budget"])

    if max_price is not None:
        budget = min(budget, max_price)

    with engine.connect() as connection:

        rows = connection.execute(
            text("""
                SELECT
                    d.*,
                    r.name AS restaurant_name,
                    r.city,
                    r.cuisine,
                    r.lat,
                    r.lng,
                    r.is_open,
                    r.rating AS restaurant_rating
                FROM dishes d
                JOIN restaurants r
                    ON d.restaurant_id = r.id
                WHERE LOWER(r.city) = LOWER(:city)
                    AND r.is_open = TRUE
                    AND d.price <= :budget
                    AND d.rating >= :min_rating
                    AND d.spice_level >= :min_spice
            """),
            {
                "city": user["city"],
                "budget": budget,
                "min_rating": min_rating,
                "min_spice": min_spice
            }
        ).mappings().all()

    results = []

    for row in rows:

        dish = dict(row)

        # Filter by requested dish name
        if dish_name:
            keyword = dish_name.strip().lower()

            if keyword not in dish["name"].lower():
                continue

        # Filter by cuisine
        if cuisine:
            if cuisine.lower() not in dish["cuisine"].lower():
                continue

        # Validate dietary preferences and allergens
        safety = validate_dish(dish, user)

        if not safety["allowed"]:
            continue

        # Calculate delivery information
        delivery = calculate_eta(user, dish)

        # Filter by requested delivery time
        if max_eta is not None:
            if delivery["eta_minutes"] > max_eta:
                continue

        dish.update(delivery)

        dish["price"] = float(dish["price"])
        dish["rating"] = float(dish["rating"])

        dish["match_reasons"] = [
            "Matches your dietary preference",
            "No listed allergen conflicts",
            "Within your selected budget",
            "Restaurant is accepting orders"
        ]

        if max_eta is not None:
            dish["match_reasons"].append(
                "Within requested delivery time"
            )

        results.append(dish)

    # Rank by rating, delivery time and price
    results.sort(
        key=lambda d: (
            -d["rating"],
            d["eta_minutes"],
            d["price"],
            str(d["id"])
        )
    )

    if include_total:
        return build_search_page(results, limit, offset)

    return results[offset:offset + limit]


# Retrieve available restaurants

@router.get("/restaurants")
def get_restaurants(
    cuisine: str | None = None,
    min_rating: float = Query(0, ge=0, le=5),
    user=Depends(get_current_user)
):

    with engine.connect() as connection:

        rows = connection.execute(
            text("""
                SELECT id, name, city, cuisine,
                       rating, lat, lng, is_open,
                       open_hours, price_band
                FROM restaurants
                WHERE LOWER(city) = LOWER(:city)
                    AND is_open = TRUE
                    AND rating >= :rating
                ORDER BY rating DESC, id ASC
            """),
            {
                "city": user["city"],
                "rating": min_rating
            }
        ).mappings().all()

    return [
        dict(row)
        for row in rows
        if not cuisine
        or cuisine.lower() in row["cuisine"].lower()
    ]


# Retrieve restaurant menu

@router.get("/restaurants/{restaurant_id}/menu")
def get_menu(
    restaurant_id: str,
    user=Depends(get_current_user)
):

    with engine.connect() as connection:

        rows = connection.execute(
            text("""
                SELECT d.*, r.is_open
                FROM dishes d
                JOIN restaurants r
                    ON d.restaurant_id = r.id
                WHERE d.restaurant_id = :restaurant_id
                    AND LOWER(r.city) = LOWER(:city)
            """),
            {
                "restaurant_id": restaurant_id,
                "city": user["city"]
            }
        ).mappings().all()

    if not rows:
        raise HTTPException(404, "Menu not found")

    results = []

    for row in rows:

        dish = dict(row)

        safety = validate_dish(dish, user)

        dish["safety"] = safety

        results.append(dish)

    return results


# Personalized food search API

@router.get("/search")
def search(
    cuisine: str | None = None,
    dish_name: str | None = Query(
        None, min_length=1, max_length=100
    ),
    max_price: float | None = Query(None, gt=0),
    max_eta: int | None = Query(None, gt=0),
    min_rating: float = Query(0, ge=0, le=5),
    min_spice: int = Query(0, ge=0, le=5),
    limit: int = Query(20, ge=1, le=100),
    user=Depends(get_current_user),
    offset: int = Query(0, ge=0)
):

    try:
        results = search_food(
            user=user,
            cuisine=cuisine,
            max_price=max_price,
            max_eta=max_eta,
            min_rating=min_rating,
            min_spice=min_spice,
            limit=limit,
            dish_name=dish_name,
            offset=offset,
            include_total=True
        )

    except ValueError as error:
        raise HTTPException(422, str(error))

    return results
