import axios from "axios";

// Base URL for the Spring Boot backend. Override via REACT_APP_API_BASE_URL
// in a .env file if the backend runs on a different host/port.
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || "http://localhost:8080/api";

const axiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ---- Request interceptor: attach JWT bearer token ----
axiosInstance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ---- Response interceptor: global error handling ----
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      if (status === 401) {
        // Token missing/expired/invalid -> force re-login
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        if (window.location.pathname !== "/login") {
          window.location.href = "/login";
        }
      }

      const message =
        error.response.data?.message ||
        error.response.data?.error ||
        "Something went wrong. Please try again.";
      return Promise.reject(new Error(message));
    }

    if (error.request) {
      return Promise.reject(new Error("Unable to reach the server. Please check your connection."));
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
