
from flask import Flask, jsonify
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database import db

# Import database models
from models.product import Product
from models.order import Order, OrderItem
from models.customer import Customer

# Import API routes
from routes.product_routes import product_bp
from routes.order_routes import order_bp
from routes.auth_routes import auth_bp
from routes.admin_routes import admin_bp

app = Flask(__name__)

app.config.from_object(Config)

CORS(app)

# Initialize database and JWT authentication
db.init_app(app)
jwt = JWTManager(app)

# Register API routes
app.register_blueprint(product_bp, url_prefix="/api")
app.register_blueprint(order_bp, url_prefix="/api")
app.register_blueprint(auth_bp, url_prefix="/api/auth")
app.register_blueprint(admin_bp, url_prefix="/api")

@app.route("/api/health", methods=["GET"])
def health_check():
    return jsonify({
        "status": "success",
        "message": "ShopKart backend is running!"
    })


with app.app_context():
    db.create_all()


if __name__ == "__main__":
    app.run(host="0.0.0.0", debug=True, port=5000)

