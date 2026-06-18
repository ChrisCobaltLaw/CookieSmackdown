-- Cookie Contest Scoring App
-- Run this in Supabase SQL Editor.

create table if not exists contests (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  is_open boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists cookies (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references contests(id) on delete cascade,
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists judges (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references contests(id) on delete cascade,
  judge_name text,
  created_at timestamptz not null default now()
);

create table if not exists scores (
  id uuid primary key default gen_random_uuid(),
  contest_id uuid not null references contests(id) on delete cascade,
  judge_id uuid not null references judges(id) on delete cascade,
  cookie_id uuid not null references cookies(id) on delete cascade,
  originality integer not null check (originality between 1 and 7),
  taste integer not null check (taste between 1 and 5),
  uniformity integer not null check (uniformity between 1 and 5),
  texture integer not null check (texture between 1 and 5),
  total_score integer generated always as (originality + taste + uniformity + texture) stored,
  created_at timestamptz not null default now(),
  unique (judge_id, cookie_id)
);

-- This informal app allows public reads/writes through the anonymous key.
-- Use it only for low-stakes contests where anyone with the link can vote.
alter table contests enable row level security;
alter table cookies enable row level security;
alter table judges enable row level security;
alter table scores enable row level security;

drop policy if exists "public read contests" on contests;
create policy "public read contests" on contests for select using (true);

drop policy if exists "public insert contests" on contests;
create policy "public insert contests" on contests for insert with check (true);

drop policy if exists "public update contests" on contests;
create policy "public update contests" on contests for update using (true) with check (true);

drop policy if exists "public read cookies" on cookies;
create policy "public read cookies" on cookies for select using (true);

drop policy if exists "public insert cookies" on cookies;
create policy "public insert cookies" on cookies for insert with check (true);

drop policy if exists "public delete cookies" on cookies;
create policy "public delete cookies" on cookies for delete using (true);

drop policy if exists "public read judges" on judges;
create policy "public read judges" on judges for select using (true);

drop policy if exists "public insert judges" on judges;
create policy "public insert judges" on judges for insert with check (true);

drop policy if exists "public read scores" on scores;
create policy "public read scores" on scores for select using (true);

drop policy if exists "public insert scores" on scores;
create policy "public insert scores" on scores for insert with check (true);
