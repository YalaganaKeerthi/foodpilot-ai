
# SafePlate Engine

def normalize_allergen(value):
    value = value.strip().lower()
    value = value.replace("-", "_").replace(" ", "_")

    aliases = {
        "peanuts": "peanut",
        "groundnut": "peanut",
        "groundnuts": "peanut",
        "eggs": "egg",
        "tree_nuts": "tree_nut",
        "milk": "dairy",
        "soya": "soy"
    }

    return aliases.get(value, value)




def check_diet(dish, user_diet):

    veg_type = str(dish["veg_type"]).strip().lower()
    user_diet = str(user_diet).strip().lower()

    if user_diet == "veg":
        return veg_type == "veg"

    if user_diet == "jain":
        return (
            veg_type == "veg"
            and dish["jain_friendly"] is True
        )

    if user_diet == "eggetarian":
        return veg_type in ["veg", "egg"]

    if user_diet == "nonveg":
        return veg_type in ["veg", "egg", "nonveg"]

    return False




def check_allergens(dish, user_allergens):

    if dish.get("allergens") is None:
        return False, ["unknown"]

    dish_allergens = {
        normalize_allergen(a)
        for a in dish["allergens"]
    }

    restricted_allergens = {
        normalize_allergen(a)
        for a in user_allergens
    }

    conflicts = dish_allergens.intersection(
        restricted_allergens
    )

    return len(conflicts) == 0, sorted(conflicts)


def validate_dish(dish, user):

    reasons = []

    if not check_diet(dish, user["diet"]):
        reasons.append("Dietary restriction violated")

    allergen_ok, conflicts = check_allergens(
        dish, user["allergens"]
    )

    if not allergen_ok:
        reasons.append(
            "Allergen conflict: " + ", ".join(conflicts)
        )

    if dish.get("is_open") is not True:
        reasons.append("Restaurant is closed")

    return {
        "allowed": len(reasons) == 0,
        "reasons": reasons
    }
