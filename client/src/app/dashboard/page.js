"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Avatar from "boring-avatars";
import { useDropzone } from "react-dropzone";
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
  ArrowLeftRight,
  Share2,
  Copy
} from "lucide-react";
import { useAuth } from "@/lib/authContext";

export default function DashboardPage() {
  const { user, loading, logout, showToast, apiCall } = useAuth();
  const router = useRouter();
  
  // Navigation Tabs state: "dashboard" or "planner"
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Simulated Mobile Sidebar toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  
  // Selected active itinerary
  const [selectedItinerary, setSelectedItinerary] = useState(null);
  
  // Itinerary planner day selection
  const [activeDay, setActiveDay] = useState(1);

  // Live connected states
  const [itineraries, setItineraries] = useState([]);
  const [documents, setDocuments] = useState([]);
  const [quota, setQuota] = useState({
    totalStorageUsed: 0,
    remainingStorage: 30 * 1024 * 1024,
    maxStorageLimit: 30 * 1024 * 1024,
    dailyGenerations: 0,
    nextResetTime: null,
  });

  // UI status overlays
  const [isGenerating, setIsGenerating] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStepsText, setUploadStepsText] = useState("");
  const [generationStep, setGenerationStep] = useState(0);

  // Dynamic user travel checklist state
  const [checklist, setChecklist] = useState([]);
  
  // Custom delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  // Custom share modal state
  const [shareModal, setShareModal] = useState({ isOpen: false, itinerary: null });
  const [copied, setCopied] = useState(false);

  // Compute if any upload is currently parsing
  const isParsing = documents.some((d) => d.parseStatus === "pending" || d.parseStatus === "processing");

  const [countdownText, setCountdownText] = useState("");

  useEffect(() => {
    if (!quota.nextResetTime || quota.dailyGenerations === 0) {
      setCountdownText("Ready to chart");
      return;
    }

    const updateCountdown = () => {
      const target = new Date(quota.nextResetTime).getTime();
      const now = new Date().getTime();
      const diff = target - now;

      if (diff <= 0) {
        setCountdownText("Resetting...");
        fetchDashboardData();
        return;
      }

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setCountdownText(`${hours}h ${minutes}m ${seconds}s`);
    };

    updateCountdown();
    const timerId = setInterval(updateCountdown, 1000);
    return () => clearInterval(timerId);
  }, [quota.nextResetTime, quota.dailyGenerations]);

  // Ensure routing safety
  useEffect(() => {
    if (!loading && !user) {
      router.push("/auth");
    }
  }, [user, loading, router]);

  // Initial dashboard load
  const fetchDashboardData = async () => {
    try {
      const [filesResponse, itinerariesResponse] = await Promise.all([
        apiCall("/api/uploads", "GET", null, true),
        apiCall("/api/itinerary", "GET", null, true)
      ]);

      if (filesResponse.success) {
        setDocuments(filesResponse.files || []);
        setQuota({
          totalStorageUsed: filesResponse.totalStorageUsed || 0,
          remainingStorage: filesResponse.remainingStorage || 0,
          maxStorageLimit: filesResponse.maxStorageLimit || 30 * 1024 * 1024,
          dailyGenerations: filesResponse.dailyGenerations || 0,
          nextResetTime: filesResponse.nextResetTime || null,
        });
      }

      if (itinerariesResponse.success) {
        const fetchedItineraries = itinerariesResponse.itineraries || [];
        setItineraries(fetchedItineraries);
        
        if (fetchedItineraries.length > 0) {
          setSelectedItinerary((current) => {
            if (current) {
              const found = fetchedItineraries.find((i) => i._id === current._id);
              return found || fetchedItineraries[0];
            }
            return fetchedItineraries[0];
          });
        } else {
          setSelectedItinerary(null);
        }
      }
    } catch (err) {
      console.error("[Dashboard] Initial fetch error:", err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  // Proactive background keep-alive ping (keeps the Render backend warm while dashboard is active)
  useEffect(() => {
    if (!user) return;
    const keepAliveId = setInterval(() => {
      apiCall("/api/uploads", "GET", null, true).catch(() => {});
    }, 4 * 60 * 1000); // 4 minutes
    return () => clearInterval(keepAliveId);
  }, [user]);

  // Intelligent polling for background document OCR parsing
  useEffect(() => {
    const hasUnfinishedFiles = documents.some(
      (doc) => doc.parseStatus === "pending" || doc.parseStatus === "processing"
    );

    if (!hasUnfinishedFiles) return;

    const intervalId = setInterval(async () => {
      try {
        const filesResponse = await apiCall("/api/uploads", "GET", null, true);
        if (filesResponse.success) {
          const oldDocs = [...documents];
          const newDocs = filesResponse.files || [];

          newDocs.forEach(newDoc => {
            const oldDoc = oldDocs.find(d => d._id === newDoc._id);
            if (oldDoc && (oldDoc.parseStatus === 'processing' || oldDoc.parseStatus === 'pending')) {
              if (newDoc.parseStatus === 'completed') {
                showToast(`Successfully synced travel document: ${newDoc.fileName}`, "success");
              } else if (newDoc.parseStatus === 'failed') {
                showToast(newDoc.parseError || `Failed to parse ${newDoc.fileName}`, "error");
              }
            }
          });

          setDocuments(newDocs);
          setQuota({
            totalStorageUsed: filesResponse.totalStorageUsed || 0,
            remainingStorage: filesResponse.remainingStorage || 0,
            maxStorageLimit: filesResponse.maxStorageLimit || 30 * 1024 * 1024,
            dailyGenerations: filesResponse.dailyGenerations || 0,
            nextResetTime: filesResponse.nextResetTime || null,
          });
        }
      } catch (err) {
        console.warn("[Dashboard Poller] Fetch warning:", err.message);
      }
    }, 5000);

    return () => clearInterval(intervalId);
  }, [documents]);

  // Build checklist items dynamically based on the active selected itinerary
  useEffect(() => {
    if (!selectedItinerary) {
      setChecklist([]);
      return;
    }

    const items = [];
    let idCounter = 1;

    items.push({ id: "item-passport", text: "Confirm passport validity (6+ months)", completed: false });

    const transportList = selectedItinerary.itineraryData?.transport || [];
    transportList.forEach((t) => {
      if (t.type?.toLowerCase().includes("flight") || t.type?.toLowerCase().includes("plane")) {
        items.push({
          id: `item-flight-${idCounter++}`,
          text: `Complete check-in & verify seats for Flight: ${t.details}`,
          completed: false,
        });
      } else if (t.type?.toLowerCase().includes("train") || t.type?.toLowerCase().includes("rail")) {
        items.push({
          id: `item-train-${idCounter++}`,
          text: `Download boarding ticket voucher for Train: ${t.details}`,
          completed: false,
        });
      }
    });

    const hotelList = selectedItinerary.itineraryData?.hotels || [];
    hotelList.forEach((h) => {
      items.push({
        id: `item-hotel-${idCounter++}`,
        text: `Prepare reservation & check-in voucher for stay at ${h.name}`,
        completed: false,
      });
    });

    const noteList = selectedItinerary.itineraryData?.notes || [];
    noteList.slice(0, 2).forEach((n) => {
      items.push({
        id: `item-note-${idCounter++}`,
        text: n,
        completed: false,
      });
    });

    const stored = localStorage.getItem(`checklist-${selectedItinerary._id}`);
    if (stored) {
      try {
        const storedItems = JSON.parse(stored);
        const merged = items.map((item) => {
          const matching = storedItems.find((s) => s.text === item.text);
          return matching ? { ...item, completed: matching.completed } : item;
        });
        setChecklist(merged);
      } catch (e) {
        setChecklist(items);
      }
    } else {
      setChecklist(items);
    }
  }, [selectedItinerary]);

  const toggleChecklistItem = (id) => {
    setChecklist((prev) => {
      const updated = prev.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      );
      if (selectedItinerary) {
        localStorage.setItem(`checklist-${selectedItinerary._id}`, JSON.stringify(updated));
      }
      return updated;
    });
    showToast("Checklist item updated", "success");
  };

  // Upload handler via react-dropzone
  const onDrop = async (acceptedFiles, rejectedFiles) => {
    if (rejectedFiles && rejectedFiles.length > 0) {
      showToast("Some files were rejected due to type or size limits.", "warning");
    }

    if ((quota.dailyGenerations || 0) >= 5) {
      showToast("Voyage quota limit reached (5/5). Uploads and parsing paused.", "error");
      return;
    }

    if (!acceptedFiles || acceptedFiles.length === 0) return;

    if (acceptedFiles.length > 5) {
      showToast("You can upload a maximum of 5 files at a time.", "error");
      return;
    }

    setIsUploading(true);
    setUploadStepsText("Uploading files to vault...");

    try {
      const formData = new FormData();
      acceptedFiles.forEach((file) => {
        formData.append("files", file);
      });

      const response = await apiCall("/api/uploads", "POST", formData, true);
      if (response.success) {
        showToast(response.message || "Upload successful!", "success");
        setDocuments(response.files || []);
        fetchDashboardData();
      }
    } catch (err) {
      showToast(err.message || "Upload failed. Check file sizes and type formats.", "error");
    } finally {
      setIsUploading(false);
      setUploadStepsText("");
    }
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "image/webp": [".webp"],
    },
    maxFiles: 5,
  });

  // End-to-end trip generation trigger
  const synthesisSteps = [
    "Reading uploaded travel vouchers...",
    "Extracting dates, flights, stays & transfers...",
    "Querying GlobiAI Smart Travel Assistant...",
    "Coalescing daily schedules & locations...",
    "Sourcing local foods & hidden sightseeing spots...",
    "Structuring dynamic visual day timelines...",
    "Syncing itinerary dashboard files..."
  ];

  useEffect(() => {
    let intervalId = null;
    if (isGenerating) {
      setGenerationStep(0);
      intervalId = setInterval(() => {
        setGenerationStep((prev) => {
          if (prev < synthesisSteps.length - 1) {
            return prev + 1;
          }
          return prev;
        });
      }, 3500);
    }
    return () => clearInterval(intervalId);
  }, [isGenerating]);

  const handleGenerateItinerary = async () => {
    const completedDocs = documents.filter((doc) => doc.parseStatus === "completed");
    
    if (completedDocs.length === 0) {
      showToast("Please upload and let at least 1 document parse successfully before synthesizing.", "warning");
      return;
    }

    if ((quota.dailyGenerations || 0) >= 5) {
      showToast("Itinerary generation limit reached for today.", "error");
      return;
    }

    setIsGenerating(true);
    
    try {
      const response = await apiCall("/api/itinerary/generate", "POST", {
        documentIds: completedDocs.map((doc) => doc._id),
      }, true);

      if (response.success && response.itinerary) {
        showToast("GlobiAI parsed documents & Synthesized travel plan!", "success");
        await fetchDashboardData();
        setSelectedItinerary(response.itinerary);
        setActiveDay(1);
        setActiveTab("planner");
      }
    } catch (err) {
      console.error("[Synthesis] Error:", err);
      showToast(err.message || "Failed to generate itinerary. GlobiAI was unable to resolve details.", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDeleteTrip = (id, name, e) => {
    e.stopPropagation();
    setDeleteConfirm({ type: "itinerary", id, name });
  };

  const handleDeleteDoc = (id, name, e) => {
    e.stopPropagation();
    setDeleteConfirm({ type: "document", id, name });
  };

  const executeDelete = async () => {
    if (!deleteConfirm) return;
    const { type, id, name } = deleteConfirm;
    setDeleteConfirm(null);

    try {
      if (type === "itinerary") {
        const response = await apiCall(`/api/itinerary/${id}`, "DELETE", null, true);
        if (response.success) {
          showToast("Itinerary deleted successfully.", "success");
          setItineraries((prev) => {
            const filtered = prev.filter((trip) => trip._id !== id);
            if (selectedItinerary && selectedItinerary._id === id) {
              setSelectedItinerary(filtered.length > 0 ? filtered[0] : null);
            }
            return filtered;
          });
        }
      } else if (type === "document") {
        const response = await apiCall(`/api/uploads/${id}`, "DELETE", null, true);
        if (response.success) {
          showToast(`Deleted document ${name}`, "success");
          setDocuments((prev) => prev.filter((doc) => doc._id !== id));
          setQuota({
            totalStorageUsed: response.totalStorageUsed || 0,
            remainingStorage: response.remainingStorage || 0,
            maxStorageLimit: response.maxStorageLimit || 30 * 1024 * 1024,
            dailyGenerations: response.dailyGenerations || 0,
            nextResetTime: response.nextResetTime || null,
          });
        }
      }
    } catch (err) {
      showToast(err.message || `Failed to delete ${type}.`, "error");
    }
  };

  const openShareModal = (itinerary) => {
    setShareModal({ isOpen: true, itinerary });
    setCopied(false);
  };

  const handleTogglePublicShare = async (id, isPublic) => {
    try {
      const response = await apiCall(`/api/itinerary/${id}/share`, "PATCH", { isPublic }, true);
      if (response.success) {
        showToast(isPublic ? "Public access enabled!" : "Public access disabled.", "success");
        
        setSelectedItinerary((current) => {
          if (current && current._id === id) {
            return { ...current, isPublic: response.isPublic, shareId: response.shareId };
          }
          return current;
        });

        setItineraries((prev) => 
          prev.map((trip) => 
            trip._id === id ? { ...trip, isPublic: response.isPublic, shareId: response.shareId } : trip
          )
        );

        setShareModal((modal) => ({
          ...modal,
          itinerary: { ...modal.itinerary, isPublic: response.isPublic, shareId: response.shareId }
        }));
      }
    } catch (err) {
      showToast(err.message || "Failed to toggle sharing.", "error");
    }
  };

  const getShareUrl = (shareId) => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/shared/${shareId}`;
  };

  const handleCopyLink = () => {
    if (!shareModal.itinerary?.shareId) return;
    const url = getShareUrl(shareModal.itinerary.shareId);
    navigator.clipboard.writeText(url);
    setCopied(true);
    showToast("Share link copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSocialShare = (platform) => {
    if (!shareModal.itinerary?.shareId) return;
    const url = getShareUrl(shareModal.itinerary.shareId);
    const text = `Check out my GlobiAI travel itinerary: ${shareModal.itinerary.title}!`;
    
    if (platform === 'whatsapp') {
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text + " " + url)}`, '_blank');
    } else if (platform === 'telegram') {
      window.open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`, '_blank');
    } else if (platform === 'native') {
      if (navigator.share) {
        navigator.share({
          title: shareModal.itinerary.title,
          text: text,
          url: url,
        }).then(() => {
          showToast("Shared successfully!", "success");
        }).catch((err) => {
          if (err.name !== 'AbortError') {
            showToast("Native share failed, link copied instead.", "warning");
            handleCopyLink();
          }
        });
      } else {
        showToast("Native share not supported, link copied instead.", "info");
        handleCopyLink();
      }
    }
  };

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

  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
  };

  const getSelectedItineraryInsight = () => {
    if (!selectedItinerary) {
      return "Upload your travel vouchers and reservations, and watch GlobiAI organize flights, stays, and transfers into a gorgeous, highly optimized day-by-day journey!";
    }

    const highlights = selectedItinerary.itineraryData?.overview?.highlights || [];
    if (highlights.length > 0) {
      return highlights[0];
    }

    const notes = selectedItinerary.itineraryData?.notes || [];
    if (notes.length > 0) {
      return notes[0];
    }

    return `Synthesized trip across ${selectedItinerary.cities.join(", ")}. GlobiAI aggregates local ratings, suggested sightseeing times, and dining recommendations tailored specifically to your stay reservations!`;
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

  // Safe early return check after all hooks are evaluated
  if (loading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-zinc-50">
        <Compass size={32} className="text-primary animate-spin" />
      </div>
    );
  }

  // Derive unique cities count for metrics
  const uniqueCitiesCount = Array.from(
    new Set(itineraries.flatMap((trip) => trip.cities || []))
  ).length;

  // Retrieve current day plan based on active tab day number
  const currentDayPlan = selectedItinerary
    ? (selectedItinerary.itineraryData?.dayPlans || []).find((d) => d.dayNumber === activeDay) ||
      selectedItinerary.itineraryData?.dayPlans?.[0]
    : null;

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden relative flex bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-50/20 via-zinc-50 to-zinc-100/10 text-zinc-900 font-sans antialiased overflow-x-hidden">
      
      {/* Decorative blurred background shapes */}
      <div className="absolute top-[-20%] right-[-10%] size-[600px] rounded-full bg-primary/5 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] size-[600px] rounded-full bg-amber-500/5 blur-[130px] pointer-events-none" />

      {/* PREMIUM CUSTOM DELETE CONFIRMATION MODAL */}
      <AnimatePresence>
        {deleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 select-none"
          >
            <motion.div
              initial={{ scale: 0.95, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 16 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl max-w-md w-full flex flex-col gap-5 relative overflow-hidden"
            >
              {/* Top accent line */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-rose-500 to-amber-500" />
              
              <div className="flex gap-4 items-start">
                <div className="shrink-0 size-11 rounded-2xl bg-rose-50 dark:bg-rose-950/20 text-rose-500 border border-rose-100 dark:border-rose-900/50 flex items-center justify-center">
                  <Trash2 size={20} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="text-base font-heading font-bold text-zinc-900 dark:text-zinc-50 leading-tight">
                    Confirm Deletion
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans leading-relaxed">
                    Are you sure you want to permanently delete the {deleteConfirm.type === "itinerary" ? "itinerary" : "document"} <span className="font-semibold text-zinc-800 dark:text-zinc-200">"{deleteConfirm.name}"</span>?
                  </p>
                </div>
              </div>

              {/* Warning box */}
              <div className="p-3.5 rounded-2xl border border-rose-100 bg-rose-50/30 dark:border-rose-900/30 dark:bg-rose-950/10 flex items-start gap-2.5">
                <div className="size-2 rounded-full bg-rose-500 mt-1.5 animate-ping shrink-0" />
                <p className="text-[11px] font-sans font-medium text-rose-700 dark:text-rose-450 leading-relaxed">
                  <span className="font-bold">Caution:</span> This action is permanent and cannot be undone. All associated timeline data, checkpoints, and files will be deleted from our vaults immediately.
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 mt-1 justify-end font-sans">
                <button
                  onClick={() => setDeleteConfirm(null)}
                  className="h-10 px-4 rounded-xl border border-zinc-200 hover:bg-zinc-50 text-zinc-650 hover:text-zinc-900 text-xs font-semibold cursor-pointer transition-all duration-200"
                >
                  Cancel
                </button>
                <button
                  onClick={executeDelete}
                  className="h-10 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold cursor-pointer shadow-sm hover:shadow-[0_4px_12px_rgba(220,38,38,0.2)] transition-all duration-200"
                >
                  Delete Permanently
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* PREMIUM CUSTOM ITINERARY SHARE MODAL */}
      <AnimatePresence>
        {shareModal.isOpen && shareModal.itinerary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-zinc-950/60 backdrop-blur-sm z-[9999] flex items-center justify-center p-4 select-none"
          >
            <motion.div
              initial={{ scale: 0.95, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 16 }}
              transition={{ type: "spring", stiffness: 380, damping: 30 }}
              className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl max-w-md w-full flex flex-col gap-5 relative overflow-hidden"
            >
              {/* Top accent line */}
              <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-primary to-amber-500" />
              
              <div className="flex gap-4 items-start">
                <div className="shrink-0 size-11 rounded-2xl bg-primary/10 text-primary border border-primary/20 flex items-center justify-center">
                  <Globe size={20} className="animate-pulse" />
                </div>
                <div className="flex flex-col gap-1">
                  <h3 className="text-base font-heading font-bold text-zinc-900 dark:text-zinc-50 leading-tight font-sans">
                    Share Itinerary
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-sans leading-relaxed">
                    Make your voyage public and share a read-only link with friends and family.
                  </p>
                </div>
              </div>

              {/* Public Sharing Toggle */}
              <div className="flex items-center justify-between p-3.5 rounded-2xl border border-zinc-200 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/50">
                <div className="flex flex-col gap-0.5 font-sans">
                  <span className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">Public Link Access</span>
                  <span className="text-[10px] text-zinc-400 dark:text-zinc-400">Anyone with the link can view</span>
                </div>
                {/* Sleek iOS-style Toggle Switch */}
                <button
                  onClick={() => handleTogglePublicShare(shareModal.itinerary._id, !shareModal.itinerary.isPublic)}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out ${shareModal.itinerary.isPublic ? "bg-primary" : "bg-zinc-300 dark:bg-zinc-700"}`}
                >
                  <span
                    className={`pointer-events-none inline-block size-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${shareModal.itinerary.isPublic ? "translate-x-5" : "translate-x-0"}`}
                  />
                </button>
              </div>

              {shareModal.itinerary.isPublic ? (
                <div className="flex flex-col gap-3 font-sans">
                  {/* Share Link Input */}
                  <div className="flex gap-2">
                    <input
                      type="text"
                      readOnly
                      value={getShareUrl(shareModal.itinerary.shareId)}
                      className="flex-grow h-10 px-3 bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-650 dark:text-zinc-400 select-all focus:outline-none"
                    />
                    <button
                      onClick={handleCopyLink}
                      className="h-10 px-4 rounded-xl bg-primary hover:bg-primary/95 text-white text-xs font-semibold cursor-pointer shadow-sm flex items-center justify-center gap-1.5 shrink-0 transition-all duration-200 min-w-[90px]"
                    >
                      {copied ? (
                        <>
                          <CheckCircle2 size={13} className="stroke-[2.5]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy size={13} />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Social Shortcuts Grid */}
                  <div className="grid grid-cols-3 gap-2 mt-1">
                    <button
                      onClick={() => handleSocialShare('whatsapp')}
                      className="h-9 rounded-xl border border-zinc-200 hover:border-emerald-250 hover:bg-emerald-50/20 text-zinc-600 hover:text-emerald-600 text-[11px] font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200"
                    >
                      <span>💬 WhatsApp</span>
                    </button>
                    <button
                      onClick={() => handleSocialShare('telegram')}
                      className="h-9 rounded-xl border border-zinc-200 hover:border-blue-255 hover:bg-blue-50/20 text-zinc-600 hover:text-blue-600 text-[11px] font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200"
                    >
                      <span>✈️ Telegram</span>
                    </button>
                    <button
                      onClick={() => handleSocialShare('native')}
                      className="h-9 rounded-xl border border-zinc-200 hover:border-primary/20 hover:bg-primary/5 text-zinc-600 hover:text-primary text-[11px] font-semibold cursor-pointer flex items-center justify-center gap-1.5 transition-all duration-200"
                    >
                      <span>🔗 Share Sheet</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3.5 rounded-2xl border border-amber-100 bg-amber-50/20 dark:border-amber-900/30 dark:bg-amber-950/10 flex items-start gap-2.5">
                  <div className="size-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                  <p className="text-[11px] font-sans font-medium text-amber-700 dark:text-amber-450 leading-relaxed">
                    <span className="font-bold">Private Status:</span> Public access is currently disabled. Toggle link sharing above to generate a shareable voyage URL.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-3 justify-end font-sans mt-2">
                <button
                  onClick={() => setShareModal({ isOpen: false, itinerary: null })}
                  className="h-10 px-4 rounded-xl border border-zinc-200 hover:bg-zinc-50 dark:hover:bg-zinc-800 text-zinc-600 hover:text-zinc-900 text-xs font-semibold cursor-pointer transition-all duration-200"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* GLOWING SYNTHESIS LOADING OVERLAY */}
      <AnimatePresence>
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-zinc-950/90 backdrop-blur-md z-50 flex flex-col items-center justify-center p-6 text-center select-none"
          >
            {/* Glowing background blob */}
            <div className="absolute w-[400px] h-[400px] rounded-full bg-primary/20 blur-[120px] pointer-events-none" />
            
            <div className="relative flex flex-col items-center max-w-md w-full">
              {/* Spinning compass glowing */}
              <div className="relative size-20 rounded-3xl bg-primary/10 border border-primary/30 flex items-center justify-center text-primary shadow-[0_0_50px_rgba(255,128,62,0.3)] animate-pulse mb-8">
                <Compass size={36} className="rotate-45 animate-spin duration-3000" />
                <Sparkles size={16} className="absolute -top-1 -right-1 text-amber-400 animate-bounce" />
              </div>

              <h2 className="text-xl font-heading font-bold text-white tracking-tight mb-2">
                Synthesizing Travel Itinerary
              </h2>
              <p className="text-xs text-zinc-400 font-mono uppercase tracking-wider mb-8">
                GlobiAI Smart Engine Active
              </p>

              {/* Progress steps container */}
              <div className="w-full flex flex-col gap-3.5 text-left bg-zinc-900/60 border border-zinc-800/80 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
                {synthesisSteps.map((step, idx) => {
                  const isActive = idx === generationStep;
                  const isCompleted = idx < generationStep;
                  return (
                    <div 
                      key={idx}
                      className={`flex items-center gap-3 transition-colors duration-300 ${isActive ? "text-primary" : isCompleted ? "text-zinc-500" : "text-zinc-650"}`}
                    >
                      <div className="shrink-0 size-4.5 rounded-full border border-zinc-700/60 flex items-center justify-center text-[9px] font-mono font-bold">
                        {isCompleted ? (
                          <CheckCircle2 size={11} className="text-emerald-550 stroke-[3]" />
                        ) : isActive ? (
                          <div className="size-2 rounded-full bg-primary animate-ping" />
                        ) : (
                          <span className="text-zinc-500">{idx + 1}</span>
                        )}
                      </div>
                      <span className={`text-[11px] font-medium tracking-wide ${isActive ? "font-bold text-zinc-150" : "text-zinc-400"}`}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>

              <p className="text-[10px] text-zinc-500 mt-6 leading-relaxed max-w-xs">
                This takes a few seconds as we parse ticket details, map transport nodes, and compute custom local insights.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MOBILE HEADER BAR */}
      <div className="lg:hidden w-full h-16 border-b border-zinc-200/40 bg-white/40 backdrop-blur-md fixed top-0 left-0 z-30 px-6 flex items-center justify-between">
        <div onClick={() => router.push("/")} className="flex items-center gap-2 cursor-pointer group">
          <div className="flex items-center justify-center size-8 rounded-xl bg-primary/10 border border-primary/20 p-1.5 group-hover:bg-primary/20 transition-all duration-300">
            <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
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
          <div onClick={() => router.push("/")} className="hidden lg:flex items-center gap-2.5 cursor-pointer group">
            <div className="flex items-center justify-center size-9 rounded-xl bg-primary/10 border border-primary/20 p-1.5 group-hover:bg-primary/20 transition-all duration-300">
              <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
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
                      {itineraries.length} Active {itineraries.length > 0 && <span className="inline-block size-1.5 rounded-full bg-emerald-505 animate-ping ml-1" />}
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
                      {uniqueCitiesCount} Destination{uniqueCitiesCount !== 1 ? "s" : ""}
                    </span>
                  </div>
                </div>

                {/* Metric 3: Vault Storage Progress */}
                <div className="p-4.5 rounded-2xl border border-white/60 bg-white/60 shadow-[0_4px_20px_rgba(244,244,245,0.3)] backdrop-blur-md flex flex-col justify-center gap-1.5 flex-grow">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Vault Storage</span>
                    <span className="text-[9px] text-zinc-500 font-mono font-bold">
                      {formatFileSize(quota.totalStorageUsed)} / {formatFileSize(quota.maxStorageLimit)}
                    </span>
                  </div>
                  {/* Quota storage indicator bar */}
                  <div className="w-full h-2 bg-zinc-100/80 rounded-full overflow-hidden border border-zinc-200/20">
                    <div 
                      className="h-full bg-gradient-to-r from-primary to-amber-500 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, (quota.totalStorageUsed / (quota.maxStorageLimit || 1)) * 100)}%` }} 
                    />
                  </div>
                </div>
                {/* Metric 4: Voyage Generation Quota */}
                <div className="p-4.5 rounded-2xl border border-white/60 bg-white/60 shadow-[0_4px_20px_rgba(244,244,245,0.3)] backdrop-blur-md flex flex-col justify-center gap-1.5 flex-grow">
                  <div className="flex items-center justify-between select-none">
                    <span className="text-[10px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Voyage Quota</span>
                    <span className="text-[9px] text-zinc-500 font-mono font-bold">
                      {Math.max(0, 5 - (quota.dailyGenerations || 0))} / 5 Left
                    </span>
                  </div>
                  {/* Quota limit indicator bar */}
                  <div className="w-full h-2 bg-zinc-100/80 rounded-full overflow-hidden border border-zinc-200/20 select-none">
                    <div 
                      className="h-full bg-gradient-to-r from-amber-500 to-rose-500 rounded-full transition-all duration-500" 
                      style={{ width: `${Math.min(100, ((quota.dailyGenerations || 0) / 5) * 100)}%` }} 
                    />
                  </div>
                  {/* Live Reset Countdown Timer */}
                  <div className="flex items-center justify-between text-[8px] font-mono font-bold text-zinc-400 mt-0.5 select-none uppercase tracking-wide">
                    <span>Next Reset:</span>
                    <span className={quota.dailyGenerations > 0 ? "text-primary animate-pulse" : ""}>
                      {countdownText}
                    </span>
                  </div>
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
                  <div className="flex items-center justify-center size-16 rounded-2xl bg-primary/10 border border-primary/20 mb-6 p-3 shadow-sm select-none">
                    <img src="/logo.png" alt="GlobiAI Logo" className="size-full object-contain" />
                  </div>
                  
                  <h3 className="text-base sm:text-lg font-heading font-bold text-zinc-900 tracking-tight mb-2">
                    No voyages charted yet
                  </h3>
                  <p className="text-xs text-zinc-400 max-w-sm leading-relaxed mb-6 font-medium">
                    Upload your PDF flight tickets, hotel stay confirmations, or transit receipts, and watch GlobiAI instantly build a structured day-by-day itinerary.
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
                          key={trip._id}
                          layout
                          initial={{ opacity: 0, scale: 0.96 }}
                          animate={{ opacity: 1, scale: 1 }}
                          exit={{ opacity: 0, scale: 0.96 }}
                          className="group flex flex-col justify-between p-6 rounded-3xl border border-white/60 bg-white/60 hover:bg-white hover:border-white hover:shadow-[0_20px_50px_rgba(255,128,62,0.05)] backdrop-blur-xl transition-all duration-300 relative cursor-pointer"
                          onClick={() => {
                            setSelectedItinerary(trip);
                            setActiveDay(1);
                            setActiveTab("planner");
                            showToast(`Viewing timeline for ${trip.title}`, "info");
                          }}
                        >
                          <div>
                            {/* Header Details */}
                            <div className="flex items-center justify-between gap-4 mb-4 select-none">
                              <span className="font-mono text-[10px] text-primary font-bold bg-primary/6 border border-primary/10 rounded-full px-2.5 py-0.5">
                                {getDurationDays(trip.startDate, trip.endDate)}
                              </span>
                              <div className="flex gap-1 overflow-hidden max-w-[60%] justify-end">
                                {(trip.cities || []).slice(0, 2).map((city, idx) => (
                                  <span key={idx} className="font-mono text-[9px] text-zinc-500 font-bold bg-zinc-105 border border-zinc-200/50 rounded-full px-2 py-0.5 truncate">
                                    {city}
                                  </span>
                                ))}
                                {(trip.cities || []).length > 2 && (
                                  <span className="font-mono text-[9px] text-zinc-400 font-bold bg-zinc-100 px-1.5 py-0.5 rounded-full">
                                    +{(trip.cities || []).length - 2}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Title */}
                            <h3 className="text-sm sm:text-base font-heading font-bold text-zinc-900 tracking-tight group-hover:text-primary transition-colors duration-250 mb-2 leading-snug">
                              {trip.title}
                            </h3>

                            {/* Dates */}
                            <div className="flex items-center gap-1.5 text-zinc-400 font-mono text-[10px] uppercase font-bold mb-3 select-none">
                              <Calendar size={11} className="text-zinc-400" />
                              <span>{getFormattedDates(trip.startDate, trip.endDate)}</span>
                            </div>

                            {/* Summary */}
                            <p className="text-zinc-500 text-xs font-normal leading-relaxed line-clamp-3">
                              {trip.shortSummary}
                            </p>
                          </div>

                          {/* Footer Actions */}
                          <div className="flex items-center justify-between border-t border-zinc-200/40 mt-5 pt-3.5 select-none">
                            <div className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                              <FileText size={12} />
                              <span>{(trip.sourceDocuments || []).length} Document{(trip.sourceDocuments || []).length !== 1 ? "s" : ""}</span>
                            </div>

                            <div className="flex gap-1.5 items-center z-20">
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openShareModal(trip);
                                }}
                                className="size-8 rounded-lg hover:bg-primary/10 text-zinc-400 hover:text-primary flex items-center justify-center border border-transparent hover:border-primary/10 transition-all cursor-pointer"
                                title="Share itinerary"
                              >
                                <Globe size={13} />
                              </button>
                              <button
                                onClick={(e) => handleDeleteTrip(trip._id, trip.title || trip.shortSummary || "Untitled Trip", e)}
                                className="size-8 rounded-lg hover:bg-rose-50 text-zinc-400 hover:text-rose-650 flex items-center justify-center border border-transparent hover:border-rose-100 transition-all cursor-pointer"
                                title="Delete trip itinerary"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </div>

                    {/* DOCUMENT LOG TABLE: Realism feature for parsed vouchers */}
                    <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_8px_32px_rgba(244,244,245,0.4)] backdrop-blur-xl p-6 flex flex-col gap-4">
                      <div className="flex items-center justify-between border-b border-zinc-200/30 pb-3 select-none">
                        <div className="flex flex-col">
                          <h3 className="text-sm font-heading font-bold text-zinc-955 tracking-tight">Recent Travel Documents</h3>
                          <span className="text-[9px] text-zinc-400 font-mono font-bold uppercase tracking-wider">Historical parser catalog</span>
                        </div>
                        <span className="font-mono text-[9px] text-primary font-bold bg-primary/6 border border-primary/10 rounded-full px-2.5 py-0.5 uppercase tracking-wide">GLOBIAI SYNC ACTIVE</span>
                      </div>

                      <div className="overflow-x-auto select-none scrollbar-none">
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
                            {documents.length === 0 ? (
                              <tr>
                                <td colSpan="5" className="py-6 text-center text-zinc-400 font-medium select-none">
                                  No travel documents uploaded to vault yet.
                                </td>
                              </tr>
                            ) : (
                              documents.map((doc) => (
                                <tr key={doc._id} className="border-b border-zinc-200/10 hover:bg-zinc-50/20 transition-colors">
                                  <td className="py-3 font-medium text-zinc-800 flex items-center gap-2">
                                    <FileText size={13} className="text-primary/70 shrink-0" />
                                    <span className="truncate max-w-[200px]" title={doc.fileName}>{doc.fileName}</span>
                                  </td>
                                  <td className="py-3 font-mono text-zinc-500 font-bold text-[10px]">{formatFileSize(doc.size)}</td>
                                  <td className="py-3 text-zinc-500 font-medium">
                                    {new Date(doc.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                                  </td>
                                  <td className="py-3">
                                    {doc.parseStatus === "pending" || doc.parseStatus === "processing" ? (
                                      <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-amber-600 bg-amber-50 border border-amber-100 rounded-full px-2.5 py-0.5 uppercase tracking-wide animate-pulse">
                                        <Compass size={9} className="animate-spin" />
                                        <span>Parsing...</span>
                                      </span>
                                    ) : doc.parseStatus === "failed" ? (
                                      <span 
                                        className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-rose-600 bg-rose-50 border border-rose-100 rounded-full px-2.5 py-0.5 uppercase tracking-wide cursor-help"
                                        title={doc.parseError || "Failed"}
                                      >
                                        <X size={9} />
                                        <span>Failed</span>
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 rounded-full px-2.5 py-0.5 uppercase tracking-wide">
                                        <CheckCircle2 size={9} />
                                        <span>GlobiAI Synced</span>
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3 text-right">
                                    <button
                                      onClick={(e) => handleDeleteDoc(doc._id, doc.fileName, e)}
                                      className="p-1 rounded hover:bg-rose-55 text-zinc-400 hover:text-rose-600 transition-colors cursor-pointer"
                                    >
                                      <Trash2 size={11} />
                                    </button>
                                  </td>
                                </tr>
                              ))
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>

                  {/* COLUMN C: USER UTILITY & GLOBIAI INSIGHTS SIDEBAR (1/3 width) */}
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

                      {checklist.length === 0 ? (
                        <p className="text-[10px] text-zinc-400 text-center font-medium py-3">No active itinerary checklist checklist</p>
                      ) : (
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
                      )}
                    </div>

                    {/* GLOBIAI SMART TRAVEL ASSISTANT INSIGHTS CARD */}
                    <div className="rounded-3xl border border-primary/15 bg-[linear-gradient(to_bottom_right,_rgba(255,128,62,0.06),_rgba(245,158,11,0.02))] p-5 shadow-[0_8px_30px_rgba(255,128,62,0.03)] flex flex-col gap-3 relative overflow-hidden group">
                      {/* Decorative elements */}
                      <div className="absolute right-[-10%] top-[-10%] size-20 rounded-full bg-primary/10 blur-xl pointer-events-none group-hover:bg-primary/15 transition-all" />
                      
                      <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center size-7 rounded-lg bg-primary/10 text-primary border border-primary/20">
                          <Sparkles size={13} className="animate-pulse" />
                        </div>
                        <span className="text-[10px] text-primary font-mono font-bold uppercase tracking-wider">GlobiAI Insights</span>
                      </div>

                      <p className="text-[11px] leading-relaxed text-zinc-600 font-medium">
                        &ldquo;{getSelectedItineraryInsight()}&rdquo;
                      </p>

                      <div className="border-t border-zinc-200/50 pt-2.5 flex items-center justify-between mt-1 text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                        <span>💡 Tip based on itinerary documents</span>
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
                        Document Vault
                      </h3>
                      <h2 className="text-sm font-heading font-bold text-zinc-800 tracking-tight mt-1 leading-snug">
                        Add Tickets & Vouchers
                      </h2>
                    </div>

                    {/* Drag and Drop Canvas Area */}
                    <div
                      {...getRootProps()}
                      className={`
                        w-full min-h-[220px] rounded-2xl border border-dashed flex flex-col items-center justify-center p-5 text-center cursor-pointer transition-all duration-300 relative overflow-hidden group select-none
                        ${isDragActive ? "border-primary bg-primary/5 shadow-inner" : "border-zinc-200 bg-zinc-50/50 hover:bg-white hover:border-primary/40 hover:shadow-[0_8px_32px_rgba(255,128,62,0.03)]"}
                      `}
                    >
                      <input {...getInputProps()} />

                      <AnimatePresence>
                        {isUploading ? (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-white/95 backdrop-blur-sm flex flex-col items-center justify-center p-4 z-20"
                          >
                            <Compass size={28} className="text-primary animate-spin mb-4" />
                            <h4 className="text-xs font-heading font-bold text-zinc-900 tracking-tight">
                              Vault Transfer In Progress
                            </h4>
                            <p className="text-[10px] text-zinc-500 mt-1.5 font-mono uppercase tracking-wider animate-pulse">
                              {uploadStepsText || "Uploading travel document..."}
                            </p>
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
                          <span>Upload Batch: Max 5 files at once</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold text-zinc-400 uppercase tracking-wide">
                          <CheckCircle2 size={10} className="text-primary/70" />
                          <span>Total Quota Limit: 30MB</span>
                        </div>
                      </div>
                    </div>

                    {/* Quota Remaining Helper Text */}
                    <div className="text-center text-[10px] text-zinc-500 font-sans mt-0.5 select-none leading-relaxed">
                      Remaining Voyage Quota: <span className="text-primary font-bold">{Math.max(0, 5 - (quota.dailyGenerations || 0))} / 5</span> Generations
                    </div>

                    {/* List of files with Parsing status & Synthesize CTA */}
                    <div className="flex flex-col gap-3 mt-1">
                      {documents.length > 0 && (
                        <div className="flex flex-col gap-2 max-h-[160px] overflow-y-auto scrollbar-none border border-zinc-200/30 rounded-xl p-2.5 bg-zinc-50/30">
                          <span className="text-[8px] font-mono font-bold text-zinc-400 uppercase tracking-wider block">Uploaded Vault Files</span>
                          {documents.map((doc) => (
                            <div key={doc._id} className="flex items-center justify-between gap-2 p-1.5 rounded-lg bg-white border border-zinc-200/40 text-[10px]">
                              <div className="flex items-center gap-1.5 min-w-0">
                                <FileText size={12} className="text-primary/70 shrink-0" />
                                <span className="truncate font-medium text-zinc-700" title={doc.fileName}>{doc.fileName}</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                {doc.parseStatus === "pending" || doc.parseStatus === "processing" ? (
                                  <span className="text-[8px] font-mono font-bold text-amber-600 animate-pulse">Parsing...</span>
                                ) : doc.parseStatus === "failed" ? (
                                  <span 
                                    className="text-[8px] font-mono font-bold text-rose-600 cursor-help"
                                    title={doc.parseError || "Failed"}
                                  >
                                    Failed
                                  </span>
                                ) : (
                                  <span className="text-[8px] font-mono font-bold text-emerald-600">Synced</span>
                                )}
                                <button
                                  onClick={(e) => handleDeleteDoc(doc._id, doc.fileName, e)}
                                  className="text-zinc-400 hover:text-rose-650 transition-colors p-0.5 rounded cursor-pointer"
                                >
                                  <Trash2 size={10} />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {documents.filter((d) => d.parseStatus === "completed").length > 0 ? (
                        <button
                          onClick={handleGenerateItinerary}
                          disabled={isParsing}
                          className="w-full h-11 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-primary to-amber-500 hover:from-primary/95 hover:to-amber-500/95 text-white font-heading font-bold text-xs uppercase tracking-wider transition-all shadow-[0_4px_20px_rgba(255,128,62,0.2)] hover:shadow-[0_6px_24px_rgba(255,128,62,0.3)] disabled:opacity-50 disabled:cursor-not-allowed disabled:from-zinc-400 disabled:to-zinc-500 disabled:shadow-none cursor-pointer select-none mt-1 relative overflow-hidden group"
                        >
                          <Sparkles size={13} className="animate-pulse" />
                          <span>
                            {isParsing 
                              ? "AI Parsing In Progress..." 
                              : `Synthesize Itinerary (${documents.filter((d) => d.parseStatus === "completed").length})`}
                          </span>
                        </button>
                      ) : (
                        <div className="w-full p-4 rounded-xl bg-zinc-50 border border-zinc-200/50 flex flex-col items-center justify-center text-center text-zinc-400 select-none">
                          <FileText size={16} className="mb-1 text-zinc-300" />
                          <p className="text-[10px] font-mono uppercase tracking-wider font-bold">Waiting for parsed files...</p>
                          <p className="text-[9px] mt-0.5 leading-relaxed max-w-[200px]">
                            Upload travel documents above. Once parsing is complete, synthesis will unlock!
                          </p>
                        </div>
                      )}
                    </div>

                  </div>

                  {/* Operational status card */}
                  <div className="rounded-2xl border border-primary/10 bg-primary/4 p-4.5 flex flex-col gap-1.5 select-none">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-mono font-bold text-primary uppercase tracking-wider">GlobiAI Smart Sync</span>
                      <span className="text-[8px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200/50 font-heading font-semibold">Active</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-500 font-normal">
                      Your travel documents are instantly synced, organized, and categorized into private vaults. Once uploaded, our smart assistant parses dates, flights, and accommodations automatically to build your perfect trip.
                    </p>
                  </div>

                </div>

                {/* COLUMN B (8/12 width): Premium Visual Planner Mockup */}
                <div className="lg:col-span-8 flex flex-col gap-6">
                  
                  {/* Outer Frame */}
                  <div className="rounded-3xl border border-white/60 bg-white/70 shadow-[0_24px_80px_rgba(255,128,62,0.03)] backdrop-blur-xl p-6 flex flex-col gap-6">
                    
                    {selectedItinerary === null ? (
                      /* PREMIUM EMPTY STATE FOR ITINERARY PLANNER */
                      <div className="w-full min-h-[500px] flex flex-col items-center justify-center text-center p-8 select-none">
                        <div className="relative size-16 rounded-2xl bg-primary/10 border border-primary/20 text-primary flex items-center justify-center mb-6 animate-pulse">
                          <Sparkles size={28} className="animate-spin duration-3000" />
                        </div>
                        
                        <h3 className="text-base sm:text-lg font-heading font-bold text-zinc-900 tracking-tight mb-2">
                          Select or Synthesize a Voyage
                        </h3>
                        <p className="text-xs text-zinc-400 max-w-sm leading-relaxed font-medium mb-6">
                          No active itinerary selected. Choose an existing trip from your Dashboard or upload travel documents to synthesize a dynamic daily plan instantly.
                        </p>

                        <button
                          onClick={() => setActiveTab("dashboard")}
                          className="group h-10 px-5 inline-flex items-center gap-2 justify-center rounded-xl bg-white border border-zinc-200 hover:border-zinc-300 text-zinc-700 hover:text-zinc-900 font-heading font-bold text-xs uppercase tracking-wider transition-all shadow-sm hover:shadow cursor-pointer select-none"
                        >
                          <span>Go to Dashboard</span>
                          <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                        </button>
                      </div>
                    ) : (
                      /* DYNAMIC ITINERARY TIMELINE VIEW */
                      <>
                        {/* Planner Header */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200/30 pb-5 select-none">
                          <div className="flex flex-col gap-1">
                            <span className="font-mono text-[9px] text-zinc-400 font-bold uppercase tracking-wider">
                              Active Timeline Preview
                            </span>
                            <h2 className="text-base sm:text-lg font-heading font-bold text-zinc-955 tracking-tight leading-tight">
                              {selectedItinerary.title}
                            </h2>
                          </div>
                          
                          {/* Badge detail */}
                          <span className="self-start sm:self-auto font-mono text-[10px] text-primary font-bold bg-primary/6 border border-primary/10 rounded-full px-3 py-1">
                            {getFormattedDates(selectedItinerary.startDate, selectedItinerary.endDate)} ({getDurationDays(selectedItinerary.startDate, selectedItinerary.endDate)})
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
                              onClick={() => showToast("GlobiAI recalculating optimal travel paths...", "success")}
                              className="h-8.5 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-primary/20 bg-primary/8 hover:bg-primary hover:text-white text-primary font-heading font-bold text-[10.5px] uppercase tracking-wider transition-all duration-250 cursor-pointer shadow-sm hover:shadow-md"
                            >
                              <Sparkles size={11} className="stroke-[2.5]" />
                              <span>AI Re-Route</span>
                            </button>
                            <button
                              onClick={() => openShareModal(selectedItinerary)}
                              className="h-8.5 px-3.5 inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 text-zinc-650 hover:text-zinc-900 font-heading font-bold text-[10.5px] uppercase tracking-wider transition-all duration-250 cursor-pointer shadow-sm"
                            >
                              <Globe size={11} />
                              <span>Share Itinerary</span>
                            </button>
                          </div>
                        </div>

                        {/* Day Selector Tabs (with active backdrop sliding animations) */}
                        <div className="flex border-b border-zinc-200/30 pb-0.5 overflow-x-auto whitespace-nowrap select-none scrollbar-none gap-2">
                          {(selectedItinerary.itineraryData?.dayPlans || []).map((dayPlan) => (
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

                        {/* DAY TIMELINE CONTENT (Changes according to the selected day) */}
                        <div className="flex flex-col gap-5 relative">
                          {/* Vertical line connector */}
                          <div className="absolute left-4.5 top-2 bottom-2 w-[1.5px] bg-zinc-200/80 pointer-events-none" />

                          <AnimatePresence mode="wait">
                            <motion.div
                              key={`day-view-${activeDay}`}
                              initial={{ opacity: 0, x: 10 }}
                              animate={{ opacity: 1, x: 0 }}
                              exit={{ opacity: 0, x: -10 }}
                              transition={{ duration: 0.2 }}
                              className="flex flex-col gap-5 relative"
                            >
                              {/* Render Schedule Slots */}
                              {!currentDayPlan || !currentDayPlan.schedule || currentDayPlan.schedule.length === 0 ? (
                                <div className="w-full py-8 text-center text-zinc-400 font-medium text-xs">
                                  No specific timeslots scheduled for Day {activeDay}.
                                </div>
                              ) : (
                                currentDayPlan.schedule.map((slot, idx) => {
                                  const { icon, badgeText, badgeStyle } = getTimelineNodeDetails(slot);
                                  return (
                                    <div key={idx} className="flex gap-4 relative group">
                                      {/* Icon Pin - Completely Opaque Solid Background with white mask ring blocks the vertical line */}
                                      <div className="size-9 shrink-0 rounded-full border border-primary/30 bg-white ring-[6px] ring-white shadow-[0_2px_8px_rgba(255,128,62,0.12)] flex items-center justify-center text-primary relative z-10 select-none">
                                        {slot.emoji ? (
                                          <span className="text-sm leading-none">{slot.emoji}</span>
                                        ) : (
                                          icon
                                        )}
                                      </div>
                                      
                                      {/* Card detail */}
                                      <div className="flex-grow p-5 rounded-2xl border border-zinc-200/50 bg-zinc-50/50 shadow-sm relative group hover:border-zinc-300 hover:bg-white transition-all duration-300">
                                        <div className="flex flex-wrap items-center justify-between gap-2 mb-3 select-none">
                                          <span className="font-mono text-[9px] text-zinc-400 uppercase font-bold tracking-wider">
                                            {slot.timeSlot || "Flexible"} &bull; {badgeText}
                                          </span>
                                          <span className="font-mono text-[8px] bg-emerald-50 border border-emerald-100 rounded px-1.5 py-0.5 text-emerald-600 font-bold uppercase tracking-wider">
                                            AI Synced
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

                        {/* TRAVEL INSIGHTS, FOODS, HOTELS & TRANSIT SECTIONS */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6 border-t border-zinc-200/40 pt-6">
                          
                          {/* Hotels / Stays list */}
                          {(selectedItinerary.itineraryData?.hotels || []).length > 0 && (
                            <div className="p-5 rounded-3xl border border-white/60 bg-white/60 shadow-sm flex flex-col gap-3">
                              <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2">
                                <Hotel size={14} className="text-amber-500" />
                                <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Hotel Reservations</h3>
                              </div>
                              <div className="flex flex-col gap-3">
                                {(selectedItinerary.itineraryData?.hotels || []).map((hotel, idx) => (
                                  <div key={idx} className="text-xs bg-zinc-50/50 border border-zinc-200/30 rounded-xl p-3">
                                    <div className="flex items-center justify-between">
                                      <span className="font-bold text-zinc-800 flex items-center gap-1">
                                        {hotel.emoji || "🏨"} {hotel.name}
                                      </span>
                                    </div>
                                    {hotel.address && <p className="text-[10px] text-zinc-400 mt-1">📍 {hotel.address}</p>}
                                    {(hotel.checkIn || hotel.checkOut) && (
                                      <div className="flex gap-4 mt-2 font-mono text-[9px] text-zinc-500">
                                        {hotel.checkIn && <span>IN: {hotel.checkIn}</span>}
                                        {hotel.checkOut && <span>OUT: {hotel.checkOut}</span>}
                                      </div>
                                    )}
                                    {hotel.notes && <p className="text-[10px] text-zinc-500 mt-1 leading-relaxed border-t border-zinc-200/20 pt-1">{hotel.notes}</p>}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Transport List */}
                          {(selectedItinerary.itineraryData?.transport || []).length > 0 && (
                            <div className="p-5 rounded-3xl border border-white/60 bg-white/60 shadow-sm flex flex-col gap-3">
                              <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2">
                                <Plane size={14} className="text-blue-500 rotate-45" />
                                <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Transit Details</h3>
                              </div>
                              <div className="flex flex-col gap-3">
                                {(selectedItinerary.itineraryData?.transport || []).map((t, idx) => (
                                  <div key={idx} className="text-xs bg-zinc-50/50 border border-zinc-200/30 rounded-xl p-3">
                                    <div className="flex items-center gap-1.5 font-bold text-zinc-800">
                                      <span>{t.emoji || "✈️"}</span>
                                      <span>{t.type}</span>
                                    </div>
                                    <p className="text-[10.5px] text-zinc-500 mt-1.5 leading-relaxed">{t.details}</p>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Foods to Try */}
                          {(selectedItinerary.itineraryData?.foods || []).length > 0 && (
                            <div className="p-5 rounded-3xl border border-white/60 bg-white/60 shadow-sm flex flex-col gap-3">
                              <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2">
                                <Utensils size={14} className="text-emerald-500" />
                                <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Must-Try Local Foods</h3>
                              </div>
                              <div className="flex flex-col gap-2">
                                {(selectedItinerary.itineraryData?.foods || []).map((food, idx) => (
                                  <div key={idx} className="flex gap-2.5 p-2 bg-zinc-50/40 border border-zinc-200/20 rounded-xl">
                                    <span className="text-lg shrink-0 mt-0.5">{food.emoji || "🍜"}</span>
                                    <div className="flex flex-col">
                                      <span className="text-[11px] font-bold text-zinc-800">{food.name}</span>
                                      <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">{food.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Activities */}
                          {(selectedItinerary.itineraryData?.activities || []).length > 0 && (
                            <div className="p-5 rounded-3xl border border-white/60 bg-white/60 shadow-sm flex flex-col gap-3">
                              <div className="flex items-center gap-2 border-b border-zinc-200/30 pb-2">
                                <Camera size={14} className="text-primary" />
                                <h3 className="text-xs font-heading font-bold text-zinc-800 uppercase tracking-wider">Top Activities</h3>
                              </div>
                              <div className="flex flex-col gap-2">
                                {(selectedItinerary.itineraryData?.activities || []).map((act, idx) => (
                                  <div key={idx} className="flex gap-2.5 p-2 bg-zinc-50/40 border border-zinc-200/20 rounded-xl">
                                    <span className="text-lg shrink-0 mt-0.5">{act.emoji || "✨"}</span>
                                    <div className="flex flex-col">
                                      <span className="text-[11px] font-bold text-zinc-850">{act.name}</span>
                                      <p className="text-[10px] text-zinc-500 mt-0.5 leading-relaxed">{act.description}</p>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                        </div>

                        {/* Timeline footer */}
                        <div className="flex items-center justify-between border-t border-zinc-200/30 pt-4.5 text-[10px] font-mono font-bold text-zinc-400 uppercase select-none">
                          <span className="flex items-center gap-1">
                            <Briefcase size={12} className="text-primary/70" />
                            <span>Interactive AI Itinerary Ready</span>
                          </span>
                          <span className="hidden sm:inline-block">
                            &bull; Sync to calendar or export above
                          </span>
                        </div>
                      </>
                    )}

                  </div>
                </div>

              </div>

            </motion.div>
          )}
        </AnimatePresence>

        {/* Workspace Footer */}
        <footer className="w-full py-6 mt-auto border-t border-zinc-200/40 flex items-center justify-center select-none shrink-0">
          <span className="text-[10px] text-zinc-400 font-heading font-semibold tracking-wider animate-pulse">
            &copy; 2026 GlobiAI. ALL RIGHTS RESERVED.
          </span>
        </footer>
      </main>

    </div>
  );
}
