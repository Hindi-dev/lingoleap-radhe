-- Additive, Non-Destructive Upgrade Migration for BhashaSetu
-- Preserves all existing tables, columns, routes, and data.

-- 1. Ensure newspaper_vocabulary table exists
create table if not exists public.newspaper_vocabulary (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  word text not null,
  english_meaning text not null,
  hindi_meaning text not null,
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  created_at timestamptz not null default now(),
  unique (word, category)
);

alter table public.newspaper_vocabulary enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'newspaper_vocabulary' and policyname = 'Public read newspaper_vocabulary'
  ) then
    create policy "Public read newspaper_vocabulary" on public.newspaper_vocabulary for select using (true);
  end if;
end $$;

-- 2. Add mistake_tag to tutor_turns non-destructively
alter table public.tutor_turns
  add column if not exists mistake_tag text not null default 'none';

-- 3. Ensure profiles has daily_reminder_enabled (idempotent)
alter table public.profiles
  add column if not exists daily_reminder_enabled boolean not null default false;

-- 4. Seed sample newspaper vocabulary rows (full 500-word bank is also bundled in src/data/newspaperVocab500.ts)
insert into public.newspaper_vocabulary (category, word, english_meaning, hindi_meaning, cefr_level) values
  ('Civic & Governance', 'initiative', 'a new plan or action to solve a problem', 'पहल / नई योजना', 'B1'),
  ('Economy & Business', 'surge', 'a sudden large increase', 'अचानक तेज़ वृद्धि', 'B1'),
  ('Daily & Urban Life', 'commute', 'regular travel between home and work', 'रोज़ का आना-जाना', 'A2'),
  ('Workplace & Career', 'collaborate', 'to work together with others', 'मिलकर काम करना', 'B1'),
  ('Science & Tech', 'resilient', 'able to recover quickly from difficulties', 'लचीला / जल्दी संभलने वाला', 'B2')
on conflict (word, category) do nothing;
