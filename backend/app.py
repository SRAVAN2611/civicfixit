from config import create_app
from flask_jwt_extended import JWTManager
from routes.auth_routes import auth_bp
from routes.issue_routes import issue_bp
from routes.user_routes import user_bp
from scheduler.jobs import scheduler

app = create_app()
jwt = JWTManager(app)

app.register_blueprint(auth_bp, url_prefix='/api/auth')
app.register_blueprint(issue_bp, url_prefix='/api/issues')
app.register_blueprint(user_bp, url_prefix='/api/users')

@app.route('/')
def index():
    return "CivicFixIt 3D API is running!"

@app.route('/api')
def api_index():
    return "API v1"

if __name__ == '__main__':
    scheduler.start()
    app.run(debug=True, port=5000)
