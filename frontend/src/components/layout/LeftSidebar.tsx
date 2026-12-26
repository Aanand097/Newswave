import {
  Bookmark,
  CalendarDays,
  Compass,
  Home,
  MapPin,
  Newspaper,
  Radio,
  RotateCcw,
  Tag,
  X,
} from "lucide-react";
import type { CategoryItem, LocationItem } from "../../types/news";

export type NavSection =
  | "home"
  | "explore"
  | "local"
  | "calendar"
  | "places"
  | "pulse"
  | "saved";

interface LeftSidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  categories: CategoryItem[];
  selectedCategory: string;
  onSelectCategory: (slug: string) => void;
  locations: LocationItem[];
  selectedProvince: string;
  selectedDistrict: string;
  selectedMunicipality: string;
  onProvinceChange: (province: string) => void;
  onDistrictChange: (district: string) => void;
  onMunicipalityChange: (municipality: string) => void;
  onResetFilters: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: { id: NavSection; label: string; icon: typeof Home; href?: string }[] = [
  { id: "home", label: "Home", icon: Home, href: "#top" },
  { id: "explore", label: "Explore News", icon: Newspaper, href: "#latest-news" },
  { id: "local", label: "Local News", icon: MapPin, href: "#local-news" },
  { id: "calendar", label: "News Calendar", icon: CalendarDays },
  { id: "places", label: "Place Explorer", icon: Compass },
  { id: "pulse", label: "Community Pulse", icon: Radio, href: "#community-pulse" },
  { id: "saved", label: "Saved News", icon: Bookmark },
];

export function LeftSidebar({
  activeSection,
  onSelectSection,
  categories,
  selectedCategory,
  onSelectCategory,
  locations,
  selectedProvince,
  selectedDistrict,
  selectedMunicipality,
  onProvinceChange,
  onDistrictChange,
  onMunicipalityChange,
  onResetFilters,
  mobileOpen,
  onCloseMobile,
}: LeftSidebarProps) {
  const provinces = Array.from(new Set(locations.map((l) => l.province))).sort();

  const districts = Array.from(
    new Set(
      locations
        .filter((l) => l.district && (!selectedProvince || l.province === selectedProvince))
        .map((l) => l.district as string),
    ),
  ).sort();

  const municipalities = Array.from(
    new Set(
      locations
        .filter(
          (l) =>
            l.municipality &&
            (!selectedProvince || l.province === selectedProvince) &&
            (!selectedDistrict || l.district === selectedDistrict),
        )
        .map((l) => l.municipality as string),
    ),
  ).sort();

  const hasActiveLocation = Boolean(selectedProvince || selectedDistrict || selectedMunicipality);

  const sidebarBody = (
    <div className="flex h-full flex-col gap-5 overflow-y-auto px-4 py-5">
      {/* Brand */}
      <div className="flex items-center justify-between">
        <a
          href="#top"
          onClick={() => {
            onSelectSection("home");
            onCloseMobile();
          }}
          className="flex items-center gap-2.5"
        >
          <img
            src="/newswave-logo.png"
            alt="NewsWave Logo"
            className="h-10 w-auto object-contain"
          />
          <div>
            <p className="text-lg font-extrabold tracking-tight text-wave-navy leading-none">
              News<span className="text-wave-blue">Wave</span>
            </p>
            <p className="mt-0.5 text-[11px] font-medium text-wave-muted">
              AI &amp; Local Editorial
            </p>
          </div>
        </a>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-wave-muted hover:bg-slate-100 lg:hidden"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Primary Navigation */}
      <nav aria-label="Primary navigation" className="space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeSection === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectSection(item.id);
                if (item.href) {
                  const target = document.querySelector(item.href);
                  target?.scrollIntoView({ behavior: "smooth", block: "start" });
                }
                onCloseMobile();
              }}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-gradient-to-r from-wave-softBlue to-wave-lavender text-wave-navy font-semibold shadow-sm"
                  : "text-wave-muted hover:bg-slate-100/80 hover:text-wave-navy"
              }`}
            >
              <Icon
                className={`h-4 w-4 shrink-0 ${
                  isActive ? "text-wave-blue" : "text-wave-muted"
                }`}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Location Selector */}
      <section className="rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-wave-softBlue/60 p-3.5 shadow-soft">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-wave-navy">
            <MapPin className="h-3.5 w-3.5 text-wave-blue" />
            Location Filter
          </h2>
          {hasActiveLocation && (
            <button
              type="button"
              onClick={onResetFilters}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-wave-blue hover:underline"
            >
              <RotateCcw className="h-3 w-3" />
              Reset
            </button>
          )}
        </div>

        <div className="space-y-2">
          <div>
            <label className="mb-1 block text-[11px] font-medium text-wave-muted">
              Province
            </label>
            <select
              value={selectedProvince}
              onChange={(e) => onProvinceChange(e.target.value)}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-wave-text focus:border-wave-blue focus:outline-none"
            >
              <option value="">All Provinces</option>
              {provinces.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-wave-muted">
              District
            </label>
            <select
              value={selectedDistrict}
              onChange={(e) => onDistrictChange(e.target.value)}
              disabled={districts.length === 0}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-wave-text focus:border-wave-blue focus:outline-none disabled:opacity-50"
            >
              <option value="">All Districts</option>
              {districts.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1 block text-[11px] font-medium text-wave-muted">
              Municipality
            </label>
            <select
              value={selectedMunicipality}
              onChange={(e) => onMunicipalityChange(e.target.value)}
              disabled={municipalities.length === 0}
              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-wave-text focus:border-wave-blue focus:outline-none disabled:opacity-50"
            >
              <option value="">All Municipalities</option>
              {municipalities.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {/* News Categories */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-soft">
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-wave-navy">
            <Tag className="h-3.5 w-3.5 text-wave-orange" />
            News Categories
          </h2>
          {selectedCategory && (
            <button
              type="button"
              onClick={() => onSelectCategory("")}
              className="text-[11px] font-semibold text-wave-blue hover:underline"
            >
              All
            </button>
          )}
        </div>

        <ul className="space-y-1">
          {categories.map((cat) => {
            const active = selectedCategory === cat.slug;
            return (
              <li key={cat.id}>
                <button
                  type="button"
                  onClick={() => {
                    onSelectCategory(active ? "" : cat.slug);
                    onCloseMobile();
                  }}
                  className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs transition ${
                    active
                      ? "bg-wave-navy font-semibold text-white"
                      : "text-wave-text hover:bg-wave-softBlue/70"
                  }`}
                >
                  <span className="truncate">{cat.name}</span>
                  {typeof cat.articleCount === "number" && (
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-slate-100 text-wave-muted"
                      }`}
                    >
                      {cat.articleCount}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar */}
      <aside className="hidden lg:block lg:w-[252px] xl:w-[264px] shrink-0">
        <div className="sticky top-16 h-[calc(100vh-4rem)] border-r border-slate-200/80 bg-white/80">
          {sidebarBody}
        </div>
      </aside>

      {/* Mobile / Tablet Slide-over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] bg-white shadow-xl">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
