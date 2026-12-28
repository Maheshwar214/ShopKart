
import { useState } from "react";
import { loginCustomer } from "../services/api";

function Login({ onLogin, onShowRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await loginCustomer({ email, password });

      localStorage.setItem("shopkart-token", response.access_token);
      localStorage.setItem(
        "shopkart-customer",
        JSON.stringify(response.customer)
      );

      onLogin(response.customer);
    } catch (error) {
      setError(
        error.response?.data?.error || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="checkout-page">
      <h1>Customer Login</h1>

      <form onSubmit={handleSubmit}>
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        {error && <p style={{ color: "red" }}>{error}</p>}

        <button type="submit" disabled={loading}>
          {loading ? "Logging in..." : "Login"}
        </button>

        <p>
          Don't have an account?{" "}
          <button type="button" onClick={onShowRegister}>
            Register Here
          </button>
        </p>
      </form>
    </section>
  );
}

export default Login;

