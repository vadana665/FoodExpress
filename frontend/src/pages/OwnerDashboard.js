import React, { useEffect, useState, useCallback } from "react";
import axiosInstance from "../api/axiosInstance";

const STATUS_OPTIONS = ["PENDING", "PREPARING", "OUT_FOR_DELIVERY", "DELIVERED"];

const emptyItemForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  available: true,
};

export default function OwnerDashboard() {
  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("menu");

  const [itemForm, setItemForm] = useState(emptyItemForm);
  const [editingItemId, setEditingItemId] = useState(null);
  const [savingItem, setSavingItem] = useState(false);
  const [itemFormError, setItemFormError] = useState("");

  const [updatingOrderId, setUpdatingOrderId] = useState(null);

  const loadDashboard = useCallback(async () => {
    try {
      const restaurantRes = await axiosInstance.get("/restaurants/my");
      setRestaurant(restaurantRes.data);

      const [menuRes, ordersRes] = await Promise.all([
        axiosInstance.get(`/restaurants/${restaurantRes.data.id}/menu`),
        axiosInstance.get("/orders/owner"),
      ]);
      setMenuItems(menuRes.data);
      setOrders(ordersRes.data);
    } catch (err) {
      setError(err.message || "Failed to load dashboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
    const interval = setInterval(async () => {
      try {
        const ordersRes = await axiosInstance.get("/orders/owner");
        setOrders(ordersRes.data);
      } catch {
        // ignore transient polling errors
      }
    }, 8000);
    return () => clearInterval(interval);
  }, [loadDashboard]);

  const resetForm = () => {
    setItemForm(emptyItemForm);
    setEditingItemId(null);
    setItemFormError("");
  };

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    setItemForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  };

  const handleEditClick = (item) => {
    setEditingItemId(item.id);
    setItemForm({
      name: item.name,
      description: item.description || "",
      category: item.category || "",
      price: item.price,
      available: item.available,
    });
    setItemFormError("");
  };

  const handleSubmitItem = async (e) => {
    e.preventDefault();
    setItemFormError("");
    setSavingItem(true);

    const payload = {
      name: itemForm.name,
      description: itemForm.description,
      category: itemForm.category,
      price: parseFloat(itemForm.price),
      available: !!itemForm.available,
    };

    try {
      if (editingItemId) {
        const res = await axiosInstance.put(`/restaurants/menu/${editingItemId}`, payload);
        setMenuItems((prev) => prev.map((i) => (i.id === editingItemId ? res.data : i)));
      } else {
        const res = await axiosInstance.post(`/restaurants/${restaurant.id}/menu`, payload);
        setMenuItems((prev) => [...prev, res.data]);
      }
      resetForm();
    } catch (err) {
      setItemFormError(err.message || "Failed to save menu item");
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm("Delete this menu item?")) return;
    try {
      await axiosInstance.delete(`/restaurants/menu/${itemId}`);
      setMenuItems((prev) => prev.filter((i) => i.id !== itemId));
    } catch (err) {
      setError(err.message || "Failed to delete menu item");
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    setUpdatingOrderId(orderId);
    try {
      const res = await axiosInstance.put(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) => prev.map((o) => (o.id === orderId ? res.data : o)));
    } catch (err) {
      setError(err.message || "Failed to update order status");
    } finally {
      setUpdatingOrderId(null);
    }
  };

  if (loading) return <div className="page-container">Loading dashboard...</div>;

  if (error && !restaurant) {
    return <div className="page-container alert alert-error">{error}</div>;
  }

  return (
    <div className="page-container">
      <h1>{restaurant?.name}</h1>
      <p className="muted">{restaurant?.description}</p>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tabs">
        <button
          className={`tab ${activeTab === "menu" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("menu")}
        >
          Menu Management
        </button>
        <button
          className={`tab ${activeTab === "orders" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("orders")}
        >
          Orders ({orders.length})
        </button>
      </div>

      {activeTab === "menu" && (
        <div className="dashboard-section">
          <form className="item-form" onSubmit={handleSubmitItem}>
            <h3>{editingItemId ? "Edit Menu Item" : "Add New Menu Item"}</h3>
            {itemFormError && <div className="alert alert-error">{itemFormError}</div>}

            <div className="form-row">
              <input
                name="name"
                placeholder="Item name"
                value={itemForm.name}
                onChange={handleFormChange}
                required
              />
              <input
                name="category"
                placeholder="Category"
                value={itemForm.category}
                onChange={handleFormChange}
              />
            </div>

            <input
              name="description"
              placeholder="Description"
              value={itemForm.description}
              onChange={handleFormChange}
            />

            <div className="form-row">
              <input
                name="price"
                type="number"
                step="0.01"
                min="0"
                placeholder="Price"
                value={itemForm.price}
                onChange={handleFormChange}
                required
              />
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="available"
                  checked={itemForm.available}
                  onChange={handleFormChange}
                />
                Available
              </label>
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary" disabled={savingItem}>
                {savingItem ? "Saving..." : editingItemId ? "Update Item" : "Add Item"}
              </button>
              {editingItemId && (
                <button type="button" className="btn btn-outline" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="menu-manage-list">
            {menuItems.length === 0 && <p>No menu items yet. Add your first one above.</p>}
            {menuItems.map((item) => (
              <div className="menu-item-row" key={item.id}>
                <div>
                  <strong>{item.name}</strong>{" "}
                  {!item.available && <span className="badge badge-muted">Unavailable</span>}
                  <div className="muted small">{item.description}</div>
                  <div className="muted small">{item.category}</div>
                </div>
                <div className="menu-item-actions">
                  <span className="price">${Number(item.price).toFixed(2)}</span>
                  <button className="btn btn-small btn-outline" onClick={() => handleEditClick(item)}>
                    Edit
                  </button>
                  <button
                    className="btn btn-small btn-danger"
                    onClick={() => handleDeleteItem(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === "orders" && (
        <div className="dashboard-section">
          {orders.length === 0 && <p>No orders yet.</p>}
          <div className="order-list">
            {orders.map((order) => (
              <div className="order-card" key={order.id}>
                <div className="order-card-header">
                  <div>
                    <strong>Order #{order.id}</strong>
                    <div className="muted small">Customer: {order.customer?.name}</div>
                  </div>
                  <div className="order-total">${Number(order.totalAmount).toFixed(2)}</div>
                </div>

                <ul className="order-items">
                  {order.items.map((item) => (
                    <li key={item.id}>
                      {item.quantity} x {item.itemName}
                    </li>
                  ))}
                </ul>

                <div className="status-update-row">
                  <label>Status:</label>
                  <select
                    value={order.status}
                    disabled={updatingOrderId === order.id}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                  >
                    {STATUS_OPTIONS.map((status) => (
                      <option key={status} value={status}>
                        {status.replace(/_/g, " ")}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
