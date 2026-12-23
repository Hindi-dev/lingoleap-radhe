import { normalizeText } from './speech';

export interface SpeakingAnalysis {
  accuracyPct: number;
  isPass: boolean;
  wordResults: { word: string; matched: boolean }[];
  missingWords: string[];
  suggestionEn: string;
  suggestionHi: string;
}

const SMALL_GRAMMAR_WORDS = new Set([
  'a',
  'an',
  'the',
  'is',
  'am',
  'are',
  'was',
  'were',
  'to',
  'in',
  'on',
  'at',
  'for',
  'of',
  'will',
  'would',
  'can',
  'could',
  'should',
]);

/**
 * Compares the spoken transcript against the target English sentence
 * and returns word-level matches plus actionable fluency suggestions in English & Hindi.
 */
export function analyzeSpokenEnglish(
  expected: string,
  spoken: string
): SpeakingAnalysis {
  const expectedWords = expected.trim().split(/\s+/);
  const spokenNormWords = normalizeText(spoken).split(' ').filter(Boolean);
  const spokenSet = new Set(spokenNormWords);

  const wordResults = expectedWords.map((rawWord) => {
    const clean = normalizeText(rawWord);
    return {
      word: rawWord,
      matched: spokenSet.has(clean),
    };
  });

  const matchedCount = wordResults.filter((w) => w.matched).length;
  const accuracyPct = Math.round(
    (matchedCount / Math.max(1, expectedWords.length)) * 100
  );
  const missingWords = wordResults
    .filter((w) => !w.matched)
    .map((w) => w.word.replace(/[.,!?;:'"]/g, ''));

  const isPass = accuracyPct >= 70;

  if (accuracyPct === 100) {
    return {
      accuracyPct,
      isPass: true,
      wordResults,
      missingWords: [],
      suggestionEn:
        'Perfect pronunciation and flow! Try saying it once more at natural conversational speed.',
      suggestionHi:
        'बिल्कुल सही उच्चारण! अब इसे बिना रुके स्वाभाविक गति से बोलने का अभ्यास करें।',
    };
  }

  const missingGrammar = missingWords.filter((w) =>
    SMALL_GRAMMAR_WORDS.has(w.toLowerCase())
  );

  if (missingGrammar.length > 0) {
    const sample = missingGrammar.slice(0, 3).join(', ');
    return {
      accuracyPct,
      isPass,
      wordResults,
      missingWords,
      suggestionEn: `Watch small connecting words (${sample}). Including them makes your English sound natural and complete.`,
      suggestionHi: `छोटे लेकिन ज़रूरी शब्द (${sample}) बोलना न भूलें — इन्हीं से अंग्रेज़ी धाराप्रवाह और सही लगती है।`,
    };
  }

  if (missingWords.length > 0) {
    const sample = missingWords.slice(0, 3).join(', ');
    return {
      accuracyPct,
      isPass,
      wordResults,
      missingWords,
      suggestionEn: `Focus on pronouncing "${sample}" clearly. Listen to the slow audio once and repeat.`,
      suggestionHi: `"${sample}" शब्दों को थोड़ा और साफ़ बोलने की कोशिश करें। Slow बटन से सुनकर दोहराएं।`,
    };
  }

  return {
    accuracyPct,
    isPass,
    wordResults,
    missingWords,
    suggestionEn: 'Good effort! Speak clearly and at a steady pace.',
    suggestionHi: 'अच्छी कोशिश! साफ़ और संतुलित गति से बोलें।',
  };
}
