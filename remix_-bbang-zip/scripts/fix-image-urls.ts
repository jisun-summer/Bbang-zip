/**
 * Rebuild image_url from image_source_url with the current naverResized() rules
 * (no Naver API calls). Use after changing how thumbnails are served.
 *   npx tsx scripts/fix-image-urls.ts
 */
import "dotenv/config";
import { adminDb, naverResized } from "../server/catalog";

async function main() {
  const db = adminDb();
  if (!db) throw new Error("SUPABASE_SECRET_KEY is not set in .env");
  const rows: { id: string; image_url: string; image_source_url: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("bakeries").select("id, image_url, image_source_url")
      .not("image_source_url", "is", null).range(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }
  const changed = rows.filter((r) => naverResized(r.image_source_url) !== r.image_url);
  for (const r of changed) {
    const { error } = await db.from("bakeries").update({ image_url: naverResized(r.image_source_url) }).eq("id", r.id);
    if (error) throw error;
  }
  console.log(`checked ${rows.length}, updated ${changed.length}`);
}

main().catch((e) => { console.error(e); process.exit(1); });
