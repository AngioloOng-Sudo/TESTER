// src/contexts/AuthContext.tsx
"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter, usePathname } from "next/navigation";
import api from "@/src/lib/api";
import { useToast } from "@/src/hooks/use-toast";

interface User {
  id: number;
  email: string;
  first_name: string;
  last_name: string;
  system_role?: "admin" | "employee";
  user_type?: "client" | "employee";
  client_id?: string;
  employee_id?: string;
  department?: {
    id: number;
    name: string;
  };
  job_title?: {
    id: number;
    name: string;
  };
  date_joined?: string;
  profile_picture?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  userRole: string | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithTokens: (access: string, refresh: string) => Promise<void>; // 🔥 ADDED
  logout: () => void;
  checkAuth: () => Promise<boolean>;
  getUserRole: () => string | null;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const { toast } = useToast();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState<string | null>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    checkAuth();
  }, []);

  // Check current path and redirect only if on login page
  useEffect(() => {
    if (!loading && isAuthenticated && userRole && pathname === "/loginPage") {
      // Don't redirect if user just logged out
      const justLoggedOut = sessionStorage.getItem("justLoggedOut") === "true";
      if (justLoggedOut) {
        sessionStorage.removeItem("justLoggedOut");
        return;
      }
      
      // Only redirect from login page if already authenticated
      if (userRole === "admin") {
        router.push("/admin");
      } else if (userRole === "employee") {
        router.push("/employee");
      } else if (userRole === "client") {
        router.push("/client");
      }
    }
  }, [loading, isAuthenticated, userRole, pathname, router]);

  const checkAuth = async (): Promise<boolean> => {
    try {
      const token = localStorage.getItem("accessToken");
      
      if (!token) {
        setUser(null);
        setIsAuthenticated(false);
        setUserRole(null);
        setLoading(false);
        return false;
      }

      const response = await api.get("/auth/me/");
      const userData = response.data;
      
      setUser(userData);
      setIsAuthenticated(true);
      
      // Determine user role
      let role = "";
      if (userData.system_role) {
        role = userData.system_role;
      } else if (userData.user_type) {
        role = userData.user_type;
      } else if (userData.client_id) {
        role = "client";
      }
      setUserRole(role);
      
      return true;
    } catch (error: any) {
      console.error("Auth check failed:", error);
      // Clear all auth data on any auth error (including 401 from invalid/blacklisted tokens)
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      setUser(null);
      setIsAuthenticated(false);
      setUserRole(null);
      return false;
    } finally {
      setLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setLoading(true);
      const response = await api.post("/auth/login/", {
        email,
        password,
      });

      const { access, refresh, session_id } = response.data;

      if (session_id) {
        localStorage.setItem("session_id", session_id);
      }
      
      // Use the shared token login logic
      await loginWithTokens(access, refresh);
      
    } catch (error: any) {
      console.error("Login failed:", error);
      // Clear any partial auth state
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      setUser(null);
      setIsAuthenticated(false);
      setUserRole(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  // 🔥 NEW: Unified token-based login for both password and SSO
  const loginWithTokens = async (access: string, refresh: string) => {
    try {
      setLoading(true);

      // Store tokens
      localStorage.setItem("accessToken", access);
      localStorage.setItem("refreshToken", refresh);

      // Fetch user profile
      const response = await api.get("/auth/me/");
      const userData = response.data;

      // Store user data
      localStorage.setItem("user", JSON.stringify(userData));

      // Update state
      setUser(userData);
      setIsAuthenticated(true);

      // Determine user role
      let role = "";
      if (userData.system_role) {
        role = userData.system_role;
      } else if (userData.user_type) {
        role = userData.user_type;
      } else if (userData.client_id) {
        role = "client";
      }
      setUserRole(role);

      // ✅ Unified redirect logic - same as normal login
      if (role === "admin") {
        router.push("/admin");
      } else if (role === "employee") {
        router.push("/employee");
      } else if (role === "client") {
        router.push("/client");
      } else {
        router.push("/client");
      }

    } catch (error) {
      console.error("Token login failed:", error);
      // Clean up on failure
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      setUser(null);
      setIsAuthenticated(false);
      setUserRole(null);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      const refresh = localStorage.getItem("refreshToken");
      const sessionId = localStorage.getItem("session_id");

      if (refresh) {
        await api.post("/auth/logout/", {
          refresh: refresh,
          session_id: sessionId,
        });
      }
      toast({
        title: "Logged out successfully",
      });
    } catch (e) {
      console.warn("Logout API failed, clearing session anyway.");
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      localStorage.removeItem("session_id");
      
      // Set a flag to prevent auto-login immediately after logout
      sessionStorage.setItem("justLoggedOut", "true");
      
      // Clear any SSO/OAuth related session cache
      // This helps prevent auto-login on next SSO attempt
      if (typeof window !== "undefined") {
        // Clear any stored SSO state
        Object.keys(sessionStorage).forEach(key => {
          if (key.includes("oauth") || key.includes("sso") || key.includes("auth")) {
            sessionStorage.removeItem(key);
          }
        });
      }

      setUser(null);
      setIsAuthenticated(false);
      setUserRole(null);

      // Push to login page and ensure we don't redirect back
      router.push("/login");
    }
  };

  const getUserRole = (): string | null => {
    if (!user) return null;
    if (user.system_role) return user.system_role;
    if (user.user_type) return user.user_type;
    if (user.client_id) return "client";
    return null;
  };

  const refreshUser = async () => {
    try {
      const response = await api.get("/auth/me/");
      const userData = response.data;
      setUser(userData);
      
      // Update role
      let role = "";
      if (userData.system_role) {
        role = userData.system_role;
      } else if (userData.user_type) {
        role = userData.user_type;
      } else if (userData.client_id) {
        role = "client";
      }
      setUserRole(role);
    } catch (error) {
      console.error("Failed to refresh user:", error);
      logout();
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAuthenticated,
        userRole,
        login,
        loginWithTokens, // 🔥 ADDED
        logout,
        checkAuth,
        getUserRole,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// Named export for the hook
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};