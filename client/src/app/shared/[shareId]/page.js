"use client";

import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Compass,
  Sparkles,
  Calendar,
  MapPin,
  Clock,
  Train,
  Hotel,
  Plane,
  Utensils,
  Camera,
  Briefcase,
  ArrowRight,
  Home,
  AlertTriangle,
  Bookmark,
  Share2,
  Copy,
  Check,
  Globe,
  CornerDownRight,
  Info
} from "lucide-react";

// Date and duration helpers
const getDurationDays = (start, end) => {
  if (!start || !end) return "Flexible";
  const s = new Date(start);
  const e = new Date(end);
  const diff = Math.ceil((e - s) / (1000 * 60 * 60 * 24));
  return `${diff + 1} Days`;
};

const getFormattedDates = (start, end) => {
  if (!start || !end) return "Flexible Dates";
  const options = { month: "short", day: "numeric" };
  const s = new Date(start).toLocaleDateString("en-US", options);
  const e = new Date(end).toLocaleDateString("en-US", { ...options, year: "numeric" });
  return `${s} - ${e}`;
};

const getTimelineNodeDetails = (slot) => {
  const act = (slot.activity || "").toLowerCase();
  let icon = <Camera size={14} />;
  let badgeText = "ACTIVITY";
  let badgeStyle = "text-primary/70 bg-primary/6 border-primary/10";
  let isFlight = false;
  let isHotel = false;
  let isTrain = false;
  let isFood = false;

  if (act.includes("flight") || act.includes("plane") || act.includes("board")) {
    icon = <Plane size={15} className="rotate-45" />;
    badgeText = "FLIGHT";
    badgeStyle = "text-primary bg-primary/6 border-primary/10";
    isFlight = true;
  } else if (act.includes("hotel") || act.includes("check-in") || act.includes("check in") || act.includes("stay") || act.includes("ryokan")) {
    icon = <Hotel size={14} />;
    badgeText = "ACCOMMODATION";
    badgeStyle = "text-amber-600 bg-amber-50 border-amber-100";
    isHotel = true;
  } else if (act.includes("train") || act.includes("rail") || act.includes("shinkansen") || act.includes("transit")) {
    icon = <Train size={14} />;
    badgeText = "TRANSIT";
    badgeStyle = "text-blue-600 bg-blue-50 border-blue-100";
    isTrain = true;
  } else if (act.includes("eat") || act.includes("food") || act.includes("ramen") || act.includes("dining") || act.includes("lunch") || act.includes("dinner") || act.includes("breakfast") || act.includes("restaurant") || act.includes("sushi") || act.includes("taste")) {
    icon = <Utensils size={14} />;
    badgeText = "LOCAL DINING";
    badgeStyle = "text-emerald-600 bg-emerald-50 border-emerald-100";
    isFood = true;
  }

  return { icon, badgeText, badgeStyle, isFlight, isHotel, isTrain, isFood };
};

