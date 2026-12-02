"""Used Car Fair-Price Estimator for Sudharsun AutoHub (Python Flask)."""

from datetime import datetime

BASE_NEW_PRICE_LAKHS = {
    "SUV": 22.0,
    "MPV": 18.5,
    "Sedan": 15.0,
    "Hatchback": 9.5,
}

PREMIUM_BRAND_MULTIPLIER = {
    "audi": 2.8,
    "bmw": 2.7,
    "mercedes-benz": 2.9,
    "land rover": 3.1,
    "porsche": 4.2,
    "toyota": 1.35,
    "mahindra": 1.05,
    "kia": 1.08,
    "hyundai": 1.0,
    "volkswagen": 1.12,
    "skoda": 1.12,
    "tata": 0.96,
    "honda": 1.02,
    "maruti suzuki": 0.9,
    "suzuki": 0.9,
    "renault": 0.85,
}


def estimate_car_price(
    *,
    brand: str = "",
    body_type: str = "SUV",
    year: int = 2022,
    km_driven: int = 25000,
    fuel: str = "Petrol",
    transmission: str = "Manual",
    asking_price_lakhs: float | None = None,
) -> dict:
    current_year = datetime.now().year
    age = max(0, current_year - int(year))

    base = BASE_NEW_PRICE_LAKHS.get(body_type, 16.0)
    brand_mult = PREMIUM_BRAND_MULTIPLIER.get(brand.strip().lower(), 1.0)
    estimated_new = base * brand_mult

    # Annual depreciation curve (12% first year, ~8.5% subsequent years, floored at 30%)
    depreciation = max(0.30, (0.88 if age >= 1 else 0.96) * (0.915 ** max(0, age - 1)))

    # Mileage adjustment (~1% per 10,000 km over 15,000 km, capped)
    extra_km = max(0, int(km_driven) - 15000)
    km_factor = max(0.76, 1.0 - (extra_km / 10000.0) * 0.015)

    fuel_factor = 1.07 if fuel == "Diesel" else 1.0
    trans_factor = 1.08 if transmission == "Automatic" else 1.0

    fair_lakhs = round(estimated_new * depreciation * km_factor * fuel_factor * trans_factor, 2)
    min_lakhs = round(fair_lakhs * 0.91, 2)
    max_lakhs = round(fair_lakhs * 1.09, 2)

    deal_rating = "Fair Price"
    if asking_price_lakhs is not None and asking_price_lakhs > 0:
        ratio = float(asking_price_lakhs) / max(fair_lakhs, 1.0)
        if ratio <= 0.95:
            deal_rating = "Great Deal"
        elif ratio <= 1.12:
            deal_rating = "Fair Price"
        else:
            deal_rating = "Premium Spec"

    return {
        "fairLakhs": fair_lakhs,
        "minLakhs": min_lakhs,
        "maxLakhs": max_lakhs,
        "dealRating": deal_rating,
    }
