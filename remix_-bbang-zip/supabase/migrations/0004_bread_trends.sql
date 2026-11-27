-- Daily snapshot of how many Naver blog posts mention each bread type.
-- The difference between consecutive days = new posts that day; comparing weeks gives
-- a "rising" ranking. Written by the server (secret key), readable by anyone.
create table if not exists public.bread_trend_snapshots (
  keyword text not null,
  snapshot_date date not null,           -- Asia/Seoul calendar date
  blog_total bigint not null,            -- Naver blog search `total` for the keyword
  captured_at timestamptz not null default now(),
  primary key (keyword, snapshot_date)
);

alter table public.bread_trend_snapshots enable row level security;

create policy "bread_trend_snapshots: read all" on public.bread_trend_snapshots
  for select using (true);
