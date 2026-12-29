import { handle, ok } from "@/lib/server/api";
import { getCustomer, setSignedInHint } from "@/lib/server/session";

export const dynamic = "force-dynamic";

export const GET = handle(async () => {
  const user = await getCustomer();
  await setSignedInHint(!!user);
  return ok({ user });
});
