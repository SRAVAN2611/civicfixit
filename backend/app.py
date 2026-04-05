from config import create_app
from flask import Flask, send_from_directory
from flask_cors import CORS
from dotenv import load_dotenv
import os
from routes.auth_routes import auth_bp
from routes.issue_routes import issue_bp
from routes.user_routes import user_bp
from scheduler.jobs import scheduler

app = create_app()
app.config['MAX_CONTENT_LENGTH'] = 5 * 1024 * 1024 # 5MB limit
app.config['UPLOAD_FOLDER'] = os.path.join(os.path.dirname(__file__), 'uploads')
os.makedirs(app.config['UPLOAD_FOLDER'], exist_ok=True)

from flask_jwt_extended import JWTManager
jwt = JWTManager(app)

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(issue_bp, url_prefix='/api/issues')
app.register_blueprint(user_bp, url_prefix='/api/users')

@app.route('/uploads/<filename>')
def serve_upload(filename):
    return send_from_directory(app.config['UPLOAD_FOLDER'], filename)

@app.route('/')
def index():
    return "CivicFixIt 3D API is running!"

@app.route('/api')
def api_index():
    return "API v1"

if __name__ == '__main__':
    scheduler.start()
    app.run(debug=True, port=5000)
