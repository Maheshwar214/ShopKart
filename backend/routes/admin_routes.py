
from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required, get_jwt

from database import db
from models.customer import Customer
from models.product import Product
from models.order import Order

admin_bp = Blueprint("admin", __name__)


def admin_required():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({
            "error": "Administrator access required"
        }), 403

    return None


@admin_bp.route("/admin/dashboard", methods=["GET"])
@jwt_required()
def dashboard_overview():
    access_denied = admin_required()

    if access_denied:
        return access_denied

    total_customers = Customer.query.filter_by(
        role="customer"
    ).count()

    total_products = Product.query.count()
    total_orders = Order.query.count()

    total_revenue = db.session.query(
        db.func.coalesce(db.func.sum(Order.total_amount), 0)
    ).scalar()

    return jsonify({
        "total_customers": total_customers,
        "total_products": total_products,
        "total_orders": total_orders,
        "total_revenue": float(total_revenue)
    }), 200


@admin_bp.route("/admin/customers", methods=["GET"])
@jwt_required()
def get_all_customers():
    access_denied = admin_required()

    if access_denied:
        return access_denied

    customers = Customer.query.order_by(
        Customer.created_at.desc()
    ).all()

    customer_list = []

    for customer in customers:
        customer_list.append({
            "id": customer.id,
            "name": customer.name,
            "email": customer.email,
            "role": customer.role,
            "created_at": (
                customer.created_at.isoformat()
                if customer.created_at else None
            )
        })

    return jsonify({
        "total": len(customer_list),
        "customers": customer_list
    }), 200

