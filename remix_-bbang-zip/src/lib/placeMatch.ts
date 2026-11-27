/**
 * Neighbourhood matching shared by the server (SQL regex) and the map tab (JS regex).
 *
 * Jibun addresses are word-matched so "사당" hits "서울 동작구 사당동 1037" but not the
 * road name "의사당대로"; "성수" hits "성수동1가", "목포" hits "목포시", "방배동" hits "방배동".
 * Road names are only substring-matched when the query itself is a road ("방배로", "연무장길").
 */
export const normalizeQuery = (q: string) =>
  q.normalize("NFC").replace(/[^\p{L}\p{N} ]/gu, " ").replace(/\s+/g, " ").trim();

/** "방배동" → "방배", "사당역" → "사당" (station names never appear in addresses). */
export const placeStem = (q: string) => {
  const n = normalizeQuery(q);
  return n.length >= 3 ? n.replace(/(동|역)$/u, "") : n;
};

export const isRoadQuery = (q: string) => /(로|길)$/u.test(normalizeQuery(q));

/** Works as both a POSIX (Postgres `~`) and a JS regular expression. */
export const jibunPattern = (q: string) =>
  `(^| )${placeStem(q)}[0-9]*(동|가|리|읍|면|시|군|구)?[0-9]*(가)?( |$)`;

export function matchesPlace(
  b: { name: string; address?: string; jibunAddress?: string; area?: string },
  query: string
): boolean {
  const q = normalizeQuery(query).toLowerCase();
  const stem = placeStem(query).toLowerCase();
  if (!q) return true;
  if (b.name.toLowerCase().includes(q)) return true;
  if (b.area && stem && b.area.toLowerCase().includes(stem)) return true;
  if (b.jibunAddress && new RegExp(jibunPattern(query), "u").test(b.jibunAddress)) return true;
  if (isRoadQuery(query) && b.address?.includes(normalizeQuery(query))) return true;
  return false;
}
