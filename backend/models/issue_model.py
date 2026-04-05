from datetime import datetime

class IssueModel:
    @staticmethod
    def format_issue(issue, current_user_id=None):
        formatted = {
            "id": str(issue["_id"]),
            "title": issue.get("title", ""),
            "description": issue.get("description", ""),
            "location_name": issue.get("location_name", ""),
            "lat": issue.get("lat", 0.0),
            "lng": issue.get("lng", 0.0),
            "category": issue.get("category", ""),
            "status": issue.get("status", "pending"),
            "upvotes": issue.get("upvotes", 0),
            "upvoted_by": [str(uid) for uid in issue.get("upvoted_by", [])],
            "bookmarked_by": [str(uid) for uid in issue.get("bookmarked_by", [])],
            "resolved_by": str(issue.get("resolved_by", "")) if issue.get("resolved_by") else None,
            "created_at": issue.get("created_at", datetime.utcnow().isoformat()),
            "user_id": str(issue.get("user_id", ""))
        }
        
        # Add dynamic boolean flags based on logged-in user
        if current_user_id:
            formatted["has_upvoted"] = str(current_user_id) in formatted["upvoted_by"]
            formatted["has_bookmarked"] = str(current_user_id) in formatted["bookmarked_by"]
            formatted["is_owner"] = str(current_user_id) == formatted["user_id"]
            formatted["is_resolver"] = str(current_user_id) == formatted["resolved_by"]
            
        return formatted
