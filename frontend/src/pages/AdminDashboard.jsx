
import { useEffect, useState } from "react";
import { getAdminDashboard } from "../services/api";
import Customers from "./Customers";
import AdminOrders from "./AdminOrders";

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showCustomers, setShowCustomers] = useState(false);
  const [showOrders, setShowOrders] = useState(false);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const data = await getAdminDashboard();
        setStats(data);
      } catch (err) {
        setError(
          err.response?.data?.error ||
          err.response?.data?.msg ||
          "Unable to load admin dashboard."
        );
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  if (showCustomers || showOrders) {
    return (
      <section>
        <div className="admin-actions">
          <button
            className="admin-action-button"
            onClick={() => {
              setShowCustomers(false);
              setShowOrders(false);
            }}
          >
            ← Back to Dashboard
          </button>
        </div>

        {showCustomers && <Customers />}
        {showOrders && <AdminOrders />}
      </section>
    );
  }

  if (loading) {
    return (
      <section className="admin-dashboard">
        <h1>Admin Dashboard</h1>
        <p>Loading dashboard statistics...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="admin-dashboard">
        <h1>Admin Dashboard</h1>
        <p style={{ color: "red" }}>{error}</p>
      </section>
    );
  }

  const cards = [
    {
      title: "Total Customers",
      value: stats.total_customers,
      icon: "👥"
    },
    {
      title: "Total Products",
      value: stats.total_products,
      icon: "📦"
    },
    {
      title: "Total Orders",
      value: stats.total_orders,
      icon: "🛒"
    },
    {
      title: "Total Revenue",
      value: `₹${Number(stats.total_revenue).toLocaleString("en-IN")}`,
      icon: "💰"
    }
  ];

  return (
    <section className="admin-dashboard">
      <h1>ShopKart Admin Dashboard</h1>
      <p>Welcome to the administration panel.</p>

      <div className="admin-stats-grid">
        {cards.map((card) => (
          <div className="admin-stat-card" key={card.title}>
            <div className="admin-stat-icon">{card.icon}</div>
            <h3>{card.title}</h3>
            <h2>{card.value}</h2>
          </div>
        ))}
      </div>

      <div className="admin-actions">
        <button
          className="admin-action-button"
          onClick={() => setShowCustomers(true)}
        >
          Manage Customers
        </button>

        <button
          className="admin-action-button"
          onClick={() => setShowOrders(true)}
        >
          Manage Orders
        </button>
      </div>
    </section>
  );
}

export default AdminDashboard;

