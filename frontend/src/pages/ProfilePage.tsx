import {
  Activity,
  AlertCircle,
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Calendar,
  CheckCircle2,
  Edit3,
  Heart,
  Loader2,
  Lock,
  LogOut,
  MapPin,
  MessageSquare,
  Newspaper,
  Settings,
  ShieldCheck,
  User as UserIcon,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { VerificationSection } from "../components/profile/VerificationSection";
import { useAuth } from "../contexts/AuthContext";
import {
  changeUserPassword,
  getLocations,
  getUserActivity,
  updateUserProfile,
} from "../services/api";
import type { UserActivity } from "../types/auth";
import type { LocationItem } from "../types/news";
import { formatLocationLabel, formatPublishDate } from "../utils/formatters";

type ProfileTab =
  | "overview"
  | "verification"
  | "activity"
  | "news"
  | "saved"
  | "comments"
  | "settings";

const TABS: { id: ProfileTab; label: string; icon: typeof UserIcon }[] = [
  { id: "overview", label: "Overview", icon: UserIcon },
  { id: "verification", label: "Verification", icon: ShieldCheck },
  { id: "activity", label: "My Activity", icon: Activity },
  { id: "news", label: "My News", icon: Newspaper },
  { id: "saved", label: "Saved News", icon: Bookmark },
  { id: "comments", label: "Comments", icon: MessageSquare },
  { id: "settings", label: "Account Settings", icon: Settings },
];

export function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get("tab") as ProfileTab) || "overview";

  const [activeTab, setActiveTab] = useState<ProfileTab>(
    TABS.some((t) => t.id === initialTab) ? initialTab : "overview",
  );
  const [activity, setActivity] = useState<UserActivity | null>(null);
  const [activityLoading, setActivityLoading] = useState(true);
  const [locations, setLocations] = useState<LocationItem[]>([]);

  // Profile edit form
  const [name, setName] = useState(user?.name ?? "");
  const [bio, setBio] = useState(user?.bio ?? "");
  const [locationId, setLocationId] = useState(user?.locationId ?? "");
  const [avatarUrl, setAvatarUrl] = useState(user?.avatarUrl ?? "");
  const [coverImageUrl, setCoverImageUrl] = useState(user?.coverImageUrl ?? "");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileMsg, setProfileMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  // Change password form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (user) {
      setName(user.name);
      setBio(user.bio ?? "");
      setLocationId(user.locationId ?? "");
      setAvatarUrl(user.avatarUrl ?? "");
      setCoverImageUrl(user.coverImageUrl ?? "");
    }
  }, [user]);

  useEffect(() => {
    const controller = new AbortController();
    Promise.all([getUserActivity(), getLocations({}, controller.signal)])
      .then(([act, locs]) => {
        setActivity(act);
        setLocations(locs);
      })
      .catch(() => {})
      .finally(() => setActivityLoading(false));
    return () => controller.abort();
  }, []);

  if (!user) return null;

  const switchTab = (tab: ProfileTab) => {
    setActiveTab(tab);
    setSearchParams(tab === "overview" ? {} : { tab });
  };

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    setProfileMsg(null);
    if (name.trim().length < 2) {
      setProfileMsg({ type: "err", text: "Full name must be at least 2 characters." });
      return;
    }

    setSavingProfile(true);
    try {
      const updated = await updateUserProfile({
        name: name.trim(),
        bio: bio.trim() || null,
        locationId: locationId || null,
        avatarUrl: avatarUrl.trim() || null,
        coverImageUrl: coverImageUrl.trim() || null,
      });
      setUser(updated);
      setProfileMsg({ type: "ok", text: "Profile updated successfully." });
    } catch (err) {
      setProfileMsg({ type: "err", text: (err as Error).message || "Failed to update profile." });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e: FormEvent) => {
    e.preventDefault();
    setPasswordMsg(null);
    if (!currentPassword || newPassword.length < 8) {
      setPasswordMsg({
        type: "err",
        text: "Enter your current password and a new password (min 8 characters).",
      });
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordMsg({ type: "err", text: "New passwords do not match." });
      return;
    }

    setSavingPassword(true);
    try {
      await changeUserPassword({ currentPassword, newPassword });
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      setPasswordMsg({ type: "ok", text: "Password changed successfully." });
    } catch (err) {
      setPasswordMsg({ type: "err", text: (err as Error).message || "Failed to change password." });
    } finally {
      setSavingPassword(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="min-h-screen bg-wave-bg text-wave-text">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-wave-muted transition hover:text-wave-navy"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Newsroom
            </Link>
          </div>
          <Link to="/" className="flex items-center">
            <img src="/newswave-logo.png" alt="NewsWave" className="h-9 w-auto object-contain" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-wave-navy transition hover:bg-slate-50"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
        {/* Profile Header Card */}
        <section className="overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-card">
          {/* Cover Image */}
          <div className="relative h-40 w-full bg-gradient-to-r from-wave-navy via-slate-800 to-wave-blue sm:h-52">
            {user.coverImageUrl && (
              <img
                src={user.coverImageUrl}
                alt="Profile cover"
                className="h-full w-full object-cover"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/35 to-transparent" />
          </div>

          {/* Identity & Actions */}
          <div className="px-5 pb-6 sm:px-8">
            <div className="-mt-12 flex flex-col gap-4 sm:-mt-14 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="relative h-24 w-24 rounded-2xl border-4 border-white bg-white object-cover shadow-md sm:h-28 sm:w-28"
                  />
                ) : (
                  <div className="relative flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-wave-navy text-2xl font-extrabold text-white shadow-md sm:h-28 sm:w-28">
                    {user.name.slice(0, 2).toUpperCase()}
                  </div>
                )}

                <div className="pb-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-extrabold tracking-tight text-wave-navy sm:text-2xl">
                      {user.name}
                    </h1>
                    {user.isVerified && (
                      <BadgeCheck className="h-5 w-5 text-wave-blue" aria-label="Verified" />
                    )}
                    <span className="rounded-md bg-wave-softBlue px-2 py-0.5 text-[11px] font-bold uppercase text-wave-blue">
                      {user.role}
                    </span>
                  </div>
                  <p className="text-xs font-medium text-wave-muted">
                    @{user.username} • {user.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => switchTab("settings")}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-wave-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit Profile
                </button>
              </div>
            </div>

            {user.bio && (
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-wave-text">{user.bio}</p>
            )}

            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-wave-muted">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-wave-blue" />
                {user.location ? formatLocationLabel(user.location) : "Location not set"}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-wave-orange" />
                Joined {formatPublishDate(user.createdAt)}
              </span>
            </div>

            {/* Navigation Tabs */}
            <nav
              aria-label="Profile sections"
              className="no-scrollbar mt-6 flex gap-1 overflow-x-auto border-t border-slate-100 pt-3"
            >
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => switchTab(tab.id)}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold transition ${
                      active
                        ? "bg-wave-navy text-white shadow-sm"
                        : "text-wave-muted hover:bg-slate-100 hover:text-wave-navy"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>
        </section>

        {/* Tab Content */}
        <section className="mt-6">
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 gap-5 md:grid-cols-4">
              {[
                { label: "Published Articles", value: user._count.articles, icon: Newspaper },
                { label: "Saved News", value: user._count.bookmarks, icon: Bookmark },
                { label: "Comments Posted", value: user._count.comments, icon: MessageSquare },
                { label: "Stories Liked", value: user._count.likes, icon: Heart },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div
                    key={stat.label}
                    className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-wave-muted">{stat.label}</span>
                      <Icon className="h-4 w-4 text-wave-blue" />
                    </div>
                    <p className="mt-2 text-2xl font-extrabold text-wave-navy">{stat.value}</p>
                  </div>
                );
              })}

              <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft md:col-span-4">
                <h2 className="text-base font-bold text-wave-navy">Account Summary</h2>
                <dl className="mt-3 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                  <div>
                    <dt className="text-wave-muted">Role</dt>
                    <dd className="mt-1 font-semibold text-wave-navy">{user.role}</dd>
                  </div>
                  <div>
                    <dt className="text-wave-muted">Location</dt>
                    <dd className="mt-1 font-semibold text-wave-navy">
                      {user.location ? formatLocationLabel(user.location) : "Not specified"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-wave-muted">Verification Status</dt>
                    <dd className="mt-1 font-semibold text-wave-navy">
                      {user.isVerified ? "Verified" : "Standard Reader"}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="md:col-span-4">
                <VerificationSection user={user} />
              </div>
            </div>
          )}

          {activeTab === "verification" && <VerificationSection user={user} />}

          {activeTab === "activity" && (
            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft">
              <h2 className="text-base font-bold text-wave-navy">Recent Activity</h2>
              {activityLoading ? (
                <p className="mt-4 text-xs text-wave-muted">Loading activity...</p>
              ) : !activity ||
                (activity.likes.length === 0 &&
                  activity.comments.length === 0 &&
                  activity.bookmarks.length === 0) ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-wave-muted">
                  You have no recorded likes, comments, or saved stories yet.
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100 text-xs">
                  {activity.likes.map((like) => (
                    <li key={like.id} className="flex items-center justify-between py-2.5">
                      <span>
                        Liked <strong className="text-wave-navy">{like.article.headline}</strong>
                      </span>
                      <span className="text-wave-muted">{formatPublishDate(like.createdAt)}</span>
                    </li>
                  ))}
                  {activity.bookmarks.map((bm) => (
                    <li key={bm.id} className="flex items-center justify-between py-2.5">
                      <span>
                        Saved <strong className="text-wave-navy">{bm.article.headline}</strong>
                      </span>
                      <span className="text-wave-muted">{formatPublishDate(bm.createdAt)}</span>
                    </li>
                  ))}
                  {activity.comments.map((cm) => (
                    <li key={cm.id} className="flex items-center justify-between py-2.5">
                      <span>
                        Commented on{" "}
                        <strong className="text-wave-navy">{cm.article.headline}</strong>
                      </span>
                      <span className="text-wave-muted">{formatPublishDate(cm.createdAt)}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {activeTab === "news" && (
            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft">
              <h2 className="text-base font-bold text-wave-navy">My Published &amp; Draft News</h2>
              {activityLoading ? (
                <p className="mt-4 text-xs text-wave-muted">Loading articles...</p>
              ) : !activity || activity.articles.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-wave-muted">
                  You have not published any news articles yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {activity.articles.map((art) => (
                    <div
                      key={art.id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 p-3.5"
                    >
                      <div>
                        <span className="text-[11px] font-bold uppercase text-wave-blue">
                          {art.category.name} • {art.status}
                        </span>
                        <h3 className="mt-0.5 text-sm font-bold text-wave-navy">{art.headline}</h3>
                      </div>
                      <span className="text-xs text-wave-muted">
                        {formatPublishDate(art.publishedAt ?? art.createdAt)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "saved" && (
            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft">
              <h2 className="text-base font-bold text-wave-navy">Saved News</h2>
              {activityLoading ? (
                <p className="mt-4 text-xs text-wave-muted">Loading saved stories...</p>
              ) : !activity || activity.bookmarks.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-wave-muted">
                  You have no saved news stories yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {activity.bookmarks.map((bm) => (
                    <div
                      key={bm.id}
                      className="rounded-lg border border-slate-200 p-3.5"
                    >
                      <span className="text-[11px] font-bold uppercase text-wave-blue">
                        {bm.article.category?.name}
                      </span>
                      <h3 className="mt-0.5 text-sm font-bold text-wave-navy">
                        {bm.article.headline}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-xs text-wave-muted">
                        {bm.article.summary}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "comments" && (
            <div className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft">
              <h2 className="text-base font-bold text-wave-navy">My Comments</h2>
              {activityLoading ? (
                <p className="mt-4 text-xs text-wave-muted">Loading comments...</p>
              ) : !activity || activity.comments.length === 0 ? (
                <p className="mt-4 rounded-lg border border-dashed border-slate-200 p-6 text-center text-xs text-wave-muted">
                  You have not posted any comments yet.
                </p>
              ) : (
                <div className="mt-4 space-y-3">
                  {activity.comments.map((cm) => (
                    <div key={cm.id} className="rounded-lg border border-slate-200 p-3.5">
                      <p className="text-xs font-semibold text-wave-blue">
                        On: {cm.article.headline}
                      </p>
                      <p className="mt-1 text-sm text-wave-text">{cm.content}</p>
                      <p className="mt-1 text-[11px] text-wave-muted">
                        {formatPublishDate(cm.createdAt)}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === "settings" && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              {/* Edit Profile Form */}
              <form
                onSubmit={handleSaveProfile}
                className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft sm:p-6"
              >
                <h2 className="text-base font-bold text-wave-navy">Edit Profile Information</h2>
                <p className="mt-0.5 text-xs text-wave-muted">
                  Update your display name, bio, location, and optional image URLs.
                </p>

                {profileMsg && (
                  <div
                    className={`mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                      profileMsg.type === "ok"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-rose-200 bg-rose-50 text-rose-800"
                    }`}
                  >
                    {profileMsg.type === "ok" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{profileMsg.text}</span>
                  </div>
                )}

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      Full Name
                    </label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      Bio
                    </label>
                    <textarea
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      placeholder="Tell readers a bit about yourself..."
                      className="w-full rounded-lg border border-slate-200 bg-wave-bg p-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      Location
                    </label>
                    <select
                      value={locationId}
                      onChange={(e) => setLocationId(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    >
                      <option value="">No location selected</option>
                      {locations.map((loc) => (
                        <option key={loc.id} value={loc.id}>
                          {loc.name} ({loc.province})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      Profile Avatar URL <span className="font-normal text-wave-muted">(Optional)</span>
                    </label>
                    <input
                      type="url"
                      value={avatarUrl}
                      onChange={(e) => setAvatarUrl(e.target.value)}
                      placeholder="https://..."
                      className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      Cover Image URL <span className="font-normal text-wave-muted">(Optional)</span>
                    </label>
                    <input
                      type="url"
                      value={coverImageUrl}
                      onChange={(e) => setCoverImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-wave-navy px-4 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60"
                  >
                    {savingProfile && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Save Profile Changes
                  </button>
                </div>
              </form>

              {/* Change Password Form */}
              <form
                onSubmit={handleChangePassword}
                className="rounded-xl border border-slate-200/90 bg-white p-5 shadow-soft sm:p-6"
              >
                <h2 className="flex items-center gap-2 text-base font-bold text-wave-navy">
                  <Lock className="h-4 w-4 text-wave-blue" />
                  Change Password
                </h2>
                <p className="mt-0.5 text-xs text-wave-muted">
                  Choose a strong password of at least 8 characters.
                </p>

                {passwordMsg && (
                  <div
                    className={`mt-4 flex items-center gap-2 rounded-lg border px-3 py-2 text-xs font-medium ${
                      passwordMsg.type === "ok"
                        ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                        : "border-rose-200 bg-rose-50 text-rose-800"
                    }`}
                  >
                    {passwordMsg.type === "ok" ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="h-4 w-4 shrink-0" />
                    )}
                    <span>{passwordMsg.text}</span>
                  </div>
                )}

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      Current Password
                    </label>
                    <input
                      type="password"
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      New Password
                    </label>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-semibold text-wave-navy">
                      Confirm New Password
                    </label>
                    <input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      className="h-10 w-full rounded-lg border border-slate-200 bg-wave-bg px-3 text-sm focus:border-wave-blue focus:bg-white focus:outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingPassword}
                    className="inline-flex h-10 items-center gap-2 rounded-lg bg-wave-blue px-4 text-xs font-semibold text-white transition hover:bg-blue-700 disabled:opacity-60"
                  >
                    {savingPassword && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                    Update Password
                  </button>
                </div>
              </form>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
