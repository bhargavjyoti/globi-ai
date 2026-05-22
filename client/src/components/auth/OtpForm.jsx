"use client";

import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/authContext";
import { MoveRightIcon, LoaderCircleIcon } from "@animateicons/react/lucide";

export default function OtpForm({ setMode, email }) {
  const { verifyOtp, resendOtp } = useAuth();
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [submitting, setSubmitting] = useState(false);
  const [timer, setTimer] = useState(60);
  const inputsRef = useRef([]);

  useEffect(() => {
    // Focus first input box on mount
    if (inputsRef.current[0]) {
      inputsRef.current[0].focus();
    }
  }, []);

  useEffect(() => {
    let interval = null;
    if (timer > 0) {
      interval = setInterval(() => {
        setTimer((t) => t - 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timer]);

  const handleChange = (e, index) => {
    const value = e.target.value;
    if (isNaN(value)) return;

    const newOtp = [...otp];
    // Keep only the last character entered
    newOtp[index] = value.substring(value.length - 1);
    setOtp(newOtp);

    // Auto-focus next input box
    if (value && index < 5) {
      inputsRef.current[index + 1].focus();
    }

    // Auto-submit if all digits are entered
    if (newOtp.every((digit) => digit !== "")) {
      handleAutoSubmit(newOtp.join(""));
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace") {
      const newOtp = [...otp];
      if (!otp[index] && index > 0) {
        // If current is empty, delete previous and focus it
        newOtp[index - 1] = "";
        setOtp(newOtp);
        inputsRef.current[index - 1].focus();
      } else {
        // Clear current
        newOtp[index] = "";
        setOtp(newOtp);
      }
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const data = e.clipboardData.getData("text");
    if (isNaN(data) || data.length < 6) return;

    const newOtp = data.split("").slice(0, 6);
    setOtp(newOtp);

    // Auto-submit pasted OTP
    handleAutoSubmit(newOtp.join(""));
  };

  const handleAutoSubmit = async (code) => {
    setSubmitting(true);
    try {
      await verifyOtp(email, code);
    } catch (err) {
      // Errors are elegantly toasted by global auth context
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length === 6) {
      handleAutoSubmit(code);
    }
  };

  const handleResend = async () => {
    if (timer > 0) return;
    try {
      await resendOtp(email);
      setTimer(60); // Reset timer
    } catch (err) {
      // Errors are elegantly toasted by global auth context
    }
  };

  return (
    <form onSubmit={handleSubmit} className="w-full flex flex-col gap-5 items-center">
      {/* Description */}
      <div className="flex flex-col text-center gap-1 select-none">
        <p className="text-zinc-600 text-xs font-heading">
          We sent a verification code to
        </p>
        <span className="font-heading font-bold text-xs text-zinc-900 border-b border-primary/20 pb-0.5 inline-block mx-auto max-w-[220px] truncate">
          {email || "your-email@example.com"}
        </span>
      </div>

      {/* 6 digits block */}
      <div className="flex gap-2.5 justify-center py-2" onPaste={handlePaste}>
        {otp.map((digit, index) => (
          <input
            key={index}
            type="text"
            ref={(el) => (inputsRef.current[index] = el)}
            value={digit}
            onChange={(e) => handleChange(e, index)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className="size-11 sm:size-12 rounded-xl text-center text-base font-heading font-bold border border-zinc-200 bg-zinc-50/30 text-zinc-900 focus:outline-none focus:ring-1.5 focus:ring-primary/25 focus:border-primary focus:bg-white transition-all select-none cursor-pointer"
          />
        ))}
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={submitting || otp.join("").length < 6}
        className="group h-11 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white font-heading font-semibold text-sm hover:bg-primary/95 transition-all shadow-[0_4px_16px_rgba(255,128,62,0.2)] disabled:opacity-50 disabled:pointer-events-none select-none duration-300 cursor-pointer"
      >
        {submitting ? (
          <LoaderCircleIcon size={15} className="animate-spin" />
        ) : (
          <>
            <span>Verify OTP</span>
            <MoveRightIcon size={15} className="stroke-[2.5] transition-transform group-hover:translate-x-0.5 duration-300" />
          </>
        )}
      </button>

      {/* Resend and Back buttons */}
      <div className="flex flex-col gap-2 items-center text-center w-full border-t border-zinc-200/50 pt-4 select-none">
        {timer > 0 ? (
          <p className="text-[10px] text-zinc-400 font-heading font-bold uppercase tracking-wide">
            Resend OTP in <span className="text-zinc-600">{timer}s</span>
          </p>
        ) : (
          <button
            type="button"
            onClick={handleResend}
            className="font-heading font-bold text-xs text-primary uppercase tracking-wide hover:underline cursor-pointer"
          >
            Resend verification OTP
          </button>
        )}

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
