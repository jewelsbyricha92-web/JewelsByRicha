import NextLink from "next/link";
import type { ComponentProps } from "react";

/** next/link with prefetching switched off: a page is only requested when someone actually clicks (keeps hosting usage low). */
export default function Link({ prefetch = false, ...props }: ComponentProps<typeof NextLink>) {
  return <NextLink prefetch={prefetch} {...props} />;
}
