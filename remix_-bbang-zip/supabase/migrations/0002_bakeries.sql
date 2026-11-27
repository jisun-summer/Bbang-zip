-- Bakery catalog collected from Kakao Local + Naver Local Search by scripts/collect-bakeries.ts
-- Anyone can read; only the collector (service role key, bypasses RLS) can write.

create extension if not exists pg_trgm;

create table public.bakeries (
  id text primary key,                 -- "kakao-<place id>" or "naver-<hash>"
  name text not null,
  category text,                       -- e.g. "제과,베이커리"
  road_address text,
  address text,
  phone text,
  latitude double precision not null,
  longitude double precision not null,
  area text,                           -- collection area label, e.g. "망원동"
  kakao_place_url text,
  homepage_url text,                   -- from Naver (often Instagram)
  image_url text,                      -- thumbnail from Naver image search
  image_source_url text,               -- page the image came from (attribution)
  sources text[] not null default '{}',-- {'kakao','naver'}
  collected_at timestamptz not null default now()
);

create index bakeries_location_idx on public.bakeries (latitude, longitude);
create index bakeries_name_trgm_idx on public.bakeries using gin (name gin_trgm_ops);
create index bakeries_address_trgm_idx on public.bakeries using gin (road_address gin_trgm_ops);

alter table public.bakeries enable row level security;

create policy "bakeries: read all" on public.bakeries for select using (true);
