"use client";

import React, { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckIcon, TriangleAlertIcon, XIcon } from "@animateicons/react/lucide";
import { useAuth } from "@/lib/authContext";

export function Toast() {
  const { toast, closeToast } = useAuth();

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        closeToast();
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast, closeToast]);

  return (
    <AnimatePresence>
      {toast && (
        <div className="fixed top-6 left-0 right-0 z-[9999] flex justify-center pointer-events-none">
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -16, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 350, damping: 25 }}
            className={`pointer-events-auto flex items-center gap-3.5 px-6 py-3.5 rounded-full border bg-white/95 dark:bg-zinc-900/95 backdrop-blur shadow-[0_20px_48px_rgba(255,128,62,0.16)] border-primary/35 max-w-md sm:max-w-lg`}
          >
            {toast.type === "success" ? (
              <div className="flex items-center justify-center size-6 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 shrink-0">
                <CheckIcon size={16} className="stroke-[2.5]" />
              </div>
            ) : (
              <div className="flex items-center justify-center size-6 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 shrink-0">
                <TriangleAlertIcon size={16} className="stroke-[2.5]" />
              </div>
            )}
            
            <p className="text-sm font-sans font-semibold text-zinc-800 dark:text-zinc-200 select-none leading-tight">
              {toast.message}
            </p>

            <button
              onClick={closeToast}
              className="ml-2 flex items-center justify-center size-5 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 transition-colors cursor-pointer"
            >
              <XIcon size={12} className="stroke-[2.5]" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
