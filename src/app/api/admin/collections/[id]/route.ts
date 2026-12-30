import { refreshStorefront } from "@/lib/server/revalidate";
import prisma from "@/lib/db";
import { ApiError, body, handle, ok, requireAdmin } from "@/lib/server/api";
import { collectionSchema } from "@/lib/server/admin-schemas";
import { toCollection } from "@/lib/server/mappers";
import { MYSTERY_SLUG } from "@/lib/mystery";

type Ctx = { params: Promise<{ id: string }> };

/** The web address (slug) is set once, when the collection is created, so existing links keep working after a rename. */
export const PUT = handle(async (req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const input = await body(req, collectionSchema);
  if (!(await prisma.collection.findUnique({ where: { id } }))) throw new ApiError(404, "Collection not found");
  const c = await prisma.collection.update({ where: { id }, data: input });
  refreshStorefront();
  return ok({ collection: toCollection(c) });
});

export const DELETE = handle(async (_req: Request, ctx: Ctx) => {
  await requireAdmin();
  const { id } = await ctx.params;
  const existing = await prisma.collection.findUnique({ where: { id }, include: { _count: { select: { categories: true, products: true } } } });
  if (!existing) throw new ApiError(404, "Collection not found");
  if (existing.slug === MYSTERY_SLUG) throw new ApiError(400, "The Mystery Jars page needs this collection, so it can't be deleted.");
  const { categories, products } = existing._count;
  if (categories || products) throw new ApiError(400, "Move or delete the categories in this collection first.");
  await prisma.collection.delete({ where: { id } });
  refreshStorefront();
  return ok({ ok: true });
});
