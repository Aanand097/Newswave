import { ReportStatus } from "@prisma/client";
import { prisma } from "../config/prisma";

export async function listCommunityPulse(limit = 10) {
  return prisma.communityReport.findMany({
    where: {
      status: ReportStatus.VERIFIED,
    },
    orderBy: [{ isEmergency: "desc" }, { createdAt: "desc" }],
    take: limit,
    include: {
      reporter: {
        select: {
          id: true,
          name: true,
          username: true,
          role: true,
          isVerified: true,
          avatarUrl: true,
        },
      },
      location: {
        select: {
          id: true,
          name: true,
          nameNe: true,
          slug: true,
          province: true,
          district: true,
          municipality: true,
          localArea: true,
        },
      },
    },
  });
}
