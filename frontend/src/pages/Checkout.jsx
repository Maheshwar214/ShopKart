	
import { useState } from "react";

function Checkout({ cartItems, onBack, onPlaceOrder }) {
  const [formData, setFormData] = useState({
    customerName: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "Cash on Delivery"
  });

  const totalPrice = cartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    onPlaceOrder(formData);
  };

  return (
    <div className="checkout-page">
      <h1>Checkout</h1>

      <form onSubmit={handleSubmit}>
        <h2>Delivery Details</h2>

        <input
          type="text"
          name="customerName"
          placeholder="Customer Name"
          value={formData.customerName}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="phone"
          placeholder="Mobile Number"
          value={formData.phone}
          onChange={handleChange}
          pattern="[0-9]{10}"
          title="Enter a 10-digit mobile number"
          required
        />

        <textarea
          name="address"
          placeholder="Full Delivery Address"
          value={formData.address}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="city"
          placeholder="City"
          value={formData.city}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="state"
          placeholder="State"
          value={formData.state}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="pincode"
          placeholder="PIN Code"
          value={formData.pincode}
          onChange={handleChange}
          pattern="[0-9]{6}"
          title="Enter a 6-digit PIN code"
          required
        />

        <h2>Payment Method</h2>

        <select
          name="paymentMethod"
          value={formData.paymentMethod}
          onChange={handleChange}
        >
          <option value="Cash on Delivery">
            Cash on Delivery
          </option>

          <option value="UPI">
            UPI
          </option>
        </select>

        <h2>Order Summary</h2>

        {cartItems.map((item) => (
          <p key={item.id}>
            {item.name} × {item.quantity}
            {" - ₹"}
            {(item.price * item.quantity).toLocaleString("en-IN")}
          </p>
        ))}

        <h2>
          Total Amount: ₹{totalPrice.toLocaleString("en-IN")}
        </h2>

        <button type="submit">
          Place Order
        </button>

        <button type="button" onClick={onBack}>
          Back to Cart
        </button>
      </form>
    </div>
  );
}

export default Checkout;

