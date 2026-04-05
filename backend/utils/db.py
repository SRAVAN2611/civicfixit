from pymongo import MongoClient
import os
from dotenv import load_dotenv

load_dotenv()

MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/civicfixit")

def get_db():
    client = MongoClient(MONGO_URI)
    db = client.get_database() # This will get the default database specified in the URI
    return db

db = get_db()
users_collection = db["users"]
issues_collection = db["issues"]
