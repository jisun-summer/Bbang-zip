/**
 * Batch bakery collector: Kakao + Naver local search per area → dedupe → Naver image → Supabase.
 *
 *   npm run collect                       # all areas, upsert to Supabase
 *   npm run collect -- --dry-run          # write scripts/output/bakeries.json instead
 *   npm run collect -- --areas=망원동,성수동 --no-images
 *
 * Besides generic "빵집/베이커리" searches, every area is also searched per bread type
 * ("망원동 소금빵"), and shops returned for that search get the bread type in bread_tags.
 *
 * Needs in .env: KAKAO_REST_API_KEY, NAVER_SEARCH_CLIENT_ID/SECRET,
 * and for writes VITE_SUPABASE_URL + SUPABASE_SECRET_KEY (server-only, never VITE_).
 */
import "dotenv/config";
import fs from "fs";
import path from "path";
import { CATEGORIES_LIST } from "../src/data/categories";
import { adminDb, CatalogRow, kakaoBakeries, mergeInto, naverBakeries, naverImage, sleep } from "../server/catalog";

const AREAS = [
  // 서울
  "망원동", "연남동", "합정동", "상수동", "서교동", "연희동", "신촌", "성수동", "서울숲", "한남동",
  "이태원", "해방촌", "용산 삼각지", "후암동", "을지로", "익선동", "서촌", "북촌", "삼청동", "혜화동",
  "성북동", "광화문", "문래동", "여의도", "목동", "마곡", "상암동", "신사동 가로수길", "압구정", "청담동",
  "도산공원", "강남역", "역삼동", "삼성동", "잠실", "송리단길", "방이동", "건대입구", "왕십리", "노원",
  "방배동", "사당", "서래마을", "반포", "대치동", "신림", "봉천동", "구로", "영등포", "용산",
  // 수도권
  "판교", "정자동", "일산", "수원 행궁동", "인천 송도", "부천", "광교", "평촌", "동탄",
  // 지방
  "부산 전포동", "부산 해운대", "부산 광안리", "대구 동성로", "대전 은행동", "광주 동명동",
  "전주 객사", "강릉", "경주 황리단길", "제주시", "서귀포",
];
const GENERIC_QUERIES = ["빵집", "베이커리"];

const args = process.argv.slice(2);
const DRY_RUN = args.includes("--dry-run");
const WITH_IMAGES = !args.includes("--no-images");
const areaArg = args.find((a) => a.startsWith("--areas="));
const areas = areaArg ? areaArg.slice("--areas=".length).split(",") : AREAS;

async function collectArea(area: string): Promise<CatalogRow[]> {
  const rows: CatalogRow[] = [];
  for (const q of GENERIC_QUERIES) {
    mergeInto(rows, await kakaoBakeries(`${area} ${q}`, area, 3));
    mergeInto(rows, await naverBakeries(`${area} ${q}`, area));
    await sleep(120); // Naver: 10 req/s
  }
  for (const bread of CATEGORIES_LIST) {
    mergeInto(rows, await kakaoBakeries(`${area} ${bread}`, area, 1, bread));
    mergeInto(rows, await naverBakeries(`${area} ${bread}`, area, bread));
    await sleep(120);
  }
  return rows;
}

async function main() {
  const db = DRY_RUN ? null : adminDb();
  if (!DRY_RUN && !db) throw new Error("SUPABASE_SECRET_KEY is not set in .env");

  // Keep images we already found so re-runs don't re-query Naver for them
  const known = new Map<string, Pick<CatalogRow, "image_url" | "image_source_url">>();
  if (db) {
    for (let from = 0; ; from += 1000) {
      const { data, error } = await db.from("bakeries").select("id, image_url, image_source_url").range(from, from + 999);
      if (error) throw error;
      for (const r of data ?? []) if (r.image_url) known.set(r.id, r);
      if (!data || data.length < 1000) break;
    }
  }

  const all: CatalogRow[] = [];
  for (const area of areas) {
    try {
      const before = all.length;
      const rows = await collectArea(area);
      mergeInto(all, rows);
      const tagged = rows.filter((r) => r.bread_tags.length > 0).length;
      console.log(`${area.padEnd(12)} found ${String(rows.length).padStart(3)} (tagged ${String(tagged).padStart(2)})  → +${all.length - before} (total ${all.length})`);
    } catch (err) {
      console.error(`${area}: failed —`, (err as Error).message);
    }
  }

  for (const row of all) Object.assign(row, known.get(row.id) ?? {});
  if (WITH_IMAGES) {
    const missing = all.filter((r) => !r.image_url);
    console.log(`fetching images for ${missing.length} bakeries without one`);
    for (const [i, row] of missing.entries()) {
      try {
        Object.assign(row, await naverImage(row));
      } catch (err) {
        console.warn(`image failed for ${row.name}:`, (err as Error).message);
      }
      if ((i + 1) % 100 === 0) console.log(`images ${i + 1}/${missing.length}`);
      await sleep(120);
    }
  }

  const tagged = all.filter((r) => r.bread_tags.length > 0).length;
  console.log(`\nunique bakeries: ${all.length}  (with bread tags: ${tagged}, with image: ${all.filter((r) => r.image_url).length})`);

  if (!db) {
    const out = path.join(process.cwd(), "scripts", "output", "bakeries.json");
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, JSON.stringify(all, null, 2));
    console.log(`dry run → ${out}`);
    return;
  }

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
