import {
  AlertCircle,
  BadgeCheck,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  Upload,
  UserCheck,
  XCircle,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import {
  getMyApplications,
  resolveAssetUrl,
  submitNewsPageApplication,
  submitReporterApplication,
} from "../../services/api";
import type {
  AuthUser,
  VerificationApplication,
  VerificationStatus,
} from "../../types/auth";
import { formatPublishDate } from "../../utils/formatters";

interface VerificationSectionProps {
  user: AuthUser;
}

type ActiveForm = "NONE" | "REPORTER" | "NEWS_PAGE";

function StatusBadge({ status }: { status: VerificationStatus | "NOT_APPLIED" }) {
  if (status === "APPROVED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 ring-1 ring-emerald-200">
        <CheckCircle2 className="h-3 w-3" />
        Approved
      </span>
    );
  }
  if (status === "PENDING") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 ring-1 ring-amber-200">
        <Clock className="h-3 w-3" />
        Pending Review
      </span>
    );
  }
  if (status === "REJECTED") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700 ring-1 ring-rose-200">
        <XCircle className="h-3 w-3" />
        Rejected
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-wave-muted">
      Not Applied
    </span>
  );
}

export function VerificationSection({ user }: VerificationSectionProps) {
  const [applications, setApplications] = useState<VerificationApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeForm, setActiveForm] = useState<ActiveForm>("NONE");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Reporter Form State
  const [fullName, setFullName] = useState(user.name);
  const [experience, setExperience] = useState("");
  const [organization, setOrganization] = useState("");
  const [reporterContact, setReporterContact] = useState(user.email);
  const [reason, setReason] = useState("");
  const [reporterFile, setReporterFile] = useState<File | null>(null);

  // News Page Form State
  const [pageName, setPageName] = useState("");
  const [pageDescription, setPageDescription] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [pageContact, setPageContact] = useState(user.email);
  const [pageFile, setPageFile] = useState<File | null>(null);

  const loadApplications = () => {
    setLoading(true);
    getMyApplications()
      .then(setApplications)
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const latestReporter = applications.find((a) => a.type === "REPORTER") ?? null;
  const latestNewsPage = applications.find((a) => a.type === "NEWS_PAGE") ?? null;

  const reporterStatus: VerificationStatus | "NOT_APPLIED" =
    user.role === "REPORTER"
      ? "APPROVED"
      : (latestReporter?.status ?? "NOT_APPLIED");

  const newsPageStatus: VerificationStatus | "NOT_APPLIED" =
    user.role === "NEWS_PAGE"
      ? "APPROVED"
      : (latestNewsPage?.status ?? "NOT_APPLIED");

  const canApplyReporter =
    user.role === "USER" &&
    reporterStatus !== "PENDING" &&
    reporterStatus !== "APPROVED";

  const canApplyNewsPage =
    user.role === "USER" &&
    newsPageStatus !== "PENDING" &&
    newsPageStatus !== "APPROVED";

  const handleReporterSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!reporterFile) {
      setFeedback({
        type: "err",
        text: "Please upload your Press ID or supporting verification document (JPG, PNG, WebP, or PDF).",
      });
      return;
    }

    const fd = new FormData();
    fd.append("fullName", fullName.trim());
    fd.append("experience", experience.trim());
    if (organization.trim()) fd.append("organization", organization.trim());
    fd.append("contactInfo", reporterContact.trim());
    fd.append("reason", reason.trim());
    fd.append("document", reporterFile);

    setSubmitting(true);
    try {
      await submitReporterApplication(fd);
      setFeedback({
        type: "ok",
        text: "Reporter verification application submitted. Our admin team will review it shortly.",
      });
      setActiveForm("NONE");
      setReporterFile(null);
      loadApplications();
    } catch (err) {
      setFeedback({
        type: "err",
        text: (err as Error).message || "Failed to submit Reporter application.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleNewsPageSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    const fd = new FormData();
    fd.append("pageName", pageName.trim());
    fd.append("pageDescription", pageDescription.trim());
    fd.append("officialUrl", officialUrl.trim());
    fd.append("contactInfo", pageContact.trim());
    if (pageFile) fd.append("document", pageFile);

    setSubmitting(true);
    try {
      await submitNewsPageApplication(fd);
      setFeedback({
        type: "ok",
        text: "News Page verification request submitted for admin review.",
      });
      setActiveForm("NONE");
      setPageFile(null);
      loadApplications();
    } catch (err) {
      setFeedback({
        type: "err",
        text: (err as Error).message || "Failed to submit News Page application.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      {feedback && (
        <div
          className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-800"
          }`}
        >
          {feedback.type === "ok" ? (
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Two Verification Cards: Become a Reporter & Register Your News Page */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Become a Reporter Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-wave-softBlue text-wave-blue">
                  <UserCheck className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-wave-navy">Become a Reporter</h2>
                  <p className="text-xs text-wave-muted">
                    Individual journalist &amp; field contributor verification
                  </p>
                </div>
              </div>
              <StatusBadge status={reporterStatus} />
            </div>

            {latestReporter && (
              <div className="mt-4 rounded-lg border border-slate-200/80 bg-wave-bg/70 p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-wave-muted">
                  <span>Submitted {formatPublishDate(latestReporter.createdAt)}</span>
                  {latestReporter.documentUrl && (
                    <a
                      href={resolveAssetUrl(latestReporter.documentUrl) ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-wave-blue hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {latestReporter.documentName ?? "View Document"}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <p className="font-semibold text-wave-navy">{latestReporter.fullName}</p>
                <p className="text-wave-muted">{latestReporter.experience}</p>
                {latestReporter.status === "REJECTED" && latestReporter.rejectionReason && (
                  <p className="rounded-md bg-rose-50 px-2.5 py-1.5 font-medium text-rose-700">
                    Rejection reason: {latestReporter.rejectionReason}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user.role === "REPORTER" ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <BadgeCheck className="h-4 w-4" />
                Verified Reporter account active
              </p>
            ) : canApplyReporter ? (
              <button
                type="button"
                onClick={() =>
                  setActiveForm(activeForm === "REPORTER" ? "NONE" : "REPORTER")
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-wave-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                <ShieldCheck className="h-3.5 w-3.5" />
                {reporterStatus === "REJECTED"
                  ? "Resubmit Reporter Application"
                  : "Apply for Reporter Verification"}
              </button>
            ) : (
              <p className="text-xs text-wave-muted">
                {reporterStatus === "PENDING"
                  ? "Your Reporter application is currently under admin review."
                  : "Not eligible while logged in as News Page or Admin."}
              </p>
            )}
          </div>
        </section>

        {/* Register Your News Page Card */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-wave-lavender text-wave-navy">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-wave-navy">
                    Register Your News Page
                  </h2>
                  <p className="text-xs text-wave-muted">
                    Verify an official newsroom or media organization
                  </p>
                </div>
              </div>
              <StatusBadge status={newsPageStatus} />
            </div>

            {latestNewsPage && (
              <div className="mt-4 rounded-lg border border-slate-200/80 bg-wave-bg/70 p-3.5 text-xs space-y-1.5">
                <div className="flex items-center justify-between text-wave-muted">
                  <span>Submitted {formatPublishDate(latestNewsPage.createdAt)}</span>
                  {latestNewsPage.documentUrl && (
                    <a
                      href={resolveAssetUrl(latestNewsPage.documentUrl) ?? "#"}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-semibold text-wave-blue hover:underline"
                    >
                      <FileText className="h-3.5 w-3.5" />
                      {latestNewsPage.documentName ?? "View Proof"}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
                <p className="font-semibold text-wave-navy">{latestNewsPage.pageName}</p>
                <p className="text-wave-muted">{latestNewsPage.pageDescription}</p>
                {latestNewsPage.status === "REJECTED" && latestNewsPage.rejectionReason && (
                  <p className="rounded-md bg-rose-50 px-2.5 py-1.5 font-medium text-rose-700">
                    Rejection reason: {latestNewsPage.rejectionReason}
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 border-t border-slate-100 pt-4">
            {user.role === "NEWS_PAGE" ? (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <BadgeCheck className="h-4 w-4" />
                Verified News Page organization active
              </p>
            ) : canApplyNewsPage ? (
              <button
                type="button"
                onClick={() =>
                  setActiveForm(activeForm === "NEWS_PAGE" ? "NONE" : "NEWS_PAGE")
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-wave-blue px-4 py-2 text-xs font-semibold text-white transition hover:bg-blue-700"
              >
                <Building2 className="h-3.5 w-3.5" />
                {newsPageStatus === "REJECTED"
                  ? "Resubmit News Page Application"
                  : "Apply for News Page Verification"}
              </button>
            ) : (
              <p className="text-xs text-wave-muted">
                {newsPageStatus === "PENDING"
                  ? "Your News Page application is currently under admin review."
                  : "Not eligible while logged in as Reporter or Admin."}
              </p>
            )}
          </div>
        </section>
      </div>

      {/* Reporter Application Form */}
      {activeForm === "REPORTER" && (
        <form
          onSubmit={handleReporterSubmit}
          className="rounded-xl border border-indigo-200/80 bg-white p-6 shadow-card animate-fade-in"
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-wave-navy">
                Reporter Verification Application
              </h3>
              <p className="text-xs text-wave-muted">
                All fields except Current Organization are required.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveForm("NONE")}
              className="text-xs font-semibold text-wave-muted hover:text-wave-navy"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Full Name *
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Current Organization <span className="font-normal text-wave-muted">(Optional)</span>
              </label>
              <input
                type="text"
                value={organization}
                onChange={(e) => setOrganization(e.target.value)}
                placeholder="e.g. Independent or Local Daily"
                className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Contact Information *
              </label>
              <input
                type="text"
                required
                value={reporterContact}
                onChange={(e) => setReporterContact(e.target.value)}
                placeholder="Phone or editorial email"
                className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Press ID / Supporting Document * (JPG, PNG, WebP, PDF, max 5MB)
              </label>
              <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-wave-bg px-3 text-xs text-wave-muted hover:border-wave-blue hover:text-wave-navy">
                <Upload className="h-4 w-4 text-wave-blue" />
                <span className="truncate">
                  {reporterFile ? reporterFile.name : "Choose supporting document..."}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) => setReporterFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Journalism Experience *
              </label>
              <textarea
                rows={2}
                required
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                placeholder="Describe your reporting background, beats, or published work..."
                className="w-full rounded-lg border border-slate-200 bg-wave-bg p-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Reason for Applying *
              </label>
              <textarea
                rows={2}
                required
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Explain why you want to publish verified stories on NewsWave..."
                className="w-full rounded-lg border border-slate-200 bg-wave-bg p-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-wave-navy px-5 text-xs font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit Reporter Application
            </button>
          </div>
        </form>
      )}

      {/* News Page Application Form */}
      {activeForm === "NEWS_PAGE" && (
        <form
          onSubmit={handleNewsPageSubmit}
          className="rounded-xl border border-indigo-200/80 bg-white p-6 shadow-card animate-fade-in"
        >
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-wave-navy">
                News Page Verification Application
              </h3>
              <p className="text-xs text-wave-muted">
                Apply to verify an official newsroom or media organization.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveForm("NONE")}
              className="text-xs font-semibold text-wave-muted hover:text-wave-navy"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                News Page Name *
              </label>
              <input
                type="text"
                required
                value={pageName}
                onChange={(e) => setPageName(e.target.value)}
                placeholder="e.g. Valley Chronicle"
                className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Official Website or Social Media URL *
              </label>
              <input
                type="url"
                required
                value={officialUrl}
                onChange={(e) => setOfficialUrl(e.target.value)}
                placeholder="https://example.com"
                className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Contact Information *
              </label>
              <input
                type="text"
                required
                value={pageContact}
                onChange={(e) => setPageContact(e.target.value)}
                placeholder="Newsroom email or phone"
                className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Organization Registration Proof <span className="font-normal text-wave-muted">(Optional)</span>
              </label>
              <label className="flex h-10 cursor-pointer items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-wave-bg px-3 text-xs text-wave-muted hover:border-wave-blue hover:text-wave-navy">
                <Upload className="h-4 w-4 text-wave-blue" />
                <span className="truncate">
                  {pageFile ? pageFile.name : "Upload proof (JPG, PNG, WebP, PDF)..."}
                </span>
                <input
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,.pdf"
                  onChange={(e) => setPageFile(e.target.files?.[0] ?? null)}
                  className="hidden"
                />
              </label>
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-wave-navy">
                Organization Description *
              </label>
              <textarea
                rows={3}
                required
                value={pageDescription}
                onChange={(e) => setPageDescription(e.target.value)}
                placeholder="Describe your publication's coverage focus, editorial team, and region..."
                className="w-full rounded-lg border border-slate-200 bg-wave-bg p-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-wave-blue px-5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              Submit News Page Application
            </button>
          </div>
        </form>
      )}

      {loading && (
        <p className="text-xs text-wave-muted">Checking verification status...</p>
      )}
    </div>
  );
}
