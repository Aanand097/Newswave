import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  Mail,
  MapPin,
  Newspaper,
  User,
} from "lucide-react";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { getLocations } from "../services/api";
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
  const navigate = useNavigate();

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
      navigate("/profile", { replace: true });
    } catch (err) {
      setError((err as Error).message || "Unable to create account.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-wave-bg lg:grid lg:grid-cols-12">
      {/* Left Registration Editorial Showcase */}
      <section className="relative hidden flex-col justify-between overflow-hidden border-r border-slate-200/80 bg-gradient-to-br from-wave-lavender via-white to-wave-softBlue p-10 lg:col-span-5 lg:flex xl:p-14">
        <div>
          <Link to="/" className="inline-flex items-center">
            <img src="/newswave-logo.png" alt="NewsWave" className="h-12 w-auto object-contain" />
          </Link>
        </div>

        <div className="my-auto space-y-6">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white px-3 py-1 text-xs font-bold text-wave-blue shadow-sm">
            <Newspaper className="h-3.5 w-3.5 text-wave-orange" />
            Join NewsWave
          </span>

          <h1 className="text-3xl font-extrabold leading-[1.2] tracking-tight text-wave-navy xl:text-4xl">
            Read local stories, save briefings, and follow your region.
          </h1>

          <p className="text-sm leading-relaxed text-wave-muted">
            Create your reader account in seconds. Select your Nepal province or municipality
            to personalize local civic alerts and neighborhood reporting.
          </p>

          <ul className="space-y-3 rounded-xl border border-indigo-100 bg-white/90 p-5 shadow-soft">
            {[
              "Personalized local feed by Province, District & Municipality",
              "Save articles and track your reading & comment activity",
              "Bilingual Nepali & English editorial experience",
            ].map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-xs font-medium text-wave-navy">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-wave-blue" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-wave-muted">
          Standard accounts are created with the Reader (<code className="font-semibold">USER</code>) role.
        </p>
      </section>

      {/* Right Registration Form */}
      <section className="flex min-h-screen flex-col justify-center px-4 py-10 sm:px-8 lg:col-span-7 lg:px-14">
        <div className="mx-auto w-full max-w-lg">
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
              <span className="inline-block rounded-md bg-wave-lavender px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-wave-navy">
                Create Account
              </span>
              <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-wave-navy">
                Start your NewsWave profile
              </h2>
              <p className="mt-1 text-sm text-wave-muted">
                Stay informed with verified local and national stories.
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

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="mb-1.5 block text-xs font-semibold text-wave-navy"
                  >
                    Full Name
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                    <input
                      id="reg-name"
                      type="text"
                      autoComplete="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Sita Adhikari"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-wave-bg pl-9 pr-3 text-sm text-wave-text placeholder:text-wave-muted focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-wave-blue/15"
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
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-wave-bg pl-9 pr-3 text-sm text-wave-text placeholder:text-wave-muted focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-wave-blue/15"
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
                <div className="relative">
                  <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                  <select
                    id="reg-location"
                    value={locationId}
                    onChange={(e) => setLocationId(e.target.value)}
                    className="h-11 w-full rounded-lg border border-slate-200 bg-wave-bg pl-9 pr-3 text-sm text-wave-text focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-wave-blue/15"
                  >
                    <option value="">Select your region in Nepal</option>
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
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                    <input
                      id="reg-password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min. 8 characters"
                      className="h-11 w-full rounded-lg border border-slate-200 bg-wave-bg pl-9 pr-10 text-sm text-wave-text placeholder:text-wave-muted focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-wave-blue/15"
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

                  {/* Password Strength Indicator */}
                  {password && (
                    <div className="mt-2">
                      <div className="flex gap-1">
                        {[1, 2, 3, 4].map((step) => (
                          <span
                            key={step}
                            className={`h-1.5 flex-1 rounded-full transition ${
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
                  <div className="relative">
                    <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
                    <input
                      id="reg-confirm"
                      type={showPassword ? "text" : "password"}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter password"
                      className={`h-11 w-full rounded-lg border bg-wave-bg pl-9 pr-3 text-sm text-wave-text placeholder:text-wave-muted focus:bg-white focus:outline-none focus:ring-2 ${
                        passwordsMismatch
                          ? "border-rose-400 focus:border-rose-500 focus:ring-rose-200"
                          : "border-slate-200 focus:border-wave-blue focus:ring-wave-blue/15"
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
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-wave-blue text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-wave-blue/30 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {submitting ? "Creating account..." : "Create NewsWave Account"}
              </button>
            </form>

            <p className="mt-6 border-t border-slate-100 pt-5 text-center text-xs text-wave-muted">
              Already have an account?{" "}
              <Link to="/login" className="font-semibold text-wave-blue hover:underline">
                Sign in here
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
