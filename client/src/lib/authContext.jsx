"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Toast } from "@/components/ui/toast";
import { motion, AnimatePresence } from "framer-motion";
import { Compass, Loader2 } from "lucide-react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null); // { message, type: 'success' | 'error' | 'warning' }
  const [isWarmingUp, setIsWarmingUp] = useState(false);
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

    // Trigger warming up overlay if the API is slow (Render cold start)
    // Exclude heavy processing endpoints like /generate or /uploads which have their own loader steps
    const isHeavyEndpoint = endpoint.includes("/generate") || endpoint.includes("/uploads");
    const warmingTimer = !isHeavyEndpoint ? setTimeout(() => {
      setIsWarmingUp(true);
    }, 2500) : null;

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
    } finally {
      clearTimeout(warmingTimer);
      setIsWarmingUp(false);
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

      {/* Global Wake-Up / Cold-Start Glassmorphic Overlay */}
      <AnimatePresence>
        {isWarmingUp && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-zinc-950/65 backdrop-blur-md flex items-center justify-center p-6 z-[9999] select-none text-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 12 }}
              transition={{ type: "spring", stiffness: 200, damping: 22 }}
              className="w-full max-w-sm p-8 rounded-3xl border border-zinc-200/20 bg-white/95 shadow-2xl flex flex-col items-center gap-5 relative overflow-hidden"
            >
              {/* Outer pulsing ring with spinning compass */}
              <div className="relative size-16 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center p-3.5 mb-2 shadow-sm animate-pulse">
                <Compass className="size-full text-primary animate-spin" style={{ animationDuration: "4s" }} />
              </div>
              
              <div className="flex flex-col gap-1.5">
                <h3 className="text-sm font-sans font-bold text-zinc-900 tracking-tight leading-snug">
                  Preparing Private Vaults...
                </h3>
                <p className="text-[10px] text-zinc-500 font-medium leading-relaxed max-w-[280px] mx-auto">
                  GlobiAI is waking up the secure database threads. Render free-tier databases spin down after 15 minutes of inactivity. This takes about 30–50 seconds, but happens only once!
                </p>
              </div>

              {/* Progress dynamic heartbeat bar */}
              <div className="w-full max-w-[200px] h-1 bg-zinc-100 rounded-full overflow-hidden mt-1 select-none border border-zinc-200/10">
                <div className="h-full bg-gradient-to-r from-primary to-amber-500 rounded-full w-full animate-[pulse_1.5s_infinite]" />
              </div>
              
              <div className="flex items-center gap-1.5 text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-wider select-none animate-pulse">
                <Loader2 size={10} className="animate-spin text-primary" />
                <span>Synchronizing vault handshake...</span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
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
