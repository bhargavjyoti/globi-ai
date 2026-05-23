"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toast } from "@/components/ui/toast";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' | 'warning' }
  const router = useRouter();

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    if (storedUser && storedToken) {
      setUser(JSON.parse(storedUser));
      setToken(storedToken);
    }
    setLoading(false);
  }, []);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  const closeToast = () => {
    setToast(null);
  };

  const apiCall = async (endpoint, method = "GET", body = null, isAuthRequired = false) => {
    const headers = {};
    if (!(body instanceof FormData)) {
      headers["Content-Type"] = "application/json";
    }

    const activeToken = token || localStorage.getItem("token");
    if (isAuthRequired && activeToken) {
      headers["Authorization"] = `Bearer ${activeToken}`;
    }

    try {
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
      const response = await fetch(`${apiBase}${endpoint}`, {
        method,
        headers,
        body: body instanceof FormData ? body : (body ? JSON.stringify(body) : null),
      });

      const data = await response.json();
      if (!response.ok) {
        throw { 
          status: response.status, 
          message: data.message || "An error occurred",
          requireVerification: data.requireVerification,
          email: data.email
        };
      }
      return data;
    } catch (err) {
      if (err.status && err.status < 500) {
        console.warn(`[API Warning] ${endpoint}:`, err.message || err);
      } else {
        console.warn(`[API Error] ${endpoint}:`, err.message || err);
      }
      throw err;
    }
  };

  const login = async (email, password) => {
    try {
      const data = await apiCall("/api/auth/login", "POST", { email, password });
      if (data.success && data.user) {
        setUser(data.user);
        setToken(data.user.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.user.token);
        showToast(data.message || "Welcome back!", "success");
        router.push("/dashboard");
      }
      return data;
    } catch (err) {
      showToast(err.message || "Login failed", "error");
      throw err;
    }
  };

  const signup = async (name, tagline, email, password, confirmPassword) => {
    try {
      const data = await apiCall("/api/auth/signup", "POST", {
        name,
        tagline: tagline || "Solo Traveler",
        email,
        password,
        confirmPassword,
      });
      showToast(data.message || "OTP sent successfully!", "success");
      return data;
    } catch (err) {
      showToast(err.message || "Signup failed", "error");
      throw err;
    }
  };

  const verifyOtp = async (email, otp) => {
    try {
      const data = await apiCall("/api/auth/verify-otp", "POST", { email, otp });
      if (data.success && data.user) {
        setUser(data.user);
        setToken(data.user.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        localStorage.setItem("token", data.user.token);
        showToast(data.message || "Welcome onboard!", "success");
        router.push("/dashboard");
      }
      return data;
    } catch (err) {
      showToast(err.message || "OTP verification failed", "error");
      throw err;
    }
  };

  const resendOtp = async (email) => {
    try {
      const data = await apiCall("/api/auth/resend-otp", "POST", { email });
      showToast(data.message || "New OTP sent!", "success");
      return data;
    } catch (err) {
      showToast(err.message || "Failed to resend OTP", "error");
      throw err;
    }
  };

  const forgotPassword = async (email) => {
    try {
      const data = await apiCall("/api/auth/forgot-password", "POST", { email });
      showToast(data.message || "OTP code sent to email!", "success");
      return data;
    } catch (err) {
      showToast(err.message || "Forgot password request failed", "error");
      throw err;
    }
  };

  const resetPassword = async (email, otp, newPassword, confirmPassword) => {
    try {
      const data = await apiCall("/api/auth/reset-password", "POST", {
        email,
        otp,
        newPassword,
        confirmPassword,
      });
      showToast(data.message || "Password updated successfully!", "success");
      return data;
    } catch (err) {
      showToast(err.message || "Password reset failed", "error");
      throw err;
    }
  };

  const logout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    setUser(null);
    setToken(null);
    showToast("Goodbye! Logged out successfully.", "success");
    
    // Safely redirect if not already on the dashboard (which handles its own redirect)
    if (typeof window !== "undefined" && !window.location.pathname.startsWith("/dashboard")) {
      router.push("/auth");
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        toast,
        showToast,
        closeToast,
        login,
        signup,
        verifyOtp,
        resendOtp,
        forgotPassword,
        resetPassword,
        logout,
        apiCall,
      }}
    >
      <Toast />
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
