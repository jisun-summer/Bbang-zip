/**
 * Bread "buzz" trends from Naver blog mention counts.
 *
 * Naver DataLab (real search volume) requires a partnership review, so instead we record
 * the Naver blog search `total` for each bread type once a day. Day-over-day differences
 * are new blog posts; comparing weeks gives a rising ranking. The response says which
 * measure it is using so the UI never presents mentions as search volume.
 */
import { Router } from "express";
import { CATEGORIES_LIST } from "../src/data/categories.js";
import { adminDb, sleep } from "./catalog.js";
import { db } from "./supabase.js";
import { BakeryRow, listingScore, toBakery } from "./bakeries.js";

const seoulDate = (d = new Date()) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(d); // YYYY-MM-DD

async function blogTotal(keyword: string): Promise<number> {
  const res = await fetch(
    `https://openapi.naver.com/v1/search/blog.json?${new URLSearchParams({ query: keyword, display: "1" })}`,
    {
      headers: {
        "X-Naver-Client-Id": process.env.NAVER_SEARCH_CLIENT_ID ?? "",
        "X-Naver-Client-Secret": process.env.NAVER_SEARCH_CLIENT_SECRET ?? "",
      },
    }
  );
  if (!res.ok) throw new Error(`Naver blog search ${res.status}: ${(await res.text()).slice(0, 200)}`);
  return Number((await res.json()).total ?? 0);
}

/** Record today's totals once per Seoul calendar day. Safe to call repeatedly. */
export async function takeSnapshotIfMissing() {
  const admin = adminDb();
  if (!admin) return;
  const today = seoulDate();
  const { count } = await admin
    .from("bread_trend_snapshots")
    .select("keyword", { count: "exact", head: true })
    .eq("snapshot_date", today);
  if ((count ?? 0) >= CATEGORIES_LIST.length) return;

  const rows = [];
  for (const keyword of CATEGORIES_LIST) {
    rows.push({ keyword, snapshot_date: today, blog_total: await blogTotal(keyword), captured_at: new Date().toISOString() });
    await sleep(120);
  }
  const { error } = await admin.from("bread_trend_snapshots").upsert(rows);
  if (error) throw error;
  trendCache = null;
  console.log(`[trends] snapshot ${today}: ${rows.map((r) => `${r.keyword} ${r.blog_total}`).join(", ")}`);
}

export function startTrendSnapshots() {
  const run = () => takeSnapshotIfMissing().catch((err) => console.warn("[trends] snapshot failed:", err.message));
  run();
  setInterval(run, 3 * 60 * 60 * 1000); // checks every 3h; writes at most once per day
}

// ------------------------------------------------------------------ ranking
type Mode = "total" | "daily" | "weekly";
interface TrendItem {
  keyword: string;
  total: number;
  newPosts: number | null;   // new blog posts on the latest day
  dailyRate: number | null;  // newPosts / previous total — size-neutral, so "케이크" doesn't always win
  growthPct: number | null;  // last 7 days of new posts vs the 7 days before
}
interface TrendResponse {
  mode: Mode;
  asOf: string;
  items: TrendItem[];
  top: { keyword: string; label: string; bakeries: ReturnType<typeof toBakery>[] } | null;
}

export function rank(history: Map<string, { date: string; total: number }[]>): { mode: Mode; items: TrendItem[] } {
  const days = Math.min(...Array.from(history.values()).map((h) => h.length));
  const items: TrendItem[] = [];
  for (const [keyword, h] of history) {
    // New posts per day; snapshots can skip days (server down), so divide by the date gap
    const dayGap = (a: string, b: string) => Math.max(1, Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000) || 1);
    const deltas = h.slice(1).map((p, i) => Math.max(0, p.total - h[i].total) / dayGap(h[i].date, p.date));
    const last7 = deltas.slice(-7).reduce((a, b) => a + b, 0);
    const prev7 = deltas.slice(-14, -7).reduce((a, b) => a + b, 0);
    const prevTotal = h.length >= 2 ? h[h.length - 2].total : 0;
    const newPosts = deltas.length ? Math.round(deltas[deltas.length - 1]) : null;
    items.push({
      keyword,
      total: h[h.length - 1].total,
      newPosts,
      dailyRate: newPosts !== null && prevTotal > 0 ? newPosts / prevTotal : null,
      growthPct: deltas.length >= 14 && prev7 > 0 ? Math.round((last7 / prev7 - 1) * 100) : null,
    });
  }
  const mode: Mode = days >= 15 ? "weekly" : days >= 2 ? "daily" : "total";
  const key = (i: TrendItem) => (mode === "weekly" ? i.growthPct ?? -Infinity : mode === "daily" ? i.dailyRate ?? 0 : i.total);
  items.sort((a, b) => key(b) - key(a));
  return { mode, items };
}

