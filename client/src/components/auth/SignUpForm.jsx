"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/authContext";
import { EyeIcon, EyeOffIcon, MoveRightIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

export default function SignUpForm({ setMode, setEmail }) {
  const { signup } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    tagline: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await signup(
        formData.name,
        formData.tagline,
        formData.email,
        formData.password,
        formData.confirmPassword
      );
      setEmail(formData.email);
      setMode("verifyOtp");
    } catch (err) {
      // Errors are elegantly toasted by global auth context
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      {/* Name Input */}
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          Full Name
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Bhargav Jyoti"
          className="h-10.5 px-4 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-tight text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all cursor-text"
        />
      </div>

      {/* Tagline Input */}
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          Tagline (Optional)
        </label>
        <input
          type="text"
          name="tagline"
          value={formData.tagline}
          onChange={handleChange}
          placeholder="E.g. Solo Backpacker, Luxury Traveler"
          className="h-10.5 px-4 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-tight text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all cursor-text"
        />
      </div>

      {/* Email Input */}
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          Email address
        </label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
          placeholder="traveler@globiai.com"
          className="h-10.5 px-4 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-tight text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all cursor-text"
        />
      </div>

      {/* Password Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="flex flex-col gap-1">
          <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
            Password
          </label>
          <div className="relative flex items-center">
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              value={formData.password}
              onChange={handleChange}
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

        <div className="flex flex-col gap-1">
          <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
            Confirm
          </label>
          <input
            type={showPassword ? "text" : "password"}
            name="confirmPassword"
            value={formData.confirmPassword}
            onChange={handleChange}
            placeholder="••••••••"
            className="h-10.5 w-full px-4 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-tight text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all cursor-text"
          />
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={submitting}
        className="group h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white font-heading font-semibold text-sm mt-2 hover:bg-primary/95 transition-all shadow-[0_4px_16px_rgba(255,128,62,0.2)] disabled:opacity-50 disabled:pointer-events-none select-none duration-300 cursor-pointer"
      >
        {submitting ? (
          <LoaderCircleIcon size={15} className="animate-spin" />
        ) : (
          <>
            <span>Sign up</span>
            <MoveRightIcon size={15} className="stroke-[2.5] transition-transform group-hover:translate-x-0.5 duration-300" />
          </>
        )}
      </button>

      {/* Bottom Switch Link */}
      <p className="text-xs text-center text-zinc-500 mt-2 select-none font-heading font-semibold">
        Already have an account?{" "}
        <button
          type="button"
          onClick={() => setMode("signIn")}
          className="font-heading font-bold text-primary uppercase tracking-wide hover:underline cursor-pointer"
        >
          Sign in
        </button>
      </p>
    </form>
  );
}
