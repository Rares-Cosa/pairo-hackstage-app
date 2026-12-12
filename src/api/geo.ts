/**
 * Approximate city centres (public geography) for travel-radius checks. Unknown city → distance unknown,
 * and only a same-city match counts.
 */
const CITIES: Record<string, [number, number]> = {
  "bacău": [46.567, 26.914],
  "iași": [47.158, 27.601],
  "suceava": [47.651, 26.255],
  "piatra neamț": [46.927, 26.371],
  "roman": [46.92, 26.93],
  "onești": [46.25, 26.75],
  "vaslui": [46.64, 27.73],
  "focșani": [45.7, 27.18],
  "galați": [45.435, 28.008],
  "brăila": [45.27, 27.957],
  "brașov": [45.657, 25.601],
  "bucurești": [44.426, 26.102],
  "cluj-napoca": [46.771, 23.623],
  "timișoara": [45.756, 21.229],
  "constanța": [44.173, 28.638],
  "sibiu": [45.799, 24.152],
  "oradea": [47.047, 21.919],
  "craiova": [44.33, 23.794],
  "ploiești": [44.946, 26.036],
  "botoșani": [47.748, 26.669],
};

export const KNOWN_CITIES = Object.keys(CITIES);

export const sameCity = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** Great-circle distance in km, or null when a city is unknown. */
export function distanceKm(a: string, b: string): number | null {
  if (sameCity(a, b)) return 0;
  const p = CITIES[a.trim().toLowerCase()];
  const q = CITIES[b.trim().toLowerCase()];
  if (!p || !q) return null;
  const rad = (d: number) => (d * Math.PI) / 180;
  const h =
    Math.sin(rad(q[0] - p[0]) / 2) ** 2 +
    Math.cos(rad(p[0])) * Math.cos(rad(q[0])) * Math.sin(rad(q[1] - p[1]) / 2) ** 2;
  return Math.round(2 * 6371 * Math.asin(Math.sqrt(h)));
}

/** "Bacău" from "bacău" (for showing a city found in free text). */
export const cityLabel = (key: string) =>
  key.replace(/(^|[\s-])(\p{L})/gu, (_m, sep: string, ch: string) => sep + ch.toUpperCase());
