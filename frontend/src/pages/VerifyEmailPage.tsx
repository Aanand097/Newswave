import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { CenteredModal } from "../components/common/CenteredModal";
import { resendVerificationEmail, verifyEmail } from "../services/api";

export function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  const [status, setStatus] = useState<"verifying" | "success" | "error">(
    token ? "verifying" : "error",
  );
  const [errorMessage, setErrorMessage] = useState(
    token ? "" : "Verification token is missing.",
  );

  // Resend form inside failure popup
  const [resendEmail, setResendEmail] = useState("");
  const [resending, setResending] = useState(false);
  const [resendFeedback, setResendFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (!token) return;
    let active = true;
    verifyEmail(token)
      .then(() => {
        if (active) setStatus("success");
      })
      .catch((err) => {
        if (active) {
          setStatus("error");
          setErrorMessage(
            (err as Error).message || "This verification link is invalid or has expired.",
          );
        }
      });
    return () => {
      active = false;
    };
  }, [token]);

  const handleResend = async (e: FormEvent) => {
    e.preventDefault();
    setResendFeedback(null);
    if (!resendEmail.trim() || !resendEmail.includes("@")) {
      setResendFeedback("Please enter a valid email address.");
      return;
    }
    setResending(true);
    try {
      const res = await resendVerificationEmail(resendEmail.trim());
      setResendFeedback(res.message);
    } catch (err) {
      setResendFeedback((err as Error).message || "Unable to resend verification email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#EEF2FF] via-[#F8FAFC] to-[#F3F0FF]">
      <CenteredModal open={true}>
        <div className="text-center">
          <div className="mb-5 flex justify-center">
            <img src="/newswave-logo.png" alt="NewsWave" className="h-10 w-auto object-contain" />
          </div>

          {status === "verifying" && (
            <div className="space-y-4 py-4">
              <Loader2 className="mx-auto h-10 w-10 animate-spin text-wave-blue" />
              <h1 className="text-xl font-extrabold text-wave-navy">
                Verifying your email...
              </h1>
              <p className="text-xs text-wave-muted">
                Please wait while we confirm your verification link.
              </p>
            </div>
          )}

          {status === "success" && (
            <div className="space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h1 className="text-2xl font-extrabold tracking-tight text-wave-navy">
                Email Verified Successfully
              </h1>
              <p className="text-xs leading-relaxed text-wave-muted">
                Your NewsWave account is now active. You can sign in to start exploring local and
                curated news.
              </p>
              <Link
                to="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wave-navy to-wave-blue text-sm font-semibold text-white shadow-md transition hover:brightness-110"
              >
                Continue to Login
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}

          {status === "error" && (
            <div className="space-y-4">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-rose-50 text-rose-600">
                <AlertCircle className="h-8 w-8" />
              </div>
              <h1 className="text-xl font-extrabold text-wave-navy">
                Verification Failed
              </h1>
              <p className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800">
                {errorMessage}
              </p>

              <form onSubmit={handleResend} className="space-y-3 pt-2 text-left">
                <label className="block text-xs font-semibold text-wave-navy">
                  Request a new verification email
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                  <input
                    type="email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    placeholder="Enter your registered email"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-wave-bg pl-9 pr-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                  />
                </div>
                {resendFeedback && (
                  <p className="text-xs font-medium text-wave-navy">{resendFeedback}</p>
                )}
                <button
                  type="submit"
                  disabled={resending}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl bg-wave-blue text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {resending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  Resend Verification Email
                </button>
              </form>

              <Link
                to="/login"
                className="inline-block text-xs font-semibold text-wave-muted hover:text-wave-navy"
              >
                Back to Sign In
              </Link>
            </div>
          )}
        </div>
      </CenteredModal>
    </div>
  );
}
