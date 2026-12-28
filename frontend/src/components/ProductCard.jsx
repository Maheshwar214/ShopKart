
function ProductCard({ product, addToCart }) {
  return (
    <div className="product-card">

      <div className="product-image">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            onError={(event) => {
              event.currentTarget.style.display = "none";
            }}
          />
        ) : (
          <span className="product-image-placeholder">
            🛍️
          </span>
        )}
      </div>

      <h3>{product.name}</h3>

      <p>{product.description}</p>

      <div className="product-price">
        ₹{Number(product.price).toLocaleString("en-IN")}
      </div>

      <p className="product-stock">
        {product.stock > 0
          ? `In Stock: ${product.stock}`
          : "Currently Unavailable"}
      </p>

      <button
        onClick={() => addToCart(product)}
        disabled={product.stock <= 0}
      >
        {product.stock > 0 ? "Add to Cart" : "Out of Stock"}
      </button>

    </div>
  );
}

export default ProductCard;

