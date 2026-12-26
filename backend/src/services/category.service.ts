import { ArticleStatus } from "@prisma/client";
import { prisma } from "../config/prisma";

export async function listCategories() {
  const categories = await prisma.category.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: {
        select: {
          articles: {
            where: { status: ArticleStatus.PUBLISHED },
          },
        },
      },
    },
  });

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    nameNe: category.nameNe,
    slug: category.slug,
    description: category.description,
    icon: category.icon,
    articleCount: category._count.articles,
  }));
}
