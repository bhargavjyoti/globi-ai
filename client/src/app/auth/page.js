"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { CompassIcon } from "@animateicons/react/lucide";
import { useAuth } from "@/lib/authContext";

import SignInForm from "@/components/auth/SignInForm";
import SignUpForm from "@/components/auth/SignUpForm";
import OtpForm from "@/components/auth/OtpForm";
import ForgotPassword from "@/components/auth/ForgotPassword";
import ResetPassword from "@/components/auth/ResetPassword";

export default function AuthPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState("signIn"); // signIn, signUp, verifyOtp, forgotPassword, resetPassword
  const [email, setEmail] = useState("");

  useEffect(() => {
    if (!loading && user) {
      router.push("/dashboard");
    }
  }, [user, loading, router]);

  if (loading || user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <CompassIcon size={32} className="text-primary animate-spin" />
      </div>
    );
  }

  // Animation variants for form container card transitions
  const cardVariants = {
    initial: { opacity: 0, x: 24, scale: 0.98 },
    animate: { opacity: 1, x: 0, scale: 1 },
    exit: { opacity: 0, x: -24, scale: 0.98 },
  };

  const getFormTitle = () => {
    switch (mode) {
      case "signIn":
        return "Sign in to GlobiAI";
      case "signUp":
        return "Create your account";
      case "verifyOtp":
        return "Enter verification code";
      case "forgotPassword":
        return "Reset your password";
      case "resetPassword":
        return "Create new password";
      default:
        return "Welcome traveler";
    }
  };

  const getFormSubtitle = () => {
    switch (mode) {
      case "signIn":
        return "Enter your credentials to access your trips.";
      case "signUp":
        return "Start organizing your documents automatically.";
      case "verifyOtp":
        return "We've sent a 6-digit OTP code to verify your profile.";
      case "forgotPassword":
        return "We'll send you an OTP code to verify your request.";
      case "resetPassword":
        return "Please input the 6-digit code and your fresh password.";
      default:
        return "Glad to have you with us.";
    }
  };

  return (
    <main className="min-h-screen w-full flex bg-white overflow-hidden relative">
      
      {/* LEFT PANEL: Branding & Visuals (60% width on Desktop, hidden on Mobile) */}
      <section className="hidden lg:flex lg:w-[60%] flex-col justify-between p-12 bg-gradient-to-br from-[#fedec9] via-[#fff1e7] to-white border-r border-zinc-200/50 relative overflow-hidden select-none">
        
        {/* Glowing Blurred Orbs */}
        <div className="absolute -top-12 -right-12 size-[350px] rounded-full bg-primary/22 blur-[90px] pointer-events-none" />
        <div className="absolute top-[30%] left-[10%] size-[320px] rounded-full bg-amber-500/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[10%] size-[400px] rounded-full bg-orange-400/8 blur-[120px] pointer-events-none" />
        
        {/* Left Header Branding */}
        <div onClick={() => router.push("/")} className="flex items-center gap-2 group cursor-pointer z-10">
          <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 border border-primary/20 p-1.5 transition-all duration-300 hover:bg-primary/20">
            <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
          </div>
          <span className="font-heading font-semibold text-lg tracking-tight text-zinc-900">
            Globi<span className="text-primary">AI</span>
          </span>
        </div>

        {/* Floating graphical container mimicking a premium trip dashboard card */}
        <div className="flex flex-col items-center justify-center flex-grow z-10 py-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, type: "spring", stiffness: 100 }}
            className="w-full max-w-sm p-6 rounded-3xl border border-white bg-white/70 shadow-[0_32px_96px_rgba(255,128,62,0.06)] backdrop-blur-xl relative"
          >
            {/* Embedded simulated itinerary tags */}
            <div className="flex gap-2 mb-4">
              <span className="px-2 py-0.5 rounded-full bg-primary/10 border border-primary/10 text-primary text-[9px] uppercase tracking-wider font-heading font-bold">Paris</span>
              <span className="px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-600 text-[9px] uppercase tracking-wider font-heading font-bold">Rome</span>
            </div>
            
            <h3 className="font-heading font-bold text-sm text-zinc-900 tracking-tight mb-2">
              🗼 Dream Escapade Inbound!
            </h3>
            <p className="text-zinc-600 text-[11px] leading-relaxed">
              Your flight ticket to CDG and Colosseum stay voucher have been parsed successfully. We&apos;ve structured your 5-day flow.
            </p>

            <div className="mt-4 flex items-center justify-between border-t border-zinc-200/40 pt-3">
              <span className="text-[9px] font-heading font-semibold text-zinc-400 uppercase tracking-wider">Status: Ready</span>
              <div className="flex -space-x-1.5">
                <div className="size-4 rounded-full bg-amber-500/80 border border-white text-[8px] flex items-center justify-center text-white">✈️</div>
                <div className="size-4 rounded-full bg-primary/80 border border-white text-[8px] flex items-center justify-center text-white">🏨</div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Left Bottom Travel Quote Tagline */}
        <div className="z-10 max-w-md">
          <p className="font-heading font-medium text-xs text-zinc-400 uppercase tracking-wider mb-2">
            Automated Travel Intelligence
          </p>
          <h2 className="text-lg font-heading font-semibold tracking-tight text-zinc-800 leading-snug">
            &ldquo;Artificial intelligence built to parse, organize, and structure your travel universe.&rdquo;
          </h2>
        </div>
      </section>

      {/* RIGHT PANEL: Authentication Form Box (40% width on Desktop, 100% on Mobile) */}
      <section className="w-full lg:w-[40%] flex items-center justify-center px-6 py-12 relative">
        
        {/* Soft background blob for mobile only */}
        <div className="absolute top-[20%] right-[10%] size-[240px] rounded-full bg-primary/5 blur-[80px] pointer-events-none lg:hidden" />

        <div className="w-full max-w-sm flex flex-col gap-6 z-10">
          
          {/* Header branding (Mobile Only) */}
          <div onClick={() => router.push("/")} className="flex lg:hidden items-center gap-2 mb-2 justify-center cursor-pointer">
            <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 border border-primary/20 p-1.5">
              <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
            </div>
            <span className="font-heading font-semibold text-lg tracking-tight text-zinc-900">
              Globi<span className="text-primary">AI</span>
            </span>
          </div>

          {/* Brand Logo Container */}
          <div className="flex justify-center lg:justify-start">
            <div onClick={() => router.push("/")} className="flex items-center justify-center size-12 rounded-2xl bg-primary/10 border border-primary/20 shadow-sm p-2 mb-2 select-none hover:bg-primary/20 transition-all duration-300 cursor-pointer">
              <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
            </div>
          </div>

          {/* Form Header Title */}
          <div className="flex flex-col gap-1.5 lg:text-left text-center select-none">
            <h2 className="text-xl sm:text-2xl font-heading font-semibold tracking-tight text-zinc-900">
              {getFormTitle()}
            </h2>
            <p className="text-zinc-500 text-xs font-normal">
              {getFormSubtitle()}
            </p>
          </div>

          {/* Animating Forms Switch Container */}
          <div className="relative overflow-visible w-full min-h-[300px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={mode}
                variants={cardVariants}
                initial="initial"
                animate="animate"
                exit="exit"
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="w-full"
              >
                {mode === "signIn" && (
                  <SignInForm setMode={setMode} setEmail={setEmail} />
                )}
                {mode === "signUp" && (
                  <SignUpForm setMode={setMode} setEmail={setEmail} />
                )}
                {mode === "verifyOtp" && (
                  <OtpForm setMode={setMode} email={email} />
                )}
                {mode === "forgotPassword" && (
                  <ForgotPassword setMode={setMode} setEmail={setEmail} />
                )}
                {mode === "resetPassword" && (
                  <ResetPassword setMode={setMode} email={email} />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </main>
  );
}
