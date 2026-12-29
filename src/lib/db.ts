import { PrismaClient } from "@prisma/client";

declare global {
  var prismaGlobal: PrismaClient | undefined;
}

// A sleeping (scaled-to-zero) database needs a moment to wake, so allow more than Prisma's default 5 seconds.
function connectionUrl() {
  const url = process.env.JBR_DATABASE_URL;
  if (!url || url.includes("connect_timeout")) return url;
  return `${url}${url.includes("?") ? "&" : "?"}connect_timeout=15`;
}

const prisma = globalThis.prismaGlobal ?? new PrismaClient({ datasourceUrl: connectionUrl() });
export default prisma;

if (process.env.NODE_ENV !== "production") globalThis.prismaGlobal = prisma;
