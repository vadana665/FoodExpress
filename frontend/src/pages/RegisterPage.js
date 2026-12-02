import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "CUSTOMER",
    restaurantName: "",
    restaurantDescription: "",
    restaurantAddress: "",
  });
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const data = await register(form);
      if (data.role === "RESTAURANT_OWNER") {
        navigate("/dashboard");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.message || "Registration failed");
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h2>Create Account</h2>
        <p className="auth-subtitle">Join Tasty Treat Express in seconds.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <label htmlFor="name">Full Name</label>
        <input id="name" name="name" value={form.name} onChange={handleChange} required />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          name="email"
          type="email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          name="password"
          type="password"
          value={form.password}
          onChange={handleChange}
          minLength={6}
          required
        />

        <label htmlFor="role">I am a...</label>
        <select id="role" name="role" value={form.role} onChange={handleChange}>
          <option value="CUSTOMER">Customer</option>
          <option value="RESTAURANT_OWNER">Restaurant Owner</option>
        </select>

        {form.role === "RESTAURANT_OWNER" && (
          <>
            <label htmlFor="restaurantName">Restaurant Name</label>
            <input
              id="restaurantName"
              name="restaurantName"
              value={form.restaurantName}
              onChange={handleChange}
              required
            />

            <label htmlFor="restaurantDescription">Restaurant Description</label>
            <input
              id="restaurantDescription"
              name="restaurantDescription"
              value={form.restaurantDescription}
              onChange={handleChange}
            />

            <label htmlFor="restaurantAddress">Restaurant Address</label>
            <input
              id="restaurantAddress"
              name="restaurantAddress"
              value={form.restaurantAddress}
              onChange={handleChange}
            />
          </>
        )}

        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? "Creating account..." : "Sign Up"}
        </button>

        <p className="auth-footer">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </form>
    </div>
  );
}
