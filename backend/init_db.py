"""Initialize MySQL schema (autohub_db) and seed 26 cars + 156 authentic images."""

import json
import os
import sys
from pathlib import Path
import mysql.connector
from dotenv import load_dotenv

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")


def main():
    force = "--force" in sys.argv
    conn = mysql.connector.connect(
        host=os.getenv("DB_HOST", "127.0.0.1"),
        port=int(os.getenv("DB_PORT", "3306")),
        user=os.getenv("DB_USER", "root"),
        password=os.getenv("DB_PASSWORD", ""),
    )
    cursor = conn.cursor()

    try:
        schema_sql = (BASE_DIR / "schema.sql").read_text(encoding="utf-8")
        for statement in [s.strip() for s in schema_sql.split(";") if s.strip()]:
            cursor.execute(statement)
        conn.commit()
        print("✔ Schema applied (autohub_db & tables ready).")

        cursor.execute("USE autohub_db")
        cursor.execute("SELECT COUNT(*) FROM cars")
        existing_count = cursor.fetchone()[0]

        if existing_count > 0 and not force:
            print(f"ℹ Database already has {existing_count} cars. Use --force to re-seed.")
            return

        if force:
            cursor.execute("DELETE FROM cars")
            conn.commit()
            print("✔ Cleared existing cars (--force).")

        cars = json.loads((BASE_DIR / "seed_cars.json").read_text(encoding="utf-8"))
        total_images = 0

        for car in cars:
            cursor.execute(
                """
                INSERT INTO cars (
                  id, name, brand, model, body_type, fuel_type, transmission,
                  year, price_lakhs, price_display, km_driven, engine, power,
                  torque, mileage, seats, ownership, city, color,
                  seller_name, seller_phone, seller_type, is_user_listing, description
                ) VALUES (%s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s, %s)
                """,
                (
                    car["id"],
                    car["name"],
                    car["brand"],
                    car["model"],
                    car["bodyType"],
                    car["fuel"],
                    car["transmission"],
                    car["year"],
                    car["priceLakhs"],
                    car["priceDisplay"],
                    car["kmDriven"],
                    car["engine"],
                    car["power"],
                    car["torque"],
                    car["mileage"],
                    car["seats"],
                    car["ownership"],
                    car["city"],
                    car["color"],
                    car["sellerName"],
                    car.get("sellerPhone", ""),
                    car["sellerType"],
                    bool(car.get("isUserListing", False)),
                    car["description"],
                ),
            )

            for idx, img in enumerate(car.get("gallery", [])):
                cursor.execute(
                    "INSERT INTO car_images (car_id, image_url, caption, sort_order) VALUES (%s, %s, %s, %s)",
                    (car["id"], img["url"], img.get("caption", f"View {idx + 1}"), idx),
                )
                total_images += 1

            for feat in car.get("features", []):
                cursor.execute(
                    "INSERT INTO car_features (car_id, feature_name) VALUES (%s, %s)",
                    (car["id"], feat),
                )

        conn.commit()
        print(f"✔ Seeded {len(cars)} cars with {total_images} authentic images.")
    finally:
        cursor.close()
        conn.close()


if __name__ == "__main__":
    main()
