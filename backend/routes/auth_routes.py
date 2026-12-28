
from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
from database import db
from models.customer import Customer

auth_bp = Blueprint("auth", __name__)


@auth_bp.route("/register", methods=["POST"])
def register():
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request data"}), 400

    name = data.get("name")
    email = data.get("email")
    password = data.get("password")

    if not all(isinstance(value, str) for value in [name, email, password]):
        return jsonify({"error": "Name, email and password are required"}), 400

    name = name.strip()
    email = email.strip().lower()

    if not name or len(name) > 150:
        return jsonify({"error": "Enter a valid name"}), 400

    if len(email) > 150 or "@" not in email:
        return jsonify({"error": "Enter a valid email address"}), 400

    if len(password) < 8:
        return jsonify({
            "error": "Password must contain at least 8 characters"
        }), 400

    existing_customer = Customer.query.filter_by(email=email).first()

    if existing_customer:
        return jsonify({"error": "Email is already registered"}), 409

    try:
        customer = Customer(
            name=name,
            email=email,
            role="customer"
        )

        customer.set_password(password)

        db.session.add(customer)
        db.session.commit()

        access_token = create_access_token(
            identity=str(customer.id),
            additional_claims={"role": customer.role}
        )

        return jsonify({
            "message": "Registration successful!",
            "access_token": access_token,
            "customer": {
                "id": customer.id,
                "name": customer.name,
                "email": customer.email,
                "role": customer.role
            }
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"error": "Unable to register customer"}), 500


@auth_bp.route("/login", methods=["POST"])
def login():
    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request data"}), 400

    email = data.get("email")
    password = data.get("password")

    if not isinstance(email, str) or not isinstance(password, str):
        return jsonify({"error": "Email and password are required"}), 400

    email = email.strip().lower()

    customer = Customer.query.filter_by(email=email).first()

    if not customer or not customer.check_password(password):
        return jsonify({"error": "Invalid email or password"}), 401

    access_token = create_access_token(
        identity=str(customer.id),
        additional_claims={"role": customer.role}
    )

    return jsonify({
        "message": "Login successful!",
        "access_token": access_token,
        "customer": {
            "id": customer.id,
            "name": customer.name,
            "email": customer.email,
            "role": customer.role
        }
    }), 200

