import { Bell, MapPin, Menu, Search, X } from "lucide-react";
import { useState, type FormEvent } from "react";

interface TopHeaderProps {
  searchQuery: string;
  onSearchSubmit: (query: string) => void;
  onClearSearch: () => void;
  selectedProvince: string;
  provinces: string[];
  onProvinceChange: (province: string) => void;
  onOpenMobileNav: () => void;
  onNotice: (title: string, message: string) => void;
}

export function TopHeader({
  searchQuery,
  onSearchSubmit,
  onClearSearch,
  selectedProvince,
  provinces,
  onProvinceChange,
  onOpenMobileNav,
  onNotice,
}: TopHeaderProps) {
  const [draftQuery, setDraftQuery] = useState(searchQuery);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearchSubmit(draftQuery.trim());
  };

  const handleClear = () => {
    setDraftQuery("");
    onClearSearch();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Mobile Menu + Compact Brand on <lg */}
        <div className="flex items-center gap-2.5 lg:hidden">
          <button
            type="button"
            onClick={onOpenMobileNav}
            aria-label="Open navigation menu"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-wave-navy transition hover:bg-slate-50"
          >
            <Menu className="h-5 w-5" />
          </button>
          <a href="#top" className="flex items-center gap-2">
            <img
              src="/newswave-logo.png"
              alt="NewsWave"
              className="h-8 w-auto object-contain"
            />
            <span className="text-base font-bold tracking-tight text-wave-navy">
              News<span className="text-wave-blue">Wave</span>
            </span>
          </a>
        </div>

        {/* Center: Global Search */}
        <form
          onSubmit={handleSubmit}
          className="flex flex-1 items-center gap-2 max-w-xl"
          role="search"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-wave-muted" />
            <input
              type="search"
              value={draftQuery}
              onChange={(e) => setDraftQuery(e.target.value)}
              placeholder="Search news in English or नेपाली..."
              aria-label="Search news"
              className="h-10 w-full rounded-xl border border-slate-200 bg-wave-bg pl-9 pr-8 text-sm text-wave-text placeholder:text-wave-muted focus:border-wave-blue focus:bg-white focus:outline-none focus:ring-2 focus:ring-wave-blue/15"
            />
            {(draftQuery || searchQuery) && (
              <button
                type="button"
                onClick={handleClear}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-wave-muted hover:bg-slate-200/70 hover:text-wave-text"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-xl bg-wave-blue px-4 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-wave-blue/30"
          >
            <span className="hidden sm:inline">Search</span>
            <Search className="h-4 w-4 sm:hidden" />
          </button>
        </form>

        {/* Right: Location Quick Pick, Notifications, Auth */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden md:flex items-center gap-1.5 rounded-xl border border-slate-200 bg-wave-bg px-2.5 py-1.5">
            <MapPin className="h-4 w-4 shrink-0 text-wave-blue" />
            <select
              aria-label="Quick location selector"
              value={selectedProvince}
              onChange={(e) => onProvinceChange(e.target.value)}
              className="bg-transparent text-xs font-medium text-wave-navy focus:outline-none"
            >
              <option value="">All Nepal</option>
              {provinces.map((prov) => (
                <option key={prov} value={prov}>
                  {prov}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              onNotice(
                "Notifications",
                "Real-time alerts and personalized notifications will be activated in an upcoming phase.",
              )
            }
            aria-label="Notifications"
            className="relative inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-wave-navy transition hover:bg-slate-50"
          >
            <Bell className="h-4 w-4" />
          </button>

          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                onNotice(
                  "Login",
                  "User authentication (Login & Create Account) is scheduled for the next backend auth phase.",
                )
              }
              className="h-9 rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-wave-navy transition hover:bg-slate-50"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() =>
                onNotice(
                  "Create Account",
                  "Account registration and role verification will be available once authentication is wired.",
                )
              }
              className="h-9 rounded-xl bg-wave-navy px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
