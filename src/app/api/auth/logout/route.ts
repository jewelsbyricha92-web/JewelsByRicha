import { handle, ok } from "@/lib/server/api";
import { customerSession, setSignedInHint } from "@/lib/server/session";

export const POST = handle(async () => {
  const s = await customerSession();
  s.destroy();
  await setSignedInHint(false);
  return ok({ ok: true });
});
