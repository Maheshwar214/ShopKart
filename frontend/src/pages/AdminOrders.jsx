
import { useEffect, useState } from "react";
import {
  getAllOrders,
  updateOrderStatus
} from "../services/api";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const statuses = [
    "Placed",
    "Processing",
    "Shipped",
    "Delivered",
    "Cancelled"
  ];

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const data = await getAllOrders();
        setOrders(data.orders || []);
      } catch (err) {
        setError(
          err.response?.data?.error ||
          err.response?.data?.msg ||
          "Unable to load orders."
        );
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      setUpdatingId(orderId);
      setError("");

      await updateOrderStatus(orderId, newStatus);

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order.order_id === orderId
            ? { ...order, status: newStatus }
            : order
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.error ||
        err.response?.data?.msg ||
        "Unable to update order status."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) {
    return (
      <section className="admin-orders-page">
        <h1>Order Management</h1>
        <p>Loading orders...</p>
      </section>
    );
  }

  return (
    <section className="admin-orders-page">
      <div className="admin-orders-header">
        <div>
          <h1>Order Management</h1>
          <p>View customer orders and manage their status.</p>
        </div>

        <div className="orders-count">
          Total Orders: {orders.length}
        </div>
      </div>

      {error && (
        <p className="admin-orders-error">{error}</p>
      )}

      {orders.length === 0 ? (
        <p>No orders found.</p>
      ) : (
        <div className="admin-orders-list">
          {orders.map((order) => (
            <div className="admin-order-card" key={order.order_id}>
              <div className="admin-order-header">
                <div>
                  <h2>Order #{order.order_id}</h2>

                  <p>
                    Placed:{" "}
                    {order.created_at
                      ? new Date(order.created_at).toLocaleString("en-IN")
                      : "N/A"}
                  </p>
                </div>

                <div className="admin-order-total">
                  ₹{Number(order.total_amount).toLocaleString("en-IN")}
                </div>
              </div>

              <div className="admin-order-customer">
                <h3>Customer Details</h3>
                <p><strong>Name:</strong> {order.customer_name}</p>
                <p><strong>Phone:</strong> {order.phone}</p>
                <p>
                  <strong>Address:</strong>{" "}
                  {order.address}, {order.city}, {order.state} - {order.pincode}
                </p>
                <p>
                  <strong>Payment:</strong> {order.payment_method}
                </p>
              </div>

              <div className="admin-order-items">
                <h3>Ordered Products</h3>

                <div className="admin-order-table-wrapper">
                  <table className="admin-order-table">
                    <thead>
                      <tr>
                        <th>Product</th>
                        <th>Quantity</th>
                        <th>Price</th>
                        <th>Subtotal</th>
                      </tr>
                    </thead>

                    <tbody>
                      {order.items?.map((item, index) => (
                        <tr
                          key={`${order.order_id}-${item.product_id}-${index}`}
                        >
                          <td>{item.product_name}</td>
                          <td>{item.quantity}</td>
                          <td>
                            ₹{Number(item.price).toLocaleString("en-IN")}
                          </td>
                          <td>
                            ₹{Number(item.subtotal).toLocaleString("en-IN")}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="admin-order-status">
                <label htmlFor={`status-${order.order_id}`}>
                  Order Status:
                </label>

                <select
                  id={`status-${order.order_id}`}
                  value={order.status}
                  disabled={updatingId === order.order_id}
                  onChange={(event) =>
                    handleStatusChange(
                      order.order_id,
                      event.target.value
                    )
                  }
                >
                  {statuses.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>

                {updatingId === order.order_id && (
                  <span>Updating...</span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

export default AdminOrders;

