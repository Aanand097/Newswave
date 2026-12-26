import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
} from "lucide-react";
import { useMemo, useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { resetPassword } from "../services/api";

function evaluatePasswordStrength(password: string): {
  score: number;
  label: string;
  barColor: string;
} {
  if (!password) return { score: 0, label: "", barColor: "bg-slate-200" };
  let score = 0;
  if (password.length >= 8) score += 1;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", barColor: "bg-rose-500" };
  if (score === 2) return { score: 2, label: "Fair", barColor: "bg-wave-orange" };
  if (score === 3) return { score: 3, label: "Good", barColor: "bg-wave-blue" };
  return { score: 4, label: "Strong", barColor: "bg-emerald-600" };
}

export function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token")?.trim() ?? "";

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const strength = useMemo(() => evaluatePasswordStrength(newPassword), [newPassword]);
  const passwordsMismatch = Boolean(confirmPassword && newPassword !== confirmPassword);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!token) {
      setError("Reset token is missing. Please request a new password reset link.");
      return;
    }
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await resetPassword({ token, newPassword });
      setSuccessMessage(res.message);
    } catch (err) {
      setError((err as Error).message || "Unable to reset password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-tl from-[#EEF2FF] via-[#F8FAFC] to-[#F3F0FF] px-4 py-6 sm:px-8">
      <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-indigo-200/45 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-[420px] w-[420px] rounded-full bg-blue-200/45 blur-3xl animate-float-reverse" />

      <header className="relative z-10 mx-auto flex w-full max-w-4xl items-center justify-between animate-fade-in">
        <Link
          to="/login"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-wave-navy shadow-sm ring-1 ring-slate-200/70 transition duration-200 hover:-translate-x-0.5 hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Sign In
        </Link>
        <Link to="/" className="text-xs font-semibold text-wave-blue hover:underline">
          Newsroom Home
        </Link>
      </header>

      <main className="relative z-10 mx-auto my-8 w-full max-w-md animate-fade-in-delay-1">
        <div className="rounded-2xl border border-white/90 bg-white/95 p-7 shadow-[0_24px_60px_-15px_rgba(20,43,77,0.12)] sm:p-9">
          <div className="mb-6 flex justify-center">
            <Link to="/">
              <img
                src="/newswave-logo.png"
                alt="NewsWave"
                className="h-12 w-auto object-contain"
              />
            </Link>
          </div>

          <div className="mb-6 text-center">
            <h1 className="text-2xl font-extrabold tracking-tight text-wave-navy">
              Create a new password
            </h1>
            <p className="mt-1.5 text-xs text-wave-muted">
              Choose a strong password to secure your NewsWave account.
            </p>
          </div>

          {!token && !successMessage ? (
            <div className="space-y-4 text-center">
              <div className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-left text-xs font-medium text-rose-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>This reset link is missing a valid token. Please request a new one.</span>
              </div>
              <Link
                to="/forgot-password"
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-wave-navy text-sm font-semibold text-white hover:bg-slate-800"
              >
                Request New Reset Link
              </Link>
            </div>
          ) : successMessage ? (
            <div className="space-y-5 text-center animate-fade-in">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs font-medium text-emerald-900">
                {successMessage}
              </div>
              <Link
                to="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wave-navy to-wave-blue text-sm font-semibold text-white shadow-md hover:brightness-110"
              >
                Sign In with New Password
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              {error && (
                <div
                  role="alert"
                  className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-800 animate-fade-in"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div>
                  <label
                    htmlFor="reset-password"
                    className="mb-1.5 block text-xs font-semibold text-wave-navy"
                  >
                    New Password
                  </label>
                  <div className="group relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                    <input
                      id="reset-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="h-11 w-full rounded-xl border border-slate-200/90 bg-wave-bg/70 pl-10 pr-10 text-sm text-wave-text placeholder:text-wave-muted transition-all duration-200 focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-wave-blue/10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-wave-muted transition hover:text-wave-navy"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>

                  {newPassword && (
                    <div className="mt-2 animate-fade-in">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                              strength.score >= step ? strength.barColor : "bg-slate-200"
                            }`}
                          />
                        ))}
                      </div>
                      <p className="mt-1 text-[11px] font-medium text-wave-muted">
                        Strength: <span className="text-wave-navy">{strength.label}</span>
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="reset-confirm"
                    className="mb-1.5 block text-xs font-semibold text-wave-navy"
                  >
                    Confirm New Password
                  </label>
                  <div className="group relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                    <input
                      id="reset-confirm"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter new password"
                      className={`h-11 w-full rounded-xl border bg-wave-bg/70 pl-10 pr-3.5 text-sm text-wave-text placeholder:text-wave-muted transition-all duration-200 focus:bg-white focus:outline-none focus:ring-4 ${
                        passwordsMismatch
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-200/90 focus:border-wave-blue focus:ring-wave-blue/10"
                      }`}
                    />
                  </div>
                  {passwordsMismatch && (
                    <p className="mt-1 text-[11px] font-medium text-rose-600">
                      Passwords do not match
                    </p>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wave-blue to-indigo-600 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-wave-blue/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                  <span>{submitting ? "Updating password..." : "Reset Password"}</span>
                  {!submitting && (
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </main>

      <footer className="relative z-10 text-center text-[11px] text-wave-muted">
        © {new Date().getFullYear()} NewsWave Editorial Platform
      </footer>
    </div>
  );
}
