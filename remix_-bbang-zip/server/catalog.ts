/**
 * Shared bakery-catalog sourcing used by both the batch collector
 * (scripts/collect-bakeries.ts) and on-demand search fill (server/bakeries.ts).
 *
 * Sources: Kakao Local keyword search (up to 45 results/query), Naver Local search
 * (5 results/query, better at "known for X" ranking), Naver image search (thumbnail).
 */
import { createHash } from "crypto";
import { createClient, SupabaseClient } from "@supabase/supabase-js";

export interface CatalogRow {
  id: string;
  name: string;
  category: string | null;
  road_address: string | null;
  address: string | null;
  phone: string | null;
  latitude: number;
  longitude: number;
  area: string;
  kakao_place_url: string | null;
  homepage_url: string | null;
  image_url: string | null;
  image_source_url: string | null;
  bread_tags: string[];
  sources: string[];
  collected_at: string;
}

const env = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`${k} is not set in .env`);
  return v;
};

export const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const stripTags = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
const normName = (s: string) => stripTags(s).toLowerCase().replace(/[\s()\[\]·.,'’\-_/&]/g, "");
const isBakeryCategory = (c: string) => /베이커리|제과|빵|도넛|베이글/.test(c);
const MERGE_DISTANCE_M = 150;

function distanceM(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371000;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.latitude * Math.PI) / 180) * Math.cos((b.latitude * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const sameShop = (a: CatalogRow, b: CatalogRow) => {
  const na = normName(a.name), nb = normName(b.name);
  const nameMatch = na === nb || na.includes(nb) || nb.includes(na);
  return nameMatch && distanceM(a, b) <= MERGE_DISTANCE_M;
};

async function getJson(url: string, headers: Record<string, string>, retries = 2): Promise<any> {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(url, { headers });
    if (res.ok) return res.json();
    if (res.status === 429 && attempt < retries) {
      await sleep(1500 * (attempt + 1));
      continue;
    }
    throw new Error(`${res.status} ${url}: ${(await res.text()).slice(0, 200)}`);
  }
}

const naverHeaders = () => ({
  "X-Naver-Client-Id": env("NAVER_SEARCH_CLIENT_ID"),
  "X-Naver-Client-Secret": env("NAVER_SEARCH_CLIENT_SECRET"),
});

// ------------------------------------------------------------------ sources
export interface Near { x: number; y: number; radius: number }

/**
 * Kakao keyword search, bakery categories only. `tag` marks every hit with a bread type.
 * With `near`, results are limited to a radius (metres) around a point, nearest first.
 */
export async function kakaoBakeries(query: string, area: string, pages = 3, tag?: string, near?: Near): Promise<CatalogRow[]> {
  const key = env("KAKAO_REST_API_KEY");
  const rows: CatalogRow[] = [];
  for (let page = 1; page <= pages; page++) {
    const params: Record<string, string> = { query, size: "15", page: String(page) };
    if (near) Object.assign(params, { x: String(near.x), y: String(near.y), radius: String(near.radius), sort: "distance" });
    const url = `https://dapi.kakao.com/v2/local/search/keyword.json?${new URLSearchParams(params)}`;
    const data = await getJson(url, { Authorization: `KakaoAK ${key}` });
    for (const d of data.documents ?? []) {
      if (!isBakeryCategory(d.category_name ?? "")) continue;
      rows.push({
        id: `kakao-${d.id}`,
        name: d.place_name,
        category: (d.category_name ?? "").split(">").pop()?.trim() || null,
        road_address: d.road_address_name || null,
        address: d.address_name || null,
        phone: d.phone || null,
        latitude: Number(d.y),
        longitude: Number(d.x),
        area,
        kakao_place_url: d.place_url || null,
        homepage_url: null,
        image_url: null,
        image_source_url: null,
        bread_tags: tag ? [tag] : [],
        sources: ["kakao"],
        collected_at: new Date().toISOString(),
      });
    }
    if (data.meta?.is_end) break;
    await sleep(80);
  }
  return rows;
}

/**
 * Resolve a place-like query to a search circle.
 *  - Administrative areas via Kakao address search: 동 → 1.5km, 구/시 → 4km
 *  - Stations / landmarks / schools via keyword search → 1.5km
 * Returns null for bakery names (no point filling an area around a single shop) or unknown text.
 */
export async function resolvePlace(query: string): Promise<Near | null> {
  const headers = { Authorization: `KakaoAK ${env("KAKAO_REST_API_KEY")}` };
  const addr = await getJson(
    `https://dapi.kakao.com/v2/local/search/address.json?${new URLSearchParams({ query, size: "1" })}`, headers);
  const region = (addr.documents ?? []).find((d: any) => d.address_type === "REGION");
  if (region) {
    const depth = String(region.address_name).trim().split(/\s+/).length; // "서울 서초구 방배동" = 3
    return { x: Number(region.x), y: Number(region.y), radius: depth >= 3 ? 1500 : 4000 };
  }
  const kw = await getJson(
    `https://dapi.kakao.com/v2/local/search/keyword.json?${new URLSearchParams({ query, size: "1" })}`, headers);
  const place = kw.documents?.[0];
  if (!place || isBakeryCategory(place.category_name ?? "")) return null;
  return { x: Number(place.x), y: Number(place.y), radius: 1500 };
}

/** Naver local search (max 5 results, no paging). */
export async function naverBakeries(query: string, area: string, tag?: string): Promise<CatalogRow[]> {
  const url = `https://openapi.naver.com/v1/search/local.json?${new URLSearchParams({ query, display: "5" })}`;
  const data = await getJson(url, naverHeaders());
  const rows: CatalogRow[] = [];
  for (const it of data.items ?? []) {
    if (!isBakeryCategory(it.category ?? "")) continue;
    const name = stripTags(it.title);
    const road = it.roadAddress || null;
    rows.push({
      id: `naver-${createHash("sha1").update(`${name}|${road ?? it.address}`).digest("hex").slice(0, 12)}`,
      name,
      category: (it.category ?? "").split(">").pop()?.trim() || null,
      road_address: road,
      address: it.address || null,
      phone: it.telephone || null,
      // Naver returns WGS84 degrees * 1e7 as integers
      latitude: Number(it.mapy) / 1e7,
      longitude: Number(it.mapx) / 1e7,
      area,
      kakao_place_url: null,
      homepage_url: it.link || null,
      image_url: null,
      image_source_url: null,
      bread_tags: tag ? [tag] : [],
      sources: ["naver"],
      collected_at: new Date().toISOString(),
    });
  }
  return rows;
}

/**
 * Serve a remote image through Naver's thumbnail server at a card-friendly size (~750px wide).
 * Naver-hosted images (*.pstatic.net) go through /common; anything else must use /sunny
 * (/common returns 403 for external hosts).
 */
export const naverResized = (originalUrl: string) => {
  let host = "";
  try { host = new URL(originalUrl).hostname; } catch { /* keep "" */ }
  const path = host.endsWith("pstatic.net") ? "common" : "sunny";
  return `https://search.pstatic.net/${path}/?src=${encodeURIComponent(originalUrl)}&type=w750`;
};

/**
 * Pick a photo of *this* shop from Naver image search, or none.
 *   1. Naver Place photos (host ldb-phinf, title exactly the shop name)
 *   2. Posts whose title contains the full shop name
 * Anything else (e.g. "해브케이크" → posts about "아이해브어드림") is rejected: no photo beats a wrong photo.
 * Tall screenshots (menus, phone captures) and tiny images are skipped.
 */
export async function naverImage(row: Pick<CatalogRow, "name" | "area">) {
  const url = `https://openapi.naver.com/v1/search/image?${new URLSearchParams({
    query: `${row.name} ${row.area}`, display: "20",
  })}`;
  const items: any[] = (await getJson(url, naverHeaders())).items ?? [];
  const name = normName(row.name);

  const scored = items
    .map((it) => {
      const title = normName(it.title ?? "");
      const host = (() => { try { return new URL(it.link).hostname; } catch { return ""; } })();
      const w = Number(it.sizewidth) || 0, h = Number(it.sizeheight) || 0;
      let score = 0;
      if (host === "ldb-phinf.pstatic.net" && title === name) score = 3;
      else if (name.length >= 3 && title.includes(name)) score = 2; // 2-letter names ("본디") only via exact Place photos
      if (w < 400 || h < 300 || h / Math.max(w, 1) > 1.6) score = 0;
      return { it, score };
    })
    .filter((c) => c.score > 0)
    .sort((a, b) => b.score - a.score);

  const best = scored[0]?.it;
  return {
    image_url: best ? naverResized(best.link) : null,
    image_source_url: (best?.link ?? null) as string | null,
  };
}

// ------------------------------------------------------------------ merge
/** Merge `incoming` into `all`, collapsing the same shop seen via different sources/queries. */
export function mergeInto(all: CatalogRow[], incoming: CatalogRow[]) {
  for (const row of incoming) {
    const existing = all.find((r) => r.id === row.id || sameShop(r, row));
    if (!existing) {
      all.push({ ...row, bread_tags: [...row.bread_tags], sources: [...row.sources] });
      continue;
    }
    // Prefer Kakao's id/coords (stable place id); fill gaps from the other source
    if (existing.id.startsWith("naver-") && row.id.startsWith("kakao-")) {
      existing.id = row.id;
      existing.latitude = row.latitude;
      existing.longitude = row.longitude;
    }
    existing.phone ??= row.phone;
    existing.road_address ??= row.road_address;
    existing.address ??= row.address;
    existing.kakao_place_url ??= row.kakao_place_url;
    existing.homepage_url ??= row.homepage_url;
    existing.bread_tags = Array.from(new Set([...existing.bread_tags, ...row.bread_tags]));
    existing.sources = Array.from(new Set([...existing.sources, ...row.sources]));
  }
}

// ------------------------------------------------------------------ db (secret key)
let admin: SupabaseClient | null | undefined;
/** Service client for catalog writes. Returns null when no secret key is configured. */
export function adminDb(): SupabaseClient | null {
  if (admin !== undefined) return admin;
  const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
  admin = secret && process.env.VITE_SUPABASE_URL
    ? createClient(process.env.VITE_SUPABASE_URL, secret, { auth: { persistSession: false } })
    : null;
  return admin;
}
