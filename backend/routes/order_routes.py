
from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity, get_jwt

from database import db
from models.order import Order, OrderItem
from models.product import Product
from models.customer import Customer

order_bp = Blueprint("orders", __name__)


def admin_required():
    claims = get_jwt()

    if claims.get("role") != "admin":
        return jsonify({
            "error": "Administrator access required"
        }), 403

    return None


@order_bp.route("/orders", methods=["POST"])
@jwt_required()
def create_order():

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request data"}), 400

    customer_id = int(get_jwt_identity())
    customer = db.session.get(Customer, customer_id)

    if customer is None:
        return jsonify({"error": "Customer account not found"}), 404

    required_fields = [
        "customerName", "phone", "address", "city",
        "state", "pincode", "paymentMethod", "items"
    ]

    for field in required_fields:
        if field not in data or data[field] in (None, ""):
            return jsonify({"error": f"{field} is required"}), 400

    if not isinstance(data["items"], list) or not data["items"]:
        return jsonify({"error": "Order must contain products"}), 400

    if not str(data["phone"]).isdigit() or len(str(data["phone"])) != 10:
        return jsonify({"error": "Enter a valid 10-digit phone number"}), 400

    if not str(data["pincode"]).isdigit() or len(str(data["pincode"])) != 6:
        return jsonify({"error": "Enter a valid 6-digit PIN code"}), 400

    allowed_payments = ["Cash on Delivery", "UPI"]

    if data["paymentMethod"] not in allowed_payments:
        return jsonify({"error": "Invalid payment method"}), 400

    try:
        order_items = []
        total_amount = 0

        for item in data["items"]:

            if not isinstance(item, dict):
                return jsonify({"error": "Invalid order item"}), 400

            product_id = item.get("id")
            quantity = item.get("quantity")

            if (
                not isinstance(product_id, int)
                or isinstance(product_id, bool)
                or not isinstance(quantity, int)
                or isinstance(quantity, bool)
                or quantity <= 0
            ):
                return jsonify({"error": "Invalid product or quantity"}), 400

            product = db.session.get(Product, product_id)

            if product is None:
                return jsonify({"error": f"Product {product_id} not found"}), 404

            if product.stock < quantity:
                return jsonify({
                    "error": f"Insufficient stock for {product.name}"
                }), 400

            order_items.append({
                "product": product,
                "quantity": quantity
            })

            total_amount += product.price * quantity

        order = Order(
            customer_id=customer_id,
            customer_name=data["customerName"].strip(),
            phone=str(data["phone"]),
            address=data["address"].strip(),
            city=data["city"].strip(),
            state=data["state"].strip(),
            pincode=str(data["pincode"]),
            payment_method=data["paymentMethod"],
            total_amount=total_amount,
            status="Placed"
        )

        db.session.add(order)
        db.session.flush()

        for entry in order_items:
            product = entry["product"]
            quantity = entry["quantity"]

            db.session.add(OrderItem(
                order_id=order.id,
                product_id=product.id,
                product_name=product.name,
                quantity=quantity,
                price=product.price
            ))

            product.stock -= quantity

        db.session.commit()

        return jsonify({
            "message": "Order placed successfully!",
            "order_id": order.id,
            "customer_id": customer_id,
            "total_amount": total_amount,
            "status": order.status
        }), 201

    except Exception:
        db.session.rollback()
        return jsonify({"error": "Unable to place order"}), 500


@order_bp.route("/orders/my", methods=["GET"])
@jwt_required()
def get_my_orders():

    customer_id = int(get_jwt_identity())

    orders = (
        Order.query
        .filter_by(customer_id=customer_id)
        .order_by(Order.created_at.desc())
        .all()
    )

    order_list = []

    for order in orders:

        items = []

        for item in order.items:
            items.append({
                "product_id": item.product_id,
                "product_name": item.product_name,
                "quantity": item.quantity,
                "price": item.price,
                "subtotal": item.price * item.quantity
            })

        order_list.append({
            "order_id": order.id,
            "customer_id": order.customer_id,
            "customer_name": order.customer_name,
            "total_amount": order.total_amount,
            "status": order.status,
            "payment_method": order.payment_method,
            "created_at": (
                order.created_at.isoformat()
                if order.created_at else None
            ),
            "items": items
        })

    return jsonify({
        "orders": order_list,
        "total_orders": len(order_list)
    }), 200


# ADMIN: GET ALL ORDERS

@order_bp.route("/admin/orders", methods=["GET"])
@jwt_required()
def get_all_orders():

    access_denied = admin_required()

    if access_denied:
        return access_denied

    orders = (
        Order.query
        .order_by(Order.created_at.desc())
        .all()
    )

    order_list = []

    for order in orders:

        items = []

        for item in order.items:
            items.append({
                "product_id": item.product_id,
                "product_name": item.product_name,
                "quantity": item.quantity,
                "price": item.price,
                "subtotal": item.price * item.quantity
            })

        order_list.append({
            "order_id": order.id,
            "customer_id": order.customer_id,
            "customer_name": order.customer_name,
            "phone": order.phone,
            "address": order.address,
            "city": order.city,
            "state": order.state,
            "pincode": order.pincode,
            "payment_method": order.payment_method,
            "total_amount": order.total_amount,
            "status": order.status,
            "created_at": (
                order.created_at.isoformat()
                if order.created_at else None
            ),
            "items": items
        })

    return jsonify({
        "total_orders": len(order_list),
        "orders": order_list
    }), 200


# ADMIN: UPDATE ORDER STATUS

@order_bp.route("/admin/orders/<int:order_id>/status", methods=["PUT"])
@jwt_required()
def update_order_status(order_id):

    access_denied = admin_required()

    if access_denied:
        return access_denied

    data = request.get_json()

    if not isinstance(data, dict):
        return jsonify({"error": "Invalid request data"}), 400

    new_status = data.get("status")

    allowed_statuses = [
        "Placed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled"
    ]

    if new_status not in allowed_statuses:
        return jsonify({
            "error": "Invalid order status",
            "allowed_statuses": allowed_statuses
        }), 400

    order = db.session.get(Order, order_id)

    if order is None:
        return jsonify({"error": "Order not found"}), 404

    order.status = new_status

    try:
        db.session.commit()

        return jsonify({
            "message": "Order status updated successfully",
            "order_id": order.id,
            "status": order.status
        }), 200

    except Exception:
        db.session.rollback()
        return jsonify({
            "error": "Unable to update order status"
        }), 500

