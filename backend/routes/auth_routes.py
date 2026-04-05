from flask import Blueprint, request, jsonify
from utils.db import users_collection
from utils.security import hash_password, check_password
from flask_jwt_extended import create_access_token

auth_bp = Blueprint('auth', __name__)

@auth_bp.route('/register', methods=['POST'])
def register():
    data = request.json
    name = data.get('name')
    email = data.get('email')
    password = data.get('password')

    if not name or not email or not password:
        return jsonify({"message": "Missing fields"}), 400

    if users_collection.find_one({"email": email}):
        return jsonify({"message": "User already exists"}), 400

    hashed_password = hash_password(password)

    new_user = {
        "name": name,
        "email": email,
        "password": hashed_password,
        "points": 0,
        "level": "Bronze",
        "badges": []
    }

    users_collection.insert_one(new_user)
    return jsonify({"message": "User created successfully"}), 201

@auth_bp.route('/login', methods=['POST'])
def login():
    data = request.json
    email = data.get('email')
    password = data.get('password')

    user = users_collection.find_one({"email": email})
    if not user or not check_password(password, user['password']):
        return jsonify({"message": "Invalid credentials"}), 401

    access_token = create_access_token(identity=str(user['_id']))
    return jsonify({
        "token": access_token, 
        "user": {
            "id": str(user['_id']), 
            "name": user['name'], 
            "email": user['email'],
            "points": user.get('points', 0),
            "level": user.get('level', 'Bronze')
        }
    }), 200
