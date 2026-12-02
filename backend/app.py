"""Sudharsun AutoHub — Python Flask + MySQL REST API Server."""

import os
import time
from pathlib import Path
import requests as http_requests
from dotenv import load_dotenv
from flask import Flask, jsonify, request
from flask_cors import CORS

from db import get_connection
from price_estimator import estimate_car_price

load_dotenv(Path(__file__).resolve().parent / ".env")

app = Flask(__name__)
CORS(app)


def format_inr_price(price_lakhs: float) -> str:
    try:
        num = float(price_lakhs)
    except (TypeError, ValueError):
        return "₹ Contact for Price"
    if num <= 0:
        return "₹ Contact for Price"
    if num >= 100:
        return f"₹ {num / 100:.2f} Crore"
    return f"₹ {num:.2f} Lakhs"


def hydrate_cars(cursor, car_rows: list[dict]) -> list[dict]:
    if not car_rows:
        return []
    ids = [c["id"] for c in car_rows]
    placeholders = ",".join(["%s"] * len(ids))

    cursor.execute(
        f"SELECT car_id, image_url, caption, sort_order FROM car_images "
        f"WHERE car_id IN ({placeholders}) ORDER BY sort_order ASC",
        ids,
    )
    image_rows = cursor.fetchall()

    cursor.execute(
        f"SELECT car_id, feature_name FROM car_features WHERE car_id IN ({placeholders})",
        ids,
    )
    feature_rows = cursor.fetchall()

    image_map: dict[str, list[dict]] = {}
    for img in image_rows:
        image_map.setdefault(img["car_id"], []).append(
            {"url": img["image_url"], "caption": img["caption"] or "Car View"}
        )

    feature_map: dict[str, list[str]] = {}
    for feat in feature_rows:
        feature_map.setdefault(feat["car_id"], []).append(feat["feature_name"])

    hydrated = []
    for row in car_rows:
        gallery = image_map.get(row["id"], [])
        price_val = float(row["price_lakhs"])
        estimate = estimate_car_price(
            brand=row["brand"],
            body_type=row["body_type"],
            year=row["year"],
            km_driven=row["km_driven"],
            fuel=row["fuel_type"],
            transmission=row["transmission"],
            asking_price_lakhs=price_val,
        )
        hydrated.append(
            {
                "id": row["id"],
                "name": row["name"],
                "brand": row["brand"],
                "model": row["model"],
                "bodyType": row["body_type"],
                "fuel": row["fuel_type"],
                "transmission": row["transmission"],
                "year": row["year"],
                "priceLakhs": price_val,
                "priceDisplay": row["price_display"],
                "kmDriven": row["km_driven"],
                "engine": row["engine"],
                "power": row["power"],
                "torque": row["torque"],
                "mileage": row["mileage"],
                "seats": row["seats"],
                "ownership": row["ownership"],
                "city": row["city"],
                "color": row["color"],
                "sellerName": row["seller_name"],
                "sellerPhone": row["seller_phone"],
                "sellerType": row["seller_type"],
                "isUserListing": bool(row["is_user_listing"]),
                "description": row["description"],
                "image": gallery[0]["url"] if gallery else "",
                "gallery": gallery,
                "features": feature_map.get(row["id"], []),
                "priceEstimate": estimate,
                "createdAt": row["created_at"].isoformat() if row.get("created_at") else None,
            }
        )
    return hydrated


@app.get("/api/health")
def health():
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT COUNT(*) AS carCount FROM cars")
        row = cursor.fetchone()
        return jsonify(
            {
                "status": "ok",
                "backend": "python-flask",
                "database": "mysql",
                "dbName": os.getenv("DB_NAME", "autohub_db"),
                "carCount": row["carCount"] if row else 0,
            }
        )
    except Exception as exc:
        return jsonify({"status": "error", "message": str(exc)}), 500
    finally:
        if conn:
            conn.close()


