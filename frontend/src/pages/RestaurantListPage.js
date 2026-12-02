import React, { useEffect, useState } from "react";
import axiosInstance from "../api/axiosInstance";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";

export default function RestaurantListPage() {
  const [restaurants, setRestaurants] = useState([]);
  const [menusByRestaurant, setMenusByRestaurant] = useState({});
  const [expandedId, setExpandedId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [addedFeedback, setAddedFeedback] = useState(null);

  const { isAuthenticated, role } = useAuth();
  const { addItem } = useCart();

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const response = await axiosInstance.get("/restaurants");
        setRestaurants(response.data);
      } catch (err) {
        setError(err.message || "Failed to load restaurants");
      } finally {
        setLoading(false);
      }
    };
    fetchRestaurants();
  }, []);

  const toggleMenu = async (restaurant) => {
    if (expandedId === restaurant.id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(restaurant.id);

    if (!menusByRestaurant[restaurant.id]) {
      try {
        const response = await axiosInstance.get(`/restaurants/${restaurant.id}/menu`);
        setMenusByRestaurant((prev) => ({ ...prev, [restaurant.id]: response.data }));
      } catch (err) {
        setError(err.message || "Failed to load menu");
      }
    }
  };

  const handleAddToCart = (menuItem, restaurant) => {
    addItem(menuItem, restaurant);
    setAddedFeedback(`${menuItem.name} added to cart!`);
    setTimeout(() => setAddedFeedback(null), 1500);
  };

  if (loading) return <div className="page-container">Loading restaurants...</div>;
  if (error) return <div className="page-container alert alert-error">{error}</div>;

  return (
    <div className="page-container">
      <h1>Restaurants</h1>
      {addedFeedback && <div className="toast">{addedFeedback}</div>}

      {restaurants.length === 0 && <p>No restaurants available yet.</p>}

      <div className="restaurant-grid">
        {restaurants.map((restaurant) => (
          <div className="restaurant-card" key={restaurant.id}>
            <h3>{restaurant.name}</h3>
            <p className="muted">{restaurant.description}</p>
            <p className="muted small">{restaurant.address}</p>

            <button className="btn btn-outline" onClick={() => toggleMenu(restaurant)}>
              {expandedId === restaurant.id ? "Hide Menu" : "View Menu"}
            </button>

            {expandedId === restaurant.id && (
              <div className="menu-list">
                {!menusByRestaurant[restaurant.id] && <p>Loading menu...</p>}
                {menusByRestaurant[restaurant.id]?.length === 0 && <p>No menu items yet.</p>}
                {menusByRestaurant[restaurant.id]?.map((item) => (
                  <div className="menu-item-row" key={item.id}>
                    <div>
                      <strong>{item.name}</strong>{" "}
                      {!item.available && <span className="badge badge-muted">Unavailable</span>}
                      <div className="muted small">{item.description}</div>
                      <div className="muted small">{item.category}</div>
                    </div>
                    <div className="menu-item-actions">
                      <span className="price">${Number(item.price).toFixed(2)}</span>
                      {isAuthenticated && role === "CUSTOMER" && item.available && (
                        <button
                          className="btn btn-small btn-primary"
                          onClick={() => handleAddToCart(item, restaurant)}
                        >
                          Add
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
