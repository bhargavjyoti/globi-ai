"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { CompassIcon, LogoutIcon, SparklesIcon, UserIcon, MailIcon, StarIcon } from "@animateicons/react/lucide";
import { useAuth } from "@/lib/authContext";

export default function DashboardPage() {
  const { user, loading, logout, showToast } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <CompassIcon size={32} className="text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/20 via-zinc-50 to-zinc-100/10 overflow-hidden">
      
      {/* Decorative blurred background shapes */}
      <div className="absolute top-[-30%] right-[-10%] size-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-20%] left-[-10%] size-[500px] rounded-full bg-amber-500/5 blur-[120px] pointer-events-none" />

      {/* Top Navigation Bar */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between border-b border-zinc-200/40 z-10 bg-white/30 backdrop-blur-md">
        <div className="flex items-center gap-2 group cursor-pointer">
          <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 text-primary border border-primary/20 transition-all duration-300">
            <CompassIcon size={18} className="rotate-45" />
          </div>
          <span className="font-heading font-semibold text-base tracking-tight text-zinc-900 select-none">
            Globi<span className="text-primary">AI</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          {/* User Tagline Badge */}
          <div className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-zinc-200 bg-white/70 text-[10px] text-zinc-600 font-heading font-semibold uppercase tracking-wider shadow-sm">
            <StarIcon size={10} className="text-primary" />
            <span>{user.tagline || "Solo Traveler"}</span>
          </div>

          {/* Logout Button */}
          <button
            onClick={logout}
            className="group h-9 inline-flex items-center gap-1.5 justify-center rounded-xl bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:text-zinc-900 font-sans font-semibold text-sm px-4.5 transition-all shadow-sm hover:shadow cursor-pointer select-none"
          >
            <span>Sign out</span>
            <LogoutIcon size={13} className="group-hover:translate-x-0.5 transition-transform duration-300" />
          </button>
        </div>
      </header>

      {/* Dashboard Body */}
      <main className="w-full max-w-4xl mx-auto px-6 py-12 flex flex-col items-center justify-center flex-grow z-10">
        
        {/* Decorative Sparkle Entry */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="size-12 rounded-2xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary mb-6 shadow-sm"
        >
          <SparklesIcon size={20} className="animate-pulse" />
        </motion.div>

        {/* Info Card Container */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, type: "spring", stiffness: 90 }}
          className="w-full max-w-xl p-8 rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.06)] backdrop-blur-xl flex flex-col gap-6"
        >
          {/* Header */}
          <div className="flex flex-col text-center border-b border-zinc-200/50 pb-5 select-none">
            <h2 className="text-lg sm:text-xl font-heading font-semibold text-zinc-900 tracking-tight">
              Dashboard coming soon
            </h2>
            <p className="text-xs text-zinc-400 font-normal mt-1">
              Your profile is verified. The traveler control panel is being assembled.
            </p>
          </div>

          {/* User Details Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            
            {/* Box 1: Traveler Profile */}
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-50/50 border border-zinc-200/50 shadow-sm">
              <div className="flex items-center justify-center size-9 rounded-xl bg-primary/10 text-primary">
                <UserIcon size={16} />
              </div>
              <div className="flex flex-col overflow-hidden select-none">
                <span className="text-[9px] font-heading font-semibold text-zinc-400 uppercase tracking-wider">Traveler Name</span>
                <span className="text-xs font-heading font-bold text-zinc-800 truncate">{user.name}</span>
              </div>
            </div>

            {/* Box 2: Verified Email */}
            <div className="flex items-center gap-3 p-4 rounded-2xl bg-zinc-50/50 border border-zinc-200/50 shadow-sm">
              <div className="flex items-center justify-center size-9 rounded-xl bg-primary/10 text-primary">
                <MailIcon size={16} />
              </div>
              <div className="flex flex-col overflow-hidden select-none">
                <span className="text-[9px] font-heading font-semibold text-zinc-400 uppercase tracking-wider">Verified Email</span>
                <span className="text-xs font-heading font-bold text-zinc-800 truncate">{user.email}</span>
              </div>
            </div>

          </div>

          {/* Simulated Travel Document Sync Status */}
          <div className="rounded-2xl border border-primary/10 bg-primary/5 p-4 flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-heading font-bold text-primary uppercase tracking-wider">Travel Documents Pipeline</span>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200/50 font-heading font-semibold">Operational</span>
            </div>
            <p className="text-[11px] leading-relaxed text-zinc-600 font-normal">
              Once fully deployed, you will be able to upload PDF or image travel documents here. The background OCR and Gemini parsing pipeline will extract tickets and auto-generate dynamic day-by-day itineraries instantly.
            </p>
          </div>

        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-center border-t border-zinc-200/40 z-10">
        <span className="text-[10px] text-zinc-400 font-heading tracking-wider select-none">
          &copy; 2026 GlobiAI. All rights reserved.
        </span>
      </footer>
    </div>
  );
}
