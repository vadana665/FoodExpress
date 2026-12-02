import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function Navbar() {
  const { isAuthenticated, user, role, logout } = useAuth();
  const { totalCount } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link to="/" className="brand">
        🍔 Tasty Treat Express
      </Link>

      <div className="nav-links">
        <Link to="/">Restaurants</Link>

        {isAuthenticated && role === "CUSTOMER" && (
          <>
            <Link to="/cart">Cart ({totalCount})</Link>
            <Link to="/orders">My Orders</Link>
          </>
        )}

        {isAuthenticated && role === "RESTAURANT_OWNER" && (
          <Link to="/dashboard">Owner Dashboard</Link>
        )}

        {isAuthenticated ? (
          <>
            <span className="nav-user">Hi, {user?.name}</span>
            <button className="btn-link" onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
}
