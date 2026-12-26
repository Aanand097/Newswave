import {
  BadgeCheck,
  Bookmark,
  Calendar,
  MapPin,
  Sparkles,
  Volume2,
} from "lucide-react";
import type { NewsArticle } from "../../types/news";
import { formatLocationLabel, formatPublishDate } from "../../utils/formatters";

interface FeaturedNewsCardProps {
  article: NewsArticle;
  onOpenArticle: (article: NewsArticle) => void;
  onActionNotice: (title: string, message: string) => void;
}

export function FeaturedNewsCard({
  article,
  onOpenArticle,
  onActionNotice,
}: FeaturedNewsCardProps) {
  return (
    <article className="group overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-card transition hover:border-wave-blue/30">
      <div className="grid grid-cols-1 md:grid-cols-12">
        {/* Large Editorial Image */}
        <div
          onClick={() => onOpenArticle(article)}
          className="relative h-64 cursor-pointer overflow-hidden bg-slate-100 md:col-span-6 md:h-full md:min-h-[340px]"
        >
          {article.imageUrl ? (
            <img
              src={article.imageUrl}
              alt={article.headline}
              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.02]"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center bg-wave-navy text-white">
              <span className="text-lg font-bold">NewsWave Featured</span>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/45 via-transparent to-transparent" />
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
            <span className="rounded-md bg-wave-orange px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-white shadow-sm">
              Lead Story
            </span>
            <span className="rounded-md bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-wave-navy shadow-sm">
              {article.category.name}
            </span>
          </div>
        </div>

        {/* Editorial Content */}
        <div className="flex flex-col justify-between p-5 sm:p-6 md:col-span-6">
          <div>
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-wave-muted">
              <span className="inline-flex items-center gap-1 font-semibold text-wave-blue">
                <MapPin className="h-3.5 w-3.5" />
                {formatLocationLabel(article.location)}
              </span>
              <span aria-hidden="true">•</span>
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatPublishDate(article.publishedAt)}
              </span>
            </div>

            <h1 className="mt-3">
              <button
                type="button"
                onClick={() => onOpenArticle(article)}
                className="text-left text-2xl font-extrabold leading-[1.2] tracking-tight text-wave-navy transition hover:text-wave-blue sm:text-[26px]"
              >
                {article.headline}
              </button>
            </h1>

            <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-wave-muted">
              {article.summary}
            </p>
          </div>

          <div className="mt-6 space-y-3.5 border-t border-slate-100 pt-4">
            {/* Author Byline */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-wave-navy text-xs font-bold text-white">
                  {article.author.name.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="flex items-center gap-1 text-xs font-semibold text-wave-navy">
                    {article.author.name}
                    {article.author.isVerified && (
                      <BadgeCheck
                        className="h-3.5 w-3.5 text-wave-blue"
                        aria-label="Verified author"
                      />
                    )}
                  </p>
                  <p className="text-[11px] text-wave-muted">
                    @{article.author.username}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenArticle(article)}
                className="text-xs font-semibold text-wave-blue hover:underline"
              >
                Read full story →
              </button>
            </div>

            {/* Editorial Actions */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  onActionNotice(
                    "Explain with AI",
                    "AI News Explanation will connect to the Python AI service in the AI integration phase.",
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg bg-wave-lavender px-3 py-1.5 text-xs font-semibold text-wave-navy transition hover:bg-indigo-100"
              >
                <Sparkles className="h-3.5 w-3.5 text-wave-blue" />
                Explain with AI
              </button>

              <button
                type="button"
                onClick={() =>
                  onActionNotice(
                    "News Presenter (TTS)",
                    "Bilingual Nepali & English audio narration will be enabled in the TTS phase.",
                  )
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-wave-text transition hover:bg-slate-50"
              >
                <Volume2 className="h-3.5 w-3.5 text-wave-orange" />
                Listen
              </button>

              <button
                type="button"
                onClick={() =>
                  onActionNotice(
                    "Saved News",
                    "Saving bookmarks to your account will be enabled once user login is implemented.",
                  )
                }
                aria-label="Bookmark featured story"
                className="ml-auto inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-wave-muted transition hover:border-wave-blue/40 hover:text-wave-blue"
              >
                <Bookmark className="h-3.5 w-3.5" />
                Save
              </button>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
