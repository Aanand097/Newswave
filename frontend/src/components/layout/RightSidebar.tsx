import { Eye, Flame, Heart, Sparkles } from "lucide-react";
import type { NewsArticle } from "../../types/news";
import { formatCompactNumber, formatPublishDate } from "../../utils/formatters";
import { AIStudioWidget } from "../ai/AIStudioWidget";

interface RightSidebarProps {
  trending: NewsArticle[];
  curated: NewsArticle[];
  loading: boolean;
  onSelectArticle: (article: NewsArticle) => void;
  onNotice: (title: string, message: string) => void;
}

export function RightSidebar({
  trending,
  curated,
  loading,
  onSelectArticle,
  onNotice,
}: RightSidebarProps) {
  return (
    <aside className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 xl:flex xl:w-[340px] xl:flex-col shrink-0">
      {/* Top Trending (Image 2 right-sidebar priority) */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-soft">
        <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-wave-navy">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-50 text-wave-orange">
              <Flame className="h-3.5 w-3.5" />
            </span>
            Top Trending
          </h2>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-wave-muted">
            Most Read
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="h-7 w-7 shrink-0 rounded-md bg-slate-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-full rounded bg-slate-200" />
                  <div className="h-3 w-2/3 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : trending.length === 0 ? (
          <p className="text-xs text-wave-muted">No trending stories available yet.</p>
        ) : (
          <ol className="divide-y divide-slate-100">
            {trending.map((article, index) => (
              <li key={article.id} className="py-2.5 first:pt-0 last:pb-0">
                <button
                  type="button"
                  onClick={() => onSelectArticle(article)}
                  className="group flex w-full items-start gap-3 text-left"
                >
                  <span
                    className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-xs font-extrabold tabular-nums ${
                      index === 0
                        ? "bg-wave-navy text-white"
                        : index === 1
                          ? "bg-wave-blue text-white"
                          : "bg-slate-100 text-wave-navy"
                    }`}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-xs font-semibold leading-snug text-wave-text transition group-hover:text-wave-blue">
                      {article.headline}
                    </p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-wave-muted">
                      <span className="font-semibold text-wave-blue">
                        {article.category.name}
                      </span>
                      <span aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Eye className="h-3 w-3" />
                        {formatCompactNumber(article.viewCount)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Heart className="h-3 w-3 text-rose-500" />
                        {article._count.likes}
                      </span>
                    </div>
                  </div>
                </button>
              </li>
            ))}
          </ol>
        )}
      </section>

      {/* NewsWave AI Studio */}
      <AIStudioWidget onSelectTool={onNotice} />

      {/* Curated News / Editor's Picks */}
      <section className="rounded-xl border border-slate-200/90 bg-white p-4 shadow-soft md:col-span-2 xl:col-span-1">
        <div className="mb-3.5 flex items-center justify-between border-b border-slate-100 pb-2.5">
          <h2 className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-wave-navy">
            <span className="flex h-6 w-6 items-center justify-center rounded-md bg-wave-softBlue text-wave-blue">
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            Curated News
          </h2>
          <span className="text-[11px] font-medium text-wave-muted">
            Editor&apos;s Picks
          </span>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="flex gap-3 animate-pulse">
                <div className="h-14 w-16 shrink-0 rounded-lg bg-slate-200" />
                <div className="flex-1 space-y-1.5">
                  <div className="h-3.5 w-full rounded bg-slate-200" />
                  <div className="h-3 w-1/2 rounded bg-slate-100" />
                </div>
              </div>
            ))}
          </div>
        ) : curated.length === 0 ? (
          <p className="text-xs text-wave-muted">No curated picks available.</p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-1">
            {curated.map((article) => (
              <button
                key={article.id}
                type="button"
                onClick={() => onSelectArticle(article)}
                className="group flex w-full items-start gap-3 rounded-lg p-1.5 text-left transition hover:bg-wave-softBlue/60"
              >
                {article.imageUrl ? (
                  <img
                    src={article.imageUrl}
                    alt={article.headline}
                    loading="lazy"
                    className="h-14 w-16 shrink-0 rounded-lg bg-slate-100 object-cover"
                  />
                ) : (
                  <div className="flex h-14 w-16 shrink-0 items-center justify-center rounded-lg bg-wave-lavender text-xs font-bold text-wave-navy">
                    NW
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <span className="text-[10px] font-bold uppercase tracking-wide text-wave-blue">
                    {article.category.name}
                  </span>
                  <p className="mt-0.5 line-clamp-2 text-xs font-semibold leading-snug text-wave-text group-hover:text-wave-blue">
                    {article.headline}
                  </p>
                  <p className="mt-1 text-[11px] text-wave-muted">
                    {formatPublishDate(article.publishedAt)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </aside>
  );
}
