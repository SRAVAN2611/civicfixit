from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv
import os

def create_app():
    load_dotenv()
    
    app = Flask(__name__)
    CORS(app)
    
    # Configuration - Security Enforced
    jwt_secret = os.getenv("JWT_SECRET_KEY")
    if not jwt_secret:
        raise ValueError("Critical Security Failure: No JWT_SECRET_KEY set in environment.")
    app.config["JWT_SECRET_KEY"] = jwt_secret
    
    return app
