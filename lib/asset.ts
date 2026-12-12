const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Prefix public files with the GitHub Pages base path. */
export const asset = (p: string) => `${BASE}${p}`;

/** Photos ship with a smaller "-sm" twin so phones decode far fewer pixels. */
const WIDTHS: Record<string, [number, number]> = {
  "/img/anatomy.webp": [1220, 760],
  "/img/interior.webp": [1440, 800],
  "/img/tools.webp": [1080, 720],
};

export function pic(p: string, sizes = "100vw") {
  const w = WIDTHS[p] ?? (p.startsWith("/img/cuts/") ? [1080, 720] : undefined);
  if (!w) return { src: asset(p), decoding: "async" as const };
  return {
    src: asset(p),
    srcSet: `${asset(p.replace(".webp", "-sm.webp"))} ${w[1]}w, ${asset(p)} ${w[0]}w`,
    sizes,
    decoding: "async" as const,
  };
}
