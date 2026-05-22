"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/authContext";
import { EyeIcon, EyeOffIcon, MoveRightIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

export default function ResetPassword({ setMode, email }) {
  const { resetPassword } = useAuth();
  const [formData, setFormData] = useState({
    otp: "",
    newPassword: "",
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
      await resetPassword(
        email,
        formData.otp,
        formData.newPassword,
        formData.confirmPassword
      );
      setMode("signIn");
    } catch (err) {
      // Errors are elegantly toasted by global auth context
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      {/* Target Email Label */}
      <div className="flex flex-col text-center gap-1 mb-2 select-none">
        <p className="text-zinc-600 text-xs font-heading">
          Resetting password for
        </p>
        <span className="font-heading font-bold text-xs text-zinc-900 truncate max-w-[220px] mx-auto border-b border-primary/20 pb-0.5">
          {email || "your-email@example.com"}
        </span>
      </div>

      {/* 6-Digit Reset Code Input */}
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          6-Digit reset code
        </label>
        <input
          type="text"
          name="otp"
          value={formData.otp}
          onChange={handleChange}
          maxLength={6}
          placeholder="E.g. 123456"
          className="h-10.5 px-4 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-widest text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all text-center cursor-text"
        />
      </div>

      {/* New Password Input */}
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          New Password
        </label>
        <div className="relative flex items-center">
          <input
            type={showPassword ? "text" : "password"}
            name="newPassword"
            value={formData.newPassword}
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

      {/* Confirm Password Input */}
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          Confirm Password
        </label>
        <input
          type={showPassword ? "text" : "password"}
          name="confirmPassword"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="••••••••"
          className="h-10.5 px-4 rounded-xl border border-zinc-200 bg-zinc-50/30 text-sm font-heading font-medium tracking-tight text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white placeholder-zinc-400 transition-all cursor-text"
        />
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
            <span>Reset password</span>
            <MoveRightIcon size={15} className="stroke-[2.5] transition-transform group-hover:translate-x-0.5 duration-300" />
          </>
        )}
      </button>

      {/* Cancel Button */}
      <div className="text-center w-full border-t border-zinc-200/50 pt-3 select-none">
        <button
          type="button"
          onClick={() => setMode("signIn")}
          className="font-heading font-bold text-xs text-zinc-400 uppercase tracking-wide hover:text-zinc-600 transition-colors cursor-pointer"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
