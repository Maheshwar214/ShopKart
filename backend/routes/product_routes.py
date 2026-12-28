from flask import Blueprint, jsonify
from models.product import Product

product_bp = Blueprint("products", __name__)

@product_bp.route("/products", methods=["GET"])
def get_products():
    products = Product.query.all()

    product_list = []

    for product in products:
        product_list.append({
            "id": product.id,
            "name": product.name,
            "description": product.description,
            "price": product.price,
            "image_url": product.image_url,
            "stock": product.stock
        })

    return jsonify(product_list), 200
