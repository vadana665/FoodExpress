import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axiosInstance";
import { useCart } from "../context/CartContext";

export default function CartPage() {
  const { restaurantId, restaurantName, items, updateQuantity, removeItem, clearCart, totalAmount } =
    useCart();
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const navigate = useNavigate();

  const handleCheckout = async () => {
    setError("");
    setSuccess("");
    setPlacing(true);
    try {
      const payload = {
        restaurantId,
        items: items.map((i) => ({ menuItemId: i.menuItemId, quantity: i.quantity })),
      };
      await axiosInstance.post("/orders", payload);
      setSuccess("Order placed successfully!");
      clearCart();
      setTimeout(() => navigate("/orders"), 1200);
    } catch (err) {
      setError(err.message || "Failed to place order");
    } finally {
      setPlacing(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="page-container">
        <h1>Your Cart</h1>
        {success && <div className="alert alert-success">{success}</div>}
        <p>Your cart is empty. Go add some tasty items!</p>
      </div>
    );
  }

  return (
    <div className="page-container">
      <h1>Your Cart</h1>
      <p className="muted">Ordering from: <strong>{restaurantName}</strong></p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="cart-list">
        {items.map((item) => (
          <div className="cart-row" key={item.menuItemId}>
            <div className="cart-row-name">{item.name}</div>
            <div className="cart-row-controls">
              <button
                className="btn btn-small"
                onClick={() => updateQuantity(item.menuItemId, item.quantity - 1)}
              >
                -
              </button>
              <span className="qty">{item.quantity}</span>
              <button
                className="btn btn-small"
                onClick={() => updateQuantity(item.menuItemId, item.quantity + 1)}
              >
                +
              </button>
            </div>
            <div className="cart-row-price">${(item.price * item.quantity).toFixed(2)}</div>
            <button className="btn-link danger" onClick={() => removeItem(item.menuItemId)}>
              Remove
            </button>
          </div>
        ))}
      </div>

      <div className="cart-total">
        <span>Total</span>
        <span>${totalAmount.toFixed(2)}</span>
      </div>

      <button className="btn btn-primary btn-block" onClick={handleCheckout} disabled={placing}>
        {placing ? "Placing order..." : "Checkout"}
      </button>
    </div>
  );
}