const fmt = (n: number) => n.toLocaleString("ko-KR");
function label(mode: Mode, i: TrendItem) {
  if (mode === "weekly" && i.growthPct !== null) return `블로그 언급 지난주 대비 ${i.growthPct! >= 0 ? "+" : ""}${i.growthPct}%`;
  if (mode !== "total" && i.newPosts !== null) return `어제 새 블로그 글 ${fmt(i.newPosts ?? 0)}개`;
  return `누적 블로그 글 ${fmt(i.total)}개`;
}

/** A stable-per-day pick so the strip doesn't reshuffle on every visit. */
function dailyPick<T extends { id: string }>(rows: T[], n: number, seed: string): T[] {
  const h = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  return [...rows].sort((a, b) => h(seed + a.id) - h(seed + b.id)).slice(0, n);
}

/** Saves/ratings from real users, keyed by bakery id. */
async function userStats(): Promise<Map<string, number>> {
  const { data } = await db.rpc("bakery_stats");
  return new Map((data ?? []).map((r: any) => [r.bakery_id, Number(r.save_count) + Number(r.rating_count)]));
}

/**
 * Showcase for the trend strip: complete, well-known listings first (listingScore + user
 * activity). Rotates daily among the top 24 so the strip stays fresh, then shows them best-first.
 */
function pickShowcase(rows: BakeryRow[], stats: Map<string, number>): BakeryRow[] {
  const score = (r: BakeryRow) => listingScore(r) + 2 * (stats.get(r.id) ?? 0);
  const top = [...rows].sort((a, b) => score(b) - score(a)).slice(0, 24);
  return dailyPick(top, 8, seoulDate()).sort((a, b) => score(b) - score(a));
}

async function buildTrends(): Promise<TrendResponse | null> {
  const since = seoulDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000));
  const { data, error } = await db
    .from("bread_trend_snapshots")
    .select("keyword, snapshot_date, blog_total")
    .gte("snapshot_date", since)
    .order("snapshot_date");
  if (error) throw error;
  if (!data?.length) return null;

  const history = new Map<string, { date: string; total: number }[]>();
  for (const r of data) {
    if (!history.has(r.keyword)) history.set(r.keyword, []);
    history.get(r.keyword)!.push({ date: r.snapshot_date, total: Number(r.blog_total) });
  }
  const { mode, items } = rank(history);
  const lead = items[0];

  const { data: shops } = await db
    .from("bakeries")
    .select("id, name, category, road_address, address, phone, latitude, longitude, area, kakao_place_url, homepage_url, image_url, image_source_url, bread_tags, sources")
    .contains("bread_tags", [lead.keyword])
    .not("image_url", "is", null)
    .limit(200);

  return {
    mode,
    asOf: data[data.length - 1].snapshot_date,
    items,
    top: {
      keyword: lead.keyword,
      label: label(mode, lead),
      bakeries: pickShowcase((shops ?? []) as BakeryRow[], await userStats()).map(toBakery),
    },
  };
}

let trendCache: { value: TrendResponse | null; expiresAt: number } | null = null;

export const trendsRouter = Router();

// GET /api/trends → ranking of bread types by blog buzz + bakeries for the leader
trendsRouter.get("/", async (_req, res) => {
  try {
    if (!trendCache || trendCache.expiresAt < Date.now()) {
      trendCache = { value: await buildTrends(), expiresAt: Date.now() + 30 * 60 * 1000 };
    }
    if (!trendCache.value) return res.status(204).end();
    res.set("Cache-Control", "public, s-maxage=1800, stale-while-revalidate=86400");
    res.json(trendCache.value);
  } catch (err) {
    console.error("GET /api/trends failed:", err);
    res.status(500).json({ error: "트렌드를 불러오지 못했습니다." });
  }
});
