import { BadgeCheck, Calendar, MapPin, X } from "lucide-react";
import type { NewsArticle } from "../../types/news";
import { formatLocationLabel, formatPublishDate } from "../../utils/formatters";

interface ArticleModalProps {
  article: NewsArticle | null;
  onClose: () => void;
}

export function ArticleModal({ article, onClose }: ArticleModalProps) {
  if (!article) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {article.imageUrl && (
          <div className="relative h-56 w-full bg-slate-100 sm:h-72">
            <img
              src={article.imageUrl}
              alt={article.headline}
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={onClose}
              aria-label="Close article"
              className="absolute right-3 top-3 inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-wave-navy shadow hover:bg-white"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="p-5 sm:p-7">
          {!article.imageUrl && (
            <div className="mb-3 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                aria-label="Close article"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 text-wave-navy hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2 text-xs text-wave-muted">
            <span className="rounded-full bg-wave-softBlue px-2.5 py-0.5 font-semibold text-wave-blue">
              {article.category.name}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-wave-blue" />
              {formatLocationLabel(article.location)}
            </span>
            <span>•</span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatPublishDate(article.publishedAt)}
            </span>
          </div>

          <h2
            id="article-modal-title"
            className="mt-3 text-xl font-extrabold leading-snug text-wave-navy sm:text-2xl"
          >
            {article.headline}
          </h2>

          <div className="mt-3 flex items-center gap-2 text-xs text-wave-muted">
            <span className="font-semibold text-wave-navy">{article.author.name}</span>
            {article.author.isVerified && (
              <BadgeCheck className="h-3.5 w-3.5 text-wave-blue" />
            )}
            <span>(@{article.author.username})</span>
          </div>

          <p className="mt-4 rounded-xl bg-wave-bg p-3.5 text-sm font-medium leading-relaxed text-wave-navy">
            {article.summary}
          </p>

          <div className="mt-4 space-y-3 text-sm leading-relaxed text-wave-text whitespace-pre-line">
            {article.content}
          </div>
        </div>
      </div>
    </div>
  );
}
