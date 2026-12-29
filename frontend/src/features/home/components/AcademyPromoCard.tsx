"use client";

import Link from "next/link";
import { ArrowRight, Calendar, Sparkles } from "lucide-react";
import { routes } from "@/config/routes";

const ACADEMY_BANNER_ALT =
  "VPMH Journalism Academy conducted by Vishwapatrakar Mahasangh — Admissions Open for Foundation Course in Journalism, 3 Months Online Live Classes in Hindi & English starting 1st February, Course Fee ₹2,999. Click to apply for admission.";

interface AcademyPromoCardProps {
  ctaLabel?: string;
  showCourseSummary?: boolean;
  onNavigate?: () => void;
  className?: string;
}

/** Clickable promotional banner card linking to the application/registration page without cropping. */
export default function AcademyPromoCard({
  ctaLabel = "Apply for Admission",
  showCourseSummary = true,
  onNavigate,
  className = "",
}: AcademyPromoCardProps) {
  return (
    <Link
      href={routes.academy}
      onClick={onNavigate}
      aria-label="Explore VPMH Journalism Academy Foundation Course and apply for admission"
      className={`group block w-full overflow-hidden focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 focus-visible:ring-offset-2 ${className}`}
    >
      {/* Original 16:9 proportions preserved without cropping */}
      <div className="relative w-full bg-[#061c47]">
        <img
          src="/images/vpmh-advertisement.png"
          alt={ACADEMY_BANNER_ALT}
          width={1672}
          height={941}
          loading="eager"
          decoding="async"
          className="w-full h-auto block select-none"
        />
      </div>

      {/* Action & Schedule Strip matching VPM theme */}
      <div className="px-4 py-3 sm:px-6 sm:py-3.5 bg-white/95 dark:bg-slate-950/90 border-t border-slate-200/80 dark:border-white/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 sm:gap-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
          <span className="inline-flex items-center gap-1.5 font-bold text-amber-700 dark:text-amber-400">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-500" />
            Admissions Open
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700">|</span>
          <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-200">
            <Calendar className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            Online Classes Start: 1st February
          </span>
          {showCourseSummary && (
            <>
              <span className="hidden md:inline text-slate-300 dark:text-slate-700">|</span>
              <span className="hidden md:inline text-slate-500 dark:text-slate-400 font-medium">
                3 Months &bull; Hindi &amp; English &bull; &#8377;2,999
              </span>
            </>
          )}
        </div>

        <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-slate-950 bg-gradient-to-r from-amber-400 to-amber-500 group-hover:from-amber-500 group-hover:to-amber-600 px-4 py-1.5 rounded-xl shadow-sm transition-all shrink-0">
          {ctaLabel}
          <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
        </span>
      </div>
    </Link>
  );
}

