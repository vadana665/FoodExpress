import React, { useEffect, useState, useCallback } from "react";
import axiosInstance from "../api/axiosInstance";

const STATUS_STEPS = ["PENDING", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

const STATUS_LABELS = {
  PENDING: "Pending",
  PREPARING: "Preparing",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
};

export default function OrderTracker() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      const response = await axiosInstance.get("/orders");
      setOrders(response.data);
    } catch (err) {
      setError(err.message || "Failed to load orders");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
    // Poll every 8 seconds so status updates made by the owner show up live.
    const interval = setInterval(fetchOrders, 8000);
    return () => clearInterval(interval);
  }, [fetchOrders]);

  if (loading) return <div className="page-container">Loading your orders...</div>;
  if (error) return <div className="page-container alert alert-error">{error}</div>;

  return (
    <div className="page-container">
      <h1>My Orders</h1>

      {orders.length === 0 && <p>You haven't placed any orders yet.</p>}

      <div className="order-list">
        {orders.map((order) => {
          const stepIndex = STATUS_STEPS.indexOf(order.status);
          return (
            <div className="order-card" key={order.id}>
              <div className="order-card-header">
                <div>
                  <strong>Order #{order.id}</strong>
                  <div className="muted small">{order.restaurant?.name}</div>
                </div>
                <div className="order-total">${Number(order.totalAmount).toFixed(2)}</div>
              </div>

              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.id}>
                    {item.quantity} x {item.itemName} (${Number(item.price).toFixed(2)} each)
                  </li>
                ))}
              </ul>

              <div className="status-tracker">
                {STATUS_STEPS.map((step, idx) => (
                  <div
                    key={step}
                    className={`status-step ${idx <= stepIndex ? "status-step-active" : ""}`}
                  >
                    <div className="status-dot" />
                    <span>{STATUS_LABELS[step]}</span>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
