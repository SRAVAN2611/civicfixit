from datetime import datetime, timezone

class IssueModel:
    @staticmethod
    def format_issue(issue, current_user_id=None, location_counts=None):
        formatted = {
            "id": str(issue["_id"]),
            "title": issue.get("title", ""),
            "description": issue.get("description", ""),
            "location_name": issue.get("location_name", ""),
            "lat": issue.get("lat", 0.0),
            "lng": issue.get("lng", 0.0),
            "category": issue.get("category", ""),
            "severity_level": issue.get("severity_level", "medium"),
            "status": issue.get("status", "pending"),
            "upvotes": issue.get("upvotes", 0),
            "images": issue.get("images", []),
            "resolution_images": issue.get("resolution_images", []),
            "upvoted_by": [str(uid) for uid in issue.get("upvoted_by", [])],
            "bookmarked_by": [str(uid) for uid in issue.get("bookmarked_by", [])],
            "resolved_by": str(issue.get("resolved_by", "")) if issue.get("resolved_by") else None,
            "created_at": issue.get("created_at", datetime.utcnow().isoformat()),
            "user_id": str(issue.get("user_id", ""))
        }
        
        # Priority Engine Calculations
        upvotes = formatted["upvotes"]
        area_count = location_counts.get(formatted["location_name"], 1) if location_counts else 1
        
        # Parse ISO date handling possible timezone suffixes safely
        created_str = formatted["created_at"].replace('Z', '+00:00')
        try:
            created_dt = datetime.fromisoformat(created_str)
            if created_dt.tzinfo:
                days = (datetime.now(timezone.utc) - created_dt).days
            else:
                days = (datetime.utcnow() - created_dt).days
        except Exception:
            days = 0
            
        days = max(0, days)
        
        # Severity Logic
        severity = formatted["severity_level"].lower()
        severity_weight = 10 # medium
        if severity == "low": severity_weight = 5
        elif severity == "high": severity_weight = 20
        elif severity == "critical": severity_weight = 40
        
        # priority_score = (upvotes * 2) + (number_of_issues_in_same_area * 3) + (days_since_creation * 1.5) + severity
        score = (upvotes * 2) + (area_count * 3) + (days * 1.5) + severity_weight
        formatted["priority_score"] = score
        
        if score < 30:
            formatted["priority_level"] = "Low"
        elif score < 70:
            formatted["priority_level"] = "Medium"
        elif score < 120:
            formatted["priority_level"] = "High"
        else:
            formatted["priority_level"] = "Critical"
        
        # Add dynamic boolean flags based on logged-in user
        if current_user_id:
            formatted["has_upvoted"] = str(current_user_id) in formatted["upvoted_by"]
            formatted["has_bookmarked"] = str(current_user_id) in formatted["bookmarked_by"]
            formatted["is_owner"] = str(current_user_id) == formatted["user_id"]
            formatted["is_resolver"] = str(current_user_id) == formatted["resolved_by"]
            
        return formatted
