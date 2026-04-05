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
        "email": user['email']
    }), 200
