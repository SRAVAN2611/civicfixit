from flask import Blueprint, request, jsonify
from utils.db import issues_collection
from utils.validators import validate_issue_data
from models.issue_model import IssueModel
from flask_jwt_extended import jwt_required, get_jwt_identity, verify_jwt_in_request
from bson import ObjectId
from datetime import datetime

issue_bp = Blueprint('issues', __name__)

def get_current_user_id():
    try:
        verify_jwt_in_request(optional=True)
        return get_jwt_identity()
    except:
        return None

@issue_bp.route('', methods=['GET'], strict_slashes=False)
def get_issues():
    current_user_id = get_current_user_id()
    issues = list(issues_collection.find().sort("created_at", -1))
    formatted_issues = [IssueModel.format_issue(issue, current_user_id) for issue in issues]
    return jsonify(formatted_issues), 200

@issue_bp.route('', methods=['POST'], strict_slashes=False)
@jwt_required()
def create_issue():
    data = request.json
    is_valid, error = validate_issue_data(data)
    if not is_valid:
        return jsonify({"message": error}), 400

    current_user_id = get_jwt_identity()

    new_issue = {
        "title": data['title'],
        "description": data['description'],
        "location_name": data['location_name'],
        "lat": float(data['lat']),
        "lng": float(data['lng']),
        "category": data['category'],
        "status": "pending",
        "upvotes": 0,
        "upvoted_by": [],
        "bookmarked_by": [],
        "created_at": datetime.utcnow().isoformat(),
        "user_id": ObjectId(current_user_id)
    }

    result = issues_collection.insert_one(new_issue)
    new_issue['_id'] = result.inserted_id
    
    return jsonify(IssueModel.format_issue(new_issue, current_user_id)), 201

@issue_bp.route('/<issue_id>', methods=['PUT'])
@jwt_required()
def update_issue(issue_id):
    current_user_id = get_jwt_identity()
    data = request.json
    
    try:
        issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"message": "Issue not found"}), 404
            
        if str(issue['user_id']) != str(current_user_id):
            return jsonify({"message": "Unauthorized to edit this issue"}), 403

        # Allowing partial updates
        updates = {}
        if 'title' in data: updates['title'] = data['title']
        if 'description' in data: updates['description'] = data['description']
        if 'category' in data: updates['category'] = data['category']
        if 'status' in data: updates['status'] = data['status']

        issues_collection.update_one({"_id": ObjectId(issue_id)}, {"$set": updates})
        updated_issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        return jsonify(IssueModel.format_issue(updated_issue, current_user_id)), 200
    except Exception:
        return jsonify({"message": "Invalid operations"}), 400

@issue_bp.route('/<issue_id>', methods=['DELETE'])
@jwt_required()
def delete_issue(issue_id):
    current_user_id = get_jwt_identity()
    try:
        issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"message": "Issue not found"}), 404
            
        is_owner = str(issue.get('user_id')) == str(current_user_id)
        is_resolver = str(issue.get('resolved_by')) == str(current_user_id)

        if not is_owner and not is_resolver:
            return jsonify({"message": "Unauthorized to delete"}), 403
            
        issues_collection.delete_one({"_id": ObjectId(issue_id)})
        return jsonify({"message": "Successfully deleted"}), 200
    except Exception:
        return jsonify({"message": "Invalid ID"}), 400

@issue_bp.route('/<issue_id>/resolve', methods=['POST'])
@jwt_required()
def resolve_issue(issue_id):
    current_user_id = get_jwt_identity()
    try:
        issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"message": "Issue not found"}), 404
            
        if issue.get("status") == "resolved":
            return jsonify({"message": "Issue is already resolved"}), 400

        issues_collection.update_one(
            {"_id": ObjectId(issue_id)},
            {"$set": {
                "status": "resolved", 
                "resolved_by": ObjectId(current_user_id)
            }}
        )
        
        updated = issues_collection.find_one({"_id": ObjectId(issue_id)})
        return jsonify({"message": "Marked as resolved!", "issue": IssueModel.format_issue(updated, current_user_id)}), 200
    except Exception as e:
        return jsonify({"message": "Invalid issue ID"}), 400

@issue_bp.route('/<issue_id>/upvote', methods=['POST'])
@jwt_required()
def toggle_upvote(issue_id):
    current_user_id = get_jwt_identity()
    try:
        issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"message": "Issue not found"}), 404
            
        upvoted_by = [str(uid) for uid in issue.get("upvoted_by", [])]
        
        if current_user_id in upvoted_by:
            # Remove upvote
            issues_collection.update_one(
                {"_id": ObjectId(issue_id)}, 
                {"$inc": {"upvotes": -1}, "$pull": {"upvoted_by": ObjectId(current_user_id)}}
            )
            msg = "Upvote removed"
        else:
            # Add upvote
            issues_collection.update_one(
                {"_id": ObjectId(issue_id)}, 
                {"$inc": {"upvotes": 1}, "$addToSet": {"upvoted_by": ObjectId(current_user_id)}}
            )
            msg = "Upvoted successfully"

        updated = issues_collection.find_one({"_id": ObjectId(issue_id)})
        return jsonify({"message": msg, "issue": IssueModel.format_issue(updated, current_user_id)}), 200
    except Exception as e:
        return jsonify({"message": "Invalid issue ID"}), 400

@issue_bp.route('/<issue_id>/bookmark', methods=['POST'])
@jwt_required()
def toggle_bookmark(issue_id):
    current_user_id = get_jwt_identity()
    try:
        issue = issues_collection.find_one({"_id": ObjectId(issue_id)})
        if not issue:
            return jsonify({"message": "Issue not found"}), 404
            
        bookmarked_by = [str(uid) for uid in issue.get("bookmarked_by", [])]
        
        if current_user_id in bookmarked_by:
            # Remove bookmark
            issues_collection.update_one(
                {"_id": ObjectId(issue_id)}, 
                {"$pull": {"bookmarked_by": ObjectId(current_user_id)}}
            )
            msg = "Removed from bookmarks"
        else:
            # Add bookmark
            issues_collection.update_one(
                {"_id": ObjectId(issue_id)}, 
                {"$addToSet": {"bookmarked_by": ObjectId(current_user_id)}}
            )
            msg = "Bookmarked successfully"

        updated = issues_collection.find_one({"_id": ObjectId(issue_id)})
        return jsonify({"message": msg, "issue": IssueModel.format_issue(updated, current_user_id)}), 200
    except Exception:
        return jsonify({"message": "Invalid operations"}), 400