@app.get("/api/cars")
def get_cars():
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        q = (request.args.get("q") or "").strip()
        body_type = request.args.get("type")
        fuel = request.args.get("fuel")
        transmission = request.args.get("transmission")
        min_price = request.args.get("min")
        max_price = request.args.get("max")
        sort = request.args.get("sort", "featured")

        conditions = []
        params = []

        if body_type and body_type != "All":
            conditions.append("body_type = %s")
            params.append(body_type)
        if fuel and fuel != "All":
            conditions.append("fuel_type = %s")
            params.append(fuel)
        if transmission and transmission != "All":
            conditions.append("transmission = %s")
            params.append(transmission)
        if min_price not in (None, ""):
            try:
                conditions.append("price_lakhs >= %s")
                params.append(float(min_price))
            except ValueError:
                pass
        if max_price not in (None, ""):
            try:
                conditions.append("price_lakhs <= %s")
                params.append(float(max_price))
            except ValueError:
                pass
        if q:
            for term in q.split():
                like = f"%{term}%"
                conditions.append(
                    "(name LIKE %s OR brand LIKE %s OR city LIKE %s OR body_type LIKE %s OR fuel_type LIKE %s OR transmission LIKE %s)"
                )
                params.extend([like, like, like, like, like, like])

        where_clause = f"WHERE {' AND '.join(conditions)}" if conditions else ""

        order_map = {
            "price-asc": "ORDER BY price_lakhs ASC",
            "price-desc": "ORDER BY price_lakhs DESC",
            "year-desc": "ORDER BY year DESC",
            "km-asc": "ORDER BY km_driven ASC",
        }
        order_clause = order_map.get(sort, "ORDER BY is_user_listing DESC, created_at DESC")

        cursor.execute(f"SELECT * FROM cars {where_clause} {order_clause}", params)
        rows = cursor.fetchall()
        return jsonify(hydrate_cars(cursor, rows))
    except Exception as exc:
        return jsonify({"error": "Failed to fetch cars", "details": str(exc)}), 500
    finally:
        if conn:
            conn.close()


@app.get("/api/cars/<car_id>")
def get_car_by_id(car_id):
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM cars WHERE id = %s", (car_id,))
        rows = cursor.fetchall()
        if not rows:
            return jsonify({"error": "Car not found"}), 404
        return jsonify(hydrate_cars(cursor, rows)[0])
    except Exception as exc:
        return jsonify({"error": "Failed to fetch car details", "details": str(exc)}), 500
    finally:
        if conn:
            conn.close()


@app.post("/api/cars")
def create_car():
    data = request.get_json(silent=True) or {}
    required = ["brand", "model", "bodyType", "fuel", "transmission", "year", "priceLakhs", "city", "sellerName"]
    if any(not data.get(k) for k in required):
        return jsonify({"error": "Missing required vehicle or seller fields."}), 400

    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)

        car_id = f"seller-{int(time.time() * 1000)}"
        brand = str(data["brand"]).strip()
        model = str(data["model"]).strip()
        name = f"{brand} {model}".strip()
        price_lakhs = float(data["priceLakhs"])
        price_display = format_inr_price(price_lakhs)
        body_type = data["bodyType"]
        default_seats = 7 if body_type == "MPV" else 5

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
                car_id,
                name,
                brand,
                model,
                body_type,
                data["fuel"],
                data["transmission"],
                int(data["year"]),
                price_lakhs,
                price_display,
                int(data.get("kmDriven") or 0),
                (data.get("engine") or "1498 cc").strip(),
                (data.get("power") or "115 bhp").strip(),
                (data.get("torque") or "210 Nm").strip(),
                (data.get("mileage") or "17.5 km/l").strip(),
                int(data.get("seats") or default_seats),
                data.get("ownership") or "1st Owner",
                str(data["city"]).strip(),
                (data.get("color") or "Metallic Silver").strip(),
                str(data["sellerName"]).strip(),
                str(data.get("sellerPhone") or "").strip(),
                "User Listing",
                True,
                (data.get("description") or "").strip()
                or f"Well-maintained {data['year']} {name} ({data['fuel']}, {data['transmission']}) listed directly by owner in {data['city']}.",
            ),
        )

        images = data.get("images") or []
        for idx, item in enumerate(images):
            url = item if isinstance(item, str) else item.get("url")
            caption = f"Photo {idx + 1}" if isinstance(item, str) else (item.get("caption") or f"Photo {idx + 1}")
            if url and str(url).strip():
                cursor.execute(
                    "INSERT INTO car_images (car_id, image_url, caption, sort_order) VALUES (%s, %s, %s, %s)",
                    (car_id, str(url).strip(), caption, idx),
                )

        raw_features = data.get("features") or "Verified Listing, Service History, RC Available"
        feature_list = (
            raw_features
            if isinstance(raw_features, list)
            else [f.strip() for f in str(raw_features).split(",") if f.strip()]
        )
        for feat in feature_list:
            cursor.execute(
                "INSERT INTO car_features (car_id, feature_name) VALUES (%s, %s)",
                (car_id, feat),
            )

        conn.commit()
        cursor.execute("SELECT * FROM cars WHERE id = %s", (car_id,))
        created = hydrate_cars(cursor, cursor.fetchall())[0]
        return jsonify(created), 201
    except Exception as exc:
        if conn:
            conn.rollback()
        return jsonify({"error": "Failed to save car listing", "details": str(exc)}), 500
    finally:
        if conn:
            conn.close()


