import { useEffect, useState } from 'react';

// Ad thumbnails normally sit in public/creatives/. Hosts that limit file counts can
// bundle them into one creatives.json ({ "creatives/<id>.jpg": "data:..." }) and
// build with VITE_THUMB_BUNDLE=1.
type ThumbMap = Record<string, string>;
let bundle: Promise<ThumbMap> | null = null;
async function fetchBundle(): Promise<ThumbMap> {
  try {
    const r = await fetch(import.meta.env.BASE_URL + 'creatives.json');
    return r.ok ? ((await r.json()) as ThumbMap) : {};
  } catch {
    return {};
  }
}
const loadBundle = () => (bundle ??= fetchBundle());

export function useThumb(path: string | null) {
  const direct = path && !import.meta.env.VITE_THUMB_BUNDLE ? import.meta.env.BASE_URL + path : null;
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    if (!path || !import.meta.env.VITE_THUMB_BUNDLE) return;
    let live = true;
    loadBundle().then((m) => { if (live) setSrc(m[path] ?? null); });
    return () => { live = false; };
  }, [path]);
  return direct ?? src;
}
