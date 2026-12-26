import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MailCheck,
  MapPin,
  Newspaper,
  Sparkles,
  User,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import { CenteredModal } from "../components/common/CenteredModal";
import { useAuth } from "../contexts/AuthContext";
import { getLocations, resendVerificationEmail } from "../services/api";
import type { LocationItem } from "../types/news";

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

export function RegisterPage() {
  const { user, loading: authLoading, register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [locationId, setLocationId] = useState("");
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Centered verification popup state
  const [verifyModalEmail, setVerifyModalEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    getLocations({}, controller.signal)
      .then(setLocations)
      .catch(() => {});
    return () => controller.abort();
  }, []);

  const strength = useMemo(() => evaluatePasswordStrength(password), [password]);
  const passwordsMismatch = Boolean(confirmPassword && password !== confirmPassword);

  if (!authLoading && user) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Please enter your full name (at least 2 characters).");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters long.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!acceptTerms) {
      setError("You must accept the Terms and Conditions to continue.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: name.trim(),
        email: email.trim(),
        password,
        locationId: locationId || undefined,
        acceptTerms: true,
      });
      setResendMessage(null);
      setVerifyModalEmail(email.trim());
    } catch (err) {
      setError((err as Error).message || "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResendVerification = async () => {
    if (!verifyModalEmail) return;
    setResending(true);
    setResendMessage(null);
    try {
      const res = await resendVerificationEmail(verifyModalEmail);
      setResendMessage(res.message);
    } catch (err) {
      setResendMessage((err as Error).message || "Failed to resend verification email.");
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-hidden bg-gradient-to-tl from-[#EEF2FF] via-[#F8FAFC] to-[#F3F0FF] px-4 py-6 sm:px-8">
      {/* Animated ambient fade orbs */}
      <div className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full bg-indigo-200/45 blur-3xl animate-float-slow" />
      <div className="pointer-events-none absolute -bottom-32 -left-24 h-[420px] w-[420px] rounded-full bg-blue-200/45 blur-3xl animate-float-reverse" />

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
          to="/login"
          className="inline-flex items-center gap-1 text-xs font-semibold text-wave-blue transition hover:translate-x-0.5 hover:underline"
        >
          Already a member? Sign In
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </header>

      {/* Main Centered Editorial Stage */}
      <main className="relative z-10 mx-auto my-8 grid w-full max-w-5xl grid-cols-1 items-center gap-12 lg:grid-cols-12">
        {/* Left: Clean Floating Registration Card */}
        <section className="mx-auto w-full max-w-lg lg:col-span-7 animate-fade-in">
          <div className="rounded-2xl border border-white/90 bg-white/95 p-7 shadow-[0_24px_60px_-15px_rgba(20,43,77,0.12)] transition duration-300 hover:shadow-[0_28px_70px_-15px_rgba(20,43,77,0.16)] sm:p-9">
            {/* Only the given logo */}
            <div className="mb-5 flex justify-center">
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
                Create your account
              </h2>
              <p className="mt-1 text-xs text-wave-muted">
                Join NewsWave for location-aware reporting and AI-assisted clarity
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
                {error.toLowerCase().includes("already exists") && email.trim() && (
                  <div className="pl-6">
                    <button
                      type="button"
                      onClick={() => {
                        setError(null);
                        setVerifyModalEmail(email.trim());
                        void resendVerificationEmail(email.trim())
                          .then((res) => setResendMessage(res.message))
                          .catch((err) =>
                            setResendMessage(
                              (err as Error).message || "Unable to resend verification email.",
                            ),
                          );
                      }}
                      className="font-semibold text-wave-blue underline hover:text-blue-700"
                    >
                      Already registered but unverified? Resend verification email
                    </button>
                  </div>
                )}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="mb-1.5 block text-xs font-semibold text-wave-navy"
                  >
                    Full Name
                  </label>
                  <div className="group relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Sharma"
                      className="h-11 w-full rounded-xl border border-slate-200/90 bg-wave-bg/70 pl-10 pr-3 text-sm text-wave-text placeholder:text-wave-muted transition-all duration-200 focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-wave-blue/10"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="mb-1.5 block text-xs font-semibold text-wave-navy"
                  >
                    Email Address
                  </label>
                  <div className="group relative">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-xl border border-slate-200/90 bg-wave-bg/70 pl-10 pr-3 text-sm text-wave-text placeholder:text-wave-muted transition-all duration-200 focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-wave-blue/10"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label
                  htmlFor="reg-location"
                  className="mb-1.5 block text-xs font-semibold text-wave-navy"
                >
                  Location <span className="font-normal text-wave-muted">(Optional)</span>
                </label>
                <div className="group relative">
                  <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                  <select
                    id="reg-location"
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="h-11 w-full rounded-xl border border-slate-200/90 bg-wave-bg/70 pl-10 pr-3 text-sm text-wave-text transition-all duration-200 focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-4 focus:ring-wave-blue/10"
                  >
                    <option value="">Select your region</option>
                    {locations.map((loc) => (
                      <option key={loc.id} value={loc.id}>
                        {loc.name} ({loc.province})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-password"
                    className="mb-1.5 block text-xs font-semibold text-wave-navy"
                  >
                    Password
                  </label>
                  <div className="group relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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

                  {password && (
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
                    htmlFor="reg-confirm"
                    className="mb-1.5 block text-xs font-semibold text-wave-navy"
                  >
                    Confirm Password
                  </label>
                  <div className="group relative">
                    <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted transition-colors duration-200 group-focus-within:text-wave-blue" />
                    <input
                      id="reg-confirm"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className={`h-11 w-full rounded-xl border bg-wave-bg/70 pl-10 pr-3 text-sm text-wave-text placeholder:text-wave-muted transition-all duration-200 focus:bg-white focus:outline-none focus:ring-4 ${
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
              </div>

              <label className="flex cursor-pointer items-start gap-2.5 pt-1 text-xs text-wave-muted">
                <input
                  type="checkbox"
                  checked={acceptTerms}
                  onChange={(e) => setAcceptTerms(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-wave-blue focus:ring-wave-blue"
                />
                <span>
                  I agree to the{" "}
                  <span className="font-semibold text-wave-navy">Terms and Conditions</span> and
                  community reporting guidelines.
                </span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="group inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wave-blue to-indigo-600 text-sm font-semibold text-white shadow-md transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-wave-blue/20 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>{submitting ? "Creating account..." : "Create Account"}</span>
                {!submitting && (
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                )}
              </button>
            </form>

            <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-wave-muted">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-wave-blue hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
        </section>

        {/* Right: Animated Soft-Fading Editorial Highlights */}
        <section className="hidden space-y-6 lg:col-span-5 lg:block">
          <div className="inline-flex items-center gap-2 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-semibold text-wave-navy shadow-sm ring-1 ring-indigo-100 animate-fade-in">
            <Newspaper className="h-3.5 w-3.5 text-wave-orange" />
            Community Newsroom
          </div>

          <h1 className="text-3xl font-extrabold leading-[1.2] tracking-tight text-wave-navy xl:text-4xl animate-fade-in-delay-1">
            Stay close to what matters
            <span className="block bg-gradient-to-r from-wave-navy to-wave-blue bg-clip-text text-transparent">
              in your neighborhood.
            </span>
          </h1>

          <div className="space-y-3 animate-fade-in-delay-2">
            {[
              "Filter news by Province, District, and Municipality",
              "Save briefings and track your reading activity",
              "Access AI-assisted explanations and verified civic alerts",
            ].map((item) => (
              <div
                key={item}
                className="flex items-start gap-3 rounded-xl bg-white/80 p-3.5 shadow-sm ring-1 ring-white transition duration-200 hover:-translate-y-0.5 hover:bg-white hover:shadow-md"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-wave-blue" />
                <p className="text-xs font-medium leading-relaxed text-wave-navy">{item}</p>
              </div>
            ))}
          </div>

          <div className="animate-float-slow inline-flex items-center gap-2 rounded-xl border border-indigo-100 bg-white/90 px-4 py-2.5 shadow-md">
            <Sparkles className="h-4 w-4 text-wave-blue" />
            <span className="text-xs font-semibold text-wave-navy">
              Personalized local alerts &amp; AI briefings
            </span>
          </div>
        </section>
      </main>

      <footer className="relative z-10 text-center text-[11px] text-wave-muted">
        © {new Date().getFullYear()} NewsWave Editorial Platform
      </footer>

      {/* Centered Verify Your Email Modal Popup */}
      <CenteredModal
        open={Boolean(verifyModalEmail)}
        onClose={() => setVerifyModalEmail(null)}
      >
        <div className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-wave-softBlue to-wave-lavender text-wave-blue shadow-sm">
            <MailCheck className="h-7 w-7" />
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-wave-navy">
            Verify Your Email
          </h2>
          <p className="mt-2 text-xs leading-relaxed text-wave-muted">
            We&apos;ve sent a verification link to your email address.
          </p>
          <p className="mt-2 inline-block rounded-lg bg-wave-bg px-3 py-1.5 text-xs font-bold text-wave-navy">
            {verifyModalEmail}
          </p>

          {resendMessage && (
            <p className="mt-3 rounded-lg bg-wave-softBlue px-3 py-2 text-xs font-medium text-wave-navy">
              {resendMessage}
            </p>
          )}

          <div className="mt-5 space-y-2.5">
            <button
              type="button"
              disabled={resending}
              onClick={handleResendVerification}
              className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-wave-navy to-wave-blue text-xs font-semibold text-white shadow-sm transition hover:brightness-110 disabled:opacity-60"
            >
              {resending && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Resend Verification Email
            </button>
            <Link
              to="/login"
              className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 text-xs font-semibold text-wave-navy transition hover:bg-slate-50"
            >
              Go to Login
            </Link>
          </div>

          <p className="mt-4 text-[11px] text-wave-muted">
            Can&apos;t find the email? Check your Spam or Junk folder.
          </p>
        </div>
      </CenteredModal>
    </div>
  );
}
