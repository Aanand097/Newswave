import {
  Bell,
  ChevronDown,
  LogOut,
  MapPin,
  Menu,
  Search,
  Settings,
  ShieldCheck,
  User as UserIcon,
  X,
} from "lucide-react";
import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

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
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [draftQuery, setDraftQuery] = useState(searchQuery);
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSearchSubmit(draftQuery.trim());
  };

  const handleClear = () => {
    setDraftQuery("");
    onClearSearch();
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    await logout();
    navigate("/");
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
          <a href="#top" className="flex items-center">
            <img
              src="/newswave-logo.png"
              alt="NewsWave"
              className="h-9 w-auto object-contain"
            />
          </a>
        </div>

        {/* Center: Global Search */}
        <form
          onSubmit={handleSubmit}
          className="flex max-w-xl flex-1 items-center gap-2"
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

        {/* Right: Location Quick Pick, Notifications, Auth / Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          <div className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-wave-bg px-2.5 py-1.5 md:flex">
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

          {user ? (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 text-xs font-semibold text-wave-navy transition hover:bg-slate-50"
              >
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-wave-navy text-[10px] font-bold text-white">
                    {user.name.slice(0, 2).toUpperCase()}
                  </span>
                )}
                <span className="hidden max-w-[110px] truncate sm:inline">{user.name}</span>
                <ChevronDown className="h-3.5 w-3.5 text-wave-muted" />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-52 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl">
                  <div className="border-b border-slate-100 px-3 py-2">
                    <p className="truncate text-xs font-bold text-wave-navy">{user.name}</p>
                    <p className="truncate text-[11px] text-wave-muted">{user.email}</p>
                  </div>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-wave-text hover:bg-wave-softBlue"
                  >
                    <UserIcon className="h-3.5 w-3.5 text-wave-blue" />
                    View Profile
                  </Link>
                  <Link
                    to="/profile?tab=settings"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-wave-text hover:bg-wave-softBlue"
                  >
                    <Settings className="h-3.5 w-3.5 text-wave-muted" />
                    Account Settings
                  </Link>
                  {user.role === "ADMIN" && (
                    <Link
                      to="/admin/verifications"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold text-wave-blue hover:bg-wave-softBlue"
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      Admin Verifications
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-xs font-medium text-rose-600 hover:bg-rose-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Link
                to="/login"
                className="inline-flex h-9 items-center rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-wave-navy transition hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                to="/register"
                className="hidden h-9 items-center rounded-xl bg-wave-navy px-3.5 text-xs font-semibold text-white transition hover:bg-slate-800 sm:inline-flex"
              >
                Create Account
              </Link>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
