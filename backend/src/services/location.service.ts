import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma";
import type { LocationQuery } from "../validators/news.validator";

export async function listLocations(query: LocationQuery) {
  const where: Prisma.LocationWhereInput = {
    ...(query.level ? { level: query.level } : {}),
    ...(query.province ? { province: { equals: query.province, mode: "insensitive" } } : {}),
    ...(query.district ? { district: { equals: query.district, mode: "insensitive" } } : {}),
  };

  return prisma.location.findMany({
    where,
    orderBy: [{ level: "asc" }, { province: "asc" }, { name: "asc" }],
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
      latitude: true,
      longitude: true,
      parentId: true,
    },
  });
}
