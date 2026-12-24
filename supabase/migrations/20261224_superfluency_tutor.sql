-- Additive Migration: Supernova-style AI Tutoring, SuperFluency 5-Step Loop & Spaced Repetition
-- Non-destructive: uses CREATE TABLE IF NOT EXISTS and ADD COLUMN IF NOT EXISTS

-- 1. Optional Daily Practice Reminder preference on profiles
alter table public.profiles
  add column if not exists daily_reminder_enabled boolean not null default false;

-- 2. Grammar Rules table linked to existing units (A1-B2)
create table if not exists public.grammar_rules (
  id text primary key,
  unit_id text not null,
  cefr_level text not null check (cefr_level in ('A1', 'A2', 'B1', 'B2')),
  title text not null,
  pattern_formula text not null,
  hindi_explanation text not null,
  example_en text not null,
  example_hi text not null
);

-- 3. User Rule Mastery (Ebbinghaus Spaced Repetition)
create table if not exists public.user_rule_mastery (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  rule_id text not null references public.grammar_rules(id) on delete cascade,
  current_step int not null default 1,
  repetition_stage int not null default 0,
  next_review_at timestamptz not null default now(),
  last_score numeric(5,2) not null default 0,
  updated_at timestamptz not null default now(),
  unique (user_id, rule_id)
);

-- 4. 24/7 AI Tutor Turns Log
create table if not exists public.tutor_turns (
  id uuid primary key default gen_random_uuid(),
  session_id text not null,
  user_id uuid references auth.users(id) on delete cascade,
  user_transcript text not null,
  ai_reply text not null,
  hindi_correction text,
  target_rule_used boolean not null default false,
  created_at timestamptz not null default now()
);

-- RLS Policies
alter table public.grammar_rules enable row level security;
alter table public.user_rule_mastery enable row level security;
alter table public.tutor_turns enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies where tablename = 'grammar_rules' and policyname = 'Public read grammar_rules'
  ) then
    create policy "Public read grammar_rules" on public.grammar_rules for select using (true);
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'user_rule_mastery' and policyname = 'Users manage own rule mastery'
  ) then
    create policy "Users manage own rule mastery" on public.user_rule_mastery
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;

  if not exists (
    select 1 from pg_policies where tablename = 'tutor_turns' and policyname = 'Users manage own tutor turns'
  ) then
    create policy "Users manage own tutor turns" on public.tutor_turns
      for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
  end if;
end $$;

-- Seed 8 Starter Grammar Rules across A1-B2 units
insert into public.grammar_rules (id, unit_id, cefr_level, title, pattern_formula, hindi_explanation, example_en, example_hi) values
  ('rule-a1-tobe', 'unit-1', 'A1', 'Present "To Be" (Is / Am / Are)', '[Subject] + [am / is / are] + [Noun / Adjective]', '"I" के साथ "am", एकवचन (He/She/It) के साथ "is" और बहुवचन (We/You/They) के साथ "are" लगता है।', 'I am happy today.', 'मैं आज खुश हूँ।'),
  ('rule-a1-can', 'unit-2', 'A1', 'Polite Requests with "Can / Could"', '[Can / Could] + [I / You] + [Base Verb]?', 'विनम्र अनुरोध करने के लिए "Can I..." या और भी सभ्य "Could you..." का प्रयोग करें।', 'Could you please pass the water?', 'क्या आप कृपया पानी दे सकते हैं?'),
  ('rule-a2-past', 'unit-3', 'A2', 'Past Simple (Yesterday / Ago)', '[Subject] + [Verb-2 / Past Form] + [Object]', 'बीते हुए समय की बात बताने के लिए क्रिया का दूसरा रूप (V2, जैसे went, watched) लगता है।', 'Yesterday, I went to the market.', 'कल मैं बाज़ार गया था।'),
  ('rule-a2-future', 'unit-3', 'A2', 'Future Plans with "Will"', '[Subject] + [will] + [Base Verb]', 'आने वाले समय की योजना या वादे के लिए "will" के साथ क्रिया का पहला रूप (V1) लगता है।', 'I will call you tomorrow.', 'मैं तुम्हें कल कॉल करूँगा।'),
  ('rule-a2-modals', 'unit-4-grammar', 'A2', 'Giving Advice with "Should"', '[Subject] + [should] + [Base Verb]', 'किसी को सही सलाह ("चाहिए") देने के लिए "should" + V1 का प्रयोग होता है।', 'You should practice speaking daily.', 'आपको रोज़ बोलने का अभ्यास करना चाहिए।'),
  ('rule-b1-although', 'unit-5-usage', 'B1', 'Contrast with "Although"', '[Although] + [Clause 1] , [Clause 2]', '"Although" (हालाँकि) दो विपरीत बातें जोड़ता है—इसके साथ एक ही वाक्य में "but" नहीं लगाते।', 'Although it was raining, he arrived on time.', 'हालाँकि बारिश हो रही थी, वह समय पर पहुँचा।'),
  ('rule-b1-conditional', 'unit-5-usage', 'B1', 'First Conditional (If + Will)', '[If] + [Present Simple] , [Subject] + [will] + [Verb]', 'भविष्य की संभावित शर्त के लिए "If" वाले हिस्से में Present Simple और दूसरे में "will" आता है।', 'If you study hard, you will succeed.', 'यदि तुम मेहनत करोगे, तो सफल होगे।'),
  ('rule-b2-present-perfect', 'unit-7-speaking', 'B2', 'Present Perfect Experience', '[Subject] + [have / has] + [Verb-3]', 'जीवन का अनुभव या हाल ही में पूरा हुआ काम बताने के लिए "have/has + V3" का उपयोग होता है।', 'I have visited Jaipur twice.', 'मैं दो बार जयपुर जा चुका हूँ।')
on conflict (id) do nothing;
