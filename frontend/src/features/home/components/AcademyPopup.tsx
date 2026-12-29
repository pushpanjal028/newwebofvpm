"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import AcademyPromoCard from "./AcademyPromoCard";

/** Dismissible homepage popup modal featuring the VPMH Journalism Academy banner. */
export default function AcademyPopup() {
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="VPMH Journalism Academy Admissions Open"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-3 sm:p-6 overflow-y-auto"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-3xl rounded-2xl sm:rounded-3xl overflow-hidden bg-white dark:bg-slate-900 border border-amber-400/50 shadow-[0_25px_70px_-15px_rgba(0,0,0,0.6)]"
          >
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close advertisement popup"
              className="absolute top-2.5 right-2.5 sm:top-3.5 sm:right-3.5 z-20 inline-flex items-center justify-center h-8 w-8 sm:h-9 sm:w-9 rounded-full bg-slate-950/80 hover:bg-slate-950 text-white border border-white/25 shadow-lg transition-transform hover:scale-105 focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-400"
            >
              <X className="h-4 w-4 sm:h-5 sm:w-5" />
            </button>

            <AcademyPromoCard
              ctaLabel="Enrol Now"
              showCourseSummary={false}
              onNavigate={() => setIsOpen(false)}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