@app.post("/api/estimate-price")
def estimate_price_endpoint():
    data = request.get_json(silent=True) or {}
    result = estimate_car_price(
        brand=data.get("brand", ""),
        body_type=data.get("bodyType", "SUV"),
        year=int(data.get("year") or 2022),
        km_driven=int(data.get("kmDriven") or 25000),
        fuel=data.get("fuel", "Petrol"),
        transmission=data.get("transmission", "Manual"),
        asking_price_lakhs=float(data["priceLakhs"]) if data.get("priceLakhs") else None,
    )
    return jsonify(result)


@app.post("/api/bookings")
def create_booking():
    data = request.get_json(silent=True) or {}
    if not data.get("carId") or not data.get("buyerName") or not data.get("buyerPhone") or not data.get("preferredDate"):
        return jsonify({"error": "Missing required booking fields."}), 400
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            """
            INSERT INTO test_drive_bookings (car_id, car_name, buyer_name, buyer_phone, buyer_email, preferred_date, notes)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
            """,
            (
                data["carId"],
                data.get("carName") or "Selected Vehicle",
                data["buyerName"],
                data["buyerPhone"],
                data.get("buyerEmail") or "",
                data["preferredDate"],
                data.get("notes") or "",
            ),
        )
        conn.commit()
        return jsonify({"id": cursor.lastrowid, "status": "Pending", **data}), 201
    except Exception as exc:
        return jsonify({"error": "Failed to save booking", "details": str(exc)}), 500
    finally:
        if conn:
            conn.close()


@app.get("/api/bookings")
def list_bookings():
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor(dictionary=True)
        cursor.execute("SELECT * FROM test_drive_bookings ORDER BY created_at DESC LIMIT 50")
        return jsonify(cursor.fetchall())
    except Exception as exc:
        return jsonify({"error": "Failed to fetch bookings", "details": str(exc)}), 500
    finally:
        if conn:
            conn.close()


@app.post("/api/contact")
def submit_contact():
    data = request.get_json(silent=True) or {}
    if not data.get("name") or not data.get("email") or not data.get("message"):
        return jsonify({"error": "Name, email, and message are required."}), 400
    conn = None
    try:
        conn = get_connection()
        cursor = conn.cursor()
        cursor.execute(
            "INSERT INTO contact_inquiries (name, email, phone, message) VALUES (%s, %s, %s, %s)",
            (data["name"], data["email"], data.get("phone") or "", data["message"]),
        )
        conn.commit()
        return jsonify({"id": cursor.lastrowid, "status": "received"}), 201
    except Exception as exc:
        return jsonify({"error": "Failed to submit inquiry", "details": str(exc)}), 500
    finally:
        if conn:
            conn.close()


@app.get("/api/models/<make>")
def get_models_for_make(make):
    clean_make = make.strip()
    if not clean_make:
        return jsonify([])
    try:
        url = f"https://vpic.nhtsa.dot.gov/api/vehicles/GetModelsForMake/{clean_make}?format=json"
        resp = http_requests.get(url, timeout=8)
        resp.raise_for_status()
        results = resp.json().get("Results", [])
        seen = []
        for item in results:
            m = item.get("Model_Name")
            if m and m not in seen:
                seen.append(m)
            if len(seen) >= 40:
                break
        return jsonify(seen)
    except Exception as exc:
        return jsonify({"error": "Could not fetch models from NHTSA API", "details": str(exc)}), 502


if __name__ == "__main__":
    port = int(os.getenv("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=True)
