
import math

# Approximate city centre coordinates
CITY_COORDINATES = {
    "bengaluru": (12.9716, 77.5946),
    "hyderabad": (17.3850, 78.4867),
    "chennai": (13.0827, 80.2707),
    "mumbai": (19.0760, 72.8777),
    "delhi": (28.6139, 77.2090),
    "pune": (18.5204, 73.8567)
}


def calculate_distance(lat1, lng1, lat2, lng2):

    radius = 6371

    dlat = math.radians(lat2 - lat1)
    dlng = math.radians(lng2 - lng1)

    a = (
        math.sin(dlat / 2) ** 2
        + math.cos(math.radians(lat1))
        * math.cos(math.radians(lat2))
        * math.sin(dlng / 2) ** 2
    )

    a = min(1, max(0, a))

    c = 2 * math.atan2(
        math.sqrt(a),
        math.sqrt(1 - a)
    )

    return radius * c


def calculate_eta(user, restaurant):

    lat = user.get("lat")
    lng = user.get("lng")

    if lat is None or lng is None:

        coordinates = CITY_COORDINATES.get(
            user["city"].strip().lower()
        )

        if coordinates is None:
            raise ValueError("Unsupported delivery city")

        lat, lng = coordinates

    distance = calculate_distance(
        lat,
        lng,
        restaurant["lat"],
        restaurant["lng"]
    )

    road_distance = distance * 1.3

    travel_minutes = (road_distance / 25) * 60

    eta = math.ceil(
        restaurant["prep_minutes"] + travel_minutes
    )

    return {
        "distance_km": round(distance, 2),
        "travel_minutes": math.ceil(travel_minutes),
        "eta_minutes": eta
    }
