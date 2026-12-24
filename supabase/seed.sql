-- BhashaSetu (भाषासेतु) Seed Data
-- Run after supabase/schema.sql

insert into public.units (id, cefr_level, order_index, title_hi, title_en, subtitle_hi, color) values
  ('unit-a1-1', 'A1', 1, 'अभिवादन और परिचय', 'Greetings & Introductions', 'बुनियादी शब्द, विनम्र बातचीत और सर्वनाम', 'green'),
  ('unit-a1-2', 'A1', 2, 'खाना, सफ़र और दिनचर्या', 'Food, Travel & Daily Routine', 'रेस्टोरेंट, रेलवे स्टेशन और रोज़ाना के काम', 'blue'),
  ('unit-a2-1', 'A2', 3, 'काल, Articles और Modals', 'Tenses, Articles & Modals', 'Past/Future, A/An/The और Can/Should', 'purple'),
  ('unit-b1-1', 'B1', 4, 'कार्यस्थल, संवाद और बोलचाल', 'Workplace & Fluent Conversation', 'ऑफ़िस मीटिंग, Phrasal Verbs और धाराप्रवाह बोलना', 'orange'),
  ('unit-b2-1', 'B2', 5, 'पेशेवर और उन्नत अंग्रेज़ी', 'Professional & Advanced English', 'Passive Voice, Conditionals, नेतृत्व और तर्क', 'purple')
on conflict (id) do nothing;

insert into public.lessons (id, unit_id, order_index, title_hi, title_en, xp_reward) values
  ('a1-l1', 'unit-a1-1', 1, 'नमस्ते और परिचय', 'Hello & Introductions', 20),
  ('a1-l2', 'unit-a1-1', 2, 'विनम्र शब्द और अनुरोध', 'Polite Words & Requests', 20),
  ('a1-l3', 'unit-a1-2', 1, 'खाना ऑर्डर करना', 'Ordering Food & Drinks', 25),
  ('a1-l4', 'unit-a1-2', 2, 'रेलवे और रास्ता पूछना', 'Railway & Directions', 25),
  ('a2-l1', 'unit-a2-1', 1, 'बीता कल और आने वाला कल', 'Past & Future Tenses', 30),
  ('a2-l2', 'unit-a2-1', 2, 'A, An, The और Modals', 'Articles & Modal Verbs', 30),
  ('b1-l1', 'unit-b1-1', 1, 'ऑफ़िस मीटिंग और ईमेल', 'Office Meetings & Emails', 35),
  ('b1-l2', 'unit-b1-1', 2, 'धाराप्रवाह बोलचाल और राय', 'Fluent Opinions & Small Talk', 40),
  ('b2-l1', 'unit-b2-1', 1, 'Passive Voice और Reported Speech', 'Passive & Reported Speech', 45),
  ('b2-l2', 'unit-b2-1', 2, 'उन्नत शर्तें और प्रस्तुति', 'Advanced Conditionals & Presentations', 50)
on conflict (id) do nothing;

insert into public.placement_questions (id, section, cefr_level, prompt_hi, passage_en, question_en, options, correct_answer, concept_tag, explanation_hi) values
  ('pq-g-a1', 'grammar', 'A1', 'सही अंग्रेज़ी अनुवाद चुनें: "मैं भारत से हूँ।"', null, null, '["I am from India.", "I is from India.", "I are from India.", "Me from India."]'::jsonb, 'I am from India.', 'pronouns_to_be', '"I" के साथ हमेशा "am" का प्रयोग होता है।'),
  ('pq-g-a2', 'grammar', 'A2', 'सही Article चुनें: "He is ___ honest man."', null, null, '["an", "a", "the", "no article"]'::jsonb, 'an', 'articles', '"Honest" में "h" साइलेंट है, इसलिए स्वर ध्वनि से पहले "an" लगता है।'),
  ('pq-g-b1', 'grammar', 'B1', 'सही वाक्य चुनें: "हालाँकि बारिश हो रही थी, वह समय पर पहुँचा।"', null, null, '["Although it was raining, he arrived on time.", "Although it was raining, but he arrived on time.", "Because it was raining, he arrived on time.", "Despite it was raining, he arrived on time."]'::jsonb, 'Although it was raining, he arrived on time.', 'connectors', '"Although" के साथ एक ही वाक्य में "but" नहीं लगाते।'),
  ('pq-g-b2', 'grammar', 'B2', 'सही Passive/Conditional चुनें: "यदि उसने मुझे बताया होता, तो मैं मदद करता।"', null, null, '["If he had told me, I would have helped.", "If he told me, I will help.", "If he would have told me, I helped.", "If he has told me, I would help."]'::jsonb, 'If he had told me, I would have helped.', 'conditionals', 'Third Conditional में "If + had + V3" और "would have + V3" का प्रयोग होता है।'),
  ('pq-r-a2', 'reading', 'A2', 'गद्यांश पढ़ें और सही उत्तर चुनें:', 'Riya reached New Delhi Railway Station at 7:15 AM. Her train to Jaipur was on Platform 4, so she bought a cup of tea and walked quickly.', 'Which platform was Riya''s train on?', '["Platform 4", "Platform 7", "Platform 15", "Platform 1"]'::jsonb, 'Platform 4', 'reading_comprehension', 'गद्यांश में स्पष्ट लिखा है: "Her train to Jaipur was on Platform 4".'),
  ('pq-w-a2', 'writing', 'A2', 'इस वाक्य का अंग्रेज़ी में अनुवाद लिखें: "कल मैं बाज़ार गया था।"', null, null, null, 'Yesterday I went to the market.', 'tenses', '"गया था" के लिए Past Simple "went" का प्रयोग होता है।'),
  ('pq-s-b1', 'speaking', 'B1', 'बोलकर (या टाइप करके) अभ्यास करें: "I am looking forward to learning English fluently."', null, null, null, 'I am looking forward to learning English fluently.', 'fluency', '"Look forward to" के बाद verb में "-ing" (learning) लगता है।')
on conflict (id) do nothing;
