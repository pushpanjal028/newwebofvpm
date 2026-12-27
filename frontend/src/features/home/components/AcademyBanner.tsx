import { motion } from "framer-motion";
import AcademyPromoCard from "./AcademyPromoCard";

/** Homepage top banner placed prominently below the navigation bar. */
export default function AcademyBanner() {
  return (
    <section
      aria-label="VPMH Journalism Academy Admissions Open"
      className="relative w-full bg-gradient-to-b from-slate-100/80 via-slate-50 to-slate-50 dark:from-[#030712] dark:via-[#030712] dark:to-[#030712] border-b border-slate-200/80 dark:border-white/5 pt-10 pb-6 sm:pt-10 sm:pb-8 md:pt-6 md:pb-8 px-3 sm:px-6 lg:px-8"
    >
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
        >
          <AcademyPromoCard
            ctaLabel="Apply for Admission"
            showCourseSummary
            className="rounded-2xl sm:rounded-3xl bg-white dark:bg-slate-900/90 border border-slate-200/90 dark:border-white/10 shadow-[0_12px_36px_-10px_rgba(15,23,42,0.16)] md:hover:-translate-y-1 md:hover:border-amber-500/60 md:hover:shadow-[0_22px_50px_-12px_rgba(245,158,11,0.28)] transition-all duration-300 ease-out"
          />
        </motion.div>
      </div>
    </section>
  );
}
