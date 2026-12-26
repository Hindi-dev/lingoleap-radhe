import { supabase } from '../lib/supabase';
import type { CefrLevel, MistakeTag, WritingFeedbackResult } from '../types/bhashasetu';
import { evaluateGrammarLocally, type CoachEvalResult } from '../utils/grammarCoach';
import { normalizeText } from '../utils/speech';

export interface GeminiCoachParams {
  userMessage: string;
  cefrLevel: CefrLevel;
  scenario: string;
  history?: { role: 'user' | 'coach'; text: string }[];
  targetRuleTitle?: string;
}

export interface GeminiWritingParams {
  userMessage: string;
  cefrLevel: CefrLevel;
  promptHi: string;
  expectedAnswer: string;
  acceptedAnswers?: string[];
  whyItWorksHi: string;
}

export interface GeminiReadingParams {
  cefrLevel: CefrLevel;
  scenario?: string;
  targetWords: {
    word: string;
    englishMeaning: string;
    hindiMeaning: string;
  }[];
}

export interface GeneratedReadingResult {
  titleHi: string;
  titleEn: string;
  scenario: string;
  passageEn: string;
  questionEn: string;
  questionHi: string;
  options: string[];
  correctAnswer: string;
  explanationHi: string;
  glossary: Record<string, { meaningHi: string; ipa: string; translitHi: string }>;
  source: 'gemini-edge' | 'local-fallback';
  fallbackNotice?: string;
}

async function invokeGeminiEdge<T>(payload: Record<string, unknown>): Promise<T> {
  if (!supabase) {
    throw new Error('Supabase client not configured');
  }
  const { data, error } = await supabase.functions.invoke('gemini-coach', {
    body: payload,
  });
  if (error) {
    throw new Error(error.message || 'Edge function failed');
  }
  if (!data || (data as { error?: string }).error) {
    throw new Error((data as { error?: string })?.error || 'Invalid edge response');
  }
  return data as T;
}

/**
 * Routes coach turns through Supabase Edge Function `gemini-coach` (gemini-2.5-flash).
 * Falls back cleanly to `/api/coach` and then local grammar engine on 429/network/offline.
 */
export async function callGeminiCoach(
  params: GeminiCoachParams
): Promise<CoachEvalResult & { source: 'gemini-edge' | 'api' | 'local-fallback'; fallbackNotice?: string }> {
  try {
    const edgeData = await invokeGeminiEdge<CoachEvalResult>({
      mode: 'coach',
      ...params,
    });
    return {
      ...edgeData,
      mistake_tag: edgeData.mistake_tag || (edgeData.sudhar?.hasCorrection ? 'fluency' : 'none'),
      source: 'gemini-edge',
    };
  } catch {
    // Try secondary /api/coach route if present
    try {
      const res = await fetch('/api/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.reply && data?.sudhar) {
          return {
            ...data,
            mistake_tag: data.mistake_tag || (data.sudhar.hasCorrection ? 'fluency' : 'none'),
            source: 'api',
          };
        }
      }
    } catch {
      // fall through to local fallback
    }

    const local = evaluateGrammarLocally(params.userMessage, params.cefrLevel, params.scenario);
    return {
      ...local,
      source: 'local-fallback',
      fallbackNotice:
        'ऑफ़लाइन / तेज़ बैकअप मोड सक्रिय है (Offline/Fallback Coach active — Gemini Edge unavailable).',
    };
  }
}

/**
 * Routes writing evaluation through Supabase Edge Function `gemini-coach` (mode: 'writing').
 */
