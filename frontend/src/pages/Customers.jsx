
import { useEffect, useState } from "react";
import { getAllCustomers } from "../services/api";

function Customers() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadCustomers = async () => {
      try {
        const data = await getAllCustomers();
        setCustomers(data.customers || []);
      } catch (err) {
        setError(
          err.response?.data?.error ||
          err.response?.data?.msg ||
          "Unable to load customers."
        );
      } finally {
        setLoading(false);
      }
    };

    loadCustomers();
  }, []);

  if (loading) {
    return (
      <section className="customers-page">
        <h1>Customer Management</h1>
        <p>Loading customers...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section className="customers-page">
        <h1>Customer Management</h1>
        <p className="customers-error">{error}</p>
      </section>
    );
  }

  return (
    <section className="customers-page">
      <div className="customers-header">
        <div>
          <h1>Customer Management</h1>
          <p>View and manage registered ShopKart accounts.</p>
        </div>

        <div className="customers-count">
          Total Accounts: {customers.length}
        </div>
      </div>

      {customers.length === 0 ? (
        <p>No customers registered yet.</p>
      ) : (
        <div className="customers-table-wrapper">
          <table className="customers-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th>Registration Date</th>
              </tr>
            </thead>

            <tbody>
              {customers.map((customer) => (
                <tr key={customer.id}>
                  <td>{customer.id}</td>
                  <td>{customer.name}</td>
                  <td>{customer.email}</td>
                  <td>
                    <span
                      className={`customer-role ${
                        customer.role === "admin"
                          ? "admin-role"
                          : "normal-role"
                      }`}
                    >
                      {customer.role}
                    </span>
                  </td>
                  <td>
                    {customer.created_at
                      ? new Date(customer.created_at).toLocaleDateString(
                          "en-IN"
                        )
                      : "N/A"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default Customers;

