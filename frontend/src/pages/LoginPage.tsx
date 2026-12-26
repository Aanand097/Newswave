import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Radio,
  Sparkles,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { resendVerificationEmail } from "../services/api";

export function LoginPage() {
  const { user, loading: authLoading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = (location.state as { from?: string } | null)?.from || "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [needsVerification, setNeedsVerification] = useState(false);
  const [resendInfo, setResendInfo] = useState<string | null>(null);

  if (!authLoading && user) {
    return <Navigate to={redirectTo} replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }
    if (!password) {
      setError("Please enter your password.");
      return;
    }

    setSubmitting(true);
    setNeedsVerification(false);
    setResendInfo(null);
    try {
      await login({ email: email.trim(), password, rememberMe });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = (err as Error).message || "Unable to sign in. Please try again.";
      setError(msg);
      if (msg.toLowerCase().includes("verify your email")) {
        setNeedsVerification(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleResend = async () => {
    if (!email.trim()) return;
    setResendInfo(null);
    try {
      const res = await resendVerificationEmail(email.trim());
      setResendInfo(res.message);
    } catch (err) {
      setResendInfo((err as Error).message || "Unable to resend verification email.");
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-br from-[#EEF2FF] via-[#F8FAFC] to-[#F3F0FF] px-4 py-6 sm:px-8">
      {/* Animated ambient fade orbs */}
      <div className="pointer-events-none absolute -left-28 -top-28 h-96 w-96 rounded-full bg-blue-200/45 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-[420px] w-[420px] rounded-full bg-indigo-200/45 blur-3xl animate-float-reverse" />

      {/* Top minimal bar */}
      <header className="relative z-10 mx-auto flex w-full max-w-5xl items-center justify-between animate-fade-in">
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-3.5 py-1.5 text-xs font-semibold text-wave-navy shadow-sm ring-1 ring-slate-200/70 transition duration-200 hover:-translate-x-0.5 hover:bg-white"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Newsroom
        </Link>
        <Link
          to="/register"
          className="inline-flex items-center gap-1 text-xs font-semibold text-wave-blue transition hover:translate-x-0.5 hover:underline"
        >
          Create Account
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Main Centered Editorial Stage */}
      <main className="relative z-10 mx-auto my-8 grid w-full max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Animated Soft-Fading Editorial Showcase */}
        <section className="hidden space-y-6 lg:col-span-6 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-wave-navy shadow-sm ring-1 ring-indigo-100 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-wave-blue opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-wave-blue" />
            </span>
            Live Editorial Platform
          </div>

          <h1 className="text-4xl font-extrabold leading-[1.15] tracking-tight text-wave-navy animate-fade-in-delay-1">
            Every local story,
            <span className="block bg-gradient-to-r from-wave-blue to-indigo-600 bg-clip-text text-transparent">
              clearly told.
            </span>
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-wave-muted animate-fade-in-delay-1">
            Sign in to follow verified community reporting, explore regional briefings,
            and keep your saved stories in one calm space.
          </p>

          {/* Layered Image Card with smooth fade & floating accent */}
          <div className="relative pt-2 animate-fade-in-delay-2">
            <div className="group relative overflow-hidden rounded-2xl shadow-[0_24px_60px_-15px_rgba(20,43,77,0.16)] transition duration-500 hover:-translate-y-1">
              <img
                src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80"
                alt="Editorial newsroom"
                className="h-64 w-full object-cover transition duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#F8FAFC] via-[#F8FAFC]/35 to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between text-xs font-semibold text-wave-navy">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 shadow-sm">
                  <MapPin className="h-3.5 w-3.5 text-wave-blue" />
                  Location-Aware Feed
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1 text-wave-navy shadow-sm">
                  <Radio className="h-3.5 w-3.5 text-wave-orange" />
                  Community Pulse
                </span>
              </div>
            </div>

            {/* Subtle floating AI badge */}
            <div className="animate-float-slow absolute -right-3 -top-2 hidden items-center gap-2 rounded-xl border border-indigo-100 bg-white/95 px-3.5 py-2 shadow-lg xl:flex">
              <Sparkles className="h-4 w-4 text-wave-blue" />
              <span className="text-xs font-semibold text-wave-navy">AI-Assisted Clarity</span>
            </div>
          </div>
        </section>

        {/* Right: Clean Floating White Auth Card */}
        <section className="mx-auto w-full max-w-md lg:col-span-6 animate-fade-in-delay-1">
          <div className="rounded-2xl border border-white/90 bg-white/95 p-7 shadow-[0_24px_60px_-15px_rgba(20,43,77,0.12)] transition duration-300 hover:shadow-[0_28px_70px_-15px_rgba(20,43,77,0.16)] sm:p-9">
            {/* Only the given logo */}
            <div className="mb-6 flex justify-center">
              <Link to="/" className="transition duration-200 hover:scale-[1.02]">
                <img
                  src="/newswave-logo.png"
                  alt="NewsWave"
                  className="h-12 w-auto object-contain"
                />
              </Link>
            </div>

            <div className="mb-6 text-center">
              <h2 className="text-2xl font-extrabold tracking-tight text-wave-navy">
                Welcome back
              </h2>
              <p className="mt-1 text-xs text-wave-muted">
                Sign in with your email and password to continue
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 space-y-2 rounded-xl border border-rose-200 bg-rose-50/90 px-3.5 py-2.5 text-xs font-medium text-rose-800 animate-fade-in"
              >
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{error}</span>
                </div>
                {needsVerification && (
                  <div className="pl-6">
                    <button
                      type="button"
                      onClick={handleResend}
                      className="font-semibold text-wave-blue underline hover:text-blue-700"
                    >
                      Resend verification email
                    </button>
                    {resendInfo && <p className="mt-1 text-wave-navy">{resendInfo}</p>}
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-xs font-semibold text-wave-navy"
                >
                  Email Address
                </label>
                <div className="group relative">
                  <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-xl border border-slate-200/90 bg-wave-bg/70 pl-10 pr-3.5 text-sm text-wave-text placeholder:text-wave-muted transition-all duration-200 focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-wave-blue/10"
                  />
                </div>
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-wave-navy"
                  >
                    Password
                  </label>
                  <Link
                    to="/forgot-password"
                    className="text-xs font-semibold text-wave-blue transition hover:text-blue-700 hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="group relative">
                  <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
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
              </div>

              <label className="inline-flex cursor-pointer items-center gap-2 pt-0.5 text-xs text-wave-muted">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-wave-blue focus:ring-wave-blue"
                />
                Keep me signed in for 30 days
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wave-navy to-wave-blue text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-wave-blue/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? "Signing in..." : "Sign In"}</span>
                {!submitting && (
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                )}
              </button>
            </form>

            <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-wave-muted">
              New to NewsWave?{" "}
              <Link to="/register" className="font-semibold text-wave-blue hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </section>
      </main>

      <footer className="relative z-10 text-center text-[11px] text-wave-muted">
        © {new Date().getFullYear()} NewsWave Editorial Platform
      </footer>
    </div>
  );
}
