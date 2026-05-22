"use client";

import React, { useState } from "react";
import { useAuth } from "@/lib/authContext";
import { MoveRightIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

export default function ForgotPassword({ setMode, setEmail }) {
  const { forgotPassword } = useAuth();
  const [email, setLocalEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await forgotPassword(email);
      setEmail(email);
      setMode("resetPassword");
    } catch (err) {
      // Errors are elegantly toasted by global auth context
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-4">
      {/* Email Input */}
      <div className="flex flex-col gap-1">
        <label className="font-heading font-bold text-xs tracking-wide text-zinc-500 uppercase select-none">
          Email address
        </label>
        <input
          type="email"
          value={email}
          onChange={(e) => setLocalEmail(e.target.value)}
          placeholder="traveler@globiai.com"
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
            <span>Send reset OTP</span>
            <MoveRightIcon size={15} className="stroke-[2.5] transition-transform group-hover:translate-x-0.5 duration-300" />
          </>
        )}
      </button>

      {/* Back Button */}
      <div className="text-center w-full border-t border-zinc-200/50 pt-4 select-none">
        <button
          type="button"
          onClick={() => setMode("signIn")}
          className="font-heading font-bold text-xs text-zinc-400 uppercase tracking-wide hover:text-zinc-600 transition-colors cursor-pointer"
        >
          Back to sign in
        </button>
      </div>
    </form>
  );
}
