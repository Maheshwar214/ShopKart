
function Cart({ cartItems, setCartItems, onCheckout }) {
  const updateQuantity = (id, change) => {
    setCartItems((items) =>
      items
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + change }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id) => {
    setCartItems((items) =>
      items.filter((item) => item.id !== id)
    );
  };

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  return (
    <div className="cart-page">
      <h1>Shopping Cart</h1>

      {cartItems.length === 0 ? (
        <p>Your cart is currently empty.</p>
      ) : (
        <>
          {cartItems.map((item) => (
            <div className="cart-item" key={item.id}>
              <h3>{item.name}</h3>

              <p>Price: ₹{item.price.toLocaleString("en-IN")}</p>

              <p>Quantity: {item.quantity}</p>

              <button
                onClick={() => updateQuantity(item.id, -1)}
              >
                -
              </button>

              <button
                onClick={() => updateQuantity(item.id, 1)}
              >
                +
              </button>

              <button onClick={() => removeItem(item.id)}>
                Remove
              </button>

              <p>
                Subtotal: ₹
                {(item.price * item.quantity).toLocaleString("en-IN")}
              </p>
            </div>
          ))}

          <h2>
            Total: ₹{totalPrice.toLocaleString("en-IN")}
          </h2>

          <button onClick={onCheckout}>
            Proceed to Checkout
          </button>
        </>
      )}
    </div>
  );
}

export default Cart;

