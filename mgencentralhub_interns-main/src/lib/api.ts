// src/lib/api.ts
import axios from "axios";

// Use environment variable; fall back to same-origin /api if not set
const API_URL = process.env.NEXT_PUBLIC_API_URL || "/api";
console.log("API URL: ", API_URL)
const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Store the router reference
let router: any = null;
export const setRouter = (nextRouter: any) => {
  router = nextRouter;
};

// Automatically add the JWT token to every request if we have one
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("accessToken");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    // If sending FormData, remove Content-Type header to let browser set it with boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor with token refresh logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If error is 401 and we haven't tried refreshing yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem("refreshToken");
        
        if (!refreshToken) {
          throw new Error("No refresh token");
        }

        // Attempt to refresh the token
        const response = await axios.post(
          `${API_URL}/auth/token/refresh/`,
          { refresh: refreshToken }
        );

        const { access } = response.data;
        localStorage.setItem("accessToken", access);

        // Update the original request with new token
        originalRequest.headers.Authorization = `Bearer ${access}`;
        
        // Retry the original request
        return api(originalRequest);
      } catch (refreshError) {
        console.error("Token refresh failed:", refreshError);
        
        // Clear tokens and redirect to login
        if (typeof window !== "undefined") {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          localStorage.removeItem("user");
          
          // Redirect to login
          if (router) {
            router.push("/loginPage");
          } else if (window.location.pathname !== "/loginPage") {
            window.location.href = "/loginPage";
          }
        }
        return Promise.reject(refreshError);
      }
    }

    // Handle 403 (Forbidden) - insufficient permissions
    if (error.response?.status === 403) {
      console.warn("403 Forbidden - Check user permissions");
      return Promise.reject(new Error("Access forbidden. Check user permissions."));
    }

    // Handle 404
    if (error.response?.status === 404) {
      console.error("Resource not found:", error.config.url);
    }
    
    // Handle 500 (Server Error)
    if (error.response?.status === 500) {
      // FIX: Only log 500 errors if it is NOT the notifications endpoint
      // This prevents console flooding during polling
      if (!error.config.url?.includes("/notifications/")) {
        console.error("Server error:", error.config.url);
      }
    }
    
    return Promise.reject(error);
  }
);

export default api;