export default function SharedItineraryPage() {
  const params = useParams();
  const router = useRouter();
  const shareId = params?.shareId;

  // React state hooks
  const [itinerary, setItinerary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeDay, setActiveDay] = useState(1);
  const [toast, setToast] = useState(null);

  // Auto-clear toast
  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const showToast = (message, type = "success") => {
    setToast({ message, type });
  };

  // Fetch shared itinerary details
  useEffect(() => {
    if (!shareId) return;

    const fetchSharedItinerary = async () => {
      setLoading(true);
      setError(null);

      // Support production domain resolution + fallback to local port 5000
      const apiBase = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

      try {
        const response = await fetch(`${apiBase}/api/shared-itinerary/${shareId}`);
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch shared itinerary.");
        }

        setItinerary(data.itinerary);
        
        // Default active day to first available day or 1
        const days = data.itinerary?.itineraryData?.dayPlans || [];
        if (days.length > 0) {
          setActiveDay(days[0].dayNumber || 1);
        }
      } catch (err) {
        console.error("Shared Itinerary Fetch Error:", err);
        setError(err.message || "An unexpected error occurred while loading the itinerary.");
      } finally {
        setLoading(false);
      }
    };

    fetchSharedItinerary();
  }, [shareId]);

  // Handle native Web Share API
  const handleNativeShare = async () => {
    if (!itinerary) return;

    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    const shareText = `Check out this beautiful travel voyage to ${itinerary.cities?.join(", ") || "various destinations"} on GlobiAI!`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: itinerary.title,
          text: shareText,
          url: shareUrl,
        });
        showToast("Successfully shared!", "success");
      } catch (err) {
        // Safe failover to clipboard copy if canceled
        handleCopyLink();
      }
    } else {
      handleCopyLink();
    }
  };

  // Copy shared link to clipboard
  const handleCopyLink = () => {
    if (typeof window === "undefined") return;
    navigator.clipboard.writeText(window.location.href);
    showToast("Shared URL copied to clipboard!", "success");
  };

  // Premium loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/20 via-zinc-50 to-zinc-100/10 flex flex-col items-center justify-center p-6 select-none">
        <div className="relative flex flex-col items-center gap-4">
          <div className="relative size-16 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center animate-pulse">
            <Compass size={32} className="animate-spin duration-3000 text-primary" />
          </div>
          <span className="font-heading font-bold text-xs uppercase tracking-widest text-zinc-500 animate-pulse mt-2">
            Retrieving voyage details from GlobiAI...
          </span>
        </div>
      </div>
    );
  }

  // Premium error state (if invalid/non-public share ID)
  if (error || !itinerary) {
    return (
      <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/20 via-zinc-50 to-zinc-100/10 flex flex-col justify-between overflow-hidden">
        
        {/* Header */}
        <header className="w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between z-10 select-none">
          <div onClick={() => router.push("/")} className="flex items-center gap-2 group cursor-pointer">
            <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 text-primary border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all duration-300">
              <Compass size={18} className="transition-transform group-hover:rotate-45 duration-500" />
            </div>
            <span className="font-heading font-semibold text-lg tracking-tight text-zinc-900">
              Globi<span className="text-primary">AI</span>
            </span>
          </div>
        </header>

        {/* Error Frame */}
        <main className="w-full max-w-xl mx-auto px-6 py-12 flex flex-col items-center text-center justify-center flex-grow z-10 select-none">
          <div className="size-16 rounded-2xl bg-amber-50 border border-amber-200 text-amber-500 flex items-center justify-center mb-6 shadow-sm">
            <AlertTriangle size={28} />
          </div>
          <h2 className="text-xl sm:text-2xl font-heading font-bold text-zinc-900 tracking-tight mb-3">
            Shared Voyage Unreachable
          </h2>
          <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed max-w-md mb-8">
            {error === "This itinerary is private." 
              ? "This shared itinerary's owner has disabled public link access. Please request a new invite link from the voyage creator." 
              : "We couldn't locate the requested travel itinerary. The shared link might be invalid, expired, or deleted by the owner."
            }
          </p>
          
          <button
            onClick={() => router.push("/")}
            className="group h-10 px-5 inline-flex items-center gap-2 justify-center rounded-xl bg-zinc-950 text-white font-heading font-bold text-xs uppercase tracking-wider transition-all shadow-md hover:bg-zinc-800 cursor-pointer"
          >
            <Home size={13} />
            <span>Go to Homepage</span>
          </button>
        </main>

        {/* Footer */}
        <footer className="w-full py-6 mt-auto border-t border-zinc-200/40 flex items-center justify-center select-none">
          <span className="text-[10px] text-zinc-400 font-heading font-semibold tracking-wider">
            &copy; 2026 GlobiAI. ALL RIGHTS RESERVED.
          </span>
        </footer>
      </div>
    );
  }

  // Derive active day plan structure
  const currentDayPlan = (itinerary.itineraryData?.dayPlans || []).find(
    (d) => d.dayNumber === activeDay
  ) || itinerary.itineraryData?.dayPlans?.[0];

  const highlights = itinerary.itineraryData?.overview?.highlights || [];
  const overviewInsight = highlights.length > 0 
    ? highlights[0] 
    : `Synthesized trip across ${itinerary.cities?.join(", ") || "your destinations"}. GlobiAI aggregates local ratings, suggested sightseeing times, and dining recommendations tailored specifically to your voyage.`;

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/20 via-zinc-50 to-zinc-100/10 font-sans">
      
      {/* Dynamic Toast Feedback Overlay */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2 px-4 py-2.5 rounded-xl border border-emerald-100 bg-white shadow-xl text-emerald-600 font-sans text-xs font-bold select-none"
          >
            <Check size={14} className="stroke-[3.5]" />
            <span>{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Decorative Blur Background Blobs */}
      <div className="absolute top-[-10%] left-[-5%] size-[400px] rounded-full bg-primary/3 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[20%] right-[-5%] size-[500px] rounded-full bg-amber-500/3 blur-[120px] pointer-events-none" />

      {/* Top Header */}
      <header className="w-full max-w-7xl mx-auto px-6 py-5 flex items-center justify-between z-10 select-none">
        <div onClick={() => router.push("/")} className="flex items-center gap-2 group cursor-pointer">
          <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 text-primary border border-primary/20 group-hover:bg-primary group-hover:text-white transition-all duration-300">
            <Compass size={18} className="transition-transform group-hover:rotate-45 duration-500" />
          </div>
          <span className="font-heading font-semibold text-lg tracking-tight text-zinc-900">
            Globi<span className="text-primary">AI</span>
          </span>
        </div>

        {/* Action Button: Share */}
        <button
          onClick={handleNativeShare}
          className="h-9 px-4 inline-flex items-center gap-2 rounded-xl bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-950 font-heading font-bold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow cursor-pointer"
          title="Share voyage link"
        >
          <Share2 size={13} />
          <span className="hidden sm:inline">Share Voyage</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6 z-10 flex-grow">
        
        {/* Banner Announcement / Public Mode Badge */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-3xl border border-amber-200/50 bg-amber-500/5 backdrop-blur-md select-none">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center size-9 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-600 shrink-0">
              <Globe size={16} />
            </div>
            <div className="flex flex-col gap-0.5">
              <span className="font-mono text-[9px] text-amber-600 font-bold uppercase tracking-wider">
                Public Read-Only Portal
              </span>
              <p className="text-[11px] text-zinc-500 font-medium">
                You are viewing a shared travel schedule. Create your own premium voyage plans in minutes!
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push("/auth")}
            className="group h-8.5 px-4.5 self-start sm:self-auto inline-flex items-center gap-1.5 justify-center rounded-xl bg-zinc-950 text-white font-heading font-bold text-[10.5px] uppercase tracking-wider transition-all shadow-sm hover:bg-zinc-850 cursor-pointer"
          >
            <span>Create Itinerary</span>
            <ArrowRight size={11} className="group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Two-Column Workspace Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Public Overview / Stats Summary */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            
            {/* Overview Card */}
            <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.02)] backdrop-blur-xl p-5 flex flex-col gap-4.5 select-none">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                  Shared Voyage Details
                </span>
                <h1 className="text-lg font-heading font-bold text-zinc-900 tracking-tight leading-snug">
                  {itinerary.title}
                </h1>
              </div>

              {/* Voyage Metrics */}
              <div className="grid grid-cols-2 gap-3 border-y border-zinc-200/30 py-4">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-zinc-400 font-mono uppercase font-bold tracking-wider">Timeline</span>
                  <span className="text-xs text-zinc-800 font-heading font-bold flex items-center gap-1">
                    <Calendar size={12} className="text-primary/70 shrink-0" />
                    <span>{getDurationDays(itinerary.startDate, itinerary.endDate)}</span>
                  </span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[9px] text-zinc-400 font-mono uppercase font-bold tracking-wider">Destinations</span>
                  <span className="text-xs text-zinc-800 font-heading font-bold flex items-center gap-1 truncate" title={itinerary.cities?.join(", ")}>
                    <MapPin size={12} className="text-primary/70 shrink-0" />
                    <span>{itinerary.cities?.length || 0} {itinerary.cities?.length === 1 ? "City" : "Cities"}</span>
                  </span>
                </div>
              </div>

              {/* Date details */}
              <div className="flex flex-col gap-1 font-mono text-[10px] text-zinc-650 bg-zinc-50 border border-zinc-200/30 rounded-2xl px-4 py-3 font-semibold">
                <div className="flex justify-between items-center">
                  <span>DATES:</span>
                  <span className="text-zinc-850 font-bold">{getFormattedDates(itinerary.startDate, itinerary.endDate)}</span>
                </div>
              </div>

              {/* Synthesized overview message */}
              <div className="p-4 rounded-2xl bg-primary/4 border border-primary/10 text-zinc-700 relative overflow-hidden">
                <div className="absolute top-0 right-0 size-8 bg-primary/10 rounded-bl-3xl flex items-center justify-center text-primary">
                  <Sparkles size={11} />
                </div>
                <h4 className="text-[10px] font-mono font-bold text-primary uppercase tracking-wider mb-1">
                  GlobiAI Summary
                </h4>
                <p className="text-[11px] text-zinc-600 leading-relaxed font-medium">
                  &ldquo;{overviewInsight}&rdquo;
                </p>
              </div>
            </div>

            {/* Quick Summary Cards (Stays / Transits / Eats counters if available) */}
            <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.02)] backdrop-blur-xl p-5 flex flex-col gap-4 select-none">
              <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                Voyage Highlights
              </span>
              <div className="flex flex-col gap-3">
                <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 border border-zinc-200/30">
                  <div className="flex items-center gap-2">
                    <Hotel size={13} className="text-amber-500" />
                    <span className="text-xs text-zinc-650 font-medium">Stays Secured</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-zinc-800">
                    {itinerary.itineraryData?.hotels?.length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 border border-zinc-200/30">
                  <div className="flex items-center gap-2">
                    <Plane size={13} className="text-blue-500 rotate-45" />
                    <span className="text-xs text-zinc-650 font-medium">Transit Links</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-zinc-800">
                    {itinerary.itineraryData?.transport?.length || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-50 border border-zinc-200/30">
                  <div className="flex items-center gap-2">
                    <Utensils size={13} className="text-emerald-500" />
                    <span className="text-xs text-zinc-650 font-medium">Must-Try Food</span>
                  </div>
                  <span className="text-xs font-mono font-bold text-zinc-800">
                    {itinerary.itineraryData?.foods?.length || 0}
                  </span>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Interactive Itinerary Viewer & Tabs */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Planner Frame */}
            <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.03)] backdrop-blur-xl p-5 sm:p-6 flex flex-col gap-6">
              
              {/* Timeline Header */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/30 pb-5 select-none">
                <div className="flex flex-col gap-1">
                  <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                    Interactive Voyage Itinerary
                  </span>
                  <h2 className="text-base sm:text-lg font-heading font-bold text-zinc-900 tracking-tight leading-tight">
                    {itinerary.title}
                  </h2>
                </div>
                
                <span className="self-start sm:self-auto font-mono text-[10px] text-primary font-bold bg-primary/6 border border-primary/10 rounded-full px-3 py-1">
                  {getDurationDays(itinerary.startDate, itinerary.endDate)} &bull; Read-Only
                </span>
              </div>

              {/* Day Selector Tabs */}
              <div className="flex border-b border-zinc-200/30 pb-0.5 overflow-x-auto whitespace-nowrap select-none scrollbar-none gap-2">
                {(itinerary.itineraryData?.dayPlans || []).map((dayPlan) => (
                  <button
                    key={dayPlan.dayNumber}
                    onClick={() => {
                      setActiveDay(dayPlan.dayNumber);
                    }}
                    className={`relative pb-3 px-3 text-[11px] font-heading font-bold uppercase tracking-wider transition-colors duration-300 cursor-pointer text-left
                      ${activeDay === dayPlan.dayNumber ? "text-primary" : "text-zinc-400 hover:text-zinc-700"}
                    `}
                  >
                    {activeDay === dayPlan.dayNumber && (
                      <motion.div
                        layoutId="activeDayBar"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                        transition={{ type: "spring", stiffness: 350, damping: 28 }}
                      />
                    )}
                    <span>Day {dayPlan.dayNumber}: {dayPlan.title || `Day ${dayPlan.dayNumber}`}</span>
                  </button>
                ))}
              </div>

              {/* Day Timeline Content */}
              <div className="flex flex-col gap-5 relative">
                {/* Vertical line connector */}
                <div className="absolute left-4.5 top-2 bottom-2 w-[1.5px] bg-zinc-200/80 pointer-events-none" />

                <AnimatePresence mode="wait">
                  <motion.div
                    key={`day-view-${activeDay}`}
                    initial={{ opacity: 0, x: 8 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -8 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-5 relative animate-fade-in"
                  >
                    {!currentDayPlan || !currentDayPlan.schedule || currentDayPlan.schedule.length === 0 ? (
                      <div className="w-full py-12 text-center text-zinc-400 font-medium text-xs">
                        No specific scheduled plans for Day {activeDay}.
                      </div>
                    ) : (
                      currentDayPlan.schedule.map((slot, idx) => {
                        const { icon, badgeText } = getTimelineNodeDetails(slot);
                        return (
                          <div key={idx} className="flex gap-4 relative group">
                            {/* Icon Pin */}
                            <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                              {slot.emoji ? (
                                <span className="text-sm leading-none">{slot.emoji}</span>
                              ) : (
                                icon
                              )}
                            </div>
                            
                            {/* Schedule Slot Details Card */}
                            <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                              <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">
                                  {slot.timeSlot || "Flexible"} &bull; {badgeText}
                                </span>
                                <span className="font-mono text-[8px] bg-primary/6 border border-primary/10 rounded px-1.5 py-0.5 text-primary font-bold uppercase tracking-wider">
                                  GlobiAI Synced
                                </span>
                              </div>

                              <div className="border-b border-zinc-200/40 pb-3 mb-3">
                                <h4 className="text-sm font-heading font-bold text-zinc-850 tracking-tight leading-tight">
                                  {slot.activity}
                                </h4>
                              </div>

                              {slot.description && (
                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed">
                                  {slot.description}
                                </p>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* GRID SECTIONS: HOTELS, TRANSITS, FOODS & ACTIVITIES */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4 border-t border-zinc-200/40 pt-6">
                
                {/* Hotels Reservarions Card */}
                {(itinerary.itineraryData?.hotels || []).length > 0 && (
                  <div className="p-5 rounded-3xl border border-zinc-200/30 bg-zinc-50/20 shadow-sm flex flex-col gap-3">
                    <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2 select-none">
                      <Hotel size={14} className="text-amber-500" />
                      <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Hotel Stays</h3>
                    </div>
                    <div className="flex flex-col gap-3">
                      {(itinerary.itineraryData?.hotels || []).map((hotel, idx) => (
                        <div key={idx} className="text-xs bg-white border border-zinc-200/40 rounded-2xl p-3.5 shadow-sm hover:border-zinc-300 transition-colors">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-850 flex items-center gap-1.5">
                              <span>{hotel.emoji || "🏨"}</span>
                              <span>{hotel.name}</span>
                            </span>
                          </div>
                          {hotel.address && <p className="text-[10px] text-zinc-400 mt-1">📍 {hotel.address}</p>}
                          {(hotel.checkIn || hotel.checkOut) && (
                            <div className="flex gap-4 mt-2 font-mono text-[9px] text-zinc-500 font-bold border-t border-zinc-150/40 pt-2">
                              {hotel.checkIn && <span>CHECK-IN: {hotel.checkIn}</span>}
                              {hotel.checkOut && <span>CHECK-OUT: {hotel.checkOut}</span>}
                            </div>
                          )}
                          {hotel.notes && (
                            <p className="text-[10px] text-zinc-500 mt-2 leading-relaxed border-t border-zinc-150/40 pt-2 italic">
                              {hotel.notes}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Transit Details Card */}
                {(itinerary.itineraryData?.transport || []).length > 0 && (
                  <div className="p-5 rounded-3xl border border-zinc-200/30 bg-zinc-50/20 shadow-sm flex flex-col gap-3">
                    <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2 select-none">
                      <Plane size={14} className="text-blue-500 rotate-45" />
                      <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Transit Details</h3>
                    </div>
                    <div className="flex flex-col gap-3">
                      {(itinerary.itineraryData?.transport || []).map((t, idx) => (
                        <div key={idx} className="text-xs bg-white border border-zinc-200/40 rounded-2xl p-3.5 shadow-sm hover:border-zinc-300 transition-colors">
                          <div className="flex items-center gap-1.5 font-bold text-zinc-850">
                            <span>{t.emoji || "✈️"}</span>
                            <span>{t.type}</span>
                          </div>
                          <p className="text-[10.5px] text-zinc-500 mt-2 leading-relaxed border-t border-zinc-150/40 pt-2 font-medium">
                            {t.details}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Foods to Try Card */}
                {(itinerary.itineraryData?.foods || []).length > 0 && (
                  <div className="p-5 rounded-3xl border border-zinc-200/30 bg-zinc-50/20 shadow-sm flex flex-col gap-3">
                    <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2 select-none">
                      <Utensils size={14} className="text-emerald-500" />
                      <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Must-Try Food</h3>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {(itinerary.itineraryData?.foods || []).map((food, idx) => (
                        <div key={idx} className="flex gap-3 p-3 bg-white border border-zinc-200/30 rounded-2xl shadow-sm">
                          <span className="text-xl shrink-0 mt-0.5">{food.emoji || "🍜"}</span>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-zinc-800">{food.name}</span>
                            <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed font-medium">
                              {food.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Top Activities Card */}
                {(itinerary.itineraryData?.activities || []).length > 0 && (
                  <div className="p-5 rounded-3xl border border-zinc-200/30 bg-zinc-50/20 shadow-sm flex flex-col gap-3">
                    <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2 select-none">
                      <Camera size={14} className="text-primary" />
                      <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Top Activities</h3>
                    </div>
                    <div className="flex flex-col gap-2.5">
                      {(itinerary.itineraryData?.activities || []).map((act, idx) => (
                        <div key={idx} className="flex gap-3 p-3 bg-white border border-zinc-200/30 rounded-2xl shadow-sm">
                          <span className="text-xl shrink-0 mt-0.5">{act.emoji || "✨"}</span>
                          <div className="flex flex-col">
                            <span className="text-[11px] font-bold text-zinc-850">{act.name}</span>
                            <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed font-medium">
                              {act.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>

              {/* Notes / Tips (If present in schema) */}
              {(itinerary.itineraryData?.notes || []).length > 0 && (
                <div className="p-5 rounded-3xl border border-zinc-200/30 bg-zinc-50/20 shadow-sm flex flex-col gap-3 mt-2">
                  <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2 select-none">
                    <Info size={14} className="text-zinc-650" />
                    <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Practical Notes & Tips</h3>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {(itinerary.itineraryData?.notes || []).map((note, idx) => (
                      <div key={idx} className="flex gap-2.5 p-3.5 bg-white border border-zinc-200/30 rounded-2xl shadow-sm items-start">
                        <CornerDownRight size={11} className="text-primary/70 shrink-0 mt-1" />
                        <p className="text-[10.5px] text-zinc-650 leading-relaxed font-medium">
                          {note}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Timeline Footer */}
              <div className="flex items-center justify-between border-t border-zinc-200/30 pt-4.5 text-[9px] font-mono font-bold text-zinc-400 uppercase select-none">
                <span className="flex items-center gap-1.5">
                  <Briefcase size={12} className="text-primary/60" />
                  <span>GlobiAI Public Document Synthesis</span>
                </span>
                <span>
                  &bull; Dynamic schedule loaded successfully
                </span>
              </div>

            </div>
          </div>

        </div>

        {/* Premium Brand Promotion CTA Banner */}
        <div className="w-full mt-8 p-8 rounded-3xl border border-white/60 bg-gradient-to-br from-white/90 via-zinc-50/90 to-amber-500/5 shadow-[0_24px_80px_rgba(255,128,62,0.05)] backdrop-blur-xl flex flex-col sm:flex-row items-center justify-between gap-6 overflow-hidden relative select-none">
          <div className="absolute top-[-50%] right-[-10%] size-72 rounded-full bg-primary/4 blur-3xl pointer-events-none" />
          
          <div className="flex flex-col gap-2 text-center sm:text-left z-10">
            <div className="inline-flex items-center gap-1.5 self-center sm:self-start px-2.5 py-0.5 rounded-full border border-primary/20 bg-primary/5 text-primary text-[9px] uppercase tracking-wider font-heading font-bold mb-1 shadow-sm">
              <Sparkles size={9} />
              <span>Created with GlobiAI</span>
            </div>
            <h3 className="text-base sm:text-lg font-heading font-bold text-zinc-950 tracking-tight leading-snug">
              Synthesize your own beautiful voyages
            </h3>
            <p className="text-[11px] text-zinc-500 leading-relaxed font-medium max-w-lg">
              Say goodbye to messy document folders and hardcoded schedules. Upload tickets, reservations, and PDF invoices to extract structured travel data and design gorgeous interactive planners in seconds.
            </p>
          </div>

          <button
            onClick={() => router.push("/auth")}
            className="group h-11 px-6 inline-flex items-center gap-2 shrink-0 justify-center rounded-xl bg-primary text-white font-sans font-semibold text-xs uppercase tracking-wider transition-all shadow-[0_6px_20px_rgba(255,128,62,0.2)] hover:shadow-[0_8px_24px_rgba(255,128,62,0.3)] hover:bg-primary/95 duration-250 cursor-pointer z-10"
          >
            <span>Build My Voyage</span>
            <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform stroke-[2.5]" />
          </button>
        </div>

      </main>

      {/* Page Footer */}
      <footer className="w-full py-6 mt-12 border-t border-zinc-200/40 flex flex-col sm:flex-row items-center justify-between px-6 max-w-7xl mx-auto gap-4 select-none">
        <span className="text-[10px] text-zinc-400 font-heading font-semibold tracking-wider uppercase">
          &copy; 2026 GlobiAI. ALL RIGHTS RESERVED.
        </span>
        <div className="flex items-center gap-4.5 font-mono text-[9px] text-zinc-400 uppercase font-bold">
          <span>AI TRAVEL REVOLUTIONIZED</span>
        </div>
      </footer>

    </div>
  );
}
