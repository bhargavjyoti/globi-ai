"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Compass, 
  Sparkles, 
  Globe, 
  ArrowRight, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  Shield, 
  Share2, 
  Star, 
  Clock, 
  Utensils, 
  User, 
  ArrowUpRight, 
  MapPin, 
  Play, 
  Zap,
  Lock,
  Calendar,
  Layers,
  ChevronRight
} from "lucide-react";
import { useAuth } from "@/lib/authContext";

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [activeStep, setActiveStep] = useState(1);
  const [countdownText, setCountdownText] = useState("23h 59m 59s");

  // Silent pre-warming handshake to wake up Render backend Web Service
  useEffect(() => {
    const prewarm = async () => {
      try {
        const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
        await fetch(apiBase);
        console.log("[GlobiAI Prewarmer] Backend warm handshake successful.");
      } catch (e) {
        console.warn("[GlobiAI Prewarmer] Handshake ignored:", e.message);
      }
    };
    prewarm();
  }, []);

  // Keep countdown ticking realistically on the landing page for demonstration
  useEffect(() => {
    let seconds = 3600 * 24 - 1;
    const interval = setInterval(() => {
      seconds--;
      if (seconds <= 0) seconds = 3600 * 24 - 1;
      const h = Math.floor(seconds / 3600);
      const m = Math.floor((seconds % 3600) / 60);
      const s = seconds % 60;
      setCountdownText(`${h}h ${m}m ${s}s`);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Set sticky navbar styling on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="relative min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/20 via-zinc-50 to-zinc-100/10 text-zinc-800 font-sans overflow-x-hidden relative">
      
      {/* Decorative Radial Backdrop Orbs */}
      <div className="absolute top-[-10%] left-[-15%] size-[700px] rounded-full bg-primary/5 blur-[120px] pointer-events-none -z-10" />
      <div className="absolute top-[25%] right-[-15%] size-[600px] rounded-full bg-amber-500/3 blur-[140px] pointer-events-none -z-10" />
      <div className="absolute bottom-[10%] left-[-20%] size-[800px] rounded-full bg-orange-400/3 blur-[160px] pointer-events-none -z-10" />

      {/* STICKY GLASSMORPHIC HEADER */}
      <header className={`
        fixed top-0 left-0 right-0 z-50 transition-all duration-300 px-6 py-4
        ${scrolled ? "bg-white/75 backdrop-blur-md border-b border-zinc-200/35 shadow-sm" : "bg-transparent"}
      `}>
        <div className="w-full max-w-7xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group cursor-pointer">
            <div className="flex items-center justify-center size-8.5 rounded-xl bg-primary/10 border border-primary/20 p-1.5 group-hover:bg-primary/20 transition-all duration-300">
              <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
            </div>
            <span className="font-mono font-bold text-base tracking-tight text-zinc-900 select-none">
              Globi<span className="text-primary">AI</span>
            </span>
          </Link>

          {/* Center Links (Anchor Routing) */}
          <nav className="hidden md:flex items-center gap-8 text-[11px] font-mono font-bold uppercase tracking-wider text-zinc-400 select-none">
            <button onClick={() => scrollToSection("features")} className="hover:text-primary transition-colors cursor-pointer">Features</button>
            <button onClick={() => scrollToSection("how-it-works")} className="hover:text-primary transition-colors cursor-pointer">How it works</button>
            <button onClick={() => scrollToSection("security")} className="hover:text-primary transition-colors cursor-pointer">Security</button>
            <button onClick={() => scrollToSection("pricing")} className="hover:text-primary transition-colors cursor-pointer">Pricing</button>
          </nav>

          {/* Dynamic Auth Actions */}
          <div className="flex items-center gap-4.5">
            {loading ? (
              <Clock size={16} className="text-zinc-400 animate-spin" />
            ) : user ? (
              <Link
                href="/dashboard"
                className="h-9.5 inline-flex items-center gap-1.5 rounded-xl bg-zinc-900 text-white font-sans font-bold text-xs px-4.5 hover:bg-zinc-800 transition-all shadow-sm hover:shadow cursor-pointer select-none"
              >
                <span>Dashboard</span>
                <ArrowUpRight size={13} className="text-primary" />
              </Link>
            ) : (
              <>
                <Link
                  href="/auth"
                  className="text-[10px] font-mono font-bold uppercase tracking-wider text-zinc-400 hover:text-zinc-900 transition-colors cursor-pointer select-none"
                >
                  Sign in
                </Link>
                <Link
                  href="/auth"
                  className="h-9.5 inline-flex items-center justify-center rounded-xl bg-primary text-white font-sans font-bold text-xs px-5 hover:bg-primary/95 transition-all shadow-[0_4px_16px_rgba(255,128,62,0.16)] hover:shadow-[0_6px_20px_rgba(255,128,62,0.22)] cursor-pointer select-none"
                >
                  Get Started Free
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="pt-32 pb-20 px-6 relative w-full max-w-7xl mx-auto flex flex-col items-center justify-center text-center">
        
        {/* Sparkle Announcement Badge */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-primary/15 bg-primary/5 text-primary text-[9px] uppercase tracking-widest font-mono font-bold mb-6 shadow-sm select-none"
        >
          <Sparkles size={9} className="animate-pulse text-amber-500" />
          <span>Next-Gen Travel Synthesis Platform</span>
        </motion.div>

        {/* Catchy Visual Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="text-4xl sm:text-6xl lg:text-[68px] font-sans font-extrabold tracking-tight text-zinc-900 leading-[1.05] max-w-4xl"
        >
          Turn messy travel tickets into <span className="relative inline-block text-zinc-900">
            smart visual timelines
            <span className="absolute bottom-1 sm:bottom-2 left-0 right-0 h-1.5 sm:h-2 bg-gradient-to-r from-primary/20 via-amber-500/10 to-transparent -z-10 rounded-full" />
          </span>
        </motion.h1>

        {/* Sleek Subheading */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-6.5 text-zinc-500 text-sm sm:text-base leading-relaxed max-w-2xl font-normal font-sans"
        >
          Upload your PDF boarding passes, hotel confirmations, or ticket screenshots. GlobiAI automatically extracts, parses, and formats dates, transport details, stay durations, and custom foods into one beautiful private travel universe.
        </motion.p>

        {/* Hero CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-9.5 flex flex-col sm:flex-row gap-4 items-center justify-center w-full"
        >
          <Link href="/auth">
            <button className="group relative h-11.5 inline-flex items-center gap-2 rounded-xl bg-zinc-900 text-white font-sans font-bold text-sm px-8 hover:bg-zinc-800 transition-all shadow-[0_8px_32px_rgba(24,24,27,0.12)] duration-300 cursor-pointer select-none">
              <span>Chart your voyage</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
            </button>
          </Link>
          <button 
            onClick={() => scrollToSection("features")}
            className="h-11.5 inline-flex items-center gap-2 rounded-xl bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-600 hover:text-zinc-900 font-sans font-bold text-sm px-6 transition-all shadow-sm hover:shadow cursor-pointer select-none"
          >
            <span>Explore features</span>
          </button>
        </motion.div>

        {/* INTERACTIVE MOCKUP PORTAL CANVAS (WOW factor) */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="w-full max-w-5xl mt-16 rounded-[32px] border border-white/60 bg-white/70 shadow-[0_32px_96px_rgba(255,128,62,0.06)] backdrop-blur-xl p-4 sm:p-6 text-left relative overflow-hidden select-none border border-zinc-200/20"
        >
          {/* Top window headers */}
          <div className="flex items-center justify-between border-b border-zinc-200/40 pb-4 mb-6">
            <div className="flex items-center gap-2">
              <span className="size-2.5 rounded-full bg-rose-500/80" />
              <span className="size-2.5 rounded-full bg-amber-500/80" />
              <span className="size-2.5 rounded-full bg-emerald-500/80" />
              <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase ml-2 tracking-wider">GlobiAI Workspace Mockup</span>
            </div>
            <div className="flex gap-2">
              <span className="h-4.5 px-2 rounded bg-zinc-100/80 border border-zinc-200/20 text-[8px] font-mono font-bold text-zinc-400 uppercase flex items-center">Vault Active</span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            
            {/* Mock Vault Uploader (Col 1) */}
            <div className="lg:col-span-4 flex flex-col gap-4.5 p-4.5 rounded-2xl bg-zinc-50/50 border border-zinc-200/45 relative overflow-hidden">
              <div>
                <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wider">Vault Registry</span>
                <h4 className="text-xs font-sans font-bold text-zinc-800 tracking-tight mt-0.5">Scanned Travel Documents</h4>
              </div>

              {/* Scanning visual overlay */}
              <div className="border border-dashed border-zinc-200 rounded-xl p-4 text-center bg-white relative overflow-hidden flex flex-col items-center justify-center min-h-[140px]">
                {/* Vertical Scanner bar */}
                <div className="absolute inset-x-0 top-0 h-0.5 bg-primary/75 blur-[2px] animate-[bounce_3s_infinite]" />
                
                <UploadCloud size={20} className="text-primary animate-pulse mb-2" />
                <span className="text-[9px] font-mono font-bold text-zinc-700 uppercase tracking-wider block">JAL_Flight_JL006.pdf</span>
                <span className="text-[8px] font-mono text-zinc-400 block mt-0.5">AI Sync In Progress...</span>
              </div>

              {/* Upload checklist list */}
              <div className="flex flex-col gap-2">
                <div className="p-2 rounded bg-white border border-zinc-200/40 text-[9px] font-mono flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <FileText size={10} className="text-primary" />
                    <span className="text-zinc-600 truncate max-w-[130px]">Gracery_Hotel_Shinjuku.pdf</span>
                  </div>
                  <span className="text-emerald-500 font-bold">AI Synced</span>
                </div>
                <div className="p-2 rounded bg-white border border-zinc-200/40 text-[9px] font-mono flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <FileText size={10} className="text-primary" />
                    <span className="text-zinc-600 truncate max-w-[130px]">Shinkansen_Tokyo_Kyoto.jpg</span>
                  </div>
                  <span className="text-emerald-500 font-bold">AI Synced</span>
                </div>
              </div>
            </div>

            {/* Mock Visual Timeline (Col 2) */}
            <div className="lg:col-span-8 flex flex-col gap-4.5 p-4.5 rounded-2xl bg-white border border-zinc-200/40 shadow-[0_4px_24px_rgba(244,244,245,0.2)]">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wider">Itinerary Timeline Preview</span>
                  <h3 className="text-xs font-sans font-bold text-zinc-800 mt-0.5">Kyoto & Tokyo Autumn Getaway</h3>
                </div>
                
                {/* Simulated remaining credit badge */}
                <div className="p-2.5 rounded-xl border border-zinc-100 bg-zinc-50/50 flex flex-col gap-0.5 text-right shrink-0">
                  <span className="text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-wider">Remaining Voyage Quota</span>
                  <div className="flex items-center gap-1.5 justify-end">
                    <span className="text-[9px] font-sans font-bold text-primary">4 / 5 Left</span>
                    <span className="text-[8px] font-mono text-zinc-400">{countdownText}</span>
                  </div>
                </div>
              </div>

              {/* Timeline Items */}
              <div className="flex flex-col gap-4 relative pl-3.5 border-l border-zinc-200/60 mt-1">
                
                {/* day item 1 */}
                <div className="relative">
                  <span className="absolute -left-[19.5px] top-1 flex items-center justify-center size-3 rounded-full bg-white border border-primary/40 shadow-sm z-10">
                    <span className="size-1 rounded-full bg-primary" />
                  </span>
                  
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono font-bold text-primary uppercase">Day 1 • Transit Node</span>
                        <span className="h-3.5 px-1.5 rounded bg-zinc-100 text-[7.5px] font-mono font-bold text-zinc-500 uppercase flex items-center">Flight</span>
                      </div>
                      <h4 className="text-xs font-sans font-bold text-zinc-800 tracking-tight mt-0.5">
                        JAL 006 — New York (JFK) ➔ Tokyo (NRT)
                      </h4>
                      <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
                        Parsed departures at 13:00 from JFK Terminal 8. Confirmed Seat <span className="font-mono font-bold text-primary">12E</span>. Flight duration: 13h 40m.
                      </p>
                    </div>
                  </div>
                </div>

                {/* day item 2 */}
                <div className="relative">
                  <span className="absolute -left-[19.5px] top-1 flex items-center justify-center size-3 rounded-full bg-white border border-primary/40 shadow-sm z-10">
                    <span className="size-1 rounded-full bg-primary" />
                  </span>
                  
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono font-bold text-primary uppercase">Day 2 • Stay Booking</span>
                        <span className="h-3.5 px-1.5 rounded bg-zinc-100 text-[7.5px] font-mono font-bold text-zinc-500 uppercase flex items-center">Hotel</span>
                      </div>
                      <h4 className="text-xs font-sans font-bold text-zinc-800 tracking-tight mt-0.5">
                        Check-in at Hotel Gracery Shinjuku, Tokyo
                      </h4>
                      <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
                        Reservation code: <span className="font-mono font-bold text-zinc-700 uppercase">GR-992381</span>. Inferred check-in time starting 15:00.
                      </p>
                    </div>
                  </div>
                </div>

                {/* day item 3 */}
                <div className="relative">
                  <span className="absolute -left-[19.5px] top-1 flex items-center justify-center size-3 rounded-full bg-white border border-primary/40 shadow-sm z-10">
                    <span className="size-1 rounded-full bg-primary" />
                  </span>
                  
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] font-mono font-bold text-primary uppercase">Day 3 • Shinkansen Transit</span>
                        <span className="h-3.5 px-1.5 rounded bg-zinc-100 text-[7.5px] font-mono font-bold text-zinc-500 uppercase flex items-center">Train</span>
                      </div>
                      <h4 className="text-xs font-sans font-bold text-zinc-800 tracking-tight mt-0.5">
                        Bullet Train Nozomi 115 Express ➔ Kyoto Junction
                      </h4>
                      <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed">
                        Departs Tokyo Station at 09:30. Reserved seats in Car 4 (Mt. Fuji view side). Confirmed Uji Matcha tasting at destination.
                      </p>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </motion.div>
      </section>

      {/* CORE APP FEATURES SECTION */}
      <section id="features" className="py-24 px-6 border-t border-zinc-200/40 relative">
        <div className="w-full max-w-7xl mx-auto text-center">
          
          <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-widest block mb-3">Curated Travel Architecture</span>
          <h2 className="text-3xl sm:text-4xl font-sans font-bold text-zinc-900 tracking-tight leading-snug">
            Engineered to streamline your travel intelligence
          </h2>
          <p className="text-zinc-500 text-xs sm:text-sm max-w-lg mx-auto mt-4 font-normal leading-relaxed">
            GlobiAI does the heavy lifting, cleaning up typo-ridden scanned tickets and complex flight coordinates into one secure, fully structured portal.
          </p>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mt-16 text-left items-stretch">
            
            {/* Feature 1 */}
            <div className="p-6 rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-md flex flex-col gap-4 border border-zinc-200/20 hover:shadow-[0_12px_40px_rgba(255,128,62,0.05)] hover:border-primary/25 transition-all duration-300 select-none">
              <div className="flex items-center justify-center size-10 rounded-2xl bg-primary/10 border border-primary/20 text-primary p-2 shrink-0">
                <FileText size={18} />
              </div>
              <div>
                <h3 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">Multi-Format Smart OCR</h3>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  Upload digital PDF tickets or scanned ticket screenshots. Our intelligent OCR engine automatically falls back, scans pages, and extracts structured text.
                </p>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="p-6 rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-md flex flex-col gap-4 border border-zinc-200/20 hover:shadow-[0_12px_40px_rgba(255,128,62,0.05)] hover:border-primary/25 transition-all duration-300 select-none">
              <div className="flex items-center justify-center size-10 rounded-2xl bg-primary/10 border border-primary/20 text-primary p-2 shrink-0">
                <Sparkles size={18} />
              </div>
              <div>
                <h3 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">AI Itinerary Synthesis</h3>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  GlobiAI parses extracted text nodes against rigid travel schemas to formulate catching trip summaries, cities visited, transit paths, and checked items.
                </p>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="p-6 rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-md flex flex-col gap-4 border border-zinc-200/20 hover:shadow-[0_12px_40px_rgba(255,128,62,0.05)] hover:border-primary/25 transition-all duration-300 select-none">
              <div className="flex items-center justify-center size-10 rounded-2xl bg-primary/10 border border-primary/20 text-primary p-2 shrink-0">
                <Clock size={18} />
              </div>
              <div>
                <h3 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">Voyage Quota Limiter</h3>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  Enforces strict user generation limits (5 per 24 hours) with high-fidelity frontend countdown ticking and automated quota slot reclamation hooks.
                </p>
              </div>
            </div>

            {/* Feature 4 */}
            <div className="p-6 rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-md flex flex-col gap-4 border border-zinc-200/20 hover:shadow-[0_12px_40px_rgba(255,128,62,0.05)] hover:border-primary/25 transition-all duration-300 select-none">
              <div className="flex items-center justify-center size-10 rounded-2xl bg-primary/10 border border-primary/20 text-primary p-2 shrink-0">
                <Lock size={18} />
              </div>
              <div>
                <h3 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">Isolated Privacy Vaults</h3>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  Documents are locked securely in private buckets under isolated folder hierarchies (`userId/timestamp-name`) with strict user authorization rules.
                </p>
              </div>
            </div>

            {/* Feature 5 */}
            <div className="p-6 rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-md flex flex-col gap-4 border border-zinc-200/20 hover:shadow-[0_12px_40px_rgba(255,128,62,0.05)] hover:border-primary/25 transition-all duration-300 select-none">
              <div className="flex items-center justify-center size-10 rounded-2xl bg-primary/10 border border-primary/20 text-primary p-2 shrink-0">
                <Share2 size={18} />
              </div>
              <div>
                <h3 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">Global Shared Voyages</h3>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  Generate secure share IDs with standard dynamic layouts. Allow family, clients, and travel companions to access your public itinerary read-only.
                </p>
              </div>
            </div>

            {/* Feature 6 */}
            <div className="p-6 rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-md flex flex-col gap-4 border border-zinc-200/20 hover:shadow-[0_12px_40px_rgba(255,128,62,0.05)] hover:border-primary/25 transition-all duration-300 select-none">
              <div className="flex items-center justify-center size-10 rounded-2xl bg-primary/10 border border-primary/20 text-primary p-2 shrink-0">
                <Utensils size={18} />
              </div>
              <div>
                <h3 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">AI Food & Yelp Insights</h3>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  Automatically synthesizes curated regional delicacies, must-try local specialties, and top-tier Yelp ratings inside daily timelines.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* "HOW IT WORKS" VISUAL STEPPER */}
      <section id="how-it-works" className="py-24 px-6 bg-zinc-50/50 border-t border-zinc-200/40 relative">
        <div className="w-full max-w-7xl mx-auto">
          
          <div className="text-center mb-16">
            <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-widest block mb-3">Simplified Workflow</span>
            <h2 className="text-3xl sm:text-4xl font-sans font-bold text-zinc-900 tracking-tight">
              Three steps to complete travel organization
            </h2>
            <p className="text-zinc-500 text-xs sm:text-sm max-w-md mx-auto mt-3 font-normal leading-relaxed">
              Upload your documents and let our AI engine compile, clean, and map your visual voyage.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mt-12 items-stretch relative">
            
            {/* Step 1 */}
            <div 
              onClick={() => setActiveStep(1)}
              className={`
                p-7.5 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-6 relative select-none
                ${activeStep === 1 ? "bg-white border-primary/30 shadow-[0_16px_48px_rgba(255,128,62,0.04)]" : "bg-white/40 border-zinc-200/50 hover:bg-white/60"}
              `}
            >
              <div className="flex items-start justify-between">
                <span className="text-4xl font-mono font-bold text-primary/10">01</span>
                <span className="h-5.5 px-2 rounded-full bg-primary/10 text-primary text-[9px] font-mono font-bold uppercase tracking-wider flex items-center">Upload Vault</span>
              </div>
              <div>
                <h4 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">Load Travel Vouchers</h4>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  Drag and drop boarding passes, flight invoices, train confirmations, visa receipts, or hotel PDFs into your secure document vault. Up to 10MB per PDF.
                </p>
              </div>
            </div>

            {/* Step 2 */}
            <div 
              onClick={() => setActiveStep(2)}
              className={`
                p-7.5 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-6 relative select-none
                ${activeStep === 2 ? "bg-white border-primary/30 shadow-[0_16px_48px_rgba(255,128,62,0.04)]" : "bg-white/40 border-zinc-200/50 hover:bg-white/60"}
              `}
            >
              <div className="flex items-start justify-between">
                <span className="text-4xl font-mono font-bold text-primary/10">02</span>
                <span className="h-5.5 px-2 rounded-full bg-primary/10 text-primary text-[9px] font-mono font-bold uppercase tracking-wider flex items-center">Extract & Parse</span>
              </div>
              <div>
                <h4 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">Automated AI Structuring</h4>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  GlobiAI OCR scans selectable PDF text or screenshots, maps details, runs a structured travel schema extraction via Gemini, and resolves errors in seconds.
                </p>
              </div>
            </div>

            {/* Step 3 */}
            <div 
              onClick={() => setActiveStep(3)}
              className={`
                p-7.5 rounded-3xl border transition-all duration-300 cursor-pointer flex flex-col justify-between gap-6 relative select-none
                ${activeStep === 3 ? "bg-white border-primary/30 shadow-[0_16px_48px_rgba(255,128,62,0.04)]" : "bg-white/40 border-zinc-200/50 hover:bg-white/60"}
              `}
            >
              <div className="flex items-start justify-between">
                <span className="text-4xl font-mono font-bold text-primary/10">03</span>
                <span className="h-5.5 px-2 rounded-full bg-primary/10 text-primary text-[9px] font-mono font-bold uppercase tracking-wider flex items-center">Explore & Share</span>
              </div>
              <div>
                <h4 className="text-sm font-sans font-bold text-zinc-800 tracking-tight">Seamless Visual Timeline</h4>
                <p className="text-[11px] text-zinc-500 mt-2 leading-relaxed">
                  View transit connectors, check-in vouchers, and pre-travel checklists. Generate dynamic share links to access read-only layouts globally.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* SECURITY BANNER */}
      <section id="security" className="py-24 px-6 border-t border-zinc-200/40 relative">
        <div className="w-full max-w-5xl mx-auto rounded-[32px] border border-white/60 bg-white/70 shadow-[0_24px_64px_rgba(255,128,62,0.03)] backdrop-blur-xl p-8 sm:p-12 relative overflow-hidden flex flex-col lg:flex-row items-center justify-between gap-10 border border-zinc-200/20">
          
          <div className="max-w-md select-none">
            <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-widest block mb-3">Sovereign Data Protection</span>
            <h2 className="text-2xl sm:text-3xl font-sans font-bold text-zinc-900 tracking-tight leading-tight">
              Isolated vaults keeping your travel data safe
            </h2>
            <p className="text-zinc-500 text-xs sm:text-sm mt-4 leading-relaxed font-normal">
              All uploaded boarding passes and tickets are stored in isolated cloud buckets referencing specific mongoose user objects. Access tokens are hashed and validated on every API call.
            </p>

            {/* Checklist details */}
            <div className="flex flex-col gap-2.5 mt-6.5 text-[10px] font-mono font-bold text-zinc-600 uppercase tracking-wide">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={12} className="text-primary" />
                <span>Isolated user buckets in Supabase</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={12} className="text-primary" />
                <span>Encrypted JWT Authenticated requests</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={12} className="text-primary" />
                <span>Strict MongoDB owner validation checks</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center shrink-0">
            <div className="size-48 rounded-[32px] bg-gradient-to-br from-amber-500/10 via-[#fff1e7] to-white border border-primary/20 flex flex-col items-center justify-center shadow-inner relative group select-none">
              <Shield size={36} className="text-primary animate-pulse" />
              <span className="text-[8px] font-mono font-bold text-zinc-400 mt-3 uppercase tracking-wider block">Encryption Active</span>
            </div>
          </div>
        </div>
      </section>

      {/* PRICING & QUOTA INFO SECTION */}
      <section id="pricing" className="py-24 px-6 bg-zinc-50/50 border-t border-zinc-200/40 relative">
        <div className="w-full max-w-7xl mx-auto text-center">
          
          <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-widest block mb-3">Fair Usage Credits</span>
          <h2 className="text-3xl sm:text-4xl font-sans font-bold text-zinc-900 tracking-tight">
            Simple credits, zero complicated structures
          </h2>
          <p className="text-zinc-500 text-xs sm:text-sm max-w-md mx-auto mt-3 font-normal leading-relaxed">
            Start organizing your journeys immediately on our free tier with dynamic sliding credit controls.
          </p>

          <div className="w-full max-w-md mx-auto mt-12 p-8 rounded-3xl border border-white/80 bg-white/70 shadow-[0_16px_48px_rgba(255,128,62,0.04)] backdrop-blur-md text-left select-none border border-zinc-200/20">
            <div className="flex items-center justify-between mb-6">
              <div>
                <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-wider block">Explorer Tier</span>
                <h4 className="text-base font-sans font-bold text-zinc-800 tracking-tight mt-0.5">Free Voyage Credit Package</h4>
              </div>
              <span className="text-2xl font-extrabold text-zinc-900 font-sans">$0</span>
            </div>

            <p className="text-zinc-500 text-[11px] leading-relaxed mb-6 font-normal">
              Ideal for solo backpackers, vacationers, and weekend explorers wanting to try GlobiAI ticket scanning and structuring controls.
            </p>

            <div className="flex flex-col gap-3.5 mb-8 text-[10px] font-mono font-bold text-zinc-600 uppercase tracking-wide">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={11} className="text-primary/70" />
                <span>5 / 24h Voyage Generations Limit</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={11} className="text-primary/70" />
                <span>30MB Secure Document Vault Storage</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={11} className="text-primary/70" />
                <span>Multi-Format OCR and scanned PDF Scan</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 size={11} className="text-primary/70" />
                <span>Premium Shared Link Generation</span>
              </div>
            </div>

            <Link href="/auth" className="block w-full">
              <button className="w-full h-10.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white font-sans font-bold text-xs transition-all shadow-sm cursor-pointer select-none">
                Start Charting Free
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* FINAL INVITATION CTA */}
      <section className="py-20 px-6 border-t border-zinc-200/40 relative text-center">
        <div className="w-full max-w-4xl mx-auto rounded-[36px] bg-gradient-to-br from-zinc-900 to-zinc-950 p-8 sm:p-14 text-white relative overflow-hidden shadow-[0_32px_96px_rgba(24,24,27,0.18)]">
          
          {/* Subtle background primary glow */}
          <div className="absolute top-[-50%] left-[-20%] size-[500px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
          <div className="absolute bottom-[-50%] right-[-20%] size-[500px] rounded-full bg-primary/10 blur-[120px] pointer-events-none" />

          <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-widest block mb-4 select-none">Start Your Expedition</span>
          <h2 className="text-3xl sm:text-5xl font-sans font-extrabold tracking-tight leading-tight select-none">
            Ready to chart your next voyage?
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-md mx-auto mt-4.5 leading-relaxed font-normal select-none">
            Join thousands of smart travelers scanning, structures, and exploring visual day timelines automatically. Signup in 10 seconds.
          </p>

          <div className="mt-8 flex justify-center">
            <Link href="/auth">
              <button className="group h-11.5 px-8 inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary/95 text-white font-sans font-bold text-sm transition-all shadow-[0_6px_20px_rgba(255,128,62,0.25)] cursor-pointer select-none">
                <span>Begin synthesis</span>
                <ArrowRight size={14} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="w-full max-w-7xl mx-auto px-6 py-8 flex flex-col sm:flex-row items-center justify-between border-t border-zinc-200/45 select-none gap-4">
        <Link href="/" className="flex items-center gap-2 group cursor-pointer">
          <div className="flex items-center justify-center size-7 rounded-lg bg-primary/10 border border-primary/20 p-1 group-hover:bg-primary/20 transition-all duration-300">
            <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
          </div>
          <span className="font-mono font-bold text-sm tracking-tight text-zinc-900">
            Globi<span className="text-primary">AI</span>
          </span>
        </Link>
        <span className="text-[10px] text-zinc-400 font-mono uppercase tracking-widest font-bold">
          &copy; 2026 GlobiAI Travel Solutions. All rights reserved.
        </span>
      </footer>
    </div>
  );
}
