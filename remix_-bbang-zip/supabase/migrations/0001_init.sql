-- Bbang Zip initial schema: profiles, bookmarks, ratings, AI sessions, community
-- Every table is protected by Row Level Security (RLS).

-- ============================================================
-- Profiles (1:1 with auth.users)
-- ============================================================
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text not null,
  email text,
  preferred_bread text[] not null default '{}',
  custom_lists jsonb not null default '[]'::jsonb,
  profile_image text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles: insert own" on public.profiles
  for insert with check (auth.uid() = id);
create policy "profiles: update own" on public.profiles
  for update using (auth.uid() = id) with check (auth.uid() = id);

-- Auto-create a profile row whenever a user signs up (email or Google)
create function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id, nickname, email, preferred_bread)
  values (
    new.id,
    coalesce(
      new.raw_user_meta_data ->> 'nickname',
      new.raw_user_meta_data ->> 'full_name',
      split_part(new.email, '@', 1),
      '단골손님'
    ),
    new.email,
    coalesce(
      array(select jsonb_array_elements_text(new.raw_user_meta_data -> 'preferredBread')),
      '{}'
    )
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================
-- Bookmarks (찜) & Ratings (별점)
-- ============================================================
create table public.bookmarks (
  user_id uuid not null references auth.users (id) on delete cascade,
  bakery_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, bakery_id)
);

alter table public.bookmarks enable row level security;

create policy "bookmarks: read own" on public.bookmarks
  for select using (auth.uid() = user_id);
create policy "bookmarks: insert own" on public.bookmarks
  for insert with check (auth.uid() = user_id);
create policy "bookmarks: delete own" on public.bookmarks
  for delete using (auth.uid() = user_id);

create table public.ratings (
  user_id uuid not null references auth.users (id) on delete cascade,
  bakery_id text not null,
  rating smallint not null check (rating between 1 and 5),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, bakery_id)
);

alter table public.ratings enable row level security;

create policy "ratings: read own" on public.ratings
  for select using (auth.uid() = user_id);
create policy "ratings: insert own" on public.ratings
  for insert with check (auth.uid() = user_id);
create policy "ratings: update own" on public.ratings
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Public aggregate stats per bakery (no user ids exposed)
create function public.bakery_stats()
returns table (bakery_id text, rating_sum bigint, rating_count bigint, save_count bigint)
language sql
stable
security definer set search_path = ''
as $$
  with r as (
    select bakery_id, sum(rating)::bigint as rating_sum, count(*)::bigint as rating_count
    from public.ratings group by bakery_id
  ),
  b as (
    select bakery_id, count(*)::bigint as save_count
    from public.bookmarks group by bakery_id
  )
  select coalesce(r.bakery_id, b.bakery_id),
         coalesce(r.rating_sum, 0),
         coalesce(r.rating_count, 0),
         coalesce(b.save_count, 0)
  from r full outer join b on r.bakery_id = b.bakery_id;
$$;

grant execute on function public.bakery_stats() to anon, authenticated;

-- ============================================================
-- AI chat / course history
-- ============================================================
create table public.chat_sessions (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  title text not null,
  messages jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.course_sessions (
  id text primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  theme text not null,
  course jsonb not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.chat_sessions enable row level security;
alter table public.course_sessions enable row level security;

create policy "chat_sessions: all own" on public.chat_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "course_sessions: all own" on public.course_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- ============================================================
-- Community (posts, likes, comments) — anyone can read, members write
-- ============================================================
create table public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_nickname text not null,
  category text not null check (category in ('빵수다', '빵메이트')),
  title text not null check (char_length(title) between 1 and 100),
  content text not null check (char_length(content) between 1 and 2000),
  created_at timestamptz not null default now()
);

create table public.post_likes (
  post_id uuid not null references public.posts (id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  primary key (post_id, user_id)
);

create table public.comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts (id) on delete cascade,
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  author_nickname text not null,
  content text not null check (char_length(content) between 1 and 500),
  created_at timestamptz not null default now()
);

create index comments_post_id_idx on public.comments (post_id);

alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.comments enable row level security;

create policy "posts: read all" on public.posts for select using (true);
create policy "posts: insert own" on public.posts for insert with check (auth.uid() = author_id);
create policy "posts: delete own" on public.posts for delete using (auth.uid() = author_id);

create policy "post_likes: read all" on public.post_likes for select using (true);
create policy "post_likes: insert own" on public.post_likes for insert with check (auth.uid() = user_id);
create policy "post_likes: delete own" on public.post_likes for delete using (auth.uid() = user_id);

create policy "comments: read all" on public.comments for select using (true);
create policy "comments: insert own" on public.comments for insert with check (auth.uid() = author_id);
create policy "comments: delete own" on public.comments for delete using (auth.uid() = author_id);

-- ============================================================
-- Account deletion (회원 탈퇴): removes auth user; all rows cascade
-- ============================================================
create function public.delete_my_account()
returns void
language sql
security definer set search_path = ''
as $$
  delete from auth.users where id = auth.uid();
$$;

revoke execute on function public.delete_my_account() from anon, public;
grant execute on function public.delete_my_account() to authenticated;
