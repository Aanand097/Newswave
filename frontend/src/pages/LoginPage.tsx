import {
  AlertCircle,
  ArrowLeft,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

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
  const [forgotNotice, setForgotNotice] = useState(false);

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
    try {
      await login({ email: email.trim(), password, rememberMe });
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setError((err as Error).message || "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-wave-bg lg:grid lg:grid-cols-12">
      {/* Left Editorial Brand Panel */}
      <section className="relative hidden flex-col justify-between overflow-hidden bg-wave-navy p-10 text-white lg:col-span-6 lg:flex xl:p-14">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-wave-blue/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-indigo-400/20 blur-3xl" />

        <div className="relative z-10">
          <Link to="/" className="inline-flex items-center">
            <img
              src="/newswave-logo.png"
              alt="NewsWave"
              className="h-12 w-auto rounded-lg bg-white/95 px-2 py-1 object-contain shadow-sm"
            />
          </Link>
        </div>

        <div className="relative z-10 my-auto space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-sky-200">
            <Sparkles className="h-3.5 w-3.5 text-wave-orange" />
            Editorial Edition • नेपाल र विश्व समाचार
          </div>

          <h1 className="max-w-lg text-4xl font-extrabold leading-[1.15] tracking-tight text-white">
            Journalism anchored in your community, clarified by AI.
          </h1>

          <p className="max-w-md text-sm leading-relaxed text-slate-300">
            Sign in to follow local reporting across Nepal&apos;s provinces, bookmark stories,
            and join verified community discussions.
          </p>

          <div className="overflow-hidden rounded-xl border border-white/15 bg-white/5 p-3">
            <img
              src="https://images.unsplash.com/photo-1504711434969-e33886168f5c?auto=format&fit=crop&w=1000&q=80"
              alt="Editorial newsroom desk"
              className="h-44 w-full rounded-lg object-cover opacity-90"
            />
            <div className="mt-3 flex flex-wrap items-center gap-4 px-1 text-xs text-slate-200">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-wave-orange" />
                Province to Local Area
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-sky-300" />
                Verified Reporters
              </span>
            </div>
          </div>
        </div>

        <p className="relative z-10 text-xs text-slate-400">
          © {new Date().getFullYear()} NewsWave Editorial Platform
        </p>
      </section>

      {/* Right Login Form Panel */}
      <section className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-6 lg:px-14">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-wave-muted transition hover:text-wave-navy"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Newsroom
            </Link>

            <Link to="/" className="flex items-center lg:hidden">
              <img src="/newswave-logo.png" alt="NewsWave" className="h-9 w-auto object-contain" />
            </Link>
          </div>

          <div className="rounded-xl border border-slate-200/90 bg-white p-6 shadow-card sm:p-8">
            <div className="mb-6">
              <span className="inline-block rounded-md bg-wave-softBlue px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-wave-blue">
                Reader Sign In
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-wave-navy">
                Welcome back
              </h2>
              <p className="mt-1 text-sm text-wave-muted">
                Enter your credentials to access your NewsWave profile.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-800"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {forgotNotice && (
              <div className="mb-5 rounded-lg border border-indigo-200 bg-wave-lavender px-3.5 py-2.5 text-xs leading-relaxed text-wave-navy">
                Password reset via email requires an external SMTP / email provider configuration
                (not yet configured in this local environment).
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
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-wave-bg pl-9 pr-3 text-sm text-wave-text placeholder:text-wave-muted transition focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-wave-blue/15"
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
                  <button
                    type="button"
                    onClick={() => setForgotNotice((prev) => !prev)}
                    className="text-xs font-semibold text-wave-blue hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="h-11 w-full rounded-lg border border-slate-200 bg-wave-bg pl-9 pr-10 text-sm text-wave-text placeholder:text-wave-muted transition focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-wave-blue/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-wave-muted hover:text-wave-navy"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs text-wave-muted">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-wave-blue focus:ring-wave-blue"
                  />
                  Keep me signed in for 30 days
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-wave-navy text-sm font-semibold text-white shadow-sm transition hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-wave-blue/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Signing in..." : "Sign In to NewsWave"}
              </button>
            </form>

            <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-wave-muted">
              New to NewsWave?{" "}
              <Link to="/register" className="font-semibold text-wave-blue hover:underline">
                Create an account
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
