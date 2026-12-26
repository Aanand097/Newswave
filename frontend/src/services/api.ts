import type {
  AuthUser,
  UserActivity,
  VerificationApplication,
  VerificationStatus,
} from "../types/auth";
import type {
  ApiResponse,
  CategoryItem,
  CommunityReport,
  LocationItem,
  NewsArticle,
  NewsSearchParams,
  PaginationMeta,
} from "../types/news";

function resolveApiBaseUrl(): string {
  const configured = import.meta.env.VITE_API_URL?.trim();
  if (configured) {
    if (
      typeof window !== "undefined" &&
      window.location.hostname &&
      window.location.hostname !== "localhost" &&
      window.location.hostname !== "127.0.0.1" &&
      (configured.includes("localhost") || configured.includes("127.0.0.1"))
    ) {
      return `http://${window.location.hostname}:3000`;
    }
    return configured.replace(/\/$/, "");
  }

  if (typeof window !== "undefined" && window.location.hostname) {
    return `http://${window.location.hostname}:3000`;
  }

  return "http://localhost:3000";
}

const API_BASE_URL = resolveApiBaseUrl();

export function resolveAssetUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

async function requestApi<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: {
      Accept: "application/json",
      ...(options.body && !isFormData ? { "Content-Type": "application/json" } : {}),
      ...(options.headers ?? {}),
    },
  });

  const payload = (await response.json().catch(() => null)) as ApiResponse<T> | null;

  if (!response.ok || !payload?.success) {
    const message = payload?.error?.message || `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return payload;
}

function toQueryString(params: Record<string, string | number | undefined>): string {
  const searchParams = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      searchParams.set(key, String(value));
    }
  }
  const qs = searchParams.toString();
  return qs ? `?${qs}` : "";
}

// --- News & Discovery APIs ---

export async function getNewsFeed(
  params: {
    page?: number;
    limit?: number;
    category?: string;
    province?: string;
    district?: string;
    municipality?: string;
  } = {},
  signal?: AbortSignal,
): Promise<{ items: NewsArticle[]; pagination: PaginationMeta }> {
  const qs = toQueryString(params);
  const res = await requestApi<NewsArticle[]>(`/api/news${qs}`, { signal });
  return {
    items: res.data,
    pagination: res.pagination ?? {
      page: 1,
      limit: 10,
      total: res.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function getFeaturedNews(limit = 4, signal?: AbortSignal): Promise<NewsArticle[]> {
  const res = await requestApi<NewsArticle[]>(`/api/news/featured?limit=${limit}`, { signal });
  return res.data;
}

export async function getTrendingNews(limit = 5, signal?: AbortSignal): Promise<NewsArticle[]> {
  const res = await requestApi<NewsArticle[]>(`/api/news/trending?limit=${limit}`, { signal });
  return res.data;
}

export async function searchNews(
  params: NewsSearchParams,
  signal?: AbortSignal,
): Promise<{ items: NewsArticle[]; pagination: PaginationMeta }> {
  const qs = toQueryString(params as Record<string, string | number | undefined>);
  const res = await requestApi<NewsArticle[]>(`/api/news/search${qs}`, { signal });
  return {
    items: res.data,
    pagination: res.pagination ?? {
      page: 1,
      limit: 10,
      total: res.data.length,
      totalPages: 1,
      hasNextPage: false,
      hasPrevPage: false,
    },
  };
}

export async function getNewsById(id: string, signal?: AbortSignal): Promise<NewsArticle> {
  const res = await requestApi<NewsArticle>(`/api/news/${encodeURIComponent(id)}`, { signal });
  return res.data;
}

export async function getCategories(signal?: AbortSignal): Promise<CategoryItem[]> {
  const res = await requestApi<CategoryItem[]>("/api/categories", { signal });
  return res.data;
}

export async function getLocations(
  params: { level?: string; province?: string; district?: string } = {},
  signal?: AbortSignal,
): Promise<LocationItem[]> {
  const qs = toQueryString(params);
  const res = await requestApi<LocationItem[]>(`/api/locations${qs}`, { signal });
  return res.data;
}

export async function getCommunityPulse(limit = 6, signal?: AbortSignal): Promise<CommunityReport[]> {
  const res = await requestApi<CommunityReport[]>(`/api/community-pulse?limit=${limit}`, { signal });
  return res.data;
}

// --- Authentication & Profile APIs ---

export async function registerAccount(input: {
  name: string;
  email: string;
  password: string;
  locationId?: string;
  acceptTerms: true;
}): Promise<{ user: AuthUser; requiresVerification: boolean; message: string }> {
  const res = await requestApi<{
    user: AuthUser;
    requiresVerification: boolean;
    message: string;
  }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function verifyEmail(token: string): Promise<{ message: string }> {
  const res = await requestApi<{ message: string }>("/api/auth/verify-email", {
    method: "POST",
    body: JSON.stringify({ token }),
  });
  return res.data;
}

export async function resendVerificationEmail(email: string): Promise<{ message: string }> {
  const res = await requestApi<{ message: string }>("/api/auth/resend-verification", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return res.data;
}

export async function loginAccount(input: {
  email: string;
  password: string;
  rememberMe?: boolean;
}): Promise<AuthUser> {
  const res = await requestApi<AuthUser>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function logoutAccount(): Promise<void> {
  await requestApi<{ message: string }>("/api/auth/logout", {
    method: "POST",
  });
}

export async function getMe(): Promise<AuthUser> {
  const res = await requestApi<AuthUser>("/api/auth/me");
  return res.data;
}

export async function getUserActivity(): Promise<UserActivity> {
  const res = await requestApi<UserActivity>("/api/users/activity");
  return res.data;
}

export async function updateUserProfile(input: {
  name: string;
  bio?: string | null;
  locationId?: string | null;
  avatarUrl?: string | null;
  coverImageUrl?: string | null;
}): Promise<AuthUser> {
  const res = await requestApi<AuthUser>("/api/users/profile", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function changeUserPassword(input: {
  currentPassword: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const res = await requestApi<{ message: string }>("/api/users/change-password", {
    method: "PUT",
    body: JSON.stringify(input),
  });
  return res.data;
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const res = await requestApi<{ message: string }>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
  return res.data;
}

export async function resetPassword(input: {
  token: string;
  newPassword: string;
}): Promise<{ message: string }> {
  const res = await requestApi<{ message: string }>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return res.data;
}

// --- Verification & Admin APIs ---

export async function getMyApplications(): Promise<VerificationApplication[]> {
  const res = await requestApi<VerificationApplication[]>("/api/verifications/my");
  return res.data;
}

export async function submitReporterApplication(
  formData: FormData,
): Promise<VerificationApplication> {
  const res = await requestApi<VerificationApplication>("/api/verifications/reporter", {
    method: "POST",
    body: formData,
  });
  return res.data;
}

export async function submitNewsPageApplication(
  formData: FormData,
): Promise<VerificationApplication> {
  const res = await requestApi<VerificationApplication>("/api/verifications/news-page", {
    method: "POST",
    body: formData,
  });
  return res.data;
}

export async function getAdminApplications(
  status?: VerificationStatus,
): Promise<VerificationApplication[]> {
  const qs = status ? `?status=${status}` : "";
  const res = await requestApi<VerificationApplication[]>(`/api/admin/verifications${qs}`);
  return res.data;
}

export async function approveAdminApplication(id: string): Promise<VerificationApplication> {
  const res = await requestApi<VerificationApplication>(
    `/api/admin/verifications/${encodeURIComponent(id)}/approve`,
    { method: "POST" },
  );
  return res.data;
}

export async function rejectAdminApplication(
  id: string,
  rejectionReason: string,
): Promise<VerificationApplication> {
  const res = await requestApi<VerificationApplication>(
    `/api/admin/verifications/${encodeURIComponent(id)}/reject`,
    {
      method: "POST",
      body: JSON.stringify({ rejectionReason }),
    },
  );
  return res.data;
}
