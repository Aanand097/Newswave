import {
  AlertCircle,
  ArrowLeft,
  Building2,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Loader2,
  ShieldCheck,
  UserCheck,
  X,
  XCircle,
} from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import {
  approveAdminApplication,
  getAdminApplications,
  rejectAdminApplication,
  resolveAssetUrl,
} from "../services/api";
import type { VerificationApplication, VerificationStatus } from "../types/auth";
import { formatPublishDate } from "../utils/formatters";

type FilterTab = "ALL" | VerificationStatus;

export function AdminVerificationPage() {
  const [applications, setApplications] = useState<VerificationApplication[]>([]);
  const [filter, setFilter] = useState<FilterTab>("PENDING");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  // Reject modal state
  const [rejectTarget, setRejectTarget] = useState<VerificationApplication | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [rejectError, setRejectError] = useState<string | null>(null);

  const loadApplications = useCallback(() => {
    setLoading(true);
    setError(null);
    getAdminApplications(filter === "ALL" ? undefined : filter)
      .then(setApplications)
      .catch((err) => setError((err as Error).message || "Failed to load applications"))
      .finally(() => setLoading(false));
  }, [filter]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleApprove = async (app: VerificationApplication) => {
    setBusyId(app.id);
    setError(null);
    try {
      await approveAdminApplication(app.id);
      loadApplications();
    } catch (err) {
      setError((err as Error).message || "Failed to approve application");
    } finally {
      setBusyId(null);
    }
  };

  const handleRejectSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setRejectError(null);

    if (rejectionReason.trim().length < 5) {
      setRejectError("Please enter a rejection reason of at least 5 characters.");
      return;
    }

    setBusyId(rejectTarget.id);
    try {
      await rejectAdminApplication(rejectTarget.id, rejectionReason.trim());
      setRejectTarget(null);
      setRejectionReason("");
      loadApplications();
    } catch (err) {
      setRejectError((err as Error).message || "Failed to reject application");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="min-h-screen bg-wave-bg text-wave-text">
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-wave-muted hover:text-wave-navy"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Newsroom
          </Link>
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-wave-blue" />
            <span className="text-sm font-extrabold text-wave-navy">
              Admin Verification Review
            </span>
          </div>
          <Link
            to="/profile"
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-wave-navy hover:bg-slate-50"
          >
            My Profile
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-wave-navy">
              Verification Applications
            </h1>
            <p className="mt-1 text-xs text-wave-muted">
              Review Reporter and News Page requests, inspect submitted proof, and manage approvals.
            </p>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-sm">
            {(["PENDING", "APPROVED", "REJECTED", "ALL"] as FilterTab[]).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  filter === tab
                    ? "bg-wave-navy text-white"
                    : "text-wave-muted hover:text-wave-navy"
                }`}
              >
                {tab === "ALL" ? "All History" : tab.charAt(0) + tab.slice(1).toLowerCase()}
              </button>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 rounded-xl border border-slate-200 bg-white animate-pulse" />
            ))}
          </div>
        ) : applications.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-semibold text-wave-navy">
              No {filter === "ALL" ? "" : filter.toLowerCase()} verification applications
            </p>
            <p className="mt-1 text-xs text-wave-muted">
              Applications submitted by readers will appear here for review.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {applications.map((app) => (
              <article
                key={app.id}
                className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-4">
                  <div className="flex items-start gap-3">
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                        app.type === "REPORTER"
                          ? "bg-wave-softBlue text-wave-blue"
                          : "bg-wave-lavender text-wave-navy"
                      }`}
                    >
                      {app.type === "REPORTER" ? (
                        <UserCheck className="h-5 w-5" />
                      ) : (
                        <Building2 className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-base font-bold text-wave-navy">
                          {app.type === "REPORTER" ? app.fullName : app.pageName}
                        </h2>
                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-wave-navy">
                          {app.type.replace("_", " ")}
                        </span>
                        {app.status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                            <Clock className="h-3 w-3" />
                            Pending
                          </span>
                        )}
                        {app.status === "APPROVED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
                            <CheckCircle2 className="h-3 w-3" />
                            Approved
                          </span>
                        )}
                        {app.status === "REJECTED" && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-bold text-rose-700">
                            <XCircle className="h-3 w-3" />
                            Rejected
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-wave-muted">
                        Applicant: <strong>{app.user?.name}</strong> (@{app.user?.username} •{" "}
                        {app.user?.email}) • Submitted {formatPublishDate(app.createdAt)}
                      </p>
                    </div>
                  </div>

                  {app.status === "PENDING" && (
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => handleApprove(app)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-60"
                      >
                        {busyId === app.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        )}
                        Approve
                      </button>
                      <button
                        type="button"
                        disabled={busyId === app.id}
                        onClick={() => {
                          setRejectTarget(app);
                          setRejectionReason("");
                          setRejectError(null);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100 disabled:opacity-60"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Reject
                      </button>
                    </div>
                  )}
                </div>

                {/* Submitted Details & Proof */}
                <div className="mt-4 grid grid-cols-1 gap-4 text-xs sm:grid-cols-2">
                  {app.type === "REPORTER" ? (
                    <>
                      <div>
                        <span className="font-semibold text-wave-muted">Journalism Experience</span>
                        <p className="mt-1 text-wave-text">{app.experience}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-wave-muted">Reason for Applying</span>
                        <p className="mt-1 text-wave-text">{app.reason}</p>
                      </div>
                      {app.organization && (
                        <div>
                          <span className="font-semibold text-wave-muted">Organization</span>
                          <p className="mt-1 text-wave-text">{app.organization}</p>
                        </div>
                      )}
                    </>
                  ) : (
                    <>
                      <div>
                        <span className="font-semibold text-wave-muted">Organization Description</span>
                        <p className="mt-1 text-wave-text">{app.pageDescription}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-wave-muted">Official URL</span>
                        <p className="mt-1">
                          <a
                            href={app.officialUrl ?? "#"}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 font-semibold text-wave-blue hover:underline"
                          >
                            {app.officialUrl}
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </p>
                      </div>
                    </>
                  )}

                  <div>
                    <span className="font-semibold text-wave-muted">Contact Info</span>
                    <p className="mt-1 text-wave-text">{app.contactInfo}</p>
                  </div>

                  <div>
                    <span className="font-semibold text-wave-muted">Submitted Proof</span>
                    {app.documentUrl ? (
                      <p className="mt-1">
                        <a
                          href={resolveAssetUrl(app.documentUrl) ?? "#"}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-wave-bg px-3 py-1.5 font-semibold text-wave-blue hover:bg-wave-softBlue"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          {app.documentName ?? "Open Document"}
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </p>
                    ) : (
                      <p className="mt-1 text-wave-muted">No document uploaded</p>
                    )}
                  </div>
                </div>

                {(app.reviewedAt || app.rejectionReason) && (
                  <div className="mt-4 border-t border-slate-100 pt-3 text-[11px] text-wave-muted">
                    {app.reviewedAt && (
                      <span>
                        Reviewed by <strong>{app.reviewedBy?.name ?? "Admin"}</strong> on{" "}
                        {formatPublishDate(app.reviewedAt)}
                      </span>
                    )}
                    {app.rejectionReason && (
                      <p className="mt-1 font-medium text-rose-700">
                        Rejection reason: {app.rejectionReason}
                      </p>
                    )}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}
      </main>

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
          onClick={() => setRejectTarget(null)}
        >
          <form
            onSubmit={handleRejectSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-5 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-wave-navy">
                Reject Application
              </h3>
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-lg p-1 text-wave-muted hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-1 text-xs text-wave-muted">
              Provide a clear reason for rejecting{" "}
              <strong>{rejectTarget.user?.name}</strong>&apos;s request.
            </p>

            {rejectError && (
              <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {rejectError}
              </p>
            )}

            <textarea
              rows={3}
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Uploaded Press ID is illegible. Please resubmit a clearer scan."
              className="mt-3 w-full rounded-lg border border-slate-200 bg-wave-bg p-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
            />

            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRejectTarget(null)}
                className="rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-wave-navy"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busyId === rejectTarget.id}
                className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {busyId === rejectTarget.id && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
