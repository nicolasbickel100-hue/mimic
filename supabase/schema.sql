-- Mimic database schema
-- Paste into Supabase's SQL editor and click "Run"

-- Pre-generated target images and their original prompts
create table if not exists puzzles (
  id uuid primary key default gen_random_uuid(),
  image_url text not null,
  original_prompt text not null,
  target_embedding jsonb,          -- 1536-dim float array from text-embedding-3-small
  difficulty int default 1,         -- 1 easy, 2 medium, 3 hard
  category text,
  created_at timestamptz default now()
);

-- Which puzzle is today's daily
create table if not exists daily_puzzles (
  date date primary key,
  puzzle_id uuid not null references puzzles(id)
);

-- Anonymous users (auto-created on first visit, handle is a nickname they set)
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  handle text,
  pro boolean default false,
  stripe_customer_id text,
  created_at timestamptz default now()
);

-- A single prompt attempt (daily or duel)
create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references users(id) on delete set null,
  puzzle_id uuid not null references puzzles(id),
  prompt text not null,
  score float not null,                  -- 0-100
  generated_image_url text,               -- filled at reveal for winners
  duel_id uuid,                           -- null if daily
  created_at timestamptz default now()
);

-- 1v1 / multiplayer rooms
create table if not exists duels (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,              -- 6-char join code
  puzzle_id uuid not null references puzzles(id),
  status text default 'waiting',          -- waiting | active | complete
  ends_at timestamptz,
  max_players int default 2,
  created_at timestamptz default now()
);

-- Membership in a duel
create table if not exists duel_players (
  duel_id uuid references duels(id) on delete cascade,
  user_id uuid references users(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (duel_id, user_id)
);

-- Indexes for speed
create index if not exists idx_submissions_puzzle on submissions(puzzle_id);
create index if not exists idx_submissions_user on submissions(user_id);
create index if not exists idx_submissions_duel on submissions(duel_id);
create index if not exists idx_daily_date on daily_puzzles(date);
create index if not exists idx_duels_code on duels(code);

-- Realtime: enable for duels and submissions so the 1v1 mode can sync live
alter publication supabase_realtime add table duels;
alter publication supabase_realtime add table submissions;
alter publication supabase_realtime add table duel_players;

-- Basic RLS (open for MVP since users are anonymous; tighten later)
alter table puzzles enable row level security;
alter table daily_puzzles enable row level security;
alter table users enable row level security;
alter table submissions enable row level security;
alter table duels enable row level security;
alter table duel_players enable row level security;

create policy "public read puzzles" on puzzles for select using (true);
create policy "public read daily" on daily_puzzles for select using (true);
create policy "public read users" on users for select using (true);
create policy "public insert users" on users for insert with check (true);
create policy "public update own user" on users for update using (true);
create policy "public read submissions" on submissions for select using (true);
create policy "public insert submissions" on submissions for insert with check (true);
create policy "public update submissions" on submissions for update using (true);
create policy "public read duels" on duels for select using (true);
create policy "public insert duels" on duels for insert with check (true);
create policy "public update duels" on duels for update using (true);
create policy "public read duel_players" on duel_players for select using (true);
create policy "public insert duel_players" on duel_players for insert with check (true);
