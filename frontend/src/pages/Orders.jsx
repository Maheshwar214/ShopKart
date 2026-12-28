import { useEffect, useState } from "react";
import { getMyOrders } from "../services/api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const response = await getMyOrders();
        setOrders(response.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.msg ||
          err.response?.data?.error ||
          "Unable to load your orders."
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  return (
    <section className="cart-page">
      <h1>My Orders</h1>

      {loading ? (
        <p>Loading your orders...</p>
      ) : error ? (
        <p style={{ color: "red" }}>{error}</p>
      ) : orders.length === 0 ? (
        <div>
          <h3>No orders found.</h3>
          <p>Your orders will appear here after you place an order.</p>
        </div>
      ) : (
        orders.map((order) => (
          <div className="product-card" key={order.order_id}>
            <h2>Order #{order.order_id}</h2>

            <p>
              <strong>Date:</strong>{" "}
              {order.created_at
                ? new Date(order.created_at).toLocaleString("en-IN")
                : "Not available"}
            </p>

            <p>
              <strong>Status:</strong> {order.status}
            </p>

            <p>
              <strong>Payment:</strong> {order.payment_method}
            </p>

            <h3>Items</h3>

            {order.items.map((item, index) => (
              <p key={`${item.product_id}-${index}`}>
                {item.product_name} × {item.quantity}
                {" — ₹"}
                {Number(item.subtotal).toLocaleString("en-IN")}
              </p>
            ))}

            <h3>
              Total: ₹
              {Number(order.total_amount).toLocaleString("en-IN")}
            </h3>
          </div>
        ))
      )}
    </section>
  );
}

export default Orders;
