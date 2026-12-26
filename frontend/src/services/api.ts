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
    // If configured for localhost but accessed via LAN IP (e.g. 192.168.0.3), match the browser host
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

async function fetchApi<T>(path: string, signal?: AbortSignal): Promise<ApiResponse<T>> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      Accept: "application/json",
    },
    signal,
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
  const res = await fetchApi<NewsArticle[]>(`/api/news${qs}`, signal);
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
  const res = await fetchApi<NewsArticle[]>(`/api/news/featured?limit=${limit}`, signal);
  return res.data;
}

export async function getTrendingNews(limit = 5, signal?: AbortSignal): Promise<NewsArticle[]> {
  const res = await fetchApi<NewsArticle[]>(`/api/news/trending?limit=${limit}`, signal);
  return res.data;
}

export async function searchNews(
  params: NewsSearchParams,
  signal?: AbortSignal,
): Promise<{ items: NewsArticle[]; pagination: PaginationMeta }> {
  const qs = toQueryString(params as Record<string, string | number | undefined>);
  const res = await fetchApi<NewsArticle[]>(`/api/news/search${qs}`, signal);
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
  const res = await fetchApi<NewsArticle>(`/api/news/${encodeURIComponent(id)}`, signal);
  return res.data;
}

export async function getCategories(signal?: AbortSignal): Promise<CategoryItem[]> {
  const res = await fetchApi<CategoryItem[]>("/api/categories", signal);
  return res.data;
}

export async function getLocations(
  params: { level?: string; province?: string; district?: string } = {},
  signal?: AbortSignal,
): Promise<LocationItem[]> {
  const qs = toQueryString(params);
  const res = await fetchApi<LocationItem[]>(`/api/locations${qs}`, signal);
  return res.data;
}

export async function getCommunityPulse(limit = 6, signal?: AbortSignal): Promise<CommunityReport[]> {
  const res = await fetchApi<CommunityReport[]>(`/api/community-pulse?limit=${limit}`, signal);
  return res.data;
}
