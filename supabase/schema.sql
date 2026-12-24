-- BhashaSetu (भाषासेतु) Supabase PostgreSQL Schema
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. User Profiles
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'Radhe',
  current_cefr_level text not null default 'A1' check (current_cefr_level in ('A1', 'A2', 'B1', 'B2')),
  placement_score integer not null default 0,
  xp integer not null default 0,
  daily_xp integer not null default 0,
  daily_goal_xp integer not null default 30,
  streak integer not null default 1,
  hearts integer not null default 5,
  gems integer not null default 50,
  show_english_gloss boolean not null default true,
  show_ipa boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Adaptive Placement Questions
create table if not exists public.placement_questions (
  id text primary key,
  section text not null check (section in ('grammar', 'reading', 'writing', 'speaking')),
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  prompt_hi text not null,
  passage_en text,
  question_en text,
  options jsonb,
  correct_answer text not null,
  concept_tag text not null,
  explanation_hi text not null
);

-- 3. Placement Diagnostic Attempts
create table if not exists public.placement_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  placed_cefr_level text not null check (placed_cefr_level in ('A1', 'A2', 'B1', 'B2')),
  score integer not null,
  strengths jsonb not null default '[]'::jsonb,
  weak_areas jsonb not null default '[]'::jsonb,
  answers_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- 4. Units (Organized by CEFR A1-B2)
create table if not exists public.units (
  id text primary key,
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  order_index integer not null,
  title_hi text not null,
  title_en text not null,
  subtitle_hi text not null,
  color text not null default 'green'
);

-- 5. Lessons
create table if not exists public.lessons (
  id text primary key,
  unit_id text not null references public.units(id) on delete cascade,
  order_index integer not null,
  title_hi text not null,
  title_en text not null,
  xp_reward integer not null default 20
);

-- 6. Exercises
create table if not exists public.exercises (
  id text primary key,
  lesson_id text not null references public.lessons(id) on delete cascade,
  mode text not null check (mode in ('reading', 'writing', 'speaking', 'quiz')),
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  payload_json jsonb not null
);

-- 7. User Lesson Progress
create table if not exists public.user_progress (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  lesson_id text not null references public.lessons(id) on delete cascade,
  best_accuracy integer not null default 0,
  completed_at timestamptz not null default now(),
  unique (user_id, lesson_id)
);

-- 8. Spaced-Repetition Mistake Bank
create table if not exists public.mistake_bank (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  concept_tag text not null,
  prompt text not null,
  expected_answer text not null,
  user_answer text,
  explanation_hi text not null,
  repetitions integer not null default 0,
  next_review_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (user_id, prompt)
);

-- 9. AI Coach Sessions
create table if not exists public.coach_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  scenario text not null,
  messages_json jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now()
);

-- Row Level Security (RLS)
alter table public.profiles enable row level security;
alter table public.placement_attempts enable row level security;
alter table public.user_progress enable row level security;
alter table public.mistake_bank enable row level security;
alter table public.coach_sessions enable row level security;

create policy "Users can view/edit own profile" on public.profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "Users can view/insert own placement attempts" on public.placement_attempts
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own progress" on public.user_progress
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own mistake_bank" on public.mistake_bank
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage own coach_sessions" on public.coach_sessions
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

-- Public read access for curriculum & placement questions
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.exercises enable row level security;
alter table public.placement_questions enable row level security;

create policy "Public read units" on public.units for select using (true);
create policy "Public read lessons" on public.lessons for select using (true);
create policy "Public read exercises" on public.exercises for select using (true);
create policy "Public read placement_questions" on public.placement_questions for select using (true);
