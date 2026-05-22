"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "boring-avatars";
import { 
  Compass, 
  LogOut, 
  Sparkles, 
  Calendar, 
  MapPin, 
  Clock, 
  Train, 
  Hotel, 
  Trash2, 
  UploadCloud, 
  FileText, 
  CheckCircle2, 
  Plus, 
  ArrowRight,
  Briefcase,
  Utensils,
  Camera,
  ChevronRight,
  Menu,
  X,
  Plane,
  Database,
  Globe,
  CheckSquare,
  Activity,
  Award,
  Star,
  Tag,
  ArrowLeftRight
} from "lucide-react";
import { useAuth } from "@/lib/authContext";

export default function DashboardPage() {
  const { user, loading, logout, showToast } = useAuth();
  const router = useRouter();
  
  // Navigation Tabs state: "dashboard" or "planner"
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Simulated Mobile Sidebar toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Itinerary planner specific day tab state
  const [activeDay, setActiveDay] = useState(1);

  // Mock checklist items that users can toggle interactively!
  const [checklist, setChecklist] = useState([
    { id: 1, text: "Confirm passport validity (6+ months)", completed: true },
    { id: 2, text: "Complete Japan Airlines JL006 check-in", completed: true },
    { id: 3, text: "Exchange JPY Cash currency vouchers", completed: false },
    { id: 4, text: "Purchase Hakone Free Pass & Gion tickets", completed: false },
  ]);

  const toggleChecklistItem = (id) => {
    setChecklist(prev => 
      prev.map(item => item.id === id ? { ...item, completed: !item.completed } : item)
    );
    showToast("Checklist item updated", "success");
  };

  // Mock list of itineraries, permitting user deletion to test empty states!
  const [itineraries, setItineraries] = useState([
    {
      id: "trip-1",
      title: "7-Day Autumn Escape to Kyoto & Tokyo",
      dates: "Oct 12 - Oct 19, 2026",
      duration: "7 Days",
      cities: ["Kyoto", "Tokyo", "Nara"],
      summary: "Experience the peak autumn foliage in historical temples, transit via Shinkansen bullet train, and explore neon-drenched Tokyo nights.",
      status: "Ready",
      documentCount: 3,
    },
    {
      id: "trip-2",
      title: "4-Day Vatican & Rome Retreat",
      dates: "Dec 03 - Dec 07, 2026",
      duration: "4 Days",
      cities: ["Rome", "Vatican City"],
      summary: "A compact culture-rich voyage mapping historical basilicas, Roman amphitheaters, and premium traditional culinary highlights.",
      status: "Ready",
      documentCount: 2,
    }
  ]);

  // Simulated list of parsed documents for document log table
  const [documents, setDocuments] = useState([
    { id: "doc-1", name: "JAL_Flight_JL006_Ticket.pdf", size: "1.4 MB", date: "May 22, 2026", type: "Flight" },
    { id: "doc-2", name: "Gracery_Hotel_Shinjuku.pdf", size: "820 KB", date: "May 22, 2026", type: "Hotel" },
    { id: "doc-3", name: "Kyoto_Ryokan_Machiya.pdf", size: "950 KB", date: "May 22, 2026", type: "Hotel" },
    { id: "doc-4", name: "Italo_Train_9932_Voucher.pdf", size: "1.1 MB", date: "May 21, 2026", type: "Train" }
  ]);

  // Upload simulation states
  const [isSimulatingUpload, setIsSimulatingUpload] = useState(false);
  const [uploadProgressStep, setUploadProgressStep] = useState(0);
  const [dragActive, setDragActive] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  // Upload simulation timer loop
  useEffect(() => {
    let interval = null;
    if (isSimulatingUpload) {
      interval = setInterval(() => {
        setUploadProgressStep((prev) => {
          if (prev >= 2) {
            clearInterval(interval);
            // After 3 steps, finalize and add new mock trip!
            setTimeout(() => {
              setIsSimulatingUpload(false);
              const newTrip = {
                id: `trip-${Date.now()}`,
                title: "5-Day Adventure in Tokyo & Hakone",
                dates: "May 15 - May 20, 2026",
                duration: "5 Days",
                cities: ["Tokyo", "Hakone"],
                summary: "Dynamic city strolls in Shibuya combined with peaceful hot-spring stays, viewing Mt. Fuji, and private cabin ryokans.",
                status: "Ready",
                documentCount: 2,
              };
              setItineraries((prevTrips) => [newTrip, ...prevTrips]);
              
              // Append a new document to the document logs!
              const newDoc = {
                id: `doc-${Date.now()}`,
                name: "Hakone_Ryokan_Voucher.pdf",
                size: "1.2 MB",
                date: "May 23, 2026",
                type: "Hotel"
              };
              setDocuments((prevDocs) => [newDoc, ...prevDocs]);

              setActiveTab("dashboard"); // Switch to dashboard to see it!
              showToast("Travel documents parsed and itinerary built!", "success");
            }, 1000);
            return prev;
          }
          return prev + 1;
        });
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isSimulatingUpload, showToast]);

  // Early return after all hooks are declared!
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Compass size={32} className="text-primary animate-spin" />
      </div>
    );
  }

  // Trigger simulated file processing
  const handleSimulatedUpload = (e) => {
    if (e) e.preventDefault();
    setIsSimulatingUpload(true);
    setUploadProgressStep(0);
  };

  const handleDeleteTrip = (id, e) => {
    e.stopPropagation();
    setItineraries((prev) => prev.filter((trip) => trip.id !== id));
    showToast("Itinerary deleted successfully.", "success");
  };

  const handleDeleteDoc = (id, name, e) => {
    e.stopPropagation();
    setDocuments((prev) => prev.filter((doc) => doc.id !== id));
    showToast(`Deleted document ${name}`, "success");
  };

  // Drag and drop event handlers
  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleSimulatedUpload();
    }
  };

  const uploadStepsText = [
    "Reading tickets & travel documents...",
    "Gemini AI extracting flight, train & stay data...",
    "Structuring daily timeline & food suggestions..."
  ];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden relative flex bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/20 via-zinc-50 to-zinc-100/10 text-zinc-900 font-sans antialiased overflow-x-hidden">
      
      {/* Decorative blurred background shapes */}
      <div className="absolute top-[-20%] right-[-10%] size-[600px] rounded-full bg-primary/5 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] size-[600px] rounded-full bg-amber-500/5 blur-[130px] pointer-events-none" />

      {/* MOBILE HEADER BAR */}
      <div className="lg:hidden w-full h-16 border-b border-zinc-200/40 bg-white/40 backdrop-blur-md fixed top-0 left-0 z-30 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 text-primary border border-primary/20">
            <Compass size={16} className="rotate-45" />
          </div>
          <span className="font-heading font-semibold text-sm tracking-tight text-zinc-900">
            Globi<span className="text-primary">AI</span>
          </span>
        </div>
        
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="size-9 rounded-xl border border-zinc-200/60 bg-white flex items-center justify-center text-zinc-600 cursor-pointer"
        >
          {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* LEFT SIDEBAR: User Info & Navigation */}
      <aside className={`
        w-[280px] shrink-0 border-r border-zinc-200/50 bg-white/50 backdrop-blur-xl flex-col justify-between p-6 fixed inset-y-0 left-0 z-40 transition-transform duration-300 select-none flex
        lg:translate-x-0 lg:static lg:h-screen lg:bg-white/30
        ${mobileMenuOpen ? "translate-x-0 pt-20" : "-translate-x-full lg:translate-x-0"}
      `}>
        <div className="flex flex-col gap-8">
          
          {/* Logo Branding (Desktop only) */}
          <div className="hidden lg:flex items-center gap-2.5">
            <div className="flex items-center justify-center size-9 rounded-xl bg-primary/10 text-primary border border-primary/20">
              <Compass size={18} className="rotate-45" />
            </div>
            <span className="font-heading font-bold text-base tracking-tight text-zinc-900">
              Globi<span className="text-primary">AI</span>
            </span>
          </div>

          {/* User Profile Area */}
          <div className="p-4.5 rounded-2xl border border-white/60 bg-white/70 shadow-[0_8px_30px_rgb(244,244,245,0.4)] flex items-center gap-3">
            <div className="relative rounded-xl overflow-hidden border border-zinc-200/40 p-0.5 bg-white shrink-0">
              <Avatar
                size={42}
                name={user.name || "Traveler"}
                variant="beam"
                colors={["#ff803e", "#fedec9", "#fff1e7", "#18181b", "#f4f4f5"]}
              />
            </div>
            <div className="flex flex-col overflow-hidden max-w-[170px]">
              <h4 className="text-sm font-heading font-semibold text-zinc-800 leading-tight truncate">
                {user.name}
              </h4>
              <div className="mt-1 self-start inline-flex items-center px-2 py-0.5 rounded-md bg-primary/8 border border-primary/10 font-mono text-[9px] text-primary font-medium tracking-wide uppercase">
                {user.tagline || "Solo Explorer"}
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex flex-col gap-1">
            
            {/* Dashboard Tab */}
            <button
              onClick={() => {
                setActiveTab("dashboard");
                setMobileMenuOpen(false);
              }}
              className={`relative h-10.5 rounded-xl flex items-center gap-3 px-4 text-xs font-heading font-semibold uppercase tracking-wider transition-colors duration-300 cursor-pointer w-full text-left
                ${activeTab === "dashboard" ? "text-primary" : "text-zinc-500 hover:text-zinc-900"}
              `}
            >
              {activeTab === "dashboard" && (
                <motion.div
                  layoutId="activeTabBg"
                  className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Calendar size={14} className="relative z-10" />
              <span className="relative z-10">Dashboard</span>
            </button>

            {/* Itinerary Planner Tab */}
            <button
              onClick={() => {
                setActiveTab("planner");
                setMobileMenuOpen(false);
              }}
              className={`relative h-10.5 rounded-xl flex items-center gap-3 px-4 text-xs font-heading font-semibold uppercase tracking-wider transition-colors duration-300 cursor-pointer w-full text-left
                ${activeTab === "planner" ? "text-primary" : "text-zinc-500 hover:text-zinc-900"}
              `}
            >
              {activeTab === "planner" && (
                <motion.div
                  layoutId="activeTabBg"
                  className="absolute inset-0 rounded-xl bg-primary/10 border border-primary/10"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              <Sparkles size={14} className="relative z-10" />
              <span className="relative z-10">Itinerary Planner</span>
            </button>

          </nav>
        </div>

        {/* Sidebar Sign Out Footer (Redesigned with Shimmer & Rose Accents) */}
        <button
          onClick={logout}
          className="group relative h-11 w-full rounded-xl border border-zinc-200/40 bg-zinc-50/50 hover:bg-rose-50/50 hover:border-rose-200/40 text-zinc-400 hover:text-rose-600 font-heading font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer transition-all duration-300 select-none shadow-sm hover:shadow-[0_4px_12px_rgba(225,29,72,0.04)] overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-rose-500/0 via-rose-500/5 to-rose-500/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 ease-out" />
          <span className="relative z-10">Sign out</span>
          <LogOut size={13} className="relative z-10 group-hover:translate-x-0.5 transition-transform duration-300" />
        </button>
      </aside>

      {/* OVERLAY for Mobile menu */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/10 backdrop-blur-sm z-30 lg:hidden"
        />
      )}

      {/* MAIN CONTAINER: Workspace content */}
      <main className="flex-1 min-w-0 p-6 pt-22 lg:pt-8 max-w-7xl mx-auto flex flex-col gap-6 relative z-10 lg:h-screen lg:overflow-y-auto scrollbar-none">
        
        {/* Dynamic transition wrap */}
        <AnimatePresence mode="wait">
          {activeTab === "dashboard" ? (
            
            /* VIEW 1: traveler dashboard (Trips overview / History) */
            <motion.div
              key="dashboard-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-6"
            >
              {/* Header section */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-200/40 pb-5">
                <div className="select-none">
                  <h1 className="text-xl sm:text-2xl font-heading font-bold tracking-tight text-zinc-900">
                    Traveler Dashboard
                  </h1>
                  <p className="text-xs text-zinc-400 font-medium mt-1 font-mono uppercase tracking-wider">
                    Past & upcoming journeys
                  </p>
                </div>
                
                {/* CTA to start new planner */}
                <button
                  onClick={() => setActiveTab("planner")}
                  className="group h-10.5 inline-flex items-center justify-center gap-2 rounded-xl bg-primary text-white font-heading font-semibold text-xs uppercase tracking-wide px-5 hover:bg-primary/95 transition-all shadow-[0_4px_16px_rgba(255,128,62,0.15)] cursor-pointer select-none"
                >
                  <span>Build New Itinerary</span>
                  <Plus size={14} className="stroke-[2.5]" />
                </button>
              </div>

              {/* SAAS TOP-LEVEL STATISTICS ROW */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none">
                
                {/* Metric 1: Trips Planned */}
                <div className="p-4.5 rounded-2xl border border-white/60 bg-white/60 shadow-[0_4px_20px_rgba(244,244,245,0.3)] backdrop-blur-md flex items-center gap-3.5">
                  <div className="flex items-center justify-center size-10 rounded-xl bg-primary/8 text-primary border border-primary/10">
                    <Activity size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Trips Planned</span>
                    <span className="text-sm font-heading font-bold text-zinc-800 mt-0.5">
                      {itineraries.length} Active <span className="inline-block size-1.5 rounded-full bg-emerald-500 animate-ping ml-1" />
                    </span>
                  </div>
                </div>

                {/* Metric 2: Cities Explored */}
                <div className="p-4.5 rounded-2xl border border-white/60 bg-white/60 shadow-[0_4px_20px_rgba(244,244,245,0.3)] backdrop-blur-md flex items-center gap-3.5">
                  <div className="flex items-center justify-center size-10 rounded-xl bg-zinc-100 text-zinc-700 border border-zinc-200/40">
                    <Globe size={18} />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Cities Visited</span>
                    <span className="text-sm font-heading font-bold text-zinc-800 mt-0.5">
                      {itineraries.reduce((acc, t) => acc + t.cities.length, 0)} Destinations
                    </span>
                  </div>
                </div>

                {/* Metric 3: Vault Storage Progress */}
                <div className="p-4.5 rounded-2xl border border-white/60 bg-white/60 shadow-[0_4px_20px_rgba(244,244,245,0.3)] backdrop-blur-md flex flex-col justify-center gap-1.5 flex-grow">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Vault Storage</span>
                    <span className="text-[9px] text-zinc-500 font-mono font-bold">18.5 / 30 MB</span>
                  </div>
                  {/* Quota storage indicator bar */}
                  <div className="w-full h-2 bg-zinc-100/80 rounded-full overflow-hidden border border-zinc-200/20">
                    <div className="h-full bg-gradient-to-r from-primary to-amber-500 rounded-full" style={{ width: "61.6%" }} />
                  </div>
                </div>

                {/* Metric 4: AI Engine Credits Status */}
                <div className="p-4.5 rounded-2xl border border-white/60 bg-white/60 shadow-[0_4px_20px_rgba(244,244,245,0.3)] backdrop-blur-md flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    <div className="flex items-center justify-center size-10 rounded-xl bg-amber-500/8 text-amber-600 border border-amber-500/10">
                      <Award size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">AI Synthesis</span>
                      <span className="text-sm font-heading font-bold text-zinc-800 mt-0.5">24 / 25 Runs</span>
                    </div>
                  </div>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-amber-100 text-[8px] font-mono font-bold text-amber-700 tracking-wide uppercase border border-amber-200 animate-pulse">PRO</span>
                </div>

              </div>

              {/* ITINERARIES CONTAINER (Checks for populated vs empty states) */}
              {itineraries.length === 0 ? (
                
                /* EMPTY STATE SCENARIO */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full min-h-[420px] rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.04)] backdrop-blur-xl flex flex-col items-center justify-center p-8 text-center"
                >
                  <div className="flex items-center justify-center size-16 rounded-2xl bg-primary/10 border border-primary/20 text-primary mb-6 animate-pulse">
                    <Compass size={28} className="rotate-45" />
                  </div>
                  
                  <h3 className="text-base sm:text-lg font-heading font-bold text-zinc-900 tracking-tight mb-2">
                    No voyages charted yet
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-sm leading-relaxed mb-6 font-medium">
                    Upload your PDF flight tickets, hotel stay confirmations, or transit receipts, and watch our AI instantly build a structured day-by-day itinerary.
                  </p>

                  <button
                    onClick={() => setActiveTab("planner")}
                    className="group h-10.5 px-6 inline-flex items-center gap-2 justify-center rounded-xl bg-white border border-zinc-200/80 hover:border-zinc-300 text-zinc-700 hover:text-zinc-900 font-heading font-bold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow cursor-pointer select-none"
                  >
                    <span>Upload your first document</span>
                    <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </motion.div>
                
              ) : (
                
                /* POPULATED STATE SCENARIO: Gorgeous split panel layout */
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start pb-8">
                  
                  {/* COLUMN A & B: ITINERARY TRIP LIST (2/3 width) */}
                  <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {itineraries.map((trip) => (
                        <motion.div
                          key={trip.id}
                          layout
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          className="group flex flex-col justify-between p-6 rounded-3xl border border-white/60 bg-white/60 hover:bg-white hover:border-white hover:shadow-[0_20px_50px_rgba(255,128,62,0.05)] backdrop-blur-xl transition-all duration-300 relative cursor-pointer"
                          onClick={() => {
                            // Switch to Itinerary Planner tab to interact with visual day timelines!
                            setActiveTab("planner");
                            showToast(`Viewing timeline for ${trip.title}`, "info");
                          }}
                        >
                          <div>
                            {/* Header Details */}
                            <div className="flex items-center justify-between gap-4 mb-4 select-none">
                              <span className="font-mono text-[10px] text-primary font-bold bg-primary/6 border border-primary/10 rounded-full px-2.5 py-0.5">
                                {trip.duration}
                              </span>
                              <div className="flex gap-1">
                                {trip.cities.map((city, idx) => (
                                  <span key={idx} className="font-mono text-[9px] text-zinc-500 font-bold bg-zinc-100 border border-zinc-200/50 rounded-full px-2 py-0.5">
                                    {city}
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* Title */}
                            <h3 className="text-sm sm:text-base font-heading font-bold text-zinc-900 tracking-tight group-hover:text-primary transition-colors duration-250 mb-2 leading-snug">
                              {trip.title}
                            </h3>

                            {/* Dates */}
                            <div className="flex items-center gap-1.5 text-zinc-400 font-mono text-[10px] uppercase font-bold mb-3 select-none">
                              <Calendar size={11} className="text-zinc-400" />
                              <span>{trip.dates}</span>
                            </div>

                            {/* Summary */}
                            <p className="text-zinc-500 text-xs font-normal leading-relaxed line-clamp-3">
                              {trip.summary}
                            </p>
                          </div>

                          {/* Footer Actions */}
                          <div className="flex items-center justify-between border-t border-zinc-200/40 mt-5 pt-3.5 select-none">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                              <FileText size={12} />
                              <span>{trip.documentCount} Document{trip.documentCount > 1 ? "s" : ""}</span>
                            </div>

                            <button
                              onClick={(e) => handleDeleteTrip(trip.id, e)}
                              className="size-8 rounded-lg hover:bg-rose-50 text-zinc-400 hover:text-rose-600 flex items-center justify-center border border-transparent hover:border-rose-100 transition-all cursor-pointer"
                              title="Delete trip itinerary"
                            >
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* DOCUMENT LOG TABLE: Realism feature for parsed vouchers */}
                    <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-xl p-6 flex flex-col gap-4">
                      <div className="flex items-center justify-between border-b border-zinc-200/30 pb-3 select-none">
                        <div className="flex flex-col">
                          <h3 className="text-sm font-heading font-bold text-zinc-950 tracking-tight">Recent Travel Documents</h3>
                          <span className="text-[9px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Historical parser catalog</span>
                        </div>
                        <span className="font-mono text-[9px] text-primary font-bold bg-primary/6 border border-primary/10 rounded-full px-2.5 py-0.5 uppercase tracking-wide">OCR PIPELINE READY</span>
                      </div>

                      <div className="overflow-x-auto select-none">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="border-b border-zinc-200/20 text-zinc-400 font-mono uppercase text-[9px] font-bold">
                              <th className="pb-2.5 font-bold">Document Name</th>
                              <th className="pb-2.5 font-bold">File Size</th>
                              <th className="pb-2.5 font-bold">Upload Date</th>
                              <th className="pb-2.5 font-bold">Parsing Status</th>
                              <th className="pb-2.5 text-right font-bold">Action</th>
                            </tr>
                          </thead>
                          <tbody>
                            {documents.map((doc) => (
                              <tr key={doc.id} className="border-b border-zinc-200/10 hover:bg-zinc-50/20 transition-colors">
                                <td className="py-3 font-medium text-zinc-800 flex items-center gap-2">
                                  <FileText size={13} className="text-primary/70 shrink-0" />
                                  <span className="truncate max-w-[200px]" title={doc.name}>{doc.name}</span>
                                </td>
                                <td className="py-3 font-mono text-zinc-500 font-bold text-[10px]">{doc.size}</td>
                                <td className="py-3 text-zinc-500 font-medium">{doc.date}</td>
                                <td className="py-3">
                                  <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-2 py-0.2 uppercase">
                                    <CheckCircle2 size={9} />
                                    <span>AI Synced</span>
                                  </span>
                                </td>
                                <td className="py-3 text-right">
                                  <button
                                    onClick={(e) => handleDeleteDoc(doc.id, doc.name, e)}
                                    className="p-1 rounded hover:bg-rose-50 text-zinc-400 hover:text-rose-600 transition-colors cursor-pointer"
                                  >
                                    <Trash2 size={11} />
                                  </button>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>

                  {/* COLUMN C: USER UTILITY & GEMINI INSIGHTS SIDEBAR (1/3 width) */}
                  <div className="lg:col-span-1 flex flex-col gap-6 select-none lg:sticky lg:top-8 self-start">
                    
                    {/* SAAS CHECKLIST WIDGET */}
                    <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-xl p-5 flex flex-col gap-4">
                      <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-3">
                        <CheckSquare size={16} className="text-primary" />
                        <div>
                          <h3 className="text-xs sm:text-sm font-heading font-bold text-zinc-950 tracking-tight leading-tight">Trip Checklist</h3>
                          <span className="text-[9px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Before you fly out</span>
                        </div>
                      </div>

                      <div className="flex flex-col gap-2.5">
                        {checklist.map((item) => (
                          <div 
                            key={item.id} 
                            onClick={() => toggleChecklistItem(item.id)}
                            className="flex items-start gap-2.5 p-2 rounded-xl hover:bg-zinc-50/40 cursor-pointer transition-colors border border-transparent hover:border-zinc-200/20"
                          >
                            <div className={`mt-0.5 size-4.5 rounded border flex items-center justify-center shrink-0 transition-all ${item.completed ? "bg-primary border-primary text-white" : "border-zinc-300 bg-white"}`}>
                              {item.completed && <CheckCircle2 size={10} className="stroke-[3]" />}
                            </div>
                            <span className={`text-[11px] leading-snug font-medium transition-colors ${item.completed ? "line-through text-zinc-400" : "text-zinc-600"}`}>
                              {item.text}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* GEMINI SMART TRAVEL ASSISTANT INSIGHTS CARD */}
                    <div className="rounded-3xl border border-primary/15 bg-[linear-gradient(to_bottom_right,_rgba(255,128,62,0.06),_rgba(245,158,11,0.02))] p-5 shadow-[0_8px_30px_rgba(255,128,62,0.03)] flex flex-col gap-3 relative overflow-hidden group">
                      {/* Decorative elements */}
                      <div className="absolute right-[-10%] top-[-10%] size-20 rounded-full bg-primary/10 blur-xl pointer-events-none group-hover:bg-primary/15 transition-all" />
                      
                      <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center size-7 rounded-lg bg-primary/10 text-primary border border-primary/20">
                          <Sparkles size={13} className="animate-pulse" />
                        </div>
                        <span className="text-[10px] text-primary font-mono font-bold uppercase tracking-wider">Gemini Guide Insights</span>
                      </div>

                      <p className="text-[11px] leading-relaxed text-zinc-600 font-medium">
                        &ldquo;Autumn foliage in Kyoto peaks during mid-October. Kyoto Temples (Kiyomizu-dera & Fushimi Inari) experience heavy crowds between 10:00 AM and 3:00 PM. <strong className="text-zinc-800 font-bold">Gemini suggests</strong> visiting Kiyomizu-dera at 6:30 AM to catch the quiet sunrise light.&rdquo;
                      </p>

                      <div className="border-t border-zinc-200/50 pt-2.5 flex items-center justify-between mt-1 text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                        <span>💡 Tip based on Autumn getaways</span>
                        <span className="text-primary hover:underline cursor-pointer flex items-center gap-0.5" onClick={() => setActiveTab("planner")}>
                          View Timeline <ChevronRight size={10} />
                        </span>
                      </div>
                    </div>

                  </div>

                </div>
              )}
            </motion.div>
          ) : (
            
            /* VIEW 2: TRAVEL PLANNER (Document uploads & Timeline visuals) */
            <motion.div
              key="planner-view"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-6"
            >
              
              {/* Header Title */}
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-zinc-200/40 pb-5">
                <div className="select-none">
                  <h1 className="text-xl sm:text-2xl font-heading font-bold tracking-tight text-zinc-900">
                    Itinerary Planner
                  </h1>
                  <p className="text-xs text-zinc-400 font-medium mt-1 font-mono uppercase tracking-wider">
                    Upload documents & build timelines
                  </p>
                </div>
              </div>

              {/* SPLIT PANEL: Left is uploads pane, Right is visual day-wise planner */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start pb-12">
                
                {/* COLUMN A (4/12 width): Document Upload Widget */}
                <div className="lg:col-span-4 flex flex-col gap-6 lg:sticky lg:top-8 self-start">
                  
                  {/* Upload Container Box */}
                  <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.03)] backdrop-blur-xl p-6 flex flex-col gap-5">
                    <div className="select-none">
                      <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-zinc-400">
                        Document Upload
                      </h3>
                      <h2 className="text-sm font-heading font-bold text-zinc-800 tracking-tight mt-1 leading-snug">
                        Add Tickets & Vouchers
                      </h2>
                    </div>

                    {/* Drag and Drop Canvas Area */}
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={handleSimulatedUpload}
                      className={`
                        w-full min-h-[220px] rounded-2xl border border-dashed flex flex-col items-center justify-center p-5 text-center cursor-pointer transition-all duration-300 relative overflow-hidden group select-none
                        ${dragActive ? "border-primary bg-primary/5 shadow-inner" : "border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-primary/40 hover:shadow-[0_8px_32px_rgba(255,128,62,0.03)]"}
                      `}
                    >
                      {/* Simulating active processing status */}
                      <AnimatePresence>
                        {isSimulatingUpload ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-4"
                          >
                            <Compass size={28} className="text-primary animate-spin mb-4" />
                            <h4 className="text-xs font-heading font-bold text-zinc-900 tracking-tight select-none">
                              Analyzing Travel Data
                            </h4>
                            
                            {/* Running steps loader */}
                            <p className="text-[10px] text-zinc-500 mt-1 font-mono uppercase tracking-wider select-none animate-pulse">
                              {uploadStepsText[uploadProgressStep]}
                            </p>
                            
                            {/* Micro Progress Bar */}
                            <div className="w-2/3 h-1 bg-zinc-100 rounded-full overflow-hidden mt-4">
                              <motion.div 
                                className="h-full bg-primary"
                                initial={{ width: "0%" }}
                                animate={{ width: `${(uploadProgressStep + 1) * 33.3}%` }}
                                transition={{ duration: 0.8 }}
                              />
                            </div>
                          </motion.div>
                        ) : null}
                      </AnimatePresence>

                      <UploadCloud size={28} className="text-zinc-400 group-hover:text-primary transition-colors duration-250 mb-3" />
                      
                      <h4 className="text-xs font-heading font-bold text-zinc-800 tracking-tight mb-1">
                        Drag & Drop document here
                      </h4>
                      <p className="text-[10px] text-zinc-400 font-medium leading-relaxed max-w-[200px]">
                        or click to browse local files on your machine.
                      </p>

                      {/* Backend limits details */}
                      <div className="border-t border-zinc-200/50 mt-5 pt-3.5 w-full flex flex-col gap-1.5 text-left">
                        <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                          <CheckCircle2 size={10} className="text-primary/70" />
                          <span>Accepted formats: PDF & Images</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                          <CheckCircle2 size={10} className="text-primary/70" />
                          <span>Max limits: PDF 10MB, Image 5MB</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                          <CheckCircle2 size={10} className="text-primary/70" />
                          <span>Total Quota Limit: 30MB</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Operational status card */}
                  <div className="rounded-2xl border border-primary/10 bg-primary/4 p-4.5 flex flex-col gap-1.5 select-none">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-wider">AI Travel OCR Pipeline</span>
                      <span className="text-[8px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200/50 font-heading font-semibold">Active</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-500 font-normal">
                      Once uploaded, files bypass generic filters and route through Gemini OCR parsing, mapping flight routes and booking categories immediately.
                    </p>
                  </div>

                </div>

                {/* COLUMN B (8/12 width): Premium Visual Planner Mockup */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  
                  {/* Outer Frame */}
                  <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.03)] backdrop-blur-xl p-6 flex flex-col gap-6">
                    
                    {/* Planner Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/30 pb-5 select-none">
                      <div className="flex flex-col gap-1">
                        <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                          Active Timeline Preview
                        </span>
                        <h2 className="text-base sm:text-lg font-heading font-bold text-zinc-950 tracking-tight leading-tight">
                          🍁 Kyoto & Tokyo Autumn Getaway
                        </h2>
                      </div>
                      
                      {/* Badge detail */}
                      <span className="self-start sm:self-auto font-mono text-[10px] text-primary font-bold bg-primary/6 border border-primary/10 rounded-full px-3 py-1">
                        Oct 12 - Oct 19, 2026 (7 Days)
                      </span>
                    </div>

                    {/* AI Itinerary Action Bar */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 p-3 rounded-2xl bg-zinc-50/50 border border-zinc-200/40 select-none">
                      <div className="flex items-center gap-2 pl-1">
                        <div className="flex items-center justify-center size-6 rounded-lg bg-primary/10 text-primary border border-primary/20">
                          <Sparkles size={12} className="animate-pulse" />
                        </div>
                        <span className="text-[10px] text-zinc-600 font-mono font-bold uppercase tracking-wider">
                          AI Itinerary Controls
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => showToast("Gemini recalculating optimal travel paths...", "success")}
                          className="h-8.5 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/20 bg-primary/8 hover:bg-primary hover:text-white text-primary font-heading font-bold text-[10.5px] uppercase tracking-wider transition-all duration-250 cursor-pointer shadow-sm hover:shadow-md"
                        >
                          <Sparkles size={11} className="stroke-[2.5]" />
                          <span>AI Re-Route</span>
                        </button>
                        <button
                          onClick={() => showToast("Generating high-fidelity PDF itinerary...", "success")}
                          className="h-8.5 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 font-heading font-bold text-[10.5px] uppercase tracking-wider transition-all duration-250 cursor-pointer shadow-sm"
                        >
                          <FileText size={11} />
                          <span>Export PDF</span>
                        </button>
                        <button
                          onClick={() => showToast("Syncing itinerary events to Google Calendar...", "success")}
                          className="h-8.5 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-600 hover:text-zinc-900 font-heading font-bold text-[10.5px] uppercase tracking-wider transition-all duration-250 cursor-pointer shadow-sm"
                        >
                          <Calendar size={11} />
                          <span>Sync Calendar</span>
                        </button>
                      </div>
                    </div>

                    {/* Day Selector Tabs (with active backdrop sliding animations) */}
                    <div className="flex border-b border-zinc-200/30 pb-0.5 overflow-x-auto whitespace-nowrap select-none scrollbar-none gap-2">
                      {[
                        { day: 1, title: "Day 1: Transit" },
                        { day: 2, title: "Day 2: Temples" },
                        { day: 3, title: "Day 3: Shinkansen" },
                        { day: 4, title: "Day 4: Neon" }
                      ].map((item) => (
                        <button
                          key={item.day}
                          onClick={() => setActiveDay(item.day)}
                          className={`relative pb-3 px-3 text-[11px] font-heading font-bold uppercase tracking-wider transition-colors duration-300 cursor-pointer text-left
                            ${activeDay === item.day ? "text-primary" : "text-zinc-400 hover:text-zinc-700"}
                          `}
                        >
                          {activeDay === item.day && (
                            <motion.div
                              layoutId="activeDayBar"
                              className="absolute bottom-0 left-0 right-0 h-0.5 bg-primary rounded-full"
                              transition={{ type: "spring", stiffness: 350, damping: 28 }}
                            />
                          )}
                          <span>{item.title}</span>
                        </button>
                      ))}
                    </div>

                    {/* DAY TIMELINE CONTENT (Changes according to the selected day) */}
                    <div className="flex flex-col gap-5 relative">
                      
                      {/* Vertical line connector */}
                      <div className="absolute left-4.5 top-2 bottom-2 w-[1.5px] bg-zinc-200/80 pointer-events-none" />

                      <AnimatePresence mode="wait">
                        {activeDay === 1 && (
                          <motion.div
                            key="day-1"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col gap-5 relative"
                          >
                            
                            {/* NODE 1: Transit flight */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Plane size={15} className="rotate-45" />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">09:30 AM &bull; TRANSIT FLIGHT</span>
                                  <div className="flex gap-1.5">
                                    <span className="inline-flex items-center gap-1 font-mono text-[9px] text-emerald-600 font-bold bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-0.5">
                                      <CheckCircle2 size={9} />
                                      <span>Boarded</span>
                                    </span>
                                    <span className="font-mono text-[8px] bg-primary/6 border border-primary/10 rounded px-1.5 py-0.5 text-primary font-bold">PDF VOUCHER SYNCED</span>
                                  </div>
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-200/40 pb-3 mb-3">
                                  <div>
                                    <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                      Japan Airlines &bull; Flight JL006
                                    </h4>
                                    <div className="flex items-center gap-2 mt-1 select-none">
                                      <span className="font-mono text-[10px] font-bold text-zinc-400 bg-zinc-100 border border-zinc-200/60 rounded px-1.5">
                                        Seat 14A
                                      </span>
                                      <span className="font-mono text-[10px] font-bold text-zinc-400 bg-zinc-100 border border-zinc-200/60 rounded px-1.5">
                                        Gate 58
                                      </span>
                                      <span className="font-mono text-[10px] font-bold text-zinc-400 bg-zinc-100 border border-zinc-200/60 rounded px-1.5">
                                        Terminal 8
                                      </span>
                                    </div>
                                  </div>

                                  {/* Airport Codes & Transit Path Badge */}
                                  <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-zinc-100/80 border border-zinc-200/30">
                                    <span className="font-mono text-[11px] font-bold text-zinc-800">JFK</span>
                                    <ArrowRight size={10} className="text-zinc-400" />
                                    <span className="font-mono text-[11px] font-bold text-zinc-800">NRT</span>
                                    <span className="font-mono text-[9px] font-bold text-zinc-400 border-l border-zinc-200 pl-2 ml-1">13h 40m</span>
                                  </div>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Departs JFK Terminal 8. Hot meal served on board. Complimentary high-speed cabin Wi-Fi details provided in parsing catalog.
                                </p>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Duration: ⏱️ 13h 40m</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: ¥¥¥</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>Service: 4.9/5.0</span>
                                  </span>
                                  <span className="ml-auto font-mono text-[9px] text-zinc-400 bg-zinc-100 px-1.5 py-0.2 rounded border border-zinc-200/30">
                                    Ref: JL-883F29
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* NODE 2: Hotel Stay */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Hotel size={14} />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">03:00 PM &bull; HOTEL CHECK-IN</span>
                                  <div className="flex gap-1.5">
                                    <span className="inline-flex items-center gap-1 font-mono text-[9px] text-amber-600 font-bold bg-amber-50 border border-amber-100 rounded-full px-2.5 py-0.5">
                                      <CheckCircle2 size={9} />
                                      <span>Confirmed</span>
                                    </span>
                                    <span className="font-mono text-[8px] bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5 text-emerald-600 font-bold">AI STRUCTURED</span>
                                  </div>
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-200/40 pb-3 mb-3">
                                  <div>
                                    <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                      Hotel Gracery Shinjuku, Tokyo
                                    </h4>
                                    <span className="font-mono text-[10px] text-zinc-400 mt-1 block">
                                      📍 1-19-1 Kabukicho, Shinjuku, Tokyo
                                    </span>
                                  </div>

                                  {/* Check-in info */}
                                  <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-zinc-100/80 border border-zinc-200/30 font-mono text-[10px] font-bold text-zinc-700">
                                    <span>Check-in: 03:00 PM</span>
                                  </div>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Standard Double Room &bull; Non-smoking. Direct walkable access from JR Shinjuku Station. Features landmark Godzilla statue view deck.
                                </p>

                                {/* Amenities Tags */}
                                <div className="flex flex-wrap gap-1.5 mb-3.5 select-none">
                                  {["🛜 Free High-Speed Wi-Fi", "💼 Ergonomic Workspace", "☕ Complimentary Breakfast"].map((amenity, idx) => (
                                    <span key={idx} className="font-mono text-[8.5px] text-zinc-500 bg-zinc-100 border border-zinc-200/50 rounded-full px-2.5 py-0.5 font-bold">
                                      {amenity}
                                    </span>
                                  ))}
                                </div>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Stay: ⏱️ 3 Nights</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: ¥¥</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>Rating: 4.8/5.0</span>
                                  </span>
                                  <span className="ml-auto font-mono text-[9px] text-zinc-400 bg-zinc-100 px-1.5 py-0.2 rounded border border-zinc-200/30">
                                    Ref: GR-992381
                                  </span>
                                </div>
                              </div>
                            </div>

                          </motion.div>
                        )}

                        {activeDay === 2 && (
                          <motion.div
                            key="day-2"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col gap-5 relative"
                          >
                            
                            {/* NODE 1: Sightseeing */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Camera size={14} />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">10:00 AM &bull; SIGHTSEEING</span>
                                  <span className="font-mono text-[8px] bg-primary/6 border border-primary/10 rounded px-1.5 py-0.5 text-primary font-bold uppercase">Must Visit</span>
                                </div>

                                <div className="border-b border-zinc-200/40 pb-3 mb-3">
                                  <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                    Sensō-ji Ancient Buddhist Temple
                                  </h4>
                                  <span className="font-mono text-[10px] text-zinc-400 mt-1 block">
                                    📍 2-3-1 Asakusa, Taito City, Tokyo
                                  </span>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Explore Tokyo&apos;s oldest temple in Asakusa. Pass through Kaminarimon Gate and walk down Nakamise shopping arcade. Amazing historic architecture.
                                </p>

                                {/* Smart AI Tip Alert */}
                                <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/10 mb-3 select-none">
                                  <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-amber-700 uppercase tracking-wider">
                                    <Sparkles size={10} />
                                    <span>Gemini Pro Guide Tip</span>
                                  </div>
                                  <p className="text-[10px] text-amber-800 leading-relaxed mt-1 font-medium">
                                    Heavy crowds start at 10:00 AM. Gemini suggests arriving at 08:30 AM to stroll Nakamise arcade peacefully before shops fully open.
                                  </p>
                                </div>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Duration: ⏱️ 2h 30m</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: Free Admission</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>Rating: 4.9/5.0</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* NODE 2: Food Experience */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Utensils size={14} />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">01:00 PM &bull; LOCAL DINING</span>
                                  <span className="font-mono text-[8px] bg-primary/6 border border-primary/10 text-primary font-bold px-2 py-0.5 rounded uppercase">
                                    🍜 GEMINI RECOMMENDED
                                  </span>
                                </div>

                                <div className="border-b border-zinc-200/40 pb-3 mb-3">
                                  <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                    Asakusa Kagurazaka Ramen
                                  </h4>
                                  <span className="font-mono text-[10px] text-zinc-400 mt-1 block">
                                    📍 1-3-15 Asakusa, Taito City, Tokyo
                                  </span>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Highly rated traditional tonkotsu broth. Signature cozy counter seating with interactive ordering terminal.
                                </p>

                                {/* Suggested Order */}
                                <div className="p-3 rounded-xl bg-zinc-100 border border-zinc-200/30 mb-3 select-none">
                                  <span className="font-mono text-[8.5px] font-bold text-zinc-400 uppercase">Suggested Order:</span>
                                  <p className="text-[10.5px] text-zinc-700 font-bold mt-0.5">
                                    Classic Chashu Tonkotsu Ramen with seasoned Ajitama soft-boiled eggs & crispy Gyoza.
                                  </p>
                                </div>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Duration: ⏱️ 1h 00m</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: ¥ (Budget)</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>Yelp: 4.7 (1.2K+ reviews)</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                          </motion.div>
                        )}

                        {activeDay === 3 && (
                          <motion.div
                            key="day-3"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col gap-5 relative"
                          >
                            
                            {/* NODE 1: Shinkansen Transit */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Train size={14} />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">09:00 AM &bull; SHINKANSEN BULLET TRAIN</span>
                                  <span className="font-mono text-[8px] bg-primary/6 border border-primary/10 rounded px-1.5 py-0.5 text-primary font-bold">TICKET ISSUED</span>
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-200/40 pb-3 mb-3">
                                  <div>
                                    <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                      Shinkansen Nozomi Express 115
                                    </h4>
                                    <div className="flex items-center gap-2 mt-1 select-none">
                                      <span className="font-mono text-[10px] font-bold text-zinc-400 bg-zinc-100 border border-zinc-200/60 rounded px-1.5">
                                        Car 5
                                      </span>
                                      <span className="font-mono text-[10px] font-bold text-zinc-500 bg-amber-50 border border-amber-200 rounded px-1.5 font-bold">
                                        Seat 12E (Mt. Fuji view side!)
                                      </span>
                                    </div>
                                  </div>

                                  {/* Route Badge */}
                                  <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-zinc-100/80 border border-zinc-200/30">
                                    <span className="font-mono text-[11px] font-bold text-zinc-800">TYO</span>
                                    <ArrowRight size={10} className="text-zinc-400" />
                                    <span className="font-mono text-[11px] font-bold text-zinc-800">KYO</span>
                                    <span className="font-mono text-[9px] font-bold text-zinc-400 border-l border-zinc-200 pl-2 ml-1">2h 15m</span>
                                  </div>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Departs Tokyo Station, Arrives Kyoto Station. Sit on the right side (Seat E) for breathtaking views of Mount Fuji at approximately minute 45.
                                </p>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Duration: ⏱️ 2h 15m</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: ¥¥</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>On-Time Rate: 99.9%</span>
                                  </span>
                                  <span className="ml-auto font-mono text-[9px] text-zinc-400 bg-zinc-100 px-1.5 py-0.2 rounded border border-zinc-200/30">
                                    Ref: JR-55291A
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* NODE 2: Kyoto Ryokan Stay */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Hotel size={14} />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">02:30 PM &bull; RYOKAN CHECK-IN</span>
                                  <span className="font-mono text-[8px] bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5 text-emerald-600 font-bold">KAISEKI CONFIRMED</span>
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-zinc-200/40 pb-3 mb-3">
                                  <div>
                                    <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                      Gion Kyoto Machiya Ryokan
                                    </h4>
                                    <span className="font-mono text-[10px] text-zinc-400 mt-1 block">
                                      📍 570 Gionmachi Minamigawa, Kyoto
                                    </span>
                                  </div>

                                  {/* Check-in info */}
                                  <div className="flex items-center gap-2 px-3 py-1 rounded-xl bg-zinc-100/80 border border-zinc-200/30 font-mono text-[10px] font-bold text-zinc-700">
                                    <span>Check-in: 02:30 PM</span>
                                  </div>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Authentic tatami mat accommodation in the historic Gion district. Traditional wooden sliding doors, indoor gardens, and direct Gion exploration.
                                </p>

                                {/* Included Amenities */}
                                <div className="flex flex-wrap gap-1.5 mb-3.5 select-none">
                                  {["♨️ Natural Onsen Hot Stone Baths", "🍱 9-Course Kaiseki Dinner", "🍵 In-room Matcha Welcome"].map((amenity, idx) => (
                                    <span key={idx} className="font-mono text-[8.5px] text-zinc-500 bg-zinc-100 border border-zinc-200/50 rounded-full px-2.5 py-0.5 font-bold">
                                      {amenity}
                                    </span>
                                  ))}
                                </div>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Stay: ⏱️ 4 Nights</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: ¥¥¥</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>Rating: 4.95/5.0</span>
                                  </span>
                                  <span className="ml-auto font-mono text-[9px] text-zinc-400 bg-zinc-100 px-1.5 py-0.2 rounded border border-zinc-200/30">
                                    Ref: RY-77382B
                                  </span>
                                </div>
                              </div>
                            </div>

                          </motion.div>
                        )}

                        {activeDay === 4 && (
                          <motion.div
                            key="day-4"
                            initial={{ opacity: 0, x: 10 }}
                            animate={{ opacity: 1, x: 0 }}
                            exit={{ opacity: 0, x: -10 }}
                            transition={{ duration: 0.2 }}
                            className="flex flex-col gap-5 relative"
                          >
                            
                            {/* NODE 1: Sightseeing */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Camera size={14} />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">08:00 AM &bull; SIGHTSEEING</span>
                                  <span className="font-mono text-[8px] bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5 text-emerald-600 font-bold uppercase">Highly Rated</span>
                                </div>

                                <div className="border-b border-zinc-200/40 pb-3 mb-3">
                                  <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                    Arashiyama Bamboo Grove Walk
                                  </h4>
                                  <span className="font-mono text-[10px] text-zinc-400 mt-1 block">
                                    📍 Arashiyama, Ukyo Ward, Kyoto
                                  </span>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Stroll through the towering stalks of emerald green bamboo. Listen to the mystical wind rustling through the leaves (listed as one of Japan&apos;s 100 soundscapes).
                                </p>

                                {/* Smart tip */}
                                <div className="p-3 rounded-xl bg-zinc-100 border border-zinc-200/30 mb-3 select-none">
                                  <span className="font-mono text-[8.5px] font-bold text-zinc-400 uppercase">💡 Photographer Tip:</span>
                                  <p className="text-[10px] text-zinc-600 mt-0.5 leading-relaxed">
                                    Arrive by 07:30 AM to capture empty grove pathways and catch the soft morning sun rays piercing the tall bamboo shafts.
                                  </p>
                                </div>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Duration: ⏱️ 2h 00m</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: Free</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>Rating: 4.8/5.0</span>
                                  </span>
                                </div>
                              </div>
                            </div>

                            {/* NODE 2: Cultural Experience */}
                            <div className="flex gap-4 relative">
                              {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                              <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                <Sparkles size={13} />
                              </div>
                              
                              {/* Card detail */}
                              <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                  <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">11:30 AM &bull; CULTURAL EXPERIENCE</span>
                                  <span className="font-mono text-[8px] bg-primary/6 border border-primary/10 text-primary font-bold px-2 py-0.5 rounded uppercase">
                                    🍵 EXPERIMENTAL MATCHA
                                  </span>
                                </div>

                                <div className="border-b border-zinc-200/40 pb-3 mb-3">
                                  <h4 className="text-sm font-heading font-bold text-zinc-800 tracking-tight leading-tight">
                                    Gion Traditional Tea Ceremony
                                  </h4>
                                  <span className="font-mono text-[10px] text-zinc-400 mt-1 block">
                                    📍 Gion Machi, Higashiyama Ward, Kyoto
                                  </span>
                                </div>

                                <p className="text-[11px] text-zinc-500 font-normal leading-relaxed mb-3">
                                  Immersive authentic tea master preparation demonstration. Taste premium hot Uji Matcha paired with traditional hand-crafted seasonal Wagashi sweets.
                                </p>

                                {/* Micro Metadata Footnotes */}
                                <div className="flex flex-wrap items-center gap-3 border-t border-zinc-200/20 pt-2.5 text-[9px] font-mono font-bold text-zinc-400 select-none">
                                  <span className="flex items-center gap-1">
                                    <Clock size={10} />
                                    <span>Duration: ⏱️ 1h 30m</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Tag size={10} />
                                    <span>Price: ¥¥</span>
                                  </span>
                                  <span className="flex items-center gap-1">
                                    <Star size={10} className="text-amber-500 fill-amber-500" />
                                    <span>Yelp Rating: 5.0/5.0</span>
                                  </span>
                                  <span className="ml-auto font-mono text-[9px] text-zinc-400 bg-zinc-100 px-1.5 py-0.2 rounded border border-zinc-200/30">
                                    Ref: TC-338291
                                  </span>
                                </div>
                              </div>
                            </div>

                          </motion.div>
                        )}
                      </AnimatePresence>

                    </div>

                    {/* Timeline drag indicators / mock notice */}
                    <div className="flex items-center justify-between border-t border-zinc-200/30 pt-4.5 text-[10px] font-mono font-bold text-zinc-400 uppercase select-none">
                      <span className="flex items-center gap-1">
                        <Briefcase size={12} className="text-primary/70" />
                        <span>Interactive Timeline Planner Mockup</span>
                      </span>
                      <span className="hidden sm:inline-block cursor-grab">
                        &bull; Click and drag nodes to reorder
                      </span>
                    </div>

                  </div>
                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

        {/* Workspace Footer */}
        <footer className="w-full py-6 mt-auto border-t border-zinc-200/40 flex items-center justify-center select-none shrink-0">
          <span className="text-[10px] text-zinc-400 font-heading font-semibold tracking-wider">
            &copy; 2026 GlobiAI. ALL RIGHTS RESERVED.
          </span>
        </footer>
      </main>

    </div>
  );
}
