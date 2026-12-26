export type UserRole = "USER" | "REPORTER" | "NEWS_PAGE" | "ADMIN";
export type ArticleStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type Language = "EN" | "NE" | "BILINGUAL";
export type LocationLevel = "PROVINCE" | "DISTRICT" | "MUNICIPALITY" | "LOCAL_AREA";
export type AlertSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export interface AuthorSummary {
  id: string;
  name: string;
  username: string;
  role: UserRole;
  isVerified: boolean;
  avatarUrl: string | null;
}

export interface CategoryItem {
  id: string;
  name: string;
  nameNe: string | null;
  slug: string;
  description?: string | null;
  icon: string | null;
  articleCount?: number;
}

export interface LocationItem {
  id: string;
  name: string;
  nameNe: string | null;
  slug: string;
  level: LocationLevel;
  province: string;
  district: string | null;
  municipality: string | null;
  localArea: string | null;
  latitude?: number | null;
  longitude?: number | null;
  parentId?: string | null;
}

export interface NewsArticle {
  id: string;
  headline: string;
  slug: string;
  summary: string;
  content: string;
  imageUrl: string | null;
  language: Language;
  status: ArticleStatus;
  publishedAt: string | null;
  isFeatured: boolean;
  isSponsored: boolean;
  isSuspicious: boolean;
  aiSummary: string | null;
  viewCount: number;
  createdAt: string;
  updatedAt: string;
  author: AuthorSummary;
  category: CategoryItem;
  location: LocationItem | null;
  _count: {
    likes: number;
    comments: number;
    bookmarks: number;
  };
}

export interface CommunityReport {
  id: string;
  title: string;
  description: string;
  imageUrl: string | null;
  severity: AlertSeverity;
  status: "PENDING" | "VERIFIED" | "REJECTED";
  isEmergency: boolean;
  createdAt: string;
  reporter: AuthorSummary;
  location: LocationItem | null;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface NewsSearchParams {
  q?: string;
  category?: string;
  province?: string;
  district?: string;
  municipality?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
  sort?: "latest" | "popular";
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  pagination?: PaginationMeta;
  error?: {
    code: string;
    message: string;
  };
}
