import type { CefrLevel } from '../src/types/bhashasetu';
import {
  evaluateGrammarLocally,
  type FluencyTip,
  type SudharCard,
} from '../src/utils/grammarCoach';

export interface CoachRequestBody {
  userMessage: string;
  cefrLevel: CefrLevel;
  scenario: string;
  history?: { role: 'user' | 'coach'; text: string }[];
}

export interface CoachResponseBody {
  reply: string;
  replyHi: string;
  sudhar: SudharCard;
  fluencyTip: FluencyTip;
  source: 'gemini' | 'local-fallback';
}

export default async function handler(req: {
  method?: string;
  body?: CoachRequestBody;
}, res: {
  status: (code: number) => { json: (data: unknown) => void };
}) {
  if (req.method !== 'POST') {
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const {
    userMessage = '',
    cefrLevel = 'A1',
    scenario = 'Daily Conversation',
    history = [],
  } = req.body || {};

  if (!userMessage.trim()) {
    res.status(400).json({ error: 'userMessage is required' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(200).json({
      ...evaluateGrammarLocally(userMessage, cefrLevel, scenario),
      source: 'local-fallback',
    });
    return;
  }

  try {
    const recentHistory = history
      .slice(-6)
      .map((h) => `${h.role === 'user' ? 'Learner' : 'Coach'}: ${h.text}`)
      .join('\n');

    const systemPrompt = `You are BhashaSetu 24/7 AI English Grammar & Speaking Tutor helping a Hindi speaker learn English at CEFR level ${cefrLevel}.
Scenario: "${scenario}".

STRICT GRAMMAR CHECKING RULES:
1. Carefully inspect the learner's message for ANY English grammar mistakes: tense errors (e.g. "didn't went", "yesterday I go"), subject-verb agreement (e.g. "he go", "she don't", "I is", "they was", "I am agree"), missing/wrong articles ("a apple", "an book"), wrong prepositions ("discuss about", "good in", "listen me"), plural/uncountable errors ("informations", "childs"), double comparatives ("more better"), or Indian-English redundancies ("revert back", "cousin brother", "myself Name").
2. If there is ANY grammar error:
   - You MUST set "sudhar.hasCorrection": true.
   - NEVER declare the sentence correct, perfect, or right in "reply" or "replyHi". Gently acknowledge what they meant, point out the fix clearly, and encourage them to try again or continue.
   - Put the exact grammatically correct English sentence in "sudhar.corrected".
   - Explain the exact grammar rule clearly in Hindi (Devanagari) in "sudhar.explanationHi".
3. If the learner uses Hinglish / code-mixed Hindi-English:
   - Do NOT scold them, understand their intent warmly, and set "sudhar.hasCorrection": true with the clean full-English equivalent in "sudhar.corrected" and a helpful Hindi explanation.
4. ONLY set "sudhar.hasCorrection": false when the learner's English is genuinely grammatically accurate and natural (in that case, set "sudhar.corrected" to the original text).

Respond ONLY with valid JSON matching:
{
  "reply": "short encouraging reply in English (1-2 sentences, never falsely praising wrong grammar)",
  "replyHi": "Hindi translation of reply",
  "sudhar": {
    "hasCorrection": boolean,
    "original": "user text",
    "corrected": "grammatically natural English fix",
    "explanationHi": "clear grammar explanation in Hindi (Devanagari)",
    "indianEnglishAlt": "1 natural polite English alternative"
  },
  "fluencyTip": {
    "category": "Articles | Tenses | Prepositions | Subject-Verb Agreement | Stress | Fluency",
    "tipHi": "1 practical tip in Hindi",
    "tipEn": "1 short tip in English"
  }
}`;

    const promptParts = [systemPrompt];
    if (recentHistory) {
      promptParts.push(`Recent conversation:\n${recentHistory}`);
    }
    promptParts.push(`Learner said: "${userMessage}"`);

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: promptParts.join('\n\n') }],
            },
          ],
          generationConfig: {
            responseMimeType: 'application/json',
            temperature: 0.2,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      throw new Error(`Gemini status ${geminiRes.status}`);
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText) as Omit<CoachResponseBody, 'source'>;

    // Deterministic safety net: if Gemini missed an obvious grammar error, apply local correction
    if (!parsed?.sudhar?.hasCorrection) {
      const localCheck = evaluateGrammarLocally(userMessage, cefrLevel, scenario);
      if (
        localCheck.sudhar.hasCorrection &&
        userMessage.trim().split(/\s+/).length >= 3
      ) {
        res.status(200).json({ ...localCheck, source: 'gemini' });
        return;
      }
    }

    res.status(200).json({ ...parsed, source: 'gemini' });
  } catch {
    res.status(200).json({
      ...evaluateGrammarLocally(userMessage, cefrLevel, scenario),
      source: 'local-fallback',
    });
  }
}
