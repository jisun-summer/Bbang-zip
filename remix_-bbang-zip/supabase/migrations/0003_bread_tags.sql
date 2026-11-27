-- Bread types a bakery is known for, derived from which searches returned it
-- (e.g. a shop returned for "망원동 소금빵" gets '소금빵').
alter table public.bakeries
  add column if not exists bread_tags text[] not null default '{}';

create index if not exists bakeries_bread_tags_idx on public.bakeries using gin (bread_tags);

-- Search queries the server already filled on demand from Kakao, so the same
-- neighbourhood is not re-fetched on every search.
create table if not exists public.catalog_queries (
  query text primary key,
  result_count int not null,
  fetched_at timestamptz not null default now()
);

alter table public.catalog_queries enable row level security;
-- no policies: only the server (secret key) reads/writes this table
