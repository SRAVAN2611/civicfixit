import re

def is_valid_email(email):
    pattern = r"^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$"
    return re.match(pattern, email)

def validate_issue_data(data):
    required_fields = ['title', 'description', 'location_name', 'lat', 'lng', 'category']
    for field in required_fields:
        if field not in data:
            return False, f"{field} is required"
        
        # Strings shouldn't be empty
        if isinstance(data[field], str) and not data[field].strip():
            return False, f"{field} cannot be empty"
            
    return True, ""
