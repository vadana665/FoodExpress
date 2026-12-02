import React, { createContext, useContext, useMemo, useState, useCallback } from "react";

const CartContext = createContext(null);

// Cart shape: { restaurantId, restaurantName, items: [{ menuItemId, name, price, quantity }] }

export function CartProvider({ children }) {
  const [restaurantId, setRestaurantId] = useState(null);
  const [restaurantName, setRestaurantName] = useState(null);
  const [items, setItems] = useState([]);

  const addItem = useCallback((menuItem, restaurant) => {
    setRestaurantId((prevId) => {
      // Starting a cart from a different restaurant clears the previous cart
      if (prevId !== null && prevId !== restaurant.id) {
        setItems([{ menuItemId: menuItem.id, name: menuItem.name, price: menuItem.price, quantity: 1 }]);
        setRestaurantName(restaurant.name);
        return restaurant.id;
      }
      setRestaurantName(restaurant.name);
      setItems((prevItems) => {
        const existing = prevItems.find((i) => i.menuItemId === menuItem.id);
        if (existing) {
          return prevItems.map((i) =>
            i.menuItemId === menuItem.id ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [...prevItems, { menuItemId: menuItem.id, name: menuItem.name, price: menuItem.price, quantity: 1 }];
      });
      return restaurant.id;
    });
  }, []);

  const updateQuantity = useCallback((menuItemId, quantity) => {
    if (quantity <= 0) {
      setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
      return;
    }
    setItems((prev) => prev.map((i) => (i.menuItemId === menuItemId ? { ...i, quantity } : i)));
  }, []);

  const removeItem = useCallback((menuItemId) => {
    setItems((prev) => prev.filter((i) => i.menuItemId !== menuItemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setRestaurantId(null);
    setRestaurantName(null);
  }, []);

  const totalAmount = useMemo(
    () => items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    [items]
  );

  const totalCount = useMemo(() => items.reduce((sum, i) => sum + i.quantity, 0), [items]);

  const value = {
    restaurantId,
    restaurantName,
    items,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    totalAmount,
    totalCount,
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}
