
import { useState } from "react";

function Navbar({
  setShowCart,
  cartCount,
  customer,
  onShowLogin,
  onShowOrders,
  onShowAdmin,
  onLogout
}) {
  const [searchText, setSearchText] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();

    const search = searchText.trim();

    if (!search) return;

    setShowCart(false);

    const productsSection = document.getElementById("products");

    if (productsSection) {
      productsSection.scrollIntoView({ behavior: "smooth" });
      window.dispatchEvent(
        new CustomEvent("shopkart-search", {
          detail: search
        })
      );
    }
  };

  return (
    <header className="market-header">

      {/* MAIN HEADER */}
      <div className="market-topbar">

        <button
          className="market-logo"
          onClick={() => {
            setShowCart(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          <span>Shop</span>Kart
          <small>.in</small>
        </button>

        <form className="market-search" onSubmit={handleSearch}>
          <select aria-label="Search category">
            <option>All</option>
            <option>Electronics</option>
            <option>Mobiles</option>
            <option>Fashion</option>
            <option>Home</option>
          </select>

          <input
            type="search"
            placeholder="Search ShopKart products..."
            value={searchText}
            onChange={(event) => setSearchText(event.target.value)}
          />

          <button type="submit" aria-label="Search">
            🔍
          </button>
        </form>

        <div className="market-user-actions">

          <div className="market-account">
            <span className="market-small-text">
              Hello, {customer ? customer.name : "Guest"}
            </span>

            {customer ? (
              <button onClick={onLogout}>
                Sign Out
              </button>
            ) : (
              <button onClick={onShowLogin}>
                Account & Login
              </button>
            )}
          </div>

          {customer && (
            <button
              className="market-orders-link"
              onClick={onShowOrders}
            >
              Returns & Orders
            </button>
          )}

          {customer?.role === "admin" && (
            <button
              className="market-admin-link"
              onClick={onShowAdmin}
            >
              Admin
            </button>
          )}

          <button
            className="market-cart"
            onClick={() => setShowCart(true)}
          >
            <span className="market-cart-icon">🛒</span>
            <span className="market-cart-count">{cartCount}</span>
            <span>Cart</span>
          </button>

        </div>
      </div>

      {/* CATEGORY NAVIGATION */}
      <nav className="market-category-bar">

        <button
          onClick={() => {
            setShowCart(false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        >
          ☰ All
        </button>

        <a href="#products" onClick={() => setShowCart(false)}>
          Today's Deals
        </a>

        <a href="#categories">
          Categories
        </a>

        <a href="#products">
          Best Sellers
        </a>

        <a href="#products">
          Electronics
        </a>

        <a href="#products">
          Fashion
        </a>

        <a href="#products">
          Home & Kitchen
        </a>

        <a href="#products">
          Mobiles
        </a>

      </nav>

    </header>
  );
}

export default Navbar;

