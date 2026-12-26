import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Info,
  MapPin,
  RefreshCw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { LeftSidebar, type NavSection } from "../components/layout/LeftSidebar";
import { RightSidebar } from "../components/layout/RightSidebar";
import { TopHeader } from "../components/layout/TopHeader";
import { EditorialLayout } from "../layouts/EditorialLayout";
import { ArticleModal } from "../components/news/ArticleModal";
import { CommunityPulseWidget } from "../components/news/CommunityPulseWidget";
import { FeaturedNewsCard } from "../components/news/FeaturedNewsCard";
import { NewsFeedCard } from "../components/news/NewsFeedCard";
import {
  getCategories,
  getCommunityPulse,
  getFeaturedNews,
  getLocations,
  getNewsById,
  getNewsFeed,
  getTrendingNews,
  searchNews,
} from "../services/api";
import type {
  CategoryItem,
  CommunityReport,
  LocationItem,
  NewsArticle,
  PaginationMeta,
} from "../types/news";

interface NoticeState {
  title: string;
  message: string;
}

export function HomePage() {
  const [activeSection, setActiveSection] = useState<NavSection>("home");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  // Filters & search state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedProvince, setSelectedProvince] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedMunicipality, setSelectedMunicipality] = useState("");
  const [sortBy, setSortBy] = useState<"latest" | "popular">("latest");
  const [page, setPage] = useState(1);

  // Metadata
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [locations, setLocations] = useState<LocationItem[]>([]);
  const [featured, setFeatured] = useState<NewsArticle[]>([]);
  const [trending, setTrending] = useState<NewsArticle[]>([]);
  const [communityReports, setCommunityReports] = useState<CommunityReport[]>([]);
  const [localNews, setLocalNews] = useState<NewsArticle[]>([]);

  // Main feed
  const [articles, setArticles] = useState<NewsArticle[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 6,
    total: 0,
    totalPages: 1,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Loading & errors
  const [initialLoading, setInitialLoading] = useState(true);
  const [feedLoading, setFeedLoading] = useState(true);
  const [localLoading, setLocalLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modals
  const [activeArticle, setActiveArticle] = useState<NewsArticle | null>(null);
  const [notice, setNotice] = useState<NoticeState | null>(null);

  const showNotice = useCallback((title: string, message: string) => {
    setNotice({ title, message });
  }, []);

  const handleSelectSection = useCallback(
    (section: NavSection) => {
      setActiveSection(section);
      if (section === "calendar") {
        showNotice(
          "News Calendar",
          "Chronological News Calendar exploration is scheduled for an upcoming phase.",
        );
      } else if (section === "places") {
        showNotice(
          "Place Explorer",
          "Interactive Place Explorer and regional rankings are scheduled for an upcoming phase.",
        );
      } else if (section === "saved") {
        showNotice(
          "Saved News",
          "Bookmarks and saved reading lists will be enabled after user authentication is implemented.",
        );
      }
    },
    [showNotice],
  );

  // Load initial editorial metadata
  useEffect(() => {
    const controller = new AbortController();
    setInitialLoading(true);

    Promise.all([
      getCategories(controller.signal),
      getLocations({}, controller.signal),
      getFeaturedNews(3, controller.signal),
      getTrendingNews(5, controller.signal),
      getCommunityPulse(3, controller.signal),
    ])
      .then(([cats, locs, feat, trend, pulse]) => {
        setCategories(cats);
        setLocations(locs);
        setFeatured(feat);
        setTrending(trend);
        setCommunityReports(pulse);
      })
      .catch((err) => {
        if ((err as Error).name !== "AbortError") {
          setError((err as Error).message || "Failed to load editorial data.");
        }
      })
      .finally(() => {
        setInitialLoading(false);
      });

    return () => controller.abort();
  }, []);

  // Load main news feed / search results
  const loadFeed = useCallback(
    (signal?: AbortSignal) => {
      setFeedLoading(true);
      setError(null);

      const useSearchEndpoint =
        Boolean(searchQuery) || sortBy === "popular";

      const request = useSearchEndpoint
        ? searchNews(
            {
              q: searchQuery || undefined,
              category: selectedCategory || undefined,
              province: selectedProvince || undefined,
              district: selectedDistrict || undefined,
              municipality: selectedMunicipality || undefined,
              sort: sortBy,
              page,
              limit: 6,
            },
            signal,
          )
        : getNewsFeed(
            {
              category: selectedCategory || undefined,
              province: selectedProvince || undefined,
              district: selectedDistrict || undefined,
              municipality: selectedMunicipality || undefined,
              page,
              limit: 6,
            },
            signal,
          );

      request
        .then((res) => {
          setArticles(res.items);
          setPagination(res.pagination);
        })
        .catch((err) => {
          if ((err as Error).name !== "AbortError") {
            setError((err as Error).message || "Failed to load news feed.");
          }
        })
        .finally(() => {
          setFeedLoading(false);
        });
    },
    [
      searchQuery,
      selectedCategory,
      selectedProvince,
      selectedDistrict,
      selectedMunicipality,
      sortBy,
      page,
    ],
  );

  useEffect(() => {
    const controller = new AbortController();
    loadFeed(controller.signal);
    return () => controller.abort();
  }, [loadFeed]);

  // Load Local News based on selected location (defaults to Bagmati if none selected)
  const localTargetProvince = selectedProvince || "Bagmati";
  useEffect(() => {
    const controller = new AbortController();
    setLocalLoading(true);

    getNewsFeed(
      {
        province: localTargetProvince,
        district: selectedDistrict || undefined,
        municipality: selectedMunicipality || undefined,
        limit: 3,
      },
      controller.signal,
    )
      .then((res) => {
        setLocalNews(res.items);
      })
      .catch(() => {
        // Non-blocking for local strip
      })
      .finally(() => {
        setLocalLoading(false);
      });

    return () => controller.abort();
  }, [localTargetProvince, selectedDistrict, selectedMunicipality]);

  const provinces = useMemo(
    () => Array.from(new Set(locations.map((l) => l.province))).sort(),
    [locations],
  );

  const handleProvinceChange = (province: string) => {
    setSelectedProvince(province);
    setSelectedDistrict("");
    setSelectedMunicipality("");
    setPage(1);
  };

  const handleDistrictChange = (district: string) => {
    setSelectedDistrict(district);
    setSelectedMunicipality("");
    setPage(1);
  };

  const handleMunicipalityChange = (municipality: string) => {
    setSelectedMunicipality(municipality);
    setPage(1);
  };

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("");
    setSelectedProvince("");
    setSelectedDistrict("");
    setSelectedMunicipality("");
    setSortBy("latest");
    setPage(1);
  };

  const handleOpenArticle = async (article: NewsArticle) => {
    setActiveArticle(article);
    try {
      const fullArticle = await getNewsById(article.id);
      setActiveArticle(fullArticle);
    } catch {
      // Keep summary view if detail fetch fails
    }
  };

  const hasActiveFilters = Boolean(
    searchQuery ||
      selectedCategory ||
      selectedProvince ||
      selectedDistrict ||
      selectedMunicipality,
  );

  const leadFeatured = featured[0] ?? null;
  const curatedPicks = useMemo(() => {
    const featuredIds = new Set(featured.slice(0, 1).map((f) => f.id));
    return articles.filter((a) => !featuredIds.has(a.id)).slice(0, 3);
  }, [articles, featured]);

  return (
    <>
      <EditorialLayout
        header={
          <TopHeader
            searchQuery={searchQuery}
            onSearchSubmit={(q) => {
              setSearchQuery(q);
              setPage(1);
            }}
            onClearSearch={() => {
              setSearchQuery("");
              setPage(1);
            }}
            selectedProvince={selectedProvince}
            provinces={provinces}
            onProvinceChange={handleProvinceChange}
            onOpenMobileNav={() => setMobileNavOpen(true)}
            onNotice={showNotice}
          />
        }
        leftSidebar={
          <LeftSidebar
            activeSection={activeSection}
            onSelectSection={handleSelectSection}
            categories={categories}
            selectedCategory={selectedCategory}
            onSelectCategory={handleCategoryChange}
            locations={locations}
            selectedProvince={selectedProvince}
            selectedDistrict={selectedDistrict}
            selectedMunicipality={selectedMunicipality}
            onProvinceChange={handleProvinceChange}
            onDistrictChange={handleDistrictChange}
            onMunicipalityChange={handleMunicipalityChange}
            onResetFilters={handleResetFilters}
            mobileOpen={mobileNavOpen}
            onCloseMobile={() => setMobileNavOpen(false)}
          />
        }
        rightSidebar={
          <RightSidebar
            trending={trending}
            curated={curatedPicks}
            loading={initialLoading}
            onSelectArticle={handleOpenArticle}
            onNotice={showNotice}
          />
        }
        mainContent={
          <>
            {/* Horizontal Category Bar (Mobile + Quick Desktop Switcher) */}
            <section aria-label="Category quick filter">
              <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1">
                <button
                  type="button"
                  onClick={() => handleCategoryChange("")}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    selectedCategory === ""
                      ? "bg-wave-navy text-white shadow-sm"
                      : "border border-slate-200 bg-white text-wave-muted hover:text-wave-navy"
                  }`}
                >
                  All News
                </button>
                {categories.map((cat) => {
                  const active = selectedCategory === cat.slug;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => handleCategoryChange(active ? "" : cat.slug)}
                      className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                        active
                          ? "bg-wave-blue text-white shadow-sm"
                          : "border border-slate-200 bg-white text-wave-text hover:border-wave-blue/40 hover:text-wave-blue"
                      }`}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Featured News Hero (Image 4 main layout focus) */}
            {!hasActiveFilters && (
              <section aria-label="Featured News">
                {initialLoading ? (
                  <div className="h-80 w-full rounded-2xl border border-slate-200 bg-white p-6 animate-pulse" />
                ) : leadFeatured ? (
                  <FeaturedNewsCard
                    article={leadFeatured}
                    onOpenArticle={handleOpenArticle}
                    onActionNotice={showNotice}
                  />
                ) : null}
              </section>
            )}

            {/* Local News Section */}
            <section
              id="local-news"
              className="rounded-xl border border-slate-200/90 border-l-4 border-l-wave-blue bg-white p-4 sm:p-5 shadow-soft"
            >
              <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="flex items-center gap-2 text-base font-extrabold tracking-tight text-wave-navy sm:text-lg">
                    <MapPin className="h-4 w-4 text-wave-blue" />
                    Local News —{" "}
                    <span className="text-wave-blue">
                      {selectedMunicipality ||
                        selectedDistrict ||
                        `${localTargetProvince} Province`}
                    </span>
                  </h2>
                  <p className="text-xs text-wave-muted">
                    Location-aware stories tailored to your selected region
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {provinces.map((prov) => (
                    <button
                      key={prov}
                      type="button"
                      onClick={() => handleProvinceChange(prov)}
                      className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                        localTargetProvince === prov
                          ? "bg-wave-navy text-white"
                          : "bg-slate-100 text-wave-muted hover:text-wave-navy"
                      }`}
                    >
                      {prov}
                    </button>
                  ))}
                </div>
              </div>

              {localLoading ? (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-24 rounded-lg bg-slate-100 animate-pulse"
                    />
                  ))}
                </div>
              ) : localNews.length === 0 ? (
                <p className="rounded-lg bg-wave-bg p-3 text-center text-xs text-wave-muted">
                  No local stories found for this area yet.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  {localNews.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleOpenArticle(item)}
                      className="group flex flex-col justify-between rounded-lg border border-slate-200/80 bg-wave-bg/60 p-3.5 text-left transition hover:border-wave-blue/35 hover:bg-white"
                    >
                      <div>
                        <span className="text-[10px] font-bold uppercase tracking-wider text-wave-blue">
                          {item.category.name}
                        </span>
                        <h3 className="mt-1 line-clamp-2 text-xs font-bold leading-snug text-wave-navy group-hover:text-wave-blue">
                          {item.headline}
                        </h3>
                      </div>
                      <p className="mt-2.5 text-[11px] font-medium text-wave-muted">
                        {item.location?.name ?? localTargetProvince}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </section>

            {/* Latest News / Search Results Feed */}
            <section id="latest-news" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold tracking-tight text-wave-navy sm:text-xl">
                    {hasActiveFilters ? "Filtered & Search Results" : "Latest News"}
                  </h2>
                  <p className="text-xs text-wave-muted">
                    {pagination.total}{" "}
                    {pagination.total === 1 ? "story" : "stories"} found
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-wave-muted">
                    <SlidersHorizontal className="h-3.5 w-3.5" />
                    Sort:
                  </span>
                  <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5">
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy("latest");
                        setPage(1);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        sortBy === "latest"
                          ? "bg-wave-navy text-white"
                          : "text-wave-muted hover:text-wave-navy"
                      }`}
                    >
                      Latest
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSortBy("popular");
                        setPage(1);
                      }}
                      className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                        sortBy === "popular"
                          ? "bg-wave-navy text-white"
                          : "text-wave-muted hover:text-wave-navy"
                      }`}
                    >
                      Popular
                    </button>
                  </div>
                </div>
              </div>

              {/* Active Filter Chips */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-2">
                  {searchQuery && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-wave-softBlue px-3 py-1 text-xs font-medium text-wave-navy">
                      Query: &ldquo;{searchQuery}&rdquo;
                    </span>
                  )}
                  {selectedCategory && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-wave-lavender px-3 py-1 text-xs font-medium text-wave-navy">
                      Category: {selectedCategory}
                    </span>
                  )}
                  {selectedProvince && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-wave-navy">
                      Province: {selectedProvince}
                    </span>
                  )}
                  {selectedDistrict && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-wave-navy">
                      District: {selectedDistrict}
                    </span>
                  )}
                  {selectedMunicipality && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-wave-navy">
                      Municipality: {selectedMunicipality}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleResetFilters}
                    className="text-xs font-semibold text-wave-blue hover:underline"
                  >
                    Clear all
                  </button>
                </div>
              )}

              {/* Error State */}
              {error && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => loadFeed()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 shadow-sm hover:bg-rose-100"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Retry
                  </button>
                </div>
              )}

              {/* Loading Skeletons */}
              {feedLoading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row animate-pulse"
                    >
                      <div className="h-40 w-full rounded-xl bg-slate-200 sm:h-36 sm:w-48 shrink-0" />
                      <div className="flex-1 space-y-3 py-1">
                        <div className="h-3 w-1/3 rounded bg-slate-200" />
                        <div className="h-5 w-4/5 rounded bg-slate-200" />
                        <div className="h-4 w-full rounded bg-slate-100" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : articles.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
                  <p className="text-sm font-semibold text-wave-navy">
                    No matching news stories found
                  </p>
                  <p className="mt-1 text-xs text-wave-muted">
                    Try adjusting your search keywords, category, or location filters.
                  </p>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 rounded-xl bg-wave-blue px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  {articles.map((article) => (
                    <NewsFeedCard
                      key={article.id}
                      article={article}
                      onOpenArticle={handleOpenArticle}
                      onActionNotice={showNotice}
                    />
                  ))}
                </div>
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-4 py-3 shadow-soft">
                  <button
                    type="button"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-wave-navy transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </button>
                  <span className="text-xs font-medium text-wave-muted">
                    Page <strong className="text-wave-navy">{pagination.page}</strong> of{" "}
                    <strong className="text-wave-navy">{pagination.totalPages}</strong>
                  </span>
                  <button
                    type="button"
                    disabled={!pagination.hasNextPage}
                    onClick={() => setPage((p) => p + 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-wave-navy transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </section>

            {/* Community Pulse */}
            <CommunityPulseWidget
              reports={communityReports}
              loading={initialLoading}
            />
          </>
        }
      />

      {/* Full Article Modal */}
      <ArticleModal
        article={activeArticle}
        onClose={() => setActiveArticle(null)}
      />

      {/* Honest Feature Notice Modal */}
      {notice && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
          onClick={() => setNotice(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-wave-softBlue text-wave-blue">
                  <Info className="h-4 w-4" />
                </div>
                <h3 className="text-base font-bold text-wave-navy">
                  {notice.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setNotice(null)}
                aria-label="Close notice"
                className="rounded-lg p-1 text-wave-muted hover:bg-slate-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-wave-muted">
              {notice.message}
            </p>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => setNotice(null)}
                className="rounded-xl bg-wave-navy px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
              >
                Got it
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
