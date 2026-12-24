import type { CefrLevel } from '../types/bhashasetu';

export interface CoachRequestBody {
  userMessage: string;
  cefrLevel: CefrLevel;
  scenario: string;
  history?: { role: 'user' | 'coach'; text: string }[];
}

export interface CoachResponseBody {
  reply: string;
  replyHi: string;
  sudhar: {
    hasCorrection: boolean;
    original: string;
    corrected: string;
    explanationHi: string;
    indianEnglishAlt: string;
  };
  fluencyTip: {
    category: string;
    tipHi: string;
    tipEn: string;
  };
  source: 'gemini' | 'local-fallback';
}

function buildLocalFallbackCoach(
  userMessage: string,
  cefrLevel: CefrLevel,
  scenario: string
): CoachResponseBody {
  const trimmed = userMessage.trim();
  const lower = trimmed.toLowerCase();

  // Detect common Indian-English / grammar patterns for helpful Sudhar cards
  let corrected = trimmed;
  let explanationHi = 'आपका वाक्य समझ में आ रहा है! थोड़ा और स्वाभाविक बोलने के लिए नीचे दिया विकल्प देखें।';
  let indianEnglishAlt = trimmed;
  let hasCorrection = false;
  let tipCategory = 'Fluency';
  let tipHi = 'आत्मविश्वास के साथ पूरे वाक्य बोलें और छोटे शब्दों (a, the, to) पर ध्यान दें।';
  let tipEn = 'Speak in complete sentences and keep a steady, natural rhythm.';

  // Handle Hinglish / code-mixed Hindi-English gracefully without treating code-mixing as an error
  const hinglishPattern = /\b(main|mujhe|mera|kya|hai|hain|hoon|nahi|kaise|karna|chahiye|kal|aaj|thik|achha|yaar|bhai)\b/i;
  if (hinglishPattern.test(lower)) {
    hasCorrection = true;
    corrected = `Try saying that fully in English: "${trimmed}"`;
    explanationHi =
      'आपका Hinglish भाव बिल्कुल सही है! पूरा वाक्य अंग्रेज़ी में बोलने का अभ्यास नीचे देखें।';
    indianEnglishAlt = 'Could you help me express this in natural English?';
    tipCategory = 'Hinglish → English';
    tipHi = 'Hinglish में सोचना सामान्य है—धीरे-धीरे मुख्य क्रियाएं अंग्रेज़ी में बदलें।';
    tipEn = 'Great intent! Gradually replace Hindi filler words with English equivalents.';
  } else if (/\bdiscuss about\b/i.test(lower)) {
    corrected = trimmed.replace(/\bdiscuss about\b/gi, 'discuss');
    explanationHi = '"Discuss" के साथ "about" नहीं लगता — सीधे "discuss + topic" बोलें।';
    indianEnglishAlt = 'Let us talk about this topic together.';
    hasCorrection = true;
    tipCategory = 'Prepositions';
    tipHi = 'Verb "discuss" के बाद किसी preposition की ज़रूरत नहीं होती।';
    tipEn = 'Avoid adding "about" after "discuss".';
  } else if (/\brevert back\b/i.test(lower)) {
    corrected = trimmed.replace(/\brevert back\b/gi, 'reply');
    explanationHi = '"Revert" का अर्थ ही वापस आना होता है, इसलिए "revert back" की जगह "reply" या "get back to you" बोलें।';
    indianEnglishAlt = 'I will get back to you shortly.';
    hasCorrection = true;
    tipCategory = 'Workplace Usage';
    tipHi = 'ईमेल और बातचीत में "reply" या "get back to you" सबसे पेशेवर लगता है।';
    tipEn = 'Use "reply" or "get back to you" instead of "revert back".';
  } else if (/\bi am having\b/i.test(lower) && /\b(doubt|question|problem|car|brother)\b/i.test(lower)) {
    corrected = trimmed.replace(/\bi am having\b/gi, 'I have');
    explanationHi = 'स्वामित्व या सवाल बताने के लिए "I am having" की जगह "I have" का प्रयोग होता है।';
    indianEnglishAlt = 'I have a quick question about this.';
    hasCorrection = true;
    tipCategory = 'Tenses';
    tipHi = 'Stative verbs (have, know, like) के साथ "-ing" रूप से बचें।';
    tipEn = 'Use Simple Present "I have" for possession or questions.';
  } else if (/\bi didn'?t went\b/i.test(lower)) {
    corrected = trimmed.replace(/\bdidn'?t went\b/gi, "didn't go");
    explanationHi = '"Did not" के बाद हमेशा verb का पहला रूप ("go") आता है, "went" नहीं।';
    indianEnglishAlt = 'I could not go there yesterday.';
    hasCorrection = true;
    tipCategory = 'Tenses';
    tipHi = 'नियम याद रखें: did / didn\'t + V1 (मूल क्रिया)।';
    tipEn = 'Always use the base verb after "did" or "didn\'t".';
  } else if (trimmed.split(/\s+/).length < 4) {
    corrected = `${trimmed.replace(/[.!?]+$/, '')}, please.`;
    explanationHi = 'बातचीत को और विनम्र और पूरा बनाने के लिए थोड़ा विस्तार से बोलने की कोशिश करें।';
    indianEnglishAlt = `Could you help me with ${trimmed.toLowerCase()}?`;
    hasCorrection = true;
    tipCategory = 'Fluency';
    tipHi = 'एक-दो शब्दों के बजाय पूरा वाक्य बोलने की आदत डालें।';
    tipEn = 'Try expanding short replies into full polite sentences.';
  }

  const repliesByLevel: Record<CefrLevel, { reply: string; replyHi: string }> = {
    A1: {
      reply: `Great try! In "${scenario}", you can say that clearly. What would you like to say next?`,
      replyHi: 'बहुत अच्छी कोशिश! आप बिल्कुल सही दिशा में हैं। अब आप आगे क्या बोलना चाहेंगे?',
    },
    A2: {
      reply: `Nice response for "${scenario}"! Keep going—tell me one more detail in English.`,
      replyHi: 'बढ़िया जवाब! अब इसी बातचीत में एक और छोटी जानकारी अंग्रेज़ी में जोड़ें।',
    },
    B1: {
      reply: `Good point! In a real "${scenario}" situation, that works well. How would you respond if someone asked a follow-up question?`,
      replyHi: 'अच्छा बिंदु! असली बातचीत में यह बहुत उपयोगी है। अगर सामने वाला एक और सवाल पूछे तो आप क्या कहेंगे?',
    },
    B2: {
      reply: `Well articulated! Your phrasing fits "${scenario}" nicely. Let's push it further—can you summarize your main reason in one crisp sentence?`,
      replyHi: 'बहुत सधा हुआ जवाब! अब अपने मुख्य कारण को एक सटीक वाक्य में संक्षेप में कहें।',
    },
  };

  return {
    ...repliesByLevel[cefrLevel],
    sudhar: {
      hasCorrection,
      original: trimmed,
      corrected,
      explanationHi,
      indianEnglishAlt,
    },
    fluencyTip: {
      category: tipCategory,
      tipHi,
      tipEn,
    },
    source: 'local-fallback',
  };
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

  const { userMessage = '', cefrLevel = 'A1', scenario = 'Daily Conversation' } =
    req.body || {};

  if (!userMessage.trim()) {
    res.status(400).json({ error: 'userMessage is required' });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(200).json(buildLocalFallbackCoach(userMessage, cefrLevel, scenario));
    return;
  }

  try {
    const systemPrompt = `You are BhashaSetu 24/7 AI Speaking Coach helping a Hindi speaker learn English at CEFR level ${cefrLevel}.
Scenario: "${scenario}".
CRITICAL: Never treat Hinglish / code-mixed Hindi-English replies as errors. Understand the learner's intent warmly, reply naturally in English (scaled to CEFR ${cefrLevel}), and provide a concise Hindi "Sudhar (Correction)" card showing how to express it cleanly in English.
Respond ONLY with valid JSON matching:
{
  "reply": "short encouraging reply in English (1-2 sentences)",
  "replyHi": "Hindi translation of reply",
  "sudhar": {
    "hasCorrection": boolean,
    "original": "user text",
    "corrected": "grammatically natural English fix",
    "explanationHi": "clear explanation in Hindi (Devanagari)",
    "indianEnglishAlt": "1 natural polite Indian-English alternative"
  },
  "fluencyTip": {
    "category": "Articles | Tenses | Prepositions | Stress | Fluency",
    "tipHi": "1 practical tip in Hindi",
    "tipEn": "1 short tip in English"
  }
}`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              role: 'user',
              parts: [{ text: `${systemPrompt}\n\nLearner said: "${userMessage}"` }],
            },
          ],
          generationConfig: { responseMimeType: 'application/json' },
        }),
      }
    );

    if (!geminiRes.ok) {
      throw new Error(`Gemini status ${geminiRes.status}`);
    }

    const data = await geminiRes.json();
    const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    const parsed = JSON.parse(rawText);
    res.status(200).json({ ...parsed, source: 'gemini' });
  } catch {
    res.status(200).json(buildLocalFallbackCoach(userMessage, cefrLevel, scenario));
  }
}
