import { Router } from "express";
import { waitUntil } from "@vercel/functions";
import type { Bakery } from "../src/types.js";
import { db } from "./supabase.js";
import { CATEGORIES_LIST } from "../src/data/categories.js";
import { adminDb, CatalogRow, kakaoBakeries, mergeInto, naverImage, resolvePlace, sleep } from "./catalog.js";
import { isRoadQuery, jibunPattern, normalizeQuery, placeStem } from "../src/lib/placeMatch.js";

export interface BakeryRow {
  id: string;
  name: string;
  category: string | null;
  road_address: string | null;
  address: string | null;
  phone: string | null;
  latitude: number;
  longitude: number;
  area: string | null;
  kakao_place_url: string | null;
  homepage_url: string | null;
  image_url: string | null;
  image_source_url: string | null;
  bread_tags: string[] | null;
  sources: string[] | null;
}

const FRANCHISES = /파리바게뜨|뚜레쥬르|던킨|크리스피크림|브레댄코|삼립|아티제|폴바셋|스타벅스/;

/**
 * How complete and how "known" a listing is, from evidence we actually have:
 * a Naver Place photo, appearing in Naver's popularity-ranked top results, contact info,
 * and being returned for several bread-type searches. Big franchises rank lower so
 * independent bakeries surface. User saves/ratings are added on the client.
 */
export function listingScore(row: BakeryRow): number {
  let score = 0;
  if (row.image_url) score += row.image_source_url?.includes("ldb-phinf.pstatic.net") ? 3 : 1;
  if (row.sources?.includes("naver")) score += 2;
  if (row.phone) score += 1;
  if (row.homepage_url) score += 1;
  score += Math.min(2, (row.bread_tags?.length ?? 0) * 0.5);
  if (FRANCHISES.test(row.name)) score -= 2;
  return score;
}

export function toBakery(row: BakeryRow): Bakery {
  const address = row.road_address || row.address || "";
  // Bread types from search provenance (collector) plus what the shop name itself says
  const tags = Array.from(new Set([
    ...(row.bread_tags ?? []),
    ...CATEGORIES_LIST.filter((k) => row.name.includes(k)),
  ]));
  return {
    id: row.id,
    name: row.name,
    description: row.category ?? "베이커리",
    latitude: row.latitude,
    longitude: row.longitude,
    address,
    jibunAddress: row.address ?? undefined,
    phone: row.phone ?? "",
    // Real values come from user ratings/bookmarks (merged on the client from bakery_stats)
    rating: 0,
    ratingCount: 0,
    bookmarkCount: 0,
    categories: tags.length > 0 ? tags : ["베이커리"],
    representativeMenu: [],
    image: row.image_url ?? "",
    imageSourceUrl: row.image_source_url ?? undefined,
    kakaoPlaceUrl: row.kakao_place_url ?? undefined,
    homepageUrl: row.homepage_url ?? undefined,
    area: row.area ?? undefined,
    score: listingScore(row),
  };
}

const COLUMNS =
  "id, name, category, road_address, address, phone, latitude, longitude, area, kakao_place_url, homepage_url, image_url, image_source_url, bread_tags, sources";


/**
 * Search by bakery name, collection area, or neighbourhood. Neighbourhoods are matched as
 * whole words in the jibun address (see src/lib/placeMatch.ts), roads only for road queries.
 */
export async function searchBakeries(query: string, limit = 50): Promise<BakeryRow[]> {
  const q = normalizeQuery(query);
  const stem = placeStem(query);
  if (!q || !stem) return [];
  const filters = [
    `name.ilike.%${q}%`,
    `area.ilike.%${stem}%`,
    `address.match."${jibunPattern(query)}"`,
  ];
  if (isRoadQuery(query)) filters.push(`road_address.ilike.%${q}%`);
  const { data, error } = await db.from("bakeries").select(COLUMNS).or(filters.join(",")).limit(limit);
  if (error) throw error;
  return data ?? [];
}

export async function getBakeriesByIds(ids: string[]): Promise<BakeryRow[]> {
  if (ids.length === 0) return [];
  const { data, error } = await db.from("bakeries").select(COLUMNS).in("id", ids);
  if (error) throw error;
  return data ?? [];
}

// The catalog only changes when the collector runs, so cache the full list briefly.
const CATALOG_TTL_MS = 10 * 60 * 1000;
let catalogCache: { rows: BakeryRow[]; expiresAt: number } | null = null;

async function listAllBakeriesCached(): Promise<BakeryRow[]> {
  if (catalogCache && catalogCache.expiresAt > Date.now()) return catalogCache.rows;
  const rows = await listAllBakeries();
  catalogCache = { rows, expiresAt: Date.now() + CATALOG_TTL_MS };
  return rows;
}

