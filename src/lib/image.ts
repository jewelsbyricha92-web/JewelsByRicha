/**
 * Cloudinary delivery URL at roughly the size it is shown at, so visitors never download a bigger photo than needed.
 * Only a few fixed widths are used: every new width is a new Cloudinary transformation.
 */
export const IMG = { thumb: 200, card: 600, full: 1080, banner: 1400 } as const;

export function sized(url: string, width: number) {
  const marker = "/image/upload/";
  const at = url.indexOf(marker);
  if (at < 0 || !url.startsWith("https://res.cloudinary.com/")) return url;
  const head = url.slice(0, at + marker.length);
  const rest = url.slice(at + marker.length);
  const [first, ...tail] = rest.split("/");
  const hasTransform = /(^|,)(f|q|w|h|c|g|ar)_/.test(first);
  const parts = hasTransform ? first.split(",").filter((p) => !p.startsWith("w_")) : ["f_auto", "q_auto"];
  if (!parts.some((p) => p.startsWith("c_"))) parts.push("c_limit"); // never enlarge or distort
  parts.push(`w_${width}`);
  return `${head}${parts.join(",")}/${hasTransform ? tail.join("/") : rest}`;
}
