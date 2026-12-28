
import { useEffect, useState } from "react";

import Navbar from "./components/Navbar";
import ProductCard from "./components/ProductCard";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Orders from "./pages/Orders";
import AdminDashboard from "./pages/AdminDashboard";

import {
  getProducts,
  checkBackend,
  placeOrder
} from "./services/api";

function App() {
  const [products, setProducts] = useState([]);

  const [cartItems, setCartItems] = useState(() => {
    try {
      const savedCart = localStorage.getItem("shopkart-cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  const [customer, setCustomer] = useState(() => {
    try {
      const savedCustomer = localStorage.getItem("shopkart-customer");
      return savedCustomer ? JSON.parse(savedCustomer) : null;
    } catch {
      return null;
    }
  });

  const [showCart, setShowCart] = useState(false);
  const [showCheckout, setShowCheckout] = useState(false);
  const [showOrders, setShowOrders] = useState(false);
  const [showAdmin, setShowAdmin] = useState(false);

  const [authView, setAuthView] = useState(null);
  const [orderConfirmation, setOrderConfirmation] = useState(null);

  const [backendStatus, setBackendStatus] = useState("Checking...");
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const response = await checkBackend();
        setBackendStatus(response.message || "Connected");
      } catch {
        setBackendStatus("Backend not connected");
      }
    };

    const loadProducts = async () => {
      try {
        const data = await getProducts();
        setProducts(data);
      } catch (error) {
        console.error("Error loading products:", error);
      } finally {
        setLoading(false);
      }
    };

    checkConnection();
    loadProducts();
  }, []);

  useEffect(() => {
    localStorage.setItem("shopkart-cart", JSON.stringify(cartItems));
  }, [cartItems]);

  // Receive searches from the Navbar
  useEffect(() => {
    const handleSearch = (event) => {
      setSearchTerm(event.detail || "");
    };

    window.addEventListener("shopkart-search", handleSearch);

    return () => {
      window.removeEventListener("shopkart-search", handleSearch);
    };
  }, []);

  const addToCart = (product) => {
    setOrderConfirmation(null);

    setCartItems((previousItems) => {
      const existingItem = previousItems.find(
        (item) => item.id === product.id
      );

      if (existingItem) {
        return previousItems.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }

      return [...previousItems, { ...product, quantity: 1 }];
    });
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  const filteredProducts = products.filter((product) => {
    const search = searchTerm.toLowerCase();

    return (
      product.name?.toLowerCase().includes(search) ||
      product.description?.toLowerCase().includes(search)
    );
  });

  const handleLogin = (customerData) => {
    setCustomer(customerData);
    setAuthView(null);
    setShowCart(false);
    setShowOrders(false);
    setShowAdmin(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("shopkart-token");
    localStorage.removeItem("shopkart-customer");

    setCustomer(null);
    setAuthView(null);
    setShowCart(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowAdmin(false);

    alert("You have been logged out successfully.");
  };

  const handlePlaceOrder = async (customerDetails) => {
    try {
      if (cartItems.length === 0) {
        alert("Your cart is empty.");
        return;
      }

      const orderData = {
        ...customerDetails,
        items: cartItems.map((item) => ({
          id: item.id,
          quantity: item.quantity
        }))
      };

      const response = await placeOrder(orderData);

      setOrderConfirmation(response);
      setCartItems([]);
      setShowCart(false);
      setShowCheckout(false);
      setShowOrders(false);
      setShowAdmin(false);

      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (error) {
      console.error("Order placement failed:", error);

      const message =
        error.response?.data?.error ||
        error.response?.data?.msg ||
        "Unable to place your order. Please try again.";

      alert(message);
    }
  };

  const openProducts = () => {
    setShowCart(false);
    setShowCheckout(false);
    setShowOrders(false);
    setShowAdmin(false);
    setAuthView(null);
    setOrderConfirmation(null);

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth"
    });
  };

  return (
    <div className="shopkart-app">

      <Navbar
        setShowCart={(value) => {
          setShowCart(value);
          setShowCheckout(false);
          setShowOrders(false);
          setShowAdmin(false);
          setAuthView(null);
          setOrderConfirmation(null);
        }}
        cartCount={cartCount}
        customer={customer}
        onShowLogin={() => {
          setAuthView("login");
          setShowCart(false);
          setShowCheckout(false);
          setShowOrders(false);
          setShowAdmin(false);
        }}
        onShowOrders={() => {
          setShowOrders(true);
          setShowCart(false);
          setShowCheckout(false);
          setShowAdmin(false);
          setAuthView(null);
          setOrderConfirmation(null);
        }}
        onShowAdmin={() => {
          setShowAdmin(true);
          setShowOrders(false);
          setShowCart(false);
          setShowCheckout(false);
          setAuthView(null);
          setOrderConfirmation(null);
        }}
        onLogout={handleLogout}
      />

      {orderConfirmation ? (
        <section className="cart-page">
          <h1>Order Placed Successfully!</h1>
          <h2>Order ID: #{orderConfirmation.order_id}</h2>
          <p>{orderConfirmation.message}</p>
          <p>
            Total Amount: ₹
            {Number(orderConfirmation.total_amount).toLocaleString("en-IN")}
          </p>
          <p>Order Status: {orderConfirmation.status}</p>
          <button onClick={() => setOrderConfirmation(null)}>
            Continue Shopping
          </button>
        </section>
      ) : authView === "login" ? (
        <Login
          onLogin={handleLogin}
          onShowRegister={() => setAuthView("register")}
        />
      ) : authView === "register" ? (
        <Register
          onRegister={handleLogin}
          onShowLogin={() => setAuthView("login")}
        />
      ) : showCheckout ? (
        <Checkout
          cartItems={cartItems}
          onBack={() => setShowCheckout(false)}
          onPlaceOrder={handlePlaceOrder}
        />
      ) : showCart ? (
        <Cart
          cartItems={cartItems}
          setCartItems={setCartItems}
          onCheckout={() => setShowCheckout(true)}
        />
      ) : showOrders ? (
        <Orders />
      ) : showAdmin ? (
        customer?.role === "admin" ? (
          <AdminDashboard />
        ) : (
          <section className="cart-page">
            <h1>Access Denied</h1>
            <p>Administrator access is required.</p>
          </section>
        )
      ) : (
        <main className="marketplace">

          {/* PROMOTIONAL BANNER */}
          <section className="market-hero">
            <div className="market-hero-content">
              <span className="hero-tag">WELCOME TO SHOPKART</span>
              <h1>Big Shopping Days Are Here!</h1>
              <p>
                Discover amazing products, exciting deals and
                everyday essentials at great prices.
              </p>
              <button onClick={openProducts}>
                Explore Products →
              </button>
            </div>

            <div className="hero-decoration">
              <span>🛍️</span>
              <span>🎁</span>
              <span>⚡</span>
            </div>
          </section>

          {/* SHOP BY CATEGORY */}
          <section className="category-section" id="categories">
            <div className="section-heading">
              <div>
                <h2>Shop by Category</h2>
                <p>Find what you need, all in one place.</p>
              </div>
            </div>

            <div className="category-grid">
              <button onClick={openProducts} className="category-card">
                <span>📱</span>
                <strong>Mobiles</strong>
              </button>

              <button onClick={openProducts} className="category-card">
                <span>💻</span>
                <strong>Electronics</strong>
              </button>

              <button onClick={openProducts} className="category-card">
                <span>👕</span>
                <strong>Fashion</strong>
              </button>

              <button onClick={openProducts} className="category-card">
                <span>🏠</span>
                <strong>Home & Kitchen</strong>
              </button>

              <button onClick={openProducts} className="category-card">
                <span>⌚</span>
                <strong>Accessories</strong>
              </button>

              <button onClick={openProducts} className="category-card">
                <span>🎧</span>
                <strong>Gadgets</strong>
              </button>
            </div>
          </section>

          {/* PRODUCTS */}
          <section className="products-section" id="products">

            <div className="section-heading">
              <div>
                <h2>
                  {searchTerm ? "Search Results" : "Today's Deals"}
                </h2>
                <p>
                  {searchTerm
                    ? `Products matching "${searchTerm}"`
                    : "Discover great products at great prices."}
                </p>
              </div>

              {searchTerm && (
                <button
                  className="clear-search"
                  onClick={() => setSearchTerm("")}
                >
                  Clear Search ✕
                </button>
              )}
            </div>

            {loading ? (
              <p>Loading products...</p>
            ) : filteredProducts.length > 0 ? (
              <div className="products-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    addToCart={addToCart}
                  />
                ))}
              </div>
            ) : (
              <div className="no-products">
                <span>🔍</span>
                <h3>No products found</h3>
                <p>Try searching with another product name.</p>
                <button onClick={() => setSearchTerm("")}>
                  View All Products
                </button>
              </div>
            )}
          </section>

          {/* BOTTOM PROMOTIONAL STRIP */}
          <section className="market-promo-strip">
            <div>
              <span>🚚</span>
              <strong>Convenient Shopping</strong>
              <p>Shop from the comfort of your home.</p>
            </div>

            <div>
              <span>🔒</span>
              <strong>Secure Shopping</strong>
              <p>Your shopping experience matters.</p>
            </div>

            <div>
              <span>⭐</span>
              <strong>Great Selection</strong>
              <p>Explore products for everyday needs.</p>
            </div>
          </section>

        </main>
      )}

      <footer className="footer">
        <p>© 2026 ShopKart. All rights reserved.</p>
        <p>Backend Status: {backendStatus}</p>
      </footer>

    </div>
  );
}

export default App;

