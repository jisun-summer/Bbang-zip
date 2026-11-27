/**
 * Re-match every bakery's photo with the current rules in server/catalog.ts#naverImage
 * (shop-specific photos only, ~750px). Clears photos that no longer qualify.
 *
 *   npm run refresh-images                 # all bakeries
 *   npm run refresh-images -- --limit=50   # first N (for a quick check)
 */
import "dotenv/config";
import { adminDb, naverImage, sleep } from "../server/catalog";

const limitArg = process.argv.find((a) => a.startsWith("--limit="));
const LIMIT = limitArg ? Number(limitArg.slice("--limit=".length)) : Infinity;

async function main() {
  const db = adminDb();
  if (!db) throw new Error("SUPABASE_SECRET_KEY is not set in .env");

  const rows: { id: string; name: string; area: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("bakeries").select("id, name, area").order("id").range(from, from + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }

  let found = 0, cleared = 0, failed = 0;
  for (const [i, row] of rows.slice(0, LIMIT).entries()) {
    try {
      const img = await naverImage({ name: row.name, area: row.area ?? "" });
      const { error } = await db.from("bakeries").update(img).eq("id", row.id);
      if (error) throw error;
      img.image_url ? found++ : cleared++;
    } catch (err) {
      failed++;
      console.warn(`${row.name}: ${(err as Error).message}`);
    }
    if ((i + 1) % 200 === 0) console.log(`${i + 1}/${Math.min(rows.length, LIMIT)}  photo ${found} · none ${cleared} · failed ${failed}`);
    await sleep(110); // Naver: 10 req/s
  }
  console.log(`done: photo ${found} · none ${cleared} · failed ${failed}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
