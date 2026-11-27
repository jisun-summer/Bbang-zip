/**
 * Bakery collector: Kakao Local + Naver Local Search → dedupe → (optional) Naver image → Supabase.
 *
 *   npm run collect                 # collect all areas, upsert to Supabase
 *   npm run collect -- --dry-run    # write scripts/output/bakeries.json instead of the DB
 *   npm run collect -- --areas=망원동,성수동 --no-images
 *
 * Needs in .env: KAKAO_REST_API_KEY, NAVER_SEARCH_CLIENT_ID/SECRET,
 * and for writes VITE_SUPABASE_URL + SUPABASE_SECRET_KEY (or legacy SUPABASE_SERVICE_ROLE_KEY; server-only, never VITE_).
 */
import "dotenv/config";
import { createHash } from "crypto";
import fs from "fs";
import path from "path";
import { createClient } from "@supabase/supabase-js";

// ---------------------------------------------------------------- config
const AREAS = [
  // 서울
  "망원동", "연남동", "합정동", "상수동", "서교동", "연희동", "신촌", "성수동", "서울숲", "한남동",
  "이태원", "해방촌", "용산 삼각지", "후암동", "을지로", "익선동", "서촌", "북촌", "삼청동", "혜화동",
  "성북동", "광화문", "문래동", "여의도", "목동", "마곡", "상암동", "신사동 가로수길", "압구정", "청담동",
  "도산공원", "강남역", "역삼동", "삼성동", "잠실", "송리단길", "방이동", "건대입구", "왕십리", "노원",
  // 수도권
  "판교", "정자동", "일산", "수원 행궁동", "인천 송도", "부천",
  // 지방
  "부산 전포동", "부산 해운대", "부산 광안리", "대구 동성로", "대전 은행동", "광주 동명동",
  "전주 객사", "강릉", "경주 황리단길", "제주시", "서귀포",
];
const KAKAO_QUERIES = ["빵집", "베이커리"];
const NAVER_QUERIES = ["빵집", "베이커리", "소금빵", "크루아상", "베이글"];
const MERGE_DISTANCE_M = 150;

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const WITH_IMAGES = !args.includes("--no-images");
const areaArg = args.find((a) => a.startsWith("--areas="));
const areas = areaArg ? areaArg.slice("--areas=".length).split(",") : AREAS;

const env = (k: string) => {
  const v = process.env[k];
  if (!v) throw new Error(`${k} is not set in .env`);
  return v;
};

// ---------------------------------------------------------------- types
interface BakeryRow {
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
  sources: string[];
  collected_at: string;
}

// ---------------------------------------------------------------- helpers
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const stripTags = (s: string) => s.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").trim();
const normName = (s: string) => stripTags(s).toLowerCase().replace(/[\s()\[\]·.,'’\-_/&]/g, "");
const isBakeryCategory = (c: string) => /베이커리|제과|빵|도넛|베이글/.test(c);

function distanceM(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }) {
  const R = 6371000;
  const dLat = ((b.latitude - a.latitude) * Math.PI) / 180;
  const dLng = ((b.longitude - a.longitude) * Math.PI) / 180;
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((a.latitude * Math.PI) / 180) * Math.cos((b.latitude * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

const sameShop = (a: BakeryRow, b: BakeryRow) => {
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

// ---------------------------------------------------------------- sources
async function fromKakao(area: string): Promise<BakeryRow[]> {
  const key = env("KAKAO_REST_API_KEY");
  const rows: BakeryRow[] = [];
  for (const q of KAKAO_QUERIES) {
    for (let page = 1; page <= 3; page++) {
      const url = `https://dapi.kakao.com/v2/local/search/keyword.json?${new URLSearchParams({
        query: `${area} ${q}`, size: "15", page: String(page),
      })}`;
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
          sources: ["kakao"],
          collected_at: new Date().toISOString(),
        });
      }
      if (data.meta?.is_end) break;
      await sleep(80);
    }
  }
  return rows;
}

async function fromNaver(area: string): Promise<BakeryRow[]> {
  const headers = {
    "X-Naver-Client-Id": env("NAVER_SEARCH_CLIENT_ID"),
    "X-Naver-Client-Secret": env("NAVER_SEARCH_CLIENT_SECRET"),
  };
  const rows: BakeryRow[] = [];
  for (const q of NAVER_QUERIES) {
    const url = `https://openapi.naver.com/v1/search/local.json?${new URLSearchParams({
      query: `${area} ${q}`, display: "5",
    })}`;
    const data = await getJson(url, headers);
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
        sources: ["naver"],
        collected_at: new Date().toISOString(),
      });
    }
    await sleep(120); // Naver: 10 req/s
  }
  return rows;
}

async function naverImage(row: BakeryRow): Promise<Pick<BakeryRow, "image_url" | "image_source_url">> {
  const url = `https://openapi.naver.com/v1/search/image?${new URLSearchParams({
    query: `${row.name} ${row.area}`, display: "1", filter: "medium",
  })}`;
  const data = await getJson(url, {
    "X-Naver-Client-Id": env("NAVER_SEARCH_CLIENT_ID"),
    "X-Naver-Client-Secret": env("NAVER_SEARCH_CLIENT_SECRET"),
  });
  const it = data.items?.[0];
  return { image_url: it?.thumbnail || it?.link || null, image_source_url: it?.link || null };
}

// ---------------------------------------------------------------- merge
function mergeInto(all: BakeryRow[], incoming: BakeryRow[]) {
  for (const row of incoming) {
    const existing = all.find((r) => r.id === row.id || sameShop(r, row));
    if (!existing) {
      all.push(row);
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
    existing.sources = Array.from(new Set([...existing.sources, ...row.sources]));
  }
}

// ---------------------------------------------------------------- main
async function main() {
  const all: BakeryRow[] = [];
  for (const area of areas) {
    try {
      const [kakao, naver] = await Promise.all([fromKakao(area), fromNaver(area)]);
      const before = all.length;
      mergeInto(all, kakao);
      mergeInto(all, naver);
      console.log(`${area.padEnd(12)} kakao ${String(kakao.length).padStart(3)}  naver ${String(naver.length).padStart(2)}  → +${all.length - before} (total ${all.length})`);
    } catch (err) {
      console.error(`${area}: failed —`, (err as Error).message);
    }
  }

  if (WITH_IMAGES) {
    let done = 0;
    for (const row of all) {
      try {
        Object.assign(row, await naverImage(row));
      } catch (err) {
        console.warn(`image failed for ${row.name}:`, (err as Error).message);
      }
      if (++done % 50 === 0) console.log(`images ${done}/${all.length}`);
      await sleep(120);
    }
  }

  const both = all.filter((r) => r.sources.length > 1).length;
  console.log(`\nunique bakeries: ${all.length}  (in both sources: ${both}, with image: ${all.filter((r) => r.image_url).length})`);

  if (DRY_RUN) {
    const out = path.join(process.cwd(), "scripts", "output", "bakeries.json");
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(all, null, 2));
    console.log(`dry run → ${out}`);
    return;
  }

  const secret = process.env.SUPABASE_SECRET_KEY || env("SUPABASE_SERVICE_ROLE_KEY");
  const db = createClient(env("VITE_SUPABASE_URL"), secret, {
    auth: { persistSession: false },
  });
  for (let i = 0; i < all.length; i += 500) {
    const { error } = await db.from("bakeries").upsert(all.slice(i, i + 500));
    if (error) throw error;
  }
  console.log(`upserted ${all.length} rows into public.bakeries`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
