"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, CheckCircle2, CreditCard, FileCheck2, Loader2, Send } from "lucide-react";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import { useSubmitContactMutation } from "@/module/contact/hooks/use-contact";

interface AdmissionFormState {
  fullName: string;
  guardianName: string;
  dob: string;
  gender: "Female" | "Male" | "Other";
  mobile: string;
  email: string;
  address: string;
  qualification: string;
  occupation: string;
  learningMode: "Online" | "Offline";
  paymentStatus: "Paid" | "Pending" | "Not Paid";
  applicationDate: string;
}

const INITIAL_FORM: AdmissionFormState = {
  fullName: "",
  guardianName: "",
  dob: "",
  gender: "Female",
  mobile: "",
  email: "",
  address: "",
  qualification: "",
  occupation: "",
  learningMode: "Online",
  paymentStatus: "Not Paid",
  applicationDate: new Date().toISOString().split("T")[0],
};

/** Interactive Admission Application Form matching VPMH Journalism Academy brochure fields. */
export default function AdmissionForm() {
  const submitContactMutation = useSubmitContactMutation();
  const [form, setForm] = useState<AdmissionFormState>(INITIAL_FORM);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const loading = submitContactMutation.isPending;

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!form.fullName.trim() || !form.guardianName.trim() || !form.mobile.trim() || !form.address.trim() || !form.qualification) {
      setError("Please complete all required fields marked with *.");
      return;
    }

    if (!/^\d{10}$/.test(form.mobile.trim())) {
      setError("Please enter a valid 10-digit mobile number.");
      return;
    }

    try {
      const formattedMessage = [
        "=== VPMH JOURNALISM ACADEMY — ADMISSION APPLICATION ===",
        "Course: Foundation Course in Journalism (3 Months | ₹2,999)",
        `1. Student Full Name: ${form.fullName.trim()}`,
        `   Father's / Guardian's Name: ${form.guardianName.trim()}`,
        `   Date of Birth: ${form.dob || "Not provided"}`,
        `   Gender: ${form.gender}`,
        `   Mobile Number: ${form.mobile.trim()}`,
        `   Email ID: ${form.email.trim() || "Not provided"}`,
        `   Full Address: ${form.address.trim()}`,
        `2. Educational Qualification: ${form.qualification}`,
        `   Occupation: ${form.occupation.trim() || "Not provided"}`,
        `3. Learning Mode: ${form.learningMode}`,
        `4. Payment Status: ${form.paymentStatus}`,
        `   Application Date: ${form.applicationDate || "Not provided"}`,
      ].join("\n");

      await submitContactMutation.mutateAsync({
        from_name: `${form.fullName.trim()} (Academy Admission)`,
        from_email: form.email.trim() || `${form.mobile.trim()}@academy-applicant.vpmh`,
        message: formattedMessage,
      });

      setSubmitted(true);
    } catch (err: unknown) {
      setError(getErrorMessage(err, "Failed to submit application. Please try again."));
    }
  };

  return (
    <div id="admission-form" className="glassmorphism-card rounded-3xl p-6 sm:p-8 md:p-10 border border-slate-200 dark:border-white/10 shadow-xl relative overflow-hidden">
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-amber-400 to-blue-600" />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 dark:border-white/10 pb-6 mb-8">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-slate-900 text-amber-400 shadow-md">
            <FileCheck2 className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Admission Application Form
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              VPMH Journalism Academy &bull; Foundation Course in Journalism
            </p>
          </div>
        </div>

        <span className="inline-flex items-center self-start sm:self-auto px-3 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30">
          Course Fee: &#8377;2,999 (3 Months)
        </span>
      </div>

      {submitted ? (
        <div className="rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-700/40 p-6 sm:p-8 text-center space-y-4">
          <CheckCircle2 className="h-12 w-12 text-emerald-600 dark:text-emerald-400 mx-auto" />
          <h3 className="text-xl font-bold text-slate-900 dark:text-white">
            Admission Application Submitted
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 max-w-xl mx-auto">
            Thank you, <strong>{form.fullName}</strong>. Your application for the{" "}
            <strong>Foundation Course in Journalism</strong> has been received by the VPMH team. You can complete your course fee payment or contact our helpline (+91 6393287185) for assistance.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
            <Link
              href={form.email ? `${routes.checkout.payment}?email=${encodeURIComponent(form.email)}` : routes.checkout.payment}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold px-6 py-3 rounded-xl shadow hover:scale-[1.02] transition-transform text-sm"
            >
              <CreditCard className="h-4 w-4" />
              Proceed to Fee Payment
            </Link>
            <button
              type="button"
              onClick={() => {
                setForm(INITIAL_FORM);
                setSubmitted(false);
              }}
              className="inline-flex items-center justify-center px-6 py-3 rounded-xl border border-slate-300 dark:border-white/15 text-slate-700 dark:text-slate-200 font-semibold text-sm hover:bg-slate-100 dark:hover:bg-white/5 transition-colors"
            >
              Submit Another Application
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-8">
          {error && (
            <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800/40 text-red-700 dark:text-red-300 text-xs sm:text-sm flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* 1. Personal Details */}
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-white/10 pb-2">
              1. Personal Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Student&apos;s Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="fullName"
                  required
                  value={form.fullName}
                  onChange={handleChange}
                  placeholder="Enter full name"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Father&apos;s / Guardian&apos;s Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  name="guardianName"
                  required
                  value={form.guardianName}
                  onChange={handleChange}
                  placeholder="Enter guardian's name"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Date of Birth
                </label>
                <input
                  type="date"
                  name="dob"
                  value={form.dob}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Gender
                </label>
                <div className="flex flex-wrap items-center gap-4 pt-2">
                  {(["Female", "Male", "Other"] as const).map((option) => (
                    <label key={option} className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="radio"
                        name="gender"
                        value={option}
                        checked={form.gender === option}
                        onChange={handleChange}
                        className="accent-amber-500"
                      />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Mobile Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="mobile"
                  required
                  maxLength={10}
                  value={form.mobile}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email ID
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Enter email address"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                Full Address <span className="text-red-500">*</span>
              </label>
              <textarea
                name="address"
                required
                rows={2}
                value={form.address}
                onChange={handleChange}
                placeholder="House, village/city, district, state, PIN code"
                className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          {/* 2. Educational Details */}
          <div className="space-y-4">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-white/10 pb-2">
              2. Educational Details
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Educational Qualification <span className="text-red-500">*</span>
                </label>
                <select
                  name="qualification"
                  required
                  value={form.qualification}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                >
                  <option value="">Select qualification</option>
                  <option value="10th Pass">10th Pass</option>
                  <option value="12th Pass">12th Pass</option>
                  <option value="Graduation">Graduation</option>
                  <option value="Post Graduation">Post Graduation</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Occupation
                </label>
                <input
                  type="text"
                  name="occupation"
                  value={form.occupation}
                  onChange={handleChange}
                  placeholder="Student / Journalist / Working Professional"
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          {/* 3. Course Details & 4. Fee Details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-white/10 pb-2">
                3. Course Details
              </h3>
              <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-3 text-sm">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Course Name</p>
                <p className="font-bold text-slate-900 dark:text-white mt-0.5">Foundation Course in Journalism</p>
              </div>
              <div className="rounded-xl bg-slate-100/80 dark:bg-white/5 border border-slate-200 dark:border-white/10 px-4 py-3 text-sm">
                <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">Course Duration</p>
                <p className="font-semibold text-slate-900 dark:text-white mt-0.5">3 Months</p>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Learning Mode
                </label>
                <div className="flex items-center gap-6 pt-1">
                  {(["Online", "Offline"] as const).map((mode) => (
                    <label key={mode} className="inline-flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="radio"
                        name="learningMode"
                        value={mode}
                        checked={form.learningMode === mode}
                        onChange={handleChange}
                        className="accent-amber-500"
                      />
                      <span>{mode}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-white/10 pb-2">
                4. Fee Details
              </h3>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Payment Status
                </label>
                <div className="space-y-2 pt-1">
                  {(["Paid", "Pending", "Not Paid"] as const).map((status) => (
                    <label key={status} className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300 cursor-pointer">
                      <input
                        type="radio"
                        name="paymentStatus"
                        value={status}
                        checked={form.paymentStatus === status}
                        onChange={handleChange}
                        className="accent-amber-500"
                      />
                      <span>{status}</span>
                    </label>
                  ))}
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Application Date
                </label>
                <input
                  type="date"
                  name="applicationDate"
                  value={form.applicationDate}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-slate-300 dark:border-white/15 bg-white dark:bg-slate-900/70 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-amber-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 border-t border-slate-200 dark:border-white/10">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Official Receipt, Student ID Card &amp; Course Completion Certificate will be issued after enrollment &amp; evaluation.
            </p>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-extrabold px-8 py-3.5 rounded-xl shadow-[0_6px_20px_rgba(245,158,11,0.25)] transition-all hover:scale-[1.02] disabled:opacity-60 shrink-0"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              <span>{loading ? "Submitting..." : "Submit Admission Form"}</span>
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
