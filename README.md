# 🍔 Tasty Treat Express

A minimal, fully functional food ordering system MVP.

- **Frontend:** React.js (Hooks, Context API, Axios, React Router v6)
- **Backend:** Spring Boot 3 (Java 17, Spring Data JPA, Spring Security 6, JWT via `jjwt`)
- **Database:** MySQL 8.x

---

## Project Structure

```
tasty-treat-express/
├── database/
│   ├── schema.sql        # DDL: tables + FK constraints
│   └── seed.sql           # Sample data (customers, owners, restaurants, menu items)
├── backend/                # Spring Boot 3 application
│   └── src/main/java/com/tastytreat/express/...
└── frontend/                # React application
    └── src/...
```

---

## 1. Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ |
| Maven | 3.9+ (or use the included `./mvnw` wrapper) |
| Node.js | 18+ |
| npm | 9+ |
| MySQL | 8.x |

---

## 2. Database Setup

1. Start MySQL and log in as a user with permission to create databases:

   ```bash
   mysql -u root -p
   ```

2. Run the schema script (creates the `tasty_treat_express` database and all tables):

   ```bash
   mysql -u root -p < database/schema.sql
   ```

3. Load the sample seed data:

   ```bash
   mysql -u root -p tasty_treat_express < database/seed.sql
   ```

4. Verify:

   ```sql
   USE tasty_treat_express;
   SHOW TABLES;
   SELECT id, name, email, role FROM users;
   ```

### Demo accounts (all use password: `password123`)

| Role | Email |
|------|-------|
| Restaurant Owner | owner1@tasty.com (Mario's Pizzeria) |
| Restaurant Owner | owner2@tasty.com (Sakura Sushi House) |
| Customer | customer1@tasty.com |
| Customer | customer2@tasty.com |

---

## 3. Backend Setup (Spring Boot)

1. Open `backend/src/main/resources/application.properties` and update the MySQL
   credentials if they differ from the defaults (`root` / `root`):

   ```properties
   spring.datasource.username=root
   spring.datasource.password=root
   ```

2. From the `backend/` directory, run:

   ```bash
   cd backend
   ./mvnw spring-boot:run
   ```

   > On Windows use `mvnw.cmd spring-boot:run`. If you don't have internet
   > access to bootstrap the Maven Wrapper, install Maven locally and run
   > `mvn spring-boot:run` instead — both work identically.

3. The API will start on **http://localhost:8080**. Confirm it's running:

   ```bash
   curl http://localhost:8080/api/restaurants
   ```

### Key backend configuration

- JWT secret & expiry: `app.jwt.secret`, `app.jwt.expiration-ms` in `application.properties`
- CORS allowed origin: `app.cors.allowed-origin` (defaults to `http://localhost:3000`)
- `spring.jpa.hibernate.ddl-auto=validate` — the schema is created by `schema.sql`,
  not by Hibernate. If you'd rather let Hibernate generate the schema automatically,
  change this to `update` and skip step 2 of the database setup.

### API Overview

| Method | Endpoint | Access | Description |
|--------|----------|--------|--------------|
| POST | `/api/auth/register` | Public | Register as CUSTOMER or RESTAURANT_OWNER |
| POST | `/api/auth/login` | Public | Log in, returns JWT |
| GET | `/api/restaurants` | Public | List all restaurants |
| GET | `/api/restaurants/{id}/menu` | Public | List menu items for a restaurant |
| GET | `/api/restaurants/my` | Owner | Get the logged-in owner's restaurant |
| POST | `/api/restaurants/{id}/menu` | Owner | Create a menu item |
| PUT | `/api/restaurants/menu/{itemId}` | Owner | Update a menu item |
| DELETE | `/api/restaurants/menu/{itemId}` | Owner | Delete a menu item |
| POST | `/api/orders` | Customer | Place an order |
| GET | `/api/orders` | Customer | View own order history |
| GET | `/api/orders/owner` | Owner | View orders placed at their restaurant |
| PUT | `/api/orders/{id}/status` | Owner | Update an order's status |

All authenticated requests must include:

```
Authorization: Bearer <JWT token>
```

---

## 4. Frontend Setup (React)

1. From the `frontend/` directory, install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. (Optional) If your backend isn't on `http://localhost:8080`, copy
   `.env.example` to `.env` and update `REACT_APP_API_BASE_URL`.

3. Start the development server:

   ```bash
   npm start
   ```

4. The app opens at **http://localhost:3000**.

---

## 5. Using the App

1. **Sign up** as a Customer or Restaurant Owner (owners must also provide a
   restaurant name), or log in with one of the demo accounts above.
2. **Customers:** browse restaurants → expand a menu → add items to cart →
   go to Cart → Checkout → track live status on the "My Orders" page (polls
   every 8 seconds).
3. **Restaurant Owners:** go to "Owner Dashboard" → add/edit/delete menu
   items under "Menu Management" → update order statuses under "Orders".

---

## 6. Troubleshooting

- **401 Unauthorized on every request:** your JWT may have expired (default
  24h) — log out and log back in.
- **CORS errors in the browser console:** confirm the backend's
  `app.cors.allowed-origin` matches the URL the React app is served from.
- **`Access denied for user 'root'@'localhost'`:** update
  `spring.datasource.username`/`password` in `application.properties` to match
  your local MySQL setup.
- **Port already in use:** change `server.port` in `application.properties`
  (backend) or run `PORT=3001 npm start` (frontend).

---

## 7. Tech Notes

- Passwords are hashed with BCrypt (`BCryptPasswordEncoder`) both when seeding
  the database and when registering through the API.
- JWTs carry the user's `id` and `role` as custom claims and are signed with
  HS256.
- All `@ManyToOne` JPA associations use `EAGER` fetching to keep this MVP's
  JSON serialization simple and avoid `LazyInitializationException` outside
  of transactional boundaries — for a larger production system you'd
  typically switch to DTO projections or `@Transactional` service methods
  with `LAZY` fetching instead.
