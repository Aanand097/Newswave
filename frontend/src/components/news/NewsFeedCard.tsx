import {
  BadgeCheck,
  Bookmark,
  Calendar,
  Heart,
  MapPin,
  MessageSquare,
} from "lucide-react";
import type { NewsArticle } from "../../types/news";
import { formatLocationLabel, formatPublishDate } from "../../utils/formatters";

interface NewsFeedCardProps {
  article: NewsArticle;
  onOpenArticle: (article: NewsArticle) => void;
  onActionNotice: (title: string, message: string) => void;
}

export function NewsFeedCard({
  article,
  onOpenArticle,
  onActionNotice,
}: NewsFeedCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-soft transition duration-200 hover:border-wave-blue/35 hover:shadow-card sm:flex-row">
      {/* Thumbnail */}
      <div
        onClick={() => onOpenArticle(article)}
        className="relative h-48 w-full shrink-0 cursor-pointer overflow-hidden bg-slate-100 sm:h-auto sm:w-56"
      >
        {article.imageUrl ? (
          <img
            src={article.imageUrl}
            alt={article.headline}
            loading="lazy"
            className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-wave-softBlue text-sm font-bold text-wave-navy">
            NewsWave
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-md bg-white/95 px-2 py-0.5 text-[11px] font-semibold text-wave-navy shadow-sm">
          {article.category.name}
        </span>
      </div>

      {/* Content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between p-4 sm:p-5">
        <div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-wave-muted">
            <span className="inline-flex items-center gap-1 font-semibold text-wave-blue">
              <MapPin className="h-3 w-3" />
              {formatLocationLabel(article.location)}
            </span>
            <span aria-hidden="true">•</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              {formatPublishDate(article.publishedAt)}
            </span>
            {article.language === "NE" && (
              <>
                <span aria-hidden="true">•</span>
                <span className="rounded bg-wave-lavender px-1.5 py-0.5 text-[10px] font-semibold text-wave-navy">
                  नेपाली
                </span>
              </>
            )}
          </div>

          <h3 className="mt-2">
            <button
              type="button"
              onClick={() => onOpenArticle(article)}
              className="line-clamp-2 text-left text-base font-bold leading-snug text-wave-navy transition group-hover:text-wave-blue sm:text-[18px]"
            >
              {article.headline}
            </button>
          </h3>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-wave-muted sm:text-sm">
            {article.summary}
          </p>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-wave-navy">
              {article.author.name}
            </span>
            {article.author.isVerified && (
              <BadgeCheck
                className="h-3.5 w-3.5 shrink-0 text-wave-blue"
                aria-label="Verified author"
              />
            )}
          </div>

          <div className="flex items-center gap-3 text-xs text-wave-muted">
            <span className="inline-flex items-center gap-1" title="Likes">
              <Heart className="h-3.5 w-3.5 text-rose-500" />
              {article._count.likes}
            </span>
            <span className="inline-flex items-center gap-1" title="Comments">
              <MessageSquare className="h-3.5 w-3.5 text-wave-blue" />
              {article._count.comments}
            </span>
            <button
              type="button"
              onClick={() =>
                onActionNotice(
                  "Saved News",
                  "Saving bookmarks to your account will be enabled once user login is implemented.",
                )
              }
              aria-label="Bookmark article"
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-1 text-[11px] font-medium text-wave-muted transition hover:border-wave-blue/40 hover:text-wave-blue"
            >
              <Bookmark className="h-3 w-3" />
              Save
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
