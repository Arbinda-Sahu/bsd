import { PrismaClient } from "@prisma/client";
const g = globalThis as unknown as { prisma?: PrismaClient };
export const prisma = g.prisma ?? new PrismaClient();
if (process.env.NODE_ENV !== "production") g.prisma = prisma;
export async function getSettings() {
  return prisma.systemSetting.upsert({ where: { id: 1 }, update: {}, create: { id: 1 } });
}
export { inr } from "./format";
