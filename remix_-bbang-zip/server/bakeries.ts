import { Router } from "express";
import type { Bakery } from "../src/types";
import { db } from "./supabase";

import { CATEGORIES_LIST } from "../src/data/categories";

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
}

export function toBakery(row: BakeryRow): Bakery {
  const address = row.road_address || row.address || "";
  const tags = CATEGORIES_LIST.filter((k) => row.name.includes(k));
  return {
    id: row.id,
    name: row.name,
    description: row.category ?? "베이커리",
    latitude: row.latitude,
    longitude: row.longitude,
    address,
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
    naverMapUrl: `https://map.naver.com/p/search/${encodeURIComponent(`${row.name} ${address}`.trim())}`,
    area: row.area ?? undefined,
  };
}

const COLUMNS =
  "id, name, category, road_address, address, phone, latitude, longitude, area, kakao_place_url, homepage_url, image_url, image_source_url";

// Escape characters that have meaning inside a PostgREST or() filter / ilike pattern
const sanitize = (s: string) => s.replace(/[%_,()*\\]/g, " ").trim();

/** Free-text search over name, address and collection area. */
export async function searchBakeries(query: string, limit = 50): Promise<BakeryRow[]> {
  const q = sanitize(query);
  if (!q) return [];
  const { data, error } = await db
    .from("bakeries")
    .select(COLUMNS)
    .or(`name.ilike.%${q}%,road_address.ilike.%${q}%,address.ilike.%${q}%,area.ilike.%${q}%`)
    .limit(limit);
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

export const bakeriesRouter = Router();

// GET /api/bakeries          → whole catalog
// GET /api/bakeries?search=… → matches on name / address / area
bakeriesRouter.get("/", async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search : "";
    const rows = search ? await searchBakeries(search, 200) : await listAllBakeriesCached();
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
