"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";
import { routes } from "@/config/routes";
import { getErrorMessage } from "@/lib/utils/get-error-message";
import { useVerifyEmailMutation } from "@/module/auth/hooks/use-auth";

function VerifyEmailContent() {
  const searchParams = useSearchParams();
  const token = searchParams?.get("token") || "";
  const { mutateAsync: verifyEmail } = useVerifyEmailMutation();
  const [status, setStatus] = useState<"loading" | "success" | "error">(
    token ? "loading" : "error",
  );
  const [message, setMessage] = useState(
    token ? "" : "Invalid or missing verification token.",
  );

  useEffect(() => {
    if (!token) return;
    verifyEmail(token)
      .then((res) => {
        setStatus("success");
        setMessage(
          res?.message || "Your email has been verified successfully.",
        );
      })
      .catch((err: unknown) => {
        setStatus("error");
        setMessage(
          getErrorMessage(err, "Verification link is invalid or has expired."),
        );
      });
  }, [token, verifyEmail]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-24">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-8 text-center shadow-lg space-y-5">
        {status === "loading" && (
          <>
            <Loader2 className="h-12 w-12 text-amber-500 animate-spin mx-auto" />
            <h1 className="text-xl font-extrabold text-slate-900">
              Verifying Your Email...
            </h1>
          </>
        )}
        {status === "success" && (
          <>
            <CheckCircle2 className="h-12 w-12 text-green-600 mx-auto" />
            <h1 className="text-xl font-extrabold text-slate-900">
              Email Verified
            </h1>
            <p className="text-sm text-slate-600">{message}</p>
            <Link
              href={routes.auth.login}
              className="inline-flex items-center justify-center bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
            >
              Proceed to Sign In
            </Link>
          </>
        )}
        {status === "error" && (
          <>
            <XCircle className="h-12 w-12 text-red-500 mx-auto" />
            <h1 className="text-xl font-extrabold text-slate-900">
              Verification Failed
            </h1>
            <p className="text-sm text-slate-600">{message}</p>
            <Link
              href={routes.auth.login}
              className="inline-flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white font-bold px-6 py-2.5 rounded-xl text-sm transition-colors"
            >
              Go to Sign In
            </Link>
          </>
        )}
      </div>
    </div>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense fallback={null}>
      <VerifyEmailContent />
    </Suspense>
  );
}
