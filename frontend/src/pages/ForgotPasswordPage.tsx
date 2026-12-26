import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Loader2,
  Mail,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { forgotPassword } from "../services/api";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await forgotPassword(email.trim());
      setSubmittedMessage(res.message);
    } catch (err) {
      setError((err as Error).message || "Unable to process your request. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-[#EEF2FF] via-[#F8FAFC] to-[#F3F0FF] px-4 py-6 sm:px-8">
      <div className="pointer-events-none absolute -left-28 -top-28 h-96 w-96 rounded-full bg-blue-200/45 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full bg-indigo-200/45 blur-3xl animate-float-reverse" />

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
              Reset your password
            </h1>
            <p className="mt-1.5 text-xs leading-relaxed text-wave-muted">
              Enter your registered email address and we will send you a single-use reset link.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mb-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-800 animate-fade-in"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {submittedMessage ? (
            <div className="space-y-5 text-center animate-fade-in">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs leading-relaxed text-emerald-900">
                {submittedMessage}
              </div>
              <p className="text-[11px] text-wave-muted">
                The reset link is valid for 15 minutes. Check your spam folder if you do not see it.
              </p>
              <Link
                to="/login"
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-wave-navy text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Return to Sign In
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="forgot-email"
                  className="mb-1.5 block text-xs font-semibold text-wave-navy"
                >
                  Email Address
                </label>
                <div className="group relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                  <input
                    id="forgot-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-slate-200/90 bg-wave-bg/70 pl-10 pr-3.5 text-sm text-wave-text placeholder:text-wave-muted transition-all duration-200 focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-wave-blue/10"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wave-navy to-wave-blue text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-wave-blue/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? "Sending link..." : "Send Reset Link"}</span>
                {!submitting && (
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                )}
              </button>
            </form>
          )}
        </div>
      </main>

      <footer className="relative z-10 text-center text-[11px] text-wave-muted">
        © {new Date().getFullYear()} NewsWave Editorial Platform
      </footer>
    </div>
  );
}
