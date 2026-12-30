import { refreshStorefront } from "@/lib/server/revalidate";
import prisma from "@/lib/db";
import { ApiError, body, handle, ok, requireAdmin } from "@/lib/server/api";
import { collectionSchema, slugify } from "@/lib/server/admin-schemas";
import { toCollection } from "@/lib/server/mappers";

export const POST = handle(async (req: Request) => {
  await requireAdmin();
  const input = await body(req, collectionSchema);
  const slug = slugify(input.name);
  if (!slug) throw new ApiError(400, "Use letters or numbers in the name");
  if (await prisma.collection.findUnique({ where: { slug } })) throw new ApiError(409, "A collection with this name already exists");
  const c = await prisma.collection.create({ data: { ...input, slug } });
  refreshStorefront();
  return ok({ collection: toCollection(c) }, { status: 201 });
});
