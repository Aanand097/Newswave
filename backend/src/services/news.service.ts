import { ArticleStatus, Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import { AppError } from "../middleware/errorHandler";
import type { NewsListQuery, NewsSearchQuery } from "../validators/news.validator";

const articleListInclude = {
  author: {
    select: {
      id: true,
      name: true,
      username: true,
      role: true,
      isVerified: true,
      avatarUrl: true,
    },
  },
  category: {
    select: {
      id: true,
      name: true,
      nameNe: true,
      slug: true,
      icon: true,
    },
  },
  location: {
    select: {
      id: true,
      name: true,
      nameNe: true,
      slug: true,
      level: true,
      province: true,
      district: true,
      municipality: true,
      localArea: true,
    },
  },
  _count: {
    select: {
      likes: true,
      comments: true,
      bookmarks: true,
    },
  },
} satisfies Prisma.NewsArticleInclude;

function buildLocationFilter(params: {
  province?: string;
  district?: string;
  municipality?: string;
}): Prisma.LocationWhereInput | undefined {
  const locationWhere: Prisma.LocationWhereInput = {};
  if (params.province) {
    locationWhere.province = { equals: params.province, mode: "insensitive" };
  }
  if (params.district) {
    locationWhere.district = { equals: params.district, mode: "insensitive" };
  }
  if (params.municipality) {
    locationWhere.municipality = { equals: params.municipality, mode: "insensitive" };
  }

  return Object.keys(locationWhere).length > 0 ? locationWhere : undefined;
}

function buildCategoryFilter(category?: string): Prisma.CategoryWhereInput | undefined {
  if (!category) return undefined;
  return {
    OR: [{ slug: { equals: category, mode: "insensitive" } }, { id: category }],
  };
}

function parseEndDate(to: string): Date {
  const date = new Date(to);
  if (/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    date.setUTCHours(23, 59, 59, 999);
  }
  return date;
}

export async function listNews(query: NewsListQuery) {
  const { page, limit, category, province, district, municipality, language } = query;
  const skip = (page - 1) * limit;

  const locationFilter = buildLocationFilter({ province, district, municipality });
  const categoryFilter = buildCategoryFilter(category);

  const where: Prisma.NewsArticleWhereInput = {
    status: ArticleStatus.PUBLISHED,
    ...(language ? { language } : {}),
    ...(categoryFilter ? { category: categoryFilter } : {}),
    ...(locationFilter ? { location: locationFilter } : {}),
  };

  const [items, total] = await Promise.all([
    prisma.newsArticle.findMany({
      where,
      include: articleListInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip,
      take: limit,
    }),
    prisma.newsArticle.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

export async function getFeaturedNews(limit = 4) {
  return prisma.newsArticle.findMany({
    where: {
      status: ArticleStatus.PUBLISHED,
      isFeatured: true,
    },
    include: articleListInclude,
    orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
    take: limit,
  });
}

export async function getTrendingNews(limit = 5) {
  return prisma.newsArticle.findMany({
    where: {
      status: ArticleStatus.PUBLISHED,
    },
    include: articleListInclude,
    orderBy: [{ viewCount: "desc" }, { likes: { _count: "desc" } }, { publishedAt: "desc" }],
    take: limit,
  });
}

export async function getNewsById(idOrSlug: string) {
  const article = await prisma.newsArticle.findFirst({
    where: {
      status: ArticleStatus.PUBLISHED,
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: {
      ...articleListInclude,
      comments: {
        where: { parentId: null },
        orderBy: { createdAt: "desc" },
        take: 20,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              role: true,
              isVerified: true,
              avatarUrl: true,
            },
          },
        },
      },
    },
  });

  if (!article) {
    throw new AppError("News article not found", 404, "ARTICLE_NOT_FOUND");
  }

  return article;
}

export async function searchNews(query: NewsSearchQuery) {
  const { q, category, province, district, municipality, from, to, page, limit, sort } = query;
  const skip = (page - 1) * limit;

  const locationFilter = buildLocationFilter({ province, district, municipality });
  const categoryFilter = buildCategoryFilter(category);

  const publishedAtFilter: Prisma.DateTimeNullableFilter = {};
  if (from) {
    publishedAtFilter.gte = new Date(from);
  }
  if (to) {
    publishedAtFilter.lte = parseEndDate(to);
  }

  const where: Prisma.NewsArticleWhereInput = {
    status: ArticleStatus.PUBLISHED,
    ...(q
      ? {
          OR: [
            { headline: { contains: q, mode: "insensitive" } },
            { summary: { contains: q, mode: "insensitive" } },
            { content: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
    ...(categoryFilter ? { category: categoryFilter } : {}),
    ...(locationFilter ? { location: locationFilter } : {}),
    ...(from || to ? { publishedAt: publishedAtFilter } : {}),
  };

  const orderBy: Prisma.NewsArticleOrderByWithRelationInput[] =
    sort === "popular"
      ? [{ viewCount: "desc" }, { likes: { _count: "desc" } }, { publishedAt: "desc" }]
      : [{ publishedAt: "desc" }, { createdAt: "desc" }];

  const [items, total] = await Promise.all([
    prisma.newsArticle.findMany({
      where,
      include: articleListInclude,
      orderBy,
      skip,
      take: limit,
    }),
    prisma.newsArticle.count({ where }),
  ]);

  const totalPages = Math.ceil(total / limit);

  return {
    items,
    filters: {
      q: q ?? null,
      category: category ?? null,
      province: province ?? null,
      district: district ?? null,
      municipality: municipality ?? null,
      from: from ?? null,
      to: to ?? null,
      sort,
    },
    pagination: {
      page,
      limit,
      total,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}