export async function callGeminiWriting(
  params: GeminiWritingParams
): Promise<WritingFeedbackResult & { fallbackNotice?: string }> {
  try {
    const edgeData = await invokeGeminiEdge<Omit<WritingFeedbackResult, 'source'>>({
      mode: 'writing',
      userMessage: params.userMessage,
      cefrLevel: params.cefrLevel,
      promptHi: params.promptHi,
      expectedAnswer: params.expectedAnswer,
    });
    return {
      ...edgeData,
      mistake_tag: (edgeData.mistake_tag || (edgeData.isCorrect ? 'none' : 'fluency')) as MistakeTag,
      source: 'gemini-edge',
    };
  } catch {
    const normInput = normalizeText(params.userMessage);
    const validSet = [params.expectedAnswer, ...(params.acceptedAnswers || [])].map(normalizeText);
    const isExact = validSet.includes(normInput);

    if (isExact) {
      return {
        isCorrect: true,
        corrected: params.expectedAnswer,
        whyItWorksHi: params.whyItWorksHi,
        feedbackHi: 'बिल्कुल सही अनुवाद! (Exact match)',
        mistake_tag: 'none',
        source: 'local-fallback',
      };
    }

    const localEval = evaluateGrammarLocally(
      params.userMessage,
      params.cefrLevel,
      'Writing Translation'
    );
    return {
      isCorrect: false,
      corrected: localEval.sudhar.hasCorrection
        ? localEval.sudhar.corrected
        : params.expectedAnswer,
      whyItWorksHi: params.whyItWorksHi,
      feedbackHi: localEval.sudhar.hasCorrection
        ? localEval.sudhar.explanationHi
        : `सही उत्तर से तुलना करें: "${params.expectedAnswer}"`,
      mistake_tag: localEval.mistake_tag === 'none' ? 'fluency' : localEval.mistake_tag,
      source: 'local-fallback',
      fallbackNotice:
        'ऑफ़लाइन व्याकरण जाँच सक्रिय है (Local Writing Check active).',
    };
  }
}

/**
 * Generates a fresh graded reading passage using 3-5 newspaper vocabulary words at the user's CEFR level.
 */
export async function callGeminiReadingPassage(
  params: GeminiReadingParams
): Promise<GeneratedReadingResult> {
  const glossary: Record<string, { meaningHi: string; ipa: string; translitHi: string }> = {};
  params.targetWords.forEach((w) => {
    glossary[w.word.toLowerCase()] = {
      meaningHi: `${w.hindiMeaning} (${w.englishMeaning})`,
      ipa: '',
      translitHi: w.hindiMeaning,
    };
  });

  try {
    const edgeData = await invokeGeminiEdge<Omit<GeneratedReadingResult, 'glossary' | 'source'>>({
      mode: 'reading',
      cefrLevel: params.cefrLevel,
      scenario: params.scenario || 'Daily Indian Newspaper Brief',
      targetWords: params.targetWords.map((w) => w.word),
    });
    return {
      ...edgeData,
      glossary,
      source: 'gemini-edge',
    };
  } catch {
    const w1 = params.targetWords[0];
    const w2 = params.targetWords[1] || w1;
    const w3 = params.targetWords[2] || w2;

    const passageEn = `Today's city bulletin highlighted a new ${w1.word} to improve daily ${w2.word} for commuters. Officials said the plan will remain ${w3.word} and helpful for working families across the region.`;

    return {
      titleHi: `ताज़ा समाचार अभ्यास (${params.cefrLevel})`,
      titleEn: `Fresh Newspaper Brief (${params.cefrLevel})`,
      scenario: params.scenario || 'Indian Daily News',
      passageEn,
      questionEn: `What is the main focus of today's ${w1.word}?`,
      questionHi: `आज की मुख्य पहल (${w1.word}) किस पर केंद्रित है?`,
      options: [
        `Improving daily ${w2.word} for commuters`,
        'Closing all city offices for a month',
        'Stopping regional train services',
        'Increasing ticket prices by ten times',
      ],
      correctAnswer: `Improving daily ${w2.word} for commuters`,
      explanationHi: `गद्यांश में बताया गया है कि यह ${w1.word} (${w1.hindiMeaning}) रोज़ के ${w2.word} (${w2.hindiMeaning}) को बेहतर बनाने के लिए है।`,
      glossary,
      source: 'local-fallback',
      fallbackNotice:
        'ऑफ़लाइन समाचार गद्यांश तैयार किया गया है (Generated locally using 500-word newspaper bank).',
    };
  }
}
