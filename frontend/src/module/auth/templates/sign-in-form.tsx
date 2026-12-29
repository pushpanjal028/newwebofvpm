"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { type CredentialResponse, GoogleLogin } from "@react-oauth/google";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  Key,
  Loader2,
  Lock,
  Mail,
  ShieldCheck,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { getRoleHomeRoute, routes } from "@/config/routes";
import { useCurrentUser } from "@/hooks/use-current-user";
import { AUTH_STORAGE_KEYS } from "@/lib/constants/auth";
import { getUserCookies } from "@/lib/utils/cookies";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import {
  useGoogleLoginMutation,
  useLoginMutation,
  useResetPasswordMutation,
  useSendForgotPasswordOtpMutation,
} from "@/module/auth/hooks/use-auth";
import {
  signInSchema,
  type TSignInForm,
} from "@/module/auth/utils/sign-in.validation";
import { useMenuStore } from "@/stores/menu-store";

export default function SignInForm() {
  const router = useRouter();
  const setMenuForUser = useMenuStore((state) => state.setMenuForUser);

  const [hasSessionCookie, setHasSessionCookie] = useState(false);
  useEffect(() => {
    const { userId } = getUserCookies();
    setHasSessionCookie(Boolean(userId));
  }, []);

  const currentUser = useCurrentUser({ enabled: hasSessionCookie });
  const loginMutation = useLoginMutation();
  const googleLoginMutation = useGoogleLoginMutation();
  const sendResetOtpMutation = useSendForgotPasswordOtpMutation();
  const resetPasswordMutation = useResetPasswordMutation();

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  // Forgot Password Modal State
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotStep, setForgotStep] = useState<1 | 2>(1);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotOtp, setForgotOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [forgotError, setForgotError] = useState("");
  const [forgotSuccess, setForgotSuccess] = useState("");

  const {
    register,
    handleSubmit,
    getValues,
    setValue,
    formState: { errors: fieldErrors },
  } = useForm<TSignInForm>({
    resolver: zodResolver(signInSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  // Redirect if already signed in
  useEffect(() => {
    if (currentUser.data) {
      router.replace(setMenuForUser(currentUser.data).defaultRedirectUrl);
    }
  }, [currentUser.data, router, setMenuForUser]);

  const loading = loginMutation.isPending || googleLoginMutation.isPending;

  const handleGoogleSuccess = (credentialResponse: CredentialResponse) => {
    if (!credentialResponse.credential) return;
    setError("");

    googleLoginMutation.mutate(credentialResponse.credential, {
      onSuccess: (data) => {
        if (data.isNewUser) {
          sessionStorage.setItem(
            AUTH_STORAGE_KEYS.GOOGLE_REGISTRATION,
            JSON.stringify({
              googleData: data.googleData,
              registrationToken: data.registrationToken,
            }),
          );
          router.push(routes.auth.registration);
          return;
        }

        router.replace(setMenuForUser(data.user).defaultRedirectUrl);
      },
      onError: (err) => {
        setError(getErrorMessage(err, "Google authentication failed."));
      },
    });
  };

  const onSubmit = (data: TSignInForm) => {
    setError("");
    loginMutation.mutate(
      { email: data.email, password: data.password },
      {
        onSuccess: ({ user }) => {
          router.replace(
            setMenuForUser(user).defaultRedirectUrl ||
              getRoleHomeRoute(user.userType),
          );
        },
        onError: (err) => {
          setError(getErrorMessage(err, "Invalid email or password."));
        },
      },
    );
  };

  const handleSendResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail) {
      setForgotError("Please enter your registered email address.");
      return;
    }

    setForgotError("");
    setForgotSuccess("");

    try {
      const res = await sendResetOtpMutation.mutateAsync(forgotEmail);
      setForgotSuccess(
        res.message || "Password reset verification code sent to your email.",
      );
      setForgotStep(2);
    } catch (err: unknown) {
      setForgotError(getErrorMessage(err, "Failed to send verification OTP."));
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotOtp || !newPassword || !confirmNewPassword) {
      setForgotError("All fields are required.");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setForgotError("New passwords do not match.");
      return;
    }

    setForgotError("");

    try {
      const res = await resetPasswordMutation.mutateAsync({
        email: forgotEmail,
        otp: forgotOtp,
        newPassword,
      });

      setValue("email", forgotEmail);
      setValue("password", "");
      setShowForgotModal(false);
      setForgotStep(1);
      setForgotEmail("");
      setForgotOtp("");
      setNewPassword("");
      setConfirmNewPassword("");
      setForgotSuccess("");
      alert(
        res.message ||
          "Password reset successfully. Please log in with your new password.",
      );
    } catch (err: unknown) {
      setForgotError(getErrorMessage(err, "Failed to reset password."));
    }
  };

  const forgotLoading =
    sendResetOtpMutation.isPending || resetPasswordMutation.isPending;

  const displayError =
    error || fieldErrors.email?.message || fieldErrors.password?.message || "";

  return (
    <div className="py-24 bg-slate-50 dark:bg-[#030712] text-slate-800 dark:text-slate-100 transition-colors duration-300 min-h-screen relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 grid-3d-bg opacity-15 pointer-events-none" />

      <div className="max-w-md w-full mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="glassmorphism-card rounded-3xl p-8 border border-slate-200 shadow-2xl relative overflow-hidden bg-white/95 text-slate-800"
        >
          {/* Glowing Top Line */}
          <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-amber-500 to-amber-600" />

          <div className="text-center mb-8 space-y-2">
            <div className="inline-flex p-3 rounded-full bg-slate-900/5 border border-slate-200 text-slate-700 mb-1">
              <Lock className="h-6 w-6 text-amber-500" />
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-wide">
              VPMH Sign In
            </h1>
            <p className="text-xs text-slate-500 max-w-xs mx-auto">
              Access your journalist dashboard or administrator panel.
            </p>
          </div>

          <AnimatePresence>
            {displayError && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="mb-6 p-3.5 bg-red-50 border border-red-200 rounded-xl text-red-750 text-xs flex items-center space-x-2"
              >
                <AlertCircle className="h-4 w-4 shrink-0 text-red-655" />
                <span>{displayError}</span>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-center mb-6">
            <GoogleLogin
              onSuccess={handleGoogleSuccess}
              onError={() =>
                setError("Google Sign-In was unsuccessful. Please try again.")
              }
              theme="outline"
              size="large"
              shape="pill"
            />
          </div>

          <div className="relative flex items-center justify-center mb-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200"></div>
            </div>
            <div className="relative bg-white px-4 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              Or continue with email
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email Address */}
            <div className="space-y-1">
              <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                Email Address
              </label>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-amber-505 transition-colors">
                  <Mail className="h-4 w-4" />
                </div>
                <input
                  type="email"
                  required
                  {...register("email")}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-4 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-xs"
                  placeholder="name@organization.com"
                />
              </div>
            </div>

            {/* Password with Eye Toggle & Forgot Password Link */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="block text-[10px] font-bold text-slate-700 uppercase tracking-wider">
                  Password
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setForgotEmail(getValues("email"));
                    setForgotError("");
                    setForgotSuccess("");
                    setForgotStep(1);
                    setShowForgotModal(true);
                  }}
                  className="text-[10px] font-bold text-amber-600 hover:text-amber-700 hover:underline"
                >
                  Forgot Password?
                </button>
              </div>
              <div className="relative group">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 group-focus-within:text-amber-505 transition-colors">
                  <Key className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  {...register("password")}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-10 pr-10 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500/20 focus:border-amber-500 transition-all text-xs"
                  placeholder="••••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-slate-600 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 py-3 rounded-xl font-bold text-xs tracking-wider transition-all disabled:opacity-50 hover:scale-[1.01] flex items-center justify-center gap-1.5 shadow-md mt-6"
            >
              <span>{loading ? "Authenticating..." : "Sign In"}</span>
              {!loading && <ArrowRight className="h-4 w-4" />}
            </button>
          </form>

          <div className="flex items-center justify-center gap-1 mt-6 text-[10px] text-slate-400 border-t pt-4">
            <ShieldCheck className="h-3.5 w-3.5 text-green-600" />
            <span>Vishwa Patrakar Mahasangh Secure Sign In</span>
          </div>
        </motion.div>
      </div>

      {/* MODAL: FORGOT PASSWORD RECOVERY */}
      {showForgotModal && (
        <div
          className="fixed inset-0 bg-[#030712]/90 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          onClick={() => setShowForgotModal(false)}
        >
          <div
            className="bg-white rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl border space-y-5 text-slate-800 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setShowForgotModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="text-center space-y-1">
              <div className="h-12 w-12 rounded-full bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center mx-auto mb-2">
                <Key className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-black text-slate-900">
                Reset Your Password
              </h3>
              <p className="text-xs text-slate-500">
                {forgotStep === 1
                  ? "Enter your registered email address to receive a 6-digit verification code."
                  : `Enter the 6-digit OTP code sent to ${forgotEmail} and set your new password.`}
              </p>
            </div>

            {forgotError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-750 text-xs rounded-xl flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                <span>{forgotError}</span>
              </div>
            )}

            {forgotSuccess && (
              <div className="p-3 bg-green-50 border border-green-200 text-green-800 text-xs rounded-xl flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600 shrink-0" />
                <span>{forgotSuccess}</span>
              </div>
            )}

            {forgotStep === 1 ? (
              <form onSubmit={handleSendResetOtp} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    Registered Email
                  </label>
                  <input
                    type="email"
                    required
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="name@organization.com"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800 font-medium"
                  />
                </div>

                <button
                  type="submit"
                  disabled={forgotLoading}
                  className="w-full bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs py-3 rounded-xl transition-all shadow disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {forgotLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin text-amber-400" />
                      <span>Sending OTP Code...</span>
                    </>
                  ) : (
                    <span>Send Reset Verification Code</span>
                  )}
                </button>
              </form>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-4">
                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    6-Digit Verification Code (OTP)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={6}
                    value={forgotOtp}
                    onChange={(e) =>
                      setForgotOtp(e.target.value.replace(/\D/g, ""))
                    }
                    placeholder="123456"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-center tracking-[6px] font-mono font-black text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500/20"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    New Password
                  </label>
                  <div className="relative">
                    <input
                      type={showNewPassword ? "text" : "password"}
                      required
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 pl-3 pr-10 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800 font-medium"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword(!showNewPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600"
                    >
                      {showNewPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    Confirm New Password
                  </label>
                  <input
                    type={showNewPassword ? "text" : "password"}
                    required
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                    placeholder="Re-type new password"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl py-2.5 px-3 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500/20 text-slate-800 font-medium"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep(1)}
                    className="w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs py-3 rounded-xl transition-all"
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={forgotLoading}
                    className="w-2/3 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold text-xs py-3 rounded-xl transition-all shadow disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {forgotLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Resetting...</span>
                      </>
                    ) : (
                      <span>Reset Password</span>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
