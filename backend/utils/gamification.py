from utils.db import users_collection
from bson import ObjectId

def recalculate_level(points):
    if points >= 700:
        return "Elite"
    elif points >= 300:
        return "Gold"
    elif points >= 100:
        return "Silver"
    return "Bronze"

def award_points(user_id_str, points):
    try:
        user = users_collection.find_one({"_id": ObjectId(user_id_str)})
        if not user: return
        new_points = user.get("points", 0) + points
        new_level = recalculate_level(new_points)
        users_collection.update_one(
            {"_id": ObjectId(user_id_str)},
            {"$set": {"points": new_points, "level": new_level}}
        )
    except Exception as e:
        print(f"Error awarding points: {e}")
