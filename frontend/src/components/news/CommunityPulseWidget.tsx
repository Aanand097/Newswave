import { AlertTriangle, BadgeCheck, MapPin, Radio } from "lucide-react";
import type { CommunityReport } from "../../types/news";
import { formatLocationLabel, formatPublishDate } from "../../utils/formatters";

interface CommunityPulseWidgetProps {
  reports: CommunityReport[];
  loading: boolean;
}

const SEVERITY_BADGE: Record<CommunityReport["severity"], string> = {
  CRITICAL: "bg-rose-50 text-rose-700 border-rose-200",
  HIGH: "bg-amber-50 text-amber-800 border-amber-200",
  MEDIUM: "bg-blue-50 text-wave-blue border-blue-200",
  LOW: "bg-slate-50 text-wave-muted border-slate-200",
};

export function CommunityPulseWidget({
  reports,
  loading,
}: CommunityPulseWidgetProps) {
  return (
    <section
      id="community-pulse"
      className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft"
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-wave-navy">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-amber-50 text-wave-orange">
              <Radio className="h-4 w-4" />
            </span>
            Community Pulse
          </h2>
          <p className="mt-0.5 text-xs text-wave-muted">
            Verified ground reports and civic advisories from local communities
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Verified Feed
        </span>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-28 rounded-lg border border-slate-100 bg-slate-100/70 animate-pulse"
            />
          ))}
        </div>
      ) : reports.length === 0 ? (
        <p className="py-4 text-center text-xs text-wave-muted">
          No verified community reports available right now.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
          {reports.map((report) => (
            <article
              key={report.id}
              className="flex flex-col justify-between rounded-lg border border-slate-200/80 bg-wave-bg/60 p-3.5 transition hover:border-wave-blue/35 hover:bg-white"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-bold uppercase ${SEVERITY_BADGE[report.severity]}`}
                  >
                    {report.isEmergency && <AlertTriangle className="h-3 w-3" />}
                    {report.isEmergency ? "Alert" : report.severity}
                  </span>
                  <span className="text-[11px] text-wave-muted">
                    {formatPublishDate(report.createdAt)}
                  </span>
                </div>

                <h3 className="mt-2.5 line-clamp-2 text-xs font-bold leading-snug text-wave-navy">
                  {report.title}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-wave-muted">
                  {report.description}
                </p>
              </div>

              <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-200/70 pt-2 text-[11px] text-wave-muted">
                <span className="inline-flex min-w-0 items-center gap-1 font-medium text-wave-blue">
                  <MapPin className="h-3 w-3 shrink-0" />
                  <span className="truncate">{formatLocationLabel(report.location)}</span>
                </span>
                <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-wave-navy">
                  {report.reporter.name}
                  {report.reporter.isVerified && (
                    <BadgeCheck className="h-3 w-3 text-wave-blue" />
                  )}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
