from flask import Blueprint, jsonify
from utils.db import users_collection
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId

user_bp = Blueprint('users', __name__)

@user_bp.route('/profile', methods=['GET'])
@jwt_required()
def get_profile():
    current_user_id = get_jwt_identity()
    user = users_collection.find_one({"_id": ObjectId(current_user_id)})
    if not user:
        return jsonify({"message": "User not found"}), 404
    
    return jsonify({
        "id": str(user['_id']),
        "name": user['name'],
        "email": user['email'],
        "points": user.get('points', 0),
        "level": user.get('level', 'Bronze')
    }), 200

@user_bp.route('/leaderboard', methods=['GET'])
def get_leaderboard():
    # Return top 20 users sorted by points
    users = list(users_collection.find({}, {"name": 1, "points": 1, "level": 1, "_id": 1}).sort("points", -1).limit(20))
    result = []
    for u in users:
        result.append({
            "id": str(u["_id"]),
            "name": u["name"],
            "points": u.get("points", 0),
            "level": u.get("level", "Bronze")
        })
    return jsonify(result), 200
