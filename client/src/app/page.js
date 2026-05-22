"use client";

import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { MoveRightIcon, CompassIcon, GlobeIcon, SparklesIcon } from "@animateicons/react/lucide";

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/30 via-zinc-50 to-zinc-100/20 overflow-hidden">
      
      {/* Decorative Blur Background Blobs */}
      <div className="absolute top-[-20%] left-[-10%] size-[500px] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] size-[600px] rounded-full bg-amber-500/5 blur-[140px] pointer-events-none" />

      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 text-primary border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all duration-300">
            <CompassIcon size={18} className="transition-transform group-hover:rotate-45 duration-500" />
          </div>
          <span className="font-heading font-semibold text-lg tracking-tight text-zinc-900 select-none">
            Globi<span className="text-primary">AI</span>
          </span>
        </Link>
        
        <div className="flex items-center gap-6">
          <Link
            href="/auth"
            className="text-sm font-sans font-semibold text-zinc-500 hover:text-zinc-900 transition-colors cursor-pointer"
          >
            Sign in
          </Link>
          <Link
            href="/auth"
            className="h-9 inline-flex items-center justify-center rounded-xl bg-zinc-900 text-white font-sans font-semibold text-sm px-4.5 hover:bg-zinc-800 transition-colors shadow-sm cursor-pointer"
          >
            Sign up
          </Link>
        </div>
      </header>

      {/* Hero Body */}
      <main className="w-full max-w-4xl mx-auto px-6 py-16 flex flex-col items-center text-center justify-center flex-grow z-10">
        
        {/* Smart Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/10 bg-primary/5 text-primary text-[10px] uppercase tracking-wider font-heading font-semibold mb-6 shadow-sm"
        >
          <SparklesIcon size={10} className="animate-pulse" />
          <span>Next-Gen Travel Synthesis</span>
        </motion.div>

        {/* Catchy Premium Title */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl font-heading font-semibold tracking-tight text-zinc-900 leading-[1.1] max-w-3xl"
        >
          Travel planning, cleaned up and ready for your <span className="relative">
            product UI.
            <span className="absolute bottom-1 left-0 right-0 h-1.5 bg-primary/10 -z-10 rounded-full" />
          </span>
        </motion.h1>

        {/* Supporting Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6 text-zinc-600 text-sm sm:text-base leading-relaxed max-w-xl font-normal"
        >
          Parse travel receipts, boarding passes, and tickets into beautiful dynamic itineraries. Fully automated, secured, and crafted to enrich your journey.
        </motion.p>

        {/* Premium Action CTA Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10"
        >
          <Link href="/auth">
            <button className="group relative h-12 inline-flex items-center gap-2 rounded-xl bg-primary text-white font-sans font-semibold text-sm px-7.5 hover:bg-primary/95 transition-all shadow-[0_6px_24px_rgba(255,128,62,0.25)] hover:shadow-[0_8px_32px_rgba(255,128,62,0.35)] duration-300 cursor-pointer">
              <span>Get started</span>
              <MoveRightIcon size={15} className="stroke-[2.5] transition-transform group-hover:translate-x-1 duration-300" />
            </button>
          </Link>
        </motion.div>

        {/* Micro-Features grid */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5 }}
          className="mt-20 grid grid-cols-1 sm:grid-cols-3 gap-8 w-full max-w-3xl border-t border-zinc-200/60 pt-10"
        >
          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-full bg-zinc-100 text-zinc-600">
              <GlobeIcon size={14} />
            </div>
            <h3 className="font-heading font-semibold text-xs text-zinc-800 uppercase tracking-wider">Multi-Format parsing</h3>
            <p className="text-[11px] text-zinc-500 max-w-[200px]">Extract flight, hotel, and train details instantly from PDFs or scanned images.</p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-full bg-zinc-100 text-zinc-600">
              <SparklesIcon size={14} />
            </div>
            <h3 className="font-heading font-semibold text-xs text-zinc-800 uppercase tracking-wider">AI Synthesis</h3>
            <p className="text-[11px] text-zinc-500 max-w-[200px]">Infers cities, durations, transits, and hotels to build rich day-wise itineraries.</p>
          </div>

          <div className="flex flex-col items-center gap-2">
            <div className="flex items-center justify-center size-8 rounded-full bg-zinc-100 text-zinc-600">
              <CompassIcon size={14} />
            </div>
            <h3 className="font-heading font-semibold text-xs text-zinc-800 uppercase tracking-wider">Complete Privacy</h3>
            <p className="text-[11px] text-zinc-500 max-w-[200px]">Strict user authorization rules keep all your files and itineraries private.</p>
          </div>
        </motion.div>
      </main>

      {/* Footer */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-center border-t border-zinc-200/40 z-10">
        <span className="text-[10px] text-zinc-400 font-heading tracking-wider">
          &copy; 2026 GlobiAI. All rights reserved.
        </span>
      </footer>
    </div>
  );
}
