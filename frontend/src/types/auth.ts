import type { LocationItem, NewsArticle, UserRole } from "./news";

export interface AuthUser {
  id: string;
  name: string;
  username: string;
  email: string;
  role: UserRole;
  avatarUrl: string | null;
  coverImageUrl: string | null;
  bio: string | null;
  locationId: string | null;
  isVerified: boolean;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
  location: LocationItem | null;
  _count: {
    articles: number;
    bookmarks: number;
    comments: number;
    likes: number;
  };
}

export interface UserActivity {
  articles: Array<
    NewsArticle & {
      category: { id: string; name: string; slug: string };
      location: { id: string; name: string; province: string } | null;
      _count: { likes: number; comments: number };
    }
  >;
  bookmarks: Array<{
    id: string;
    createdAt: string;
    article: NewsArticle;
  }>;
  comments: Array<{
    id: string;
    content: string;
    createdAt: string;
    article: { id: string; headline: string; slug: string };
  }>;
  likes: Array<{
    id: string;
    createdAt: string;
    article: { id: string; headline: string; slug: string };
  }>;
}
