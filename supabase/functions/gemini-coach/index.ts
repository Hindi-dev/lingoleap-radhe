// Supabase Edge Function: gemini-coach
// Routes 'coach', 'writing', and 'reading' requests to Gemini 2.5 Flash with strict JSON output.
// GEMINI_API_KEY is read ONLY from Supabase Edge Function secrets (Deno.env), never exposed to frontend.

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
};

interface RequestPayload {
  mode?: 'coach' | 'writing' | 'reading';
  userMessage?: string;
  cefrLevel?: 'A1' | 'A2' | 'B1' | 'B2';
  scenario?: string;
  history?: { role: 'user' | 'coach'; text: string }[];
  promptHi?: string;
  expectedAnswer?: string;
  targetWords?: string[];
  targetRuleTitle?: string;
}

const SCHEMAS: Record<'coach' | 'writing' | 'reading', Record<string, unknown>> = {
  coach: {
    type: 'OBJECT',
    properties: {
      reply: { type: 'STRING' },
      replyHi: { type: 'STRING' },
      mistake_tag: {
        type: 'STRING',
        enum: ['none', 'tenses', 'articles', 'prepositions', 'subject_verb', 'hinglish_grammar', 'fluency'],
      },
      sudhar: {
        type: 'OBJECT',
        properties: {
          hasCorrection: { type: 'BOOLEAN' },
          original: { type: 'STRING' },
          corrected: { type: 'STRING' },
          explanationHi: { type: 'STRING' },
          indianEnglishAlt: { type: 'STRING' },
        },
        required: ['hasCorrection', 'original', 'corrected', 'explanationHi', 'indianEnglishAlt'],
      },
      fluencyTip: {
        type: 'OBJECT',
        properties: {
          category: { type: 'STRING' },
          tipHi: { type: 'STRING' },
          tipEn: { type: 'STRING' },
        },
        required: ['category', 'tipHi', 'tipEn'],
      },
    },
    required: ['reply', 'replyHi', 'mistake_tag', 'sudhar', 'fluencyTip'],
  },
  writing: {
    type: 'OBJECT',
    properties: {
      isCorrect: { type: 'BOOLEAN' },
      corrected: { type: 'STRING' },
      whyItWorksHi: { type: 'STRING' },
      feedbackHi: { type: 'STRING' },
      mistake_tag: {
        type: 'STRING',
        enum: ['none', 'tenses', 'articles', 'prepositions', 'subject_verb', 'hinglish_grammar', 'fluency'],
      },
    },
    required: ['isCorrect', 'corrected', 'whyItWorksHi', 'feedbackHi', 'mistake_tag'],
  },
  reading: {
    type: 'OBJECT',
    properties: {
      titleHi: { type: 'STRING' },
      titleEn: { type: 'STRING' },
      scenario: { type: 'STRING' },
      passageEn: { type: 'STRING' },
      questionEn: { type: 'STRING' },
      questionHi: { type: 'STRING' },
      options: { type: 'ARRAY', items: { type: 'STRING' } },
      correctAnswer: { type: 'STRING' },
      explanationHi: { type: 'STRING' },
    },
    required: [
      'titleHi',
      'titleEn',
      'scenario',
      'passageEn',
      'questionEn',
      'questionHi',
      'options',
      'correctAnswer',
      'explanationHi',
    ],
  },
};

function buildPrompt(body: RequestPayload): { mode: 'coach' | 'writing' | 'reading'; prompt: string } {
  const mode = body.mode || 'coach';
  const cefrLevel = body.cefrLevel || 'A1';

  if (mode === 'writing') {
    return {
      mode: 'writing',
      prompt: `You are BhashaSetu, a Hindi-to-English writing tutor at CEFR level ${cefrLevel}.
Hindi Prompt: "${body.promptHi || ''}"
Expected English Answer: "${body.expectedAnswer || ''}"
Learner's Written English: "${body.userMessage || ''}"

Evaluate the learner's English translation.
- If grammatically accurate and natural (even if slightly different wording from expected), set isCorrect: true, mistake_tag: "none".
- If there are grammar/spelling/tense/article/preposition errors or Hinglish words, set isCorrect: false, provide the corrected English in "corrected", explain in clear Devanagari Hindi in "feedbackHi", and give a "Why this works" note in Devanagari Hindi in "whyItWorksHi", plus the best matching mistake_tag.
Respond strictly in JSON matching the schema.`,
    };
  }

  if (mode === 'reading') {
    const words = (body.targetWords || []).join(', ');
    return {
      mode: 'reading',
      prompt: `You are BhashaSetu, creating a short graded English reading passage for a Hindi speaker at CEFR level ${cefrLevel}.
Scenario: "${body.scenario || 'Daily Indian Life & News'}"
Must naturally include these target newspaper vocabulary words: ${words || 'initiative, commute, reliable'}.
Write a 3-4 sentence engaging English passage appropriate for CEFR ${cefrLevel}, a Hindi title ("titleHi"), an English title ("titleEn"), one comprehension question in English ("questionEn") and Hindi ("questionHi"), 4 options ("options"), the exact "correctAnswer" from options, and a short Hindi explanation ("explanationHi").
Respond strictly in JSON matching the schema.`,
    };
  }

  const historyText = (body.history || [])
    .slice(-6)
    .map((h) => `${h.role === 'user' ? 'Learner' : 'Coach'}: ${h.text}`)
    .join('\n');

  const ruleContext = body.targetRuleTitle
    ? `Target grammar rule to practice: "${body.targetRuleTitle}".`
    : '';

  return {
    mode: 'coach',
    prompt: `You are BhashaSetu 24/7 AI English Grammar & Speaking Tutor helping a Hindi speaker learn English at CEFR level ${cefrLevel}.
Scenario: "${body.scenario || 'Daily Conversation'}". ${ruleContext}

RULES:
1. Never treat Hinglish or code-mixed Hindi-English replies as rude or invalid; understand the learner's intent warmly, reply in natural encouraging English (1-2 sentences), and provide the clean full-English sentence in sudhar.corrected with sudhar.hasCorrection: true and mistake_tag: "hinglish_grammar".
2. Check for tense, article, preposition, subject-verb agreement, and fluency errors. If any error exists, set sudhar.hasCorrection: true, never falsely say the grammar is perfect, provide the corrected English, explain clearly in Devanagari Hindi, give 1 polite Indian-English alternative, and set mistake_tag appropriately.
3. Only set sudhar.hasCorrection: false and mistake_tag: "none" when the learner's English is genuinely accurate and natural.

${historyText ? `Recent conversation:\n${historyText}\n` : ''}Learner said: "${body.userMessage || ''}"
Respond strictly in JSON matching the schema.`,
  };
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response(JSON.stringify({ error: 'Method not allowed' }), {
      status: 405,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }

  try {
    const apiKey = Deno.env.get('GEMINI_API_KEY');
    if (!apiKey) {
      return new Response(JSON.stringify({ error: 'GEMINI_API_KEY not configured' }), {
        status: 503,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const body = (await req.json()) as RequestPayload;
    const { mode, prompt } = buildPrompt(body);

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          generationConfig: {
            responseMimeType: 'application/json',
            responseSchema: SCHEMAS[mode],
            temperature: mode === 'reading' ? 0.5 : 0.2,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const status = geminiRes.status;
      return new Response(
        JSON.stringify({ error: `Gemini API error (${status})`, status }),
        {
          status: status === 429 ? 429 : 502,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '{}';
    const parsed = JSON.parse(rawText);

    return new Response(JSON.stringify({ ...parsed, source: 'gemini-edge' }), {
      status: 200,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Edge function error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});
