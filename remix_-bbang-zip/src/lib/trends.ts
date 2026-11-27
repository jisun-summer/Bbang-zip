import type { Bakery } from "../types";

/** Leading bread type by Naver blog buzz (see server/trends.ts) and bakeries tagged with it. */
export interface BreadTrend {
  keyword: string;
  label: string; // e.g. "어제 새 블로그 글 1,234개" — always a blog-mention measure, never search volume
  bakeries: Bakery[];
}

export async function fetchBreadTrend(): Promise<BreadTrend | null> {
  const res = await fetch("/api/trends");
  if (!res.ok || res.status === 204) return null;
  const data = await res.json();
  return data.top ?? null;
}
