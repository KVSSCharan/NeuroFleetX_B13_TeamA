import axios from "axios";

/* ================= BASE AXIOS INSTANCE ================= */

const api = axios.create({
  baseURL: "http://localhost:8080",
  headers: {
    "Content-Type": "application/json"
  }
});

/* ================= REQUEST INTERCEPTOR ================= */

api.interceptors.request.use(

  (config) => {

    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },

  (error) => {
    return Promise.reject(error);
  }

);

/* ================= RESPONSE INTERCEPTOR ================= */

api.interceptors.response.use(

  (response) => {
    return response;
  },

  (error) => {

    if (error.response && error.response.status === 401) {

      console.warn("Unauthorized - Redirecting to login");

      localStorage.removeItem("token");

      window.location.href = "/";

    }

    return Promise.reject(error);
  }

);

export default api;