async function listAllBakeries(): Promise<BakeryRow[]> {
  // PostgREST caps a single response at 1000 rows; page through the catalog
  const rows: BakeryRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("bakeries")
      .select(COLUMNS)
      .order("id")
      .range(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) return rows;
  }
}

// ------------------------------------------------------------------ on-demand fill
// When a neighbourhood has few bakeries in the catalog, fetch it from Kakao once,
// store it, and serve it from the DB from then on.
const FILL_MIN_RESULTS = 10;
const FILL_REFRESH_MS = 30 * 24 * 60 * 60 * 1000;
const FILL_BUDGET = { max: 30, windowMs: 10 * 60 * 1000 }; // global cap on Kakao calls from search
let fillWindow = { count: 0, resetAt: 0 };
const inFlight = new Map<string, Promise<number>>();

async function attachImages(rows: CatalogRow[]) {
  const admin = adminDb();
  if (!admin) return;
  for (const row of rows) {
    try {
      const img = await naverImage(row);
      if (img.image_url) {
        await admin.from("bakeries").update(img).eq("id", row.id).is("image_url", null);
      }
    } catch (err) {
      console.warn(`image fill failed for ${row.name}:`, (err as Error).message);
    }
    await sleep(150);
  }
  catalogCache = null;
}

async function fillFromKakao(query: string): Promise<number> {
  const admin = adminDb();
  const key = normalizeQuery(query);
  if (!admin || !/^[\p{L}\p{N} ]{2,20}$/u.test(key)) return 0;

  const { data: seen } = await admin.from("catalog_queries").select("fetched_at").eq("query", key).maybeSingle();
  if (seen && Date.now() - new Date(seen.fetched_at).getTime() < FILL_REFRESH_MS) return 0;

  const now = Date.now();
  if (fillWindow.resetAt <= now) fillWindow = { count: 0, resetAt: now + FILL_BUDGET.windowMs };
  if (++fillWindow.count > FILL_BUDGET.max) return 0;

  // Only neighbourhoods / stations / landmarks — a bakery-name search resolves to null
  const near = await resolvePlace(key);
  const rows: CatalogRow[] = [];
  if (near) {
    mergeInto(rows, await kakaoBakeries("빵집", key, 3, undefined, near));
    mergeInto(rows, await kakaoBakeries("베이커리", key, 1, undefined, near));
  }
  if (rows.length > 0) {
    // ignoreDuplicates: never overwrite richer rows the batch collector already wrote
    const { error } = await admin.from("bakeries").upsert(rows, { onConflict: "id", ignoreDuplicates: true });
    if (error) throw error;
    catalogCache = null;
    // Thumbnails arrive in the background; waitUntil keeps a Vercel Function alive until done
    waitUntil(attachImages(rows));
  }
  await admin.from("catalog_queries").upsert({ query: key, result_count: rows.length, fetched_at: new Date().toISOString() });
  console.log(`[catalog] filled "${key}" from Kakao: ${rows.length} bakeries`);
  return rows.length;
}

async function searchWithFill(query: string): Promise<BakeryRow[]> {
  const rows = await searchBakeries(query, 200);
  if (rows.length >= FILL_MIN_RESULTS) return rows;
  try {
    const key = normalizeQuery(query);
    if (!inFlight.has(key)) inFlight.set(key, fillFromKakao(query).finally(() => inFlight.delete(key)));
    const added = await inFlight.get(key)!;
    return added > 0 ? await searchBakeries(query, 200) : rows;
  } catch (err) {
    console.warn(`[catalog] on-demand fill failed for "${query}":`, err);
    return rows;
  }
}

export const bakeriesRouter = Router();

// GET /api/bakeries          → whole catalog
// GET /api/bakeries?search=… → matches on name / address / area (fills sparse areas from Kakao)
bakeriesRouter.get("/", async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : "";
    const rows = search ? await searchWithFill(search) : await listAllBakeriesCached();
    // Let Vercel's CDN serve repeat requests; the catalog only changes when collected/filled
    res.set("Cache-Control", search
      ? "public, s-maxage=300, stale-while-revalidate=3600"
      : "public, s-maxage=600, stale-while-revalidate=86400");
    res.json(rows.map(toBakery));
  } catch (err) {
    console.error("GET /api/bakeries failed:", err);
    res.status(500).json({ error: "빵집 목록을 불러오지 못했습니다." });
  }
});

bakeriesRouter.get("/:id", async (req, res) => {
  try {
    const [row] = await getBakeriesByIds([req.params.id]);
    if (!row) return res.status(404).json({ error: "베이커리를 찾을 수 없습니다." });
    res.json(toBakery(row));
  } catch (err) {
    console.error("GET /api/bakeries/:id failed:", err);
    res.status(500).json({ error: "빵집 정보를 불러오지 못했습니다." });
  }
});
