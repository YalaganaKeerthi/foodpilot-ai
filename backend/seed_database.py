
import json
from pathlib import Path

from sqlalchemy import text
from database import engine

DATASET_DIR = Path(__file__).resolve().parent.parent / "dataset"


def load_json(filename):
    with open(DATASET_DIR / filename, encoding="utf-8") as file:
        return json.load(file)


def seed_database():

    restaurants = load_json("restaurants.json")
    dishes = load_json("dishes.json")

    print("Starting dataset import...")

    with engine.begin() as connection:

        # Import restaurants
        connection.execute(
            text("""
                INSERT INTO restaurants (
                    id, name, city, cuisine, description,
                    lat, lng, rating, open_hours,
                    is_open, price_band
                )
                VALUES (
                    :id, :name, :city, :cuisine, :description,
                    :lat, :lng, :rating, :open_hours,
                    :is_open, :price_band
                )
                ON CONFLICT (id) DO NOTHING
            """),
            restaurants
        )

        print(f"Processed {len(restaurants)} restaurants.")

        # Import dishes
        connection.execute(
            text("""
                INSERT INTO dishes (
                    id, restaurant_id, name, veg_type,
                    jain_friendly, spice_level, allergens,
                    price, prep_minutes, rating
                )
                VALUES (
                    :id, :restaurant_id, :name, :veg_type,
                    :jain_friendly, :spice_level, :allergens,
                    :price, :prep_minutes, :rating
                )
                ON CONFLICT (id) DO NOTHING
            """),
            dishes
        )

        print(f"Processed {len(dishes)} dishes.")

        restaurant_count = connection.execute(
            text("SELECT COUNT(*) FROM restaurants")
        ).scalar()

        dish_count = connection.execute(
            text("SELECT COUNT(*) FROM dishes")
        ).scalar()

    print("\nDataset import completed successfully!")
    print("Total restaurants:", restaurant_count)
    print("Total dishes:", dish_count)


if __name__ == "__main__":
    seed_database()
