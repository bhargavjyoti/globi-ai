"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/authContext";
import { EyeIcon, EyeOffIcon, MoveRightIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

export default function SignInForm({ setMode, setEmail }) {
  const { login, showToast } = useAuth();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.email || !formData.password) {
      showToast("Please fill in all required fields.", "error");
      return;
    }
    
    setSubmitting(true);
    try {
      await login(formData.email, formData.password);
    } catch (err) {
      // If unverified account login attempt, transition to OTP verification screen automatically!
      if (err.requireVerification && err.email) {
        setEmail(err.email);
        setMode("verifyOtp");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          Email address
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          autoComplete="email"
          placeholder="traveler@globiai.com"
          className="h-10.5 px-4 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-tight text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all cursor-text"
        />
      </div>

      <div className="flex flex-col gap-1 relative">
        <div className="flex items-center justify-between">
          <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
            Password
          </label>
          <button
            type="button"
            onClick={() => setMode("forgotPassword")}
            className="font-heading font-bold text-xs text-primary uppercase tracking-wide hover:underline cursor-pointer"
          >
            Forgot?
          </button>
        </div>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            value={formData.password}
            onChange={handleChange}
            autoComplete="current-password"
            placeholder="••••••••"
            className="h-10.5 w-full pl-4 pr-10 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-tight text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all cursor-text"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 flex items-center justify-center size-5 text-zinc-400 hover:text-zinc-600 transition-colors cursor-pointer"
          >
            {showPassword ? <EyeOffIcon size={14} /> : <EyeIcon size={14} />}
          </button>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="group h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white font-heading font-semibold text-sm mt-2 hover:bg-primary/95 transition-all shadow-[0_4px_16px_rgba(255,128,62,0.2)] disabled:opacity-50 disabled:pointer-events-none select-none duration-300 cursor-pointer"
      >
        {submitting ? (
          <LoaderCircleIcon size={15} className="animate-spin" />
        ) : (
          <>
            <span>Sign in</span>
            <MoveRightIcon size={15} className="stroke-[2.5] transition-transform group-hover:translate-x-0.5 duration-300" />
          </>
        )}
      </button>

      <p className="text-xs text-center text-zinc-500 mt-2 select-none font-heading font-semibold">
        Don&apos;t have an account?{" "}
        <button
          type="button"
          onClick={() => setMode("signUp")}
          className="font-heading font-bold text-primary uppercase tracking-wide hover:underline cursor-pointer"
        >
          Sign up
        </button>
      </p>
    </form>
  );
}
