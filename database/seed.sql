-- ============================================================
-- Tasty Treat Express - Seed Data
-- NOTE: All seeded users share the plaintext password: password123
-- (hashes below are valid BCrypt hashes compatible with Spring Security's
-- BCryptPasswordEncoder)
-- ============================================================

USE tasty_treat_express;

-- ------------------------------------------------------------
-- Users
-- id 1, 2 -> Restaurant Owners
-- id 3, 4 -> Customers
-- ------------------------------------------------------------
INSERT INTO users (name, email, password, role) VALUES
('Mario Rossi', 'owner1@tasty.com', '$2b$10$7jC4QJFHWaxYiOXVrAqlKOw3x0MXhytMup.e.IYYJf/nRgzPfEEHq', 'RESTAURANT_OWNER'),
('Sakura Tanaka', 'owner2@tasty.com', '$2b$10$eXqPKx9c0LKJbNlJm7Mdf.LjVIG4Kz47cwaXAOKR1V.RVUsrQu6tK', 'RESTAURANT_OWNER'),
('John Doe', 'customer1@tasty.com', '$2b$10$G8chZTWqqHgLQW3cNPmdxuM5qSF4vrwHdBgPFHkc1P8v1pA91QP0i', 'CUSTOMER'),
('Priya Sharma', 'customer2@tasty.com', '$2b$10$NEYWotb/N0dXRy3REVSxvO45ej4siIe/lrCsgusPxv76DpMTV.lYW', 'CUSTOMER');

-- ------------------------------------------------------------
-- Restaurants
-- id 1 -> owned by owner1 (Mario Rossi)
-- id 2 -> owned by owner2 (Sakura Tanaka)
-- ------------------------------------------------------------
INSERT INTO restaurants (name, description, address, owner_id) VALUES
('Mario''s Pizzeria', 'Authentic wood-fired Italian pizza and pasta.', '12 Rome Street, Little Italy', 1),
('Sakura Sushi House', 'Fresh Japanese sushi, sashimi and ramen.', '88 Cherry Blossom Ave, Downtown', 2);

-- ------------------------------------------------------------
-- Menu Items
-- ------------------------------------------------------------
INSERT INTO menu_items (restaurant_id, name, description, category, price, available) VALUES
(1, 'Margherita Pizza', 'Classic pizza with tomato, mozzarella and basil.', 'Pizza', 9.99, TRUE),
(1, 'Pepperoni Pizza', 'Loaded with spicy pepperoni and mozzarella.', 'Pizza', 11.49, TRUE),
(1, 'Garlic Breadsticks', 'Freshly baked breadsticks with garlic butter.', 'Sides', 4.99, TRUE),
(1, 'Tiramisu', 'Traditional Italian coffee-flavored dessert.', 'Dessert', 6.49, TRUE),
(1, 'Four Cheese Pasta', 'Penne pasta in a rich four-cheese sauce.', 'Pasta', 10.99, FALSE),
(2, 'California Roll', 'Crab, avocado and cucumber roll.', 'Sushi', 8.49, TRUE),
(2, 'Salmon Nigiri', 'Fresh salmon over seasoned rice (6 pcs).', 'Sushi', 9.99, TRUE),
(2, 'Miso Soup', 'Traditional soybean paste soup with tofu.', 'Soup', 3.99, TRUE),
(2, 'Matcha Ice Cream', 'Creamy green tea flavored ice cream.', 'Dessert', 5.49, TRUE),
(2, 'Chicken Ramen', 'Rich chicken broth ramen with soft-boiled egg.', 'Ramen', 12.99, TRUE);

-- ------------------------------------------------------------
-- Sample Order (customer1 orders from Mario's Pizzeria)
-- ------------------------------------------------------------
INSERT INTO orders (customer_id, restaurant_id, status, total_amount) VALUES
(3, 1, 'PREPARING', 21.48);

INSERT INTO order_items (order_id, menu_item_id, item_name, quantity, price) VALUES
(1, 1, 'Margherita Pizza', 1, 9.99),
(1, 3, 'Garlic Breadsticks', 1, 4.99),
(1, 4, 'Tiramisu', 1, 6.49);
