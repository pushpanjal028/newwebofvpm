"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { routes } from "@/config/routes";
import {
  Award,
  BookOpen,
  Briefcase,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ClipboardCheck,
  CreditCard,
  GraduationCap,
  IndianRupee,
  Laptop,
  Landmark,
  Receipt,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import {
  ASSESSMENT_BREAKDOWN,
  CAREER_OPPORTUNITIES,
  CLASS_SCHEDULE,
  COURSE_DETAILS,
  FACULTY_UNIVERSITIES,
  FEE_STRUCTURE,
  PRACTICAL_ACTIVITIES,
  SYLLABUS_MODULES,
  TEACHING_ARRANGEMENTS,
} from "./academyData";
import AdmissionForm from "./components/AdmissionForm";

/** Dedicated Academic Classes section for VPMH Journalism Academy Foundation Course. */
export default function AcademicClasses() {
  const [expandedModules, setExpandedModules] = useState<number[]>([1]);

  const toggleModule = (id: number) => {
    setExpandedModules((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const expandAllModules = () => {
    setExpandedModules(
      expandedModules.length === SYLLABUS_MODULES.length
        ? []
        : SYLLABUS_MODULES.map((mod) => mod.id)
    );
  };

  return (
    <div className="overflow-x-hidden bg-slate-50 dark:bg-[#030712] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      {/* ================= HERO HEADER ================= */}
      <section className="relative py-14 sm:py-20 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/5">
        <div className="absolute inset-0 grid-3d-bg opacity-20 pointer-events-none" />
        <div className="max-w-6xl mx-auto relative z-10 space-y-8">
          <div className="text-center space-y-4 max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex flex-wrap items-center justify-center gap-2 bg-amber-500/10 border border-amber-500/30 px-4 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>Admissions Open &bull; Online Classes Start: 1st February</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-white"
            >
              VPMH{" "}
              <span className="bg-gradient-to-r from-amber-600 to-amber-500 dark:from-amber-400 dark:to-amber-300 bg-clip-text text-transparent">
                Journalism Academy
              </span>
            </motion.h1>

            <p className="text-base sm:text-xl font-bold text-slate-700 dark:text-slate-200">
              Foundation Course in Journalism &amp; Mass Communication
            </p>
            <p className="text-xs sm:text-sm uppercase tracking-widest font-semibold text-slate-500 dark:text-slate-400">
              Conducted by Vishwapatrakar Mahasangh &bull; Learn &bull; Report &bull; Communicate
            </p>
            <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
              Reg. No. 547/06 &bull; NITI Aayog ID: up/2026/0944929
            </p>

            <div className="flex flex-col sm:flex-row justify-center items-center gap-3 pt-2">
              <a
                href="#admission-form"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-extrabold px-7 py-3.5 rounded-xl shadow-[0_0_25px_rgba(245,158,11,0.2)] hover:scale-[1.02] transition-transform text-sm"
              >
                <GraduationCap className="h-4 w-4" />
                Apply for Admission (&#8377;2,999)
              </a>
              <Link
                href={routes.checkout.payment}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white dark:bg-slate-900/70 border border-slate-200 dark:border-white/10 text-slate-800 dark:text-white font-bold px-7 py-3.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors text-sm"
              >
                <CreditCard className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                Fee Payment Portal
              </Link>
            </div>
          </div>

          {/* Promotional Banner Image */}
          <div className="max-w-4xl mx-auto rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200 dark:border-white/10 shadow-xl bg-[#061c47]">
            <img
              src="/images/vpmh-advertisement.png"
              alt="VPMH Journalism Academy — Foundation Course in Journalism conducted by Vishwapatrakar Mahasangh"
              width={1672}
              height={941}
              loading="eager"
              decoding="async"
              className="w-full h-auto block"
            />
          </div>
        </div>
      </section>

      {/* ================= COURSE INTRODUCTION & DETAILS ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Course Introduction + Vision */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glassmorphism-card rounded-3xl p-6 sm:p-8 space-y-4">
              <div className="inline-flex items-center gap-2 text-amber-600 dark:text-amber-400 font-bold text-xs uppercase tracking-widest">
                <BookOpen className="h-4 w-4" />
                Course Introduction
              </div>
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                पत्रकारिता में करियर की मजबूत शुरुआत
              </h2>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                VPMH (Vishwapatrakar Mahasangh) Journalism Academy का Foundation Course उन विद्यार्थियों के लिए तैयार किया गया है जो Journalism और Mass Communication के क्षेत्र में अपना करियर बनाना चाहते हैं।
              </p>
              <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                इस कोर्स में विद्यार्थियों को News Reporting, News Writing, Anchoring, Interview, Photography और Digital Media की बुनियादी जानकारी दी जाएगी।
              </p>
            </div>

            <div className="glassmorphism-card rounded-3xl p-6 sm:p-8 space-y-3 border-l-4 border-l-amber-500">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Academy Vision
              </h3>
              <p className="text-sm italic text-slate-700 dark:text-slate-200">
                &ldquo;To develop skilled, responsible and ethical journalists who can communicate information accurately and contribute positively to society.&rdquo;
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                हमारा उद्देश्य विद्यार्थियों को पत्रकारिता के क्षेत्र में ज्ञान, कौशल और व्यावहारिक अनुभव प्रदान करना है।
              </p>
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400 pt-1">
                Learn Journalism. Build Confidence. Create Impact.
              </p>
            </div>
          </div>

          {/* Course Details Table */}
          <div className="lg:col-span-7 glassmorphism-card rounded-3xl p-6 sm:p-8">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white mb-6">
              Course Details
            </h2>
            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {COURSE_DETAILS.map((item) => (
                <div
                  key={item.label}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4"
                >
                  <span className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {item.label}
                  </span>
                  <span className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white sm:text-right">
                    {item.value}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= COMPLETE COURSE SYLLABUS (8 MODULES) ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/50 dark:bg-slate-950/40 border-b border-slate-200/80 dark:border-white/5">
        <div className="max-w-6xl mx-auto space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                Complete Course Syllabus
              </span>
              <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
                8 Comprehensive Learning Modules
              </h2>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Certificate Course in Journalism &bull; Print, Electronic, Digital &amp; Practical Training
              </p>
            </div>
            <button
              type="button"
              onClick={expandAllModules}
              className="self-start sm:self-auto px-4 py-2 rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-amber-500 transition-colors"
            >
              {expandedModules.length === SYLLABUS_MODULES.length ? "Collapse All" : "Expand All Modules"}
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {SYLLABUS_MODULES.map((mod) => {
              const isExpanded = expandedModules.includes(mod.id);
              return (
                <div
                  key={mod.id}
                  className="glassmorphism-card rounded-2xl overflow-hidden border border-slate-200 dark:border-white/10"
                >
                  <button
                    type="button"
                    onClick={() => toggleModule(mod.id)}
                    aria-expanded={isExpanded}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left hover:bg-slate-100/60 dark:hover:bg-white/5 transition-colors"
                  >
                    <div>
                      <span className="text-[11px] font-bold uppercase tracking-widest text-amber-600 dark:text-amber-400">
                        Module {mod.id}
                      </span>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">
                        {mod.title}
                      </h3>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-slate-500 shrink-0 transition-transform duration-200 ${
                        isExpanded ? "rotate-180 text-amber-500" : ""
                      }`}
                    />
                  </button>

                  {isExpanded && (
                    <ol className="px-5 pb-5 pt-2 border-t border-slate-200/80 dark:border-white/10 space-y-2 text-sm text-slate-700 dark:text-slate-300 list-decimal list-inside">
                      {mod.topics.map((topic) => (
                        <li key={topic} className="leading-relaxed">
                          {topic}
                        </li>
                      ))}
                    </ol>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= ONLINE TEACHING ARRANGEMENT & SCHEDULE ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Online Teaching Arrangement */}
          <div className="lg:col-span-7 glassmorphism-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5">
              <Laptop className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Online Teaching Arrangement (ऑनलाइन शिक्षण व्यवस्था)
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {TEACHING_ARRANGEMENTS.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 space-y-1"
                >
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    {item.title}
                  </p>
                  <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                    {item.detail}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Weekly Class Schedule */}
          <div className="lg:col-span-5 glassmorphism-card rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                Class Schedule
              </h2>
            </div>
            <div className="divide-y divide-slate-200 dark:divide-white/10">
              {CLASS_SCHEDULE.map((row) => (
                <div key={row.day} className="py-3 flex items-center justify-between gap-4">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {row.day}
                  </span>
                  <span className="text-sm text-slate-600 dark:text-slate-300 text-right">
                    {row.subject}
                  </span>
                </div>
              ))}
            </div>
            <div className="rounded-2xl bg-amber-500/10 border border-amber-500/20 p-4 space-y-1.5 text-xs sm:text-sm font-semibold text-amber-800 dark:text-amber-300">
              <p className="flex items-center gap-2">
                <Video className="h-4 w-4 shrink-0" />
                सप्ताह में 3–4 Live Classes
              </p>
              <p>प्रत्येक क्लास लगभग 1 घंटा (60 मिनट)</p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= PRACTICAL, ASSESSMENT & CAREERS ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/50 dark:bg-slate-950/40 border-b border-slate-200/80 dark:border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Practical Training */}
          <div className="glassmorphism-card rounded-3xl p-6 space-y-4">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Practical Training
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              विद्यार्थियों को निम्नलिखित प्रैक्टिकल करवाए जाएंगे:
            </p>
            <ul className="space-y-2.5 text-sm text-slate-700 dark:text-slate-300">
              {PRACTICAL_ACTIVITIES.map((act) => (
                <li key={act} className="flex items-start gap-2">
                  <span className="text-amber-500 font-bold">&bull;</span>
                  <span>{act}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Examination and Assessment */}
          <div className="glassmorphism-card rounded-3xl p-6 space-y-4">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Examination &amp; Assessment
            </h3>
            <div className="divide-y divide-slate-200 dark:divide-white/10 text-sm">
              {ASSESSMENT_BREAKDOWN.map((item) => (
                <div key={item.component} className="py-2.5 flex justify-between gap-2">
                  <span className="text-slate-700 dark:text-slate-300">{item.component}</span>
                  <span className="font-bold text-slate-900 dark:text-white">{item.marks}</span>
                </div>
              ))}
              <div className="pt-3 flex justify-between font-extrabold text-base text-amber-600 dark:text-amber-400">
                <span>Total Marks</span>
                <span>100</span>
              </div>
            </div>
          </div>

          {/* Career Opportunities */}
          <div className="glassmorphism-card rounded-3xl p-6 space-y-4">
            <h3 className="text-xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Career Opportunities
            </h3>
            <div className="flex flex-wrap gap-2">
              {CAREER_OPPORTUNITIES.map((career) => (
                <span
                  key={career}
                  className="px-3 py-1.5 rounded-xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-200"
                >
                  {career}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEE STRUCTURE, CREDENTIALS & FACULTY ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 border-b border-slate-200/80 dark:border-white/5">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Fee Structure + Student Documents */}
          <div className="lg:col-span-5 space-y-6">
            <div className="glassmorphism-card rounded-3xl p-6 sm:p-8 space-y-5">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                  <IndianRupee className="h-5 w-5 text-amber-600 dark:text-amber-400" />
                  Course Fee Structure
                </h2>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
                  3 Months
                </span>
              </div>

              <div className="divide-y divide-slate-200 dark:divide-white/10 text-sm">
                {FEE_STRUCTURE.map((fee) => (
                  <div key={fee.label} className="py-3 flex justify-between gap-4">
                    <span className="text-slate-600 dark:text-slate-300">{fee.label}</span>
                    <span className="font-bold text-slate-900 dark:text-white">{fee.amount}</span>
                  </div>
                ))}
                <div className="pt-4 flex justify-between items-center text-lg font-extrabold text-amber-600 dark:text-amber-400">
                  <span>Total Fee</span>
                  <span>&#8377;2,999</span>
                </div>
              </div>
            </div>

            <div className="glassmorphism-card rounded-3xl p-6 space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">
                Official Student Deliverables
              </h3>
              <div className="grid grid-cols-3 gap-3 text-center text-xs font-semibold">
                <div className="rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3 space-y-1.5">
                  <Receipt className="h-5 w-5 text-amber-600 dark:text-amber-400 mx-auto" />
                  <p>Official Fee Receipt</p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3 space-y-1.5">
                  <ShieldCheck className="h-5 w-5 text-amber-600 dark:text-amber-400 mx-auto" />
                  <p>Student ID Card</p>
                </div>
                <div className="rounded-2xl bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 p-3 space-y-1.5">
                  <Award className="h-5 w-5 text-amber-600 dark:text-amber-400 mx-auto" />
                  <p>Completion Certificate</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                कोर्स पूरा करने और मूल्यांकन के बाद VPMH Journalism Academy की ओर से Course Completion Certificate दिया जाएगा। यह अकादमी का निजी प्रमाणपत्र होगा, जब तक किसी मान्यता प्राप्त संस्था से अलग अधिकृत मान्यता न हो।
              </p>
            </div>
          </div>

          {/* Faculty & University Background */}
          <div className="lg:col-span-7 glassmorphism-card rounded-3xl p-6 sm:p-8 space-y-5">
            <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Landmark className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              Faculty &amp; University Background
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              VPMH Journalism Academy में देश के प्रतिष्ठित विश्वविद्यालयों से जुड़े अनुभवी पत्रकारिता प्रोफेसरों, शिक्षाविदों एवं विषय विशेषज्ञों के माध्यम से ऑनलाइन शिक्षण की व्यवस्था प्रस्तावित है। इसमें निम्नलिखित विश्वविद्यालयों के शैक्षणिक अनुभव एवं योग्यताओं वाले प्रोफेसरों को शामिल करने का लक्ष्य है:
            </p>
            <ol className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm font-semibold text-slate-800 dark:text-slate-200 list-decimal list-inside">
              {FACULTY_UNIVERSITIES.map((uni) => (
                <li
                  key={uni}
                  className="rounded-xl bg-white/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-3"
                >
                  {uni}
                </li>
              ))}
            </ol>

            <div className="rounded-2xl bg-slate-100/90 dark:bg-white/5 border border-slate-200 dark:border-white/10 p-4 space-y-2 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              <p className="font-bold text-slate-800 dark:text-slate-200">
                Special Academic Contribution:
              </p>
              <p>
                देश के लोकतंत्र के चौथे स्तंभ – पत्रकारिता को सशक्त बनाने में विश्वविद्यालयों के प्रोफेसरों का विशेष योगदान। योग्य एवं प्रशिक्षित पत्रकार तैयार करना, जो लोकतांत्रिक मूल्यों, सामाजिक जिम्मेदारियों एवं निष्पक्ष पत्रकारिता के प्रति जागरूक हों।
              </p>
              <p className="pt-1 border-t border-slate-200 dark:border-white/10">
                <strong>Note:</strong> Faculty की नियुक्ति संबंधित प्रोफेसरों की योग्यता, सहमति एवं उपलब्धता के आधार पर होगी। विश्वविद्यालयों के नाम उनके शैक्षणिक अनुभव या संभावित Faculty Background के संदर्भ में हैं; इससे विश्वविद्यालयों की आधिकारिक संबद्धता या समर्थन का दावा नहीं किया जाता।
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ================= ADMISSION APPLICATION FORM ================= */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-100/50 dark:bg-slate-950/30">
        <div className="max-w-4xl mx-auto">
          <AdmissionForm />
        </div>
      </section>
    </div>
  );
}
