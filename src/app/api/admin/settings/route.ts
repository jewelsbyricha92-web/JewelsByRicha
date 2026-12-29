import { refreshStorefront } from "@/lib/server/revalidate";
import { body, handle, ok, requireAdmin } from "@/lib/server/api";
import { settingsSchema } from "@/lib/server/admin-schemas";
import { getSettings, saveSettings } from "@/lib/server/settings";

export const GET = handle(async () => {
  await requireAdmin();
  return ok({ settings: await getSettings() });
});

export const PUT = handle(async (req: Request) => {
  await requireAdmin();
  const input = await body(req, settingsSchema);
  const settings = await saveSettings(input);
  refreshStorefront();
  return ok({ settings });
});
