
import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Automatically attach the logged-in customer's JWT token
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("shopkart-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

// Product APIs
export const getProducts = async () => {
  const response = await API.get("/products");
  return response.data;
};

// Backend health check
export const checkBackend = async () => {
  const response = await API.get("/health");
  return response.data;
};

// Customer order APIs
export const placeOrder = async (orderData) => {
  const response = await API.post("/orders", orderData);
  return response.data;
};

export const getMyOrders = async () => {
  const response = await API.get("/orders/my");
  return response.data;
};

// Customer authentication APIs
export const registerCustomer = async (customerData) => {
  const response = await API.post("/auth/register", customerData);
  return response.data;
};

export const loginCustomer = async (loginData) => {
  const response = await API.post("/auth/login", loginData);
  return response.data;
};

// Admin dashboard API
export const getAdminDashboard = async () => {
  const response = await API.get("/admin/dashboard");
  return response.data;
};

// Admin customer management API
export const getAllCustomers = async () => {
  const response = await API.get("/admin/customers");
  return response.data;
};

// Admin order management APIs
export const getAllOrders = async () => {
  const response = await API.get("/admin/orders");
  return response.data;
};

export const updateOrderStatus = async (orderId, status) => {
  const response = await API.put(
    `/admin/orders/${orderId}/status`,
    { status }
  );

  return response.data;
};

export default API;

