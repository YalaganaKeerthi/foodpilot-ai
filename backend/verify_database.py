
from sqlalchemy import text, inspect
from database import engine


REQUIRED_TABLES = [
    "users",
    "restaurants",
    "dishes",
    "cart_items",
    "order_confirmations",
    "orders",
    "order_items"
]


def verify_database():

    print("\n=== FOODPILOT DATABASE VERIFICATION ===\n")

    tables = inspect(engine).get_table_names()

    missing = [
        table for table in REQUIRED_TABLES
        if table not in tables
    ]

    if missing:
        print("Missing tables:", missing)
        return

    print("All required tables are available.\n")

    with engine.connect() as connection:

        print("--- Table Record Counts ---")

        for table in REQUIRED_TABLES:

            count = connection.execute(
                text(f"SELECT COUNT(*) FROM {table}")
            ).scalar_one()

            print(f"{table}: {count}")

        print("\n--- Restaurants by City ---")

        cities = connection.execute(
            text("""
                SELECT city, COUNT(*) AS total
                FROM restaurants
                GROUP BY city
                ORDER BY city
            """)
        ).mappings().all()

        for city in cities:
            print(f"{city['city']}: {city['total']}")

        print("\n--- Dietary Categories ---")

        diets = connection.execute(
            text("""
                SELECT veg_type, COUNT(*) AS total
                FROM dishes
                GROUP BY veg_type
                ORDER BY veg_type
            """)
        ).mappings().all()

        for diet in diets:
            print(f"{diet['veg_type']}: {diet['total']}")

        print("\n--- Dataset Integrity ---")

        orphan_dishes = connection.execute(
            text("""
                SELECT COUNT(*)
                FROM dishes d
                LEFT JOIN restaurants r
                    ON d.restaurant_id = r.id
                WHERE r.id IS NULL
            """)
        ).scalar_one()

        invalid_prices = connection.execute(
            text("""
                SELECT COUNT(*)
                FROM dishes
                WHERE price <= 0 OR price IS NULL
            """)
        ).scalar_one()

        unknown_allergens = connection.execute(
            text("""
                SELECT COUNT(*)
                FROM dishes
                WHERE allergens IS NULL
            """)
        ).scalar_one()

        print("Orphan dishes:", orphan_dishes)
        print("Invalid prices:", invalid_prices)
        print("Unknown allergen records:", unknown_allergens)

        if orphan_dishes or invalid_prices or unknown_allergens:
            print("\nDataset requires review.")
        else:
            print("\nBasic dataset integrity checks passed.")


if __name__ == "__main__":
    verify_database()
