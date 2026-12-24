import type { CefrLevel } from '../types/bhashasetu';

export type ExtendedCefrLevel = CefrLevel | 'C1';

export interface WrittenTestTask {
  id: string;
  cefrLevel: ExtendedCefrLevel;
  competency:
    | 'Grammatical Accuracy'
    | 'Written Production'
    | 'Written Interaction'
    | 'Argumentation & Cohesion';
  competencyHi: string;
  minWords: number;
  promptEn: string;
  promptHi: string;
  hintHi: string;
  expectedKeywords: string[];
  modelAnswer: string;
  rubricNoteHi: string;
}

export interface GradedTaskResult {
  task: WrittenTestTask;
  userText: string;
  wordCount: number;
  score: number; // 0..100
  achievedLevel: ExtendedCefrLevel;
  strengthsHi: string[];
  improvementsHi: string[];
}

export interface CefrWrittenReport {
  overallLevel: ExtendedCefrLevel;
  overallScore: number;
  canDoHi: string;
  canDoEn: string;
  results: GradedTaskResult[];
}

const WRITTEN_TASK_BANK: WrittenTestTask[] = [
  // A1 Tasks
  {
    id: 'wt-a1-bio',
    cefrLevel: 'A1',
    competency: 'Written Production',
    competencyHi: 'सरल परिचय लेखन (A1)',
    minWords: 12,
    promptEn:
      'Write 2–3 simple sentences introducing yourself (your name, city, and one thing you like).',
    promptHi:
      'अपना परिचय देते हुए 2–3 सरल अंग्रेज़ी वाक्य लिखें (नाम, शहर और एक पसंद)।',
    hintHi: '"My name is...", "I live in...", "I like..." का उपयोग करें।',
    expectedKeywords: ['name', 'live', 'from', 'like', 'am'],
    modelAnswer:
      'My name is Radhe. I live in Jaipur, India. I like reading books and learning English.',
    rubricNoteHi:
      'CEFR A1: परिचित शब्दों और सरल वाक्यों में व्यक्तिगत जानकारी लिखने की क्षमता।',
  },
  {
    id: 'wt-a1-msg',
    cefrLevel: 'A1',
    competency: 'Written Interaction',
    competencyHi: 'संदेश लेखन (A1)',
    minWords: 10,
    promptEn:
      'Write a short message to a friend inviting them for tea at 5 PM today.',
    promptHi:
      'अपने दोस्त को आज शाम 5 बजे चाय पर बुलाने के लिए एक छोटा संदेश लिखें।',
    hintHi: '"Hi", "tea", "5 PM", "today" जैसे शब्दों का प्रयोग करें।',
    expectedKeywords: ['tea', 'today', '5', 'come', 'please'],
    modelAnswer:
      'Hi Priya, please come to my home for tea at 5 PM today.',
    rubricNoteHi: 'CEFR A1: समय और स्थान के साथ छोटा निमंत्रण संदेश लिखना।',
  },

  // A2 Tasks
  {
    id: 'wt-a2-routine',
    cefrLevel: 'A2',
    competency: 'Written Production',
    competencyHi: 'दैनिक दिनचर्या विवरण (A2)',
    minWords: 20,
    promptEn:
      'Describe what you did yesterday evening in 3–4 connected sentences using past tense.',
    promptHi:
      'कल शाम आपने क्या किया, इसे Past Tense में 3–4 जुड़े हुए वाक्यों में लिखें।',
    hintHi: '"went", "ate", "watched", "and", "then" का प्रयोग करें।',
    expectedKeywords: ['yesterday', 'went', 'watched', 'ate', 'and', 'then'],
    modelAnswer:
      'Yesterday evening, I finished my work at 6 PM and went to the market. I bought some fresh fruits and came home. Then I had dinner with my family and watched TV.',
    rubricNoteHi:
      'CEFR A2: सरल संयोजकों (and, but, then) से भूतकाल की घटनाओं को जोड़कर लिखना।',
  },
  {
    id: 'wt-a2-leave',
    cefrLevel: 'A2',
    competency: 'Written Interaction',
    competencyHi: 'छुट्टी का छोटा ईमेल (A2)',
    minWords: 20,
    promptEn:
      'Write a short leave note to your manager saying you have a fever and cannot come to the office today.',
    promptHi:
      'अपने मैनेजर को छोटा संदेश लिखें कि आपको बुखार है और आप आज ऑफ़िस नहीं आ सकते।',
    hintHi: '"Dear", "fever", "today", "leave", "thank you" का उपयोग करें।',
    expectedKeywords: ['fever', 'today', 'office', 'leave', 'thank'],
    modelAnswer:
      'Dear Sir, I am not feeling well today because I have a fever. Please grant me leave for one day. I will resume work tomorrow. Thank you.',
    rubricNoteHi:
      'CEFR A2: रोज़मर्रा के कारण बताते हुए छोटा औपचारिक/अर्ध-औपचारिक संदेश लिखना।',
  },

  // B1 Tasks
  {
    id: 'wt-b1-complaint',
    cefrLevel: 'B1',
    competency: 'Written Interaction',
    competencyHi: 'औपचारिक शिकायत/अनुरोध (B1)',
    minWords: 30,
    promptEn:
      'Write a polite email to a service provider explaining that your internet has been slow for two days and requesting a quick fix.',
    promptHi:
      'इंटरनेट सेवा प्रदाता को एक विनम्र ईमेल लिखें कि दो दिनों से इंटरनेट धीमा है और इसे जल्द ठीक करने का अनुरोध करें।',
    hintHi: '"Although", "since", "request", "resolve", "inconvenience" का प्रयोग करें।',
    expectedKeywords: ['internet', 'slow', 'days', 'request', 'please', 'resolve'],
    modelAnswer:
      'Dear Support Team, I am writing to report that my internet connection has been very slow for the past two days. Because I work from home, this delay is affecting my meetings. Could you please look into this issue and resolve it at the earliest? Thank you for your help.',
    rubricNoteHi:
      'CEFR B1: कारण और प्रभाव स्पष्ट करते हुए जुड़े हुए पैराग्राफ़ में औपचारिक अनुरोध लिखना।',
  },
  {
    id: 'wt-b1-experience',
    cefrLevel: 'B1',
    competency: 'Grammatical Accuracy',
    competencyHi: 'अनुभव और तुलना लेखन (B1)',
    minWords: 28,
    promptEn:
      'Write a short paragraph comparing learning online versus learning in a classroom, giving one reason for your preference.',
    promptHi:
      'ऑनलाइन सीखने और कक्षा में सीखने की तुलना करते हुए अपनी पसंद का एक कारण लिखें।',
    hintHi: '"Although", "however", "better than", "because" का उपयोग करें।',
    expectedKeywords: ['online', 'classroom', 'because', 'better', 'although', 'however'],
    modelAnswer:
      'Although classroom learning offers face-to-face interaction, I prefer online learning because it saves travel time. Moreover, digital apps allow me to practice at my own pace every day.',
    rubricNoteHi:
      'CEFR B1: तुलना और कारण बताने वाले वाक्यों को सुसंगत ढंग से लिखना।',
  },

  // B2 Tasks
  {
    id: 'wt-b2-opinion',
    cefrLevel: 'B2',
    competency: 'Argumentation & Cohesion',
    competencyHi: 'तर्कपूर्ण अनुच्छेद लेखन (B2)',
    minWords: 40,
    promptEn:
      'Should public transport in Indian cities be made free or heavily discounted to reduce traffic pollution? Present a balanced argument in 4–5 sentences.',
    promptHi:
      'क्या ट्रैफिक प्रदूषण कम करने के लिए भारतीय शहरों में सार्वजनिक परिवहन मुफ़्त या सस्ता होना चाहिए? 4–5 वाक्यों में संतुलित तर्क लिखें।',
    hintHi: '"On one hand", "however", "consequently", "therefore" जैसे cohesive शब्दों का उपयोग करें।',
    expectedKeywords: ['public', 'traffic', 'pollution', 'however', 'therefore', 'cost'],
    modelAnswer:
      'Reducing traffic pollution in Indian cities is an urgent priority, and affordable public transport can play a major role. On one hand, lower fares would encourage daily commuters to leave private vehicles at home, thereby cutting emissions. However, making transit completely free could strain municipal budgets unless alternative funding is secured. Therefore, targeted subsidies combined with reliable metro and bus networks offer the most sustainable solution.',
    rubricNoteHi:
      'CEFR B2: पक्ष और विपक्ष दोनों को तार्किक ढंग से जोड़ते हुए स्पष्ट निष्कर्ष लिखना।',
  },
  {
    id: 'wt-b2-workplace',
    cefrLevel: 'B2',
    competency: 'Written Interaction',
    competencyHi: 'पेशेवर प्रोजेक्ट अपडेट (B2)',
    minWords: 35,
    promptEn:
      'Write a professional update to your team explaining a project delay due to third-party testing, and propose a revised timeline.',
    promptHi:
      'अपनी टीम को पेशेवर अपडेट लिखें जिसमें थर्ड-पार्टी टेस्टिंग के कारण देरी की वजह और नई समय-सीमा का प्रस्ताव हो।',
    hintHi: '"Prior to", "ensure", "revised", "schedule", "collaborate" जैसे शब्द प्रयोग करें।',
    expectedKeywords: ['delay', 'testing', 'timeline', 'quality', 'team', 'complete'],
    modelAnswer:
      'Hi Team, although our core development is complete, we need to push the release by three days to finish third-party security testing. This extra step is essential to ensure reliability prior to launch. Consequently, our revised go-live date is Friday at 10 AM. Please let me know if any dependencies need adjustment.',
    rubricNoteHi:
      'CEFR B2: पेशेवर लहजे में स्थिति स्पष्ट करना और समाधान प्रस्तावित करना।',
  },

  // C1 Task
  {
    id: 'wt-c1-editorial',
    cefrLevel: 'C1',
    competency: 'Argumentation & Cohesion',
    competencyHi: 'उच्च-स्तरीय संपादकीय विश्लेषण (C1)',
    minWords: 50,
    promptEn:
      'Discuss how artificial intelligence can both bolster productivity and widen the digital divide in developing economies. Write a nuanced, well-structured response.',
    promptHi:
      'विकासशील अर्थव्यवस्थाओं में AI किस प्रकार उत्पादकता बढ़ा सकता है और साथ ही डिजिटल खाई को भी चौड़ा कर सकता है—इस पर एक सूक्ष्म, सुगठित उत्तर लिखें।',
    hintHi: '"Nevertheless", "imperative", "mitigate", "equitable", "infrastructure" जैसे शब्दों का प्रयोग करें।',
    expectedKeywords: ['productivity', 'digital', 'however', 'imperative', 'mitigate', 'skills'],
    modelAnswer:
      'Artificial intelligence holds unprecedented potential to bolster economic productivity across healthcare, agriculture, and governance. Nevertheless, without equitable access to broadband infrastructure and digital literacy, rapid automation risks exacerbating the existing digital divide. To mitigate this disparity, it is imperative for policymakers to invest simultaneously in vocational upskilling and affordable rural connectivity, ensuring that technological progress remains inclusive rather than exclusionary.',
    rubricNoteHi:
      'CEFR C1: जटिल विषयों पर सटीक शब्दावली, सूक्ष्म तर्क और उच्च कोटि की सुसंगति के साथ लिखना।',
  },
];

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export type TestBand = 'full' | 'foundation' | 'professional';

/**
 * Generates a fresh 4-part CEFR Written Level-Check Test Paper
 */
export function generateCefrWrittenTest(band: TestBand = 'full'): WrittenTestTask[] {
  if (band === 'foundation') {
    const a1 = shuffle(WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'A1'));
    const a2 = shuffle(WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'A2'));
    return [...a1.slice(0, 2), ...a2.slice(0, 2)];
  }
  if (band === 'professional') {
    const b1 = shuffle(WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'B1'));
    const b2 = shuffle(WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'B2'));
    const c1 = WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'C1');
    return [b1[0], ...b2.slice(0, 2), c1[0]].filter(Boolean);
  }

  // Full A1 -> C1 progressive diagnostic paper (4 tasks: A1, A2, B1, B2/C1)
  const a1 = shuffle(WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'A1'))[0];
  const a2 = shuffle(WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'A2'))[0];
  const b1 = shuffle(WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'B1'))[0];
  const adv = shuffle(
    WRITTEN_TASK_BANK.filter((t) => t.cefrLevel === 'B2' || t.cefrLevel === 'C1')
  )[0];
  return [a1, a2, b1, adv].filter(Boolean);
}

const COHESIVE_MARKERS = [
  'and',
  'but',
  'because',
  'so',
  'then',
  'although',
  'however',
  'therefore',
  'moreover',
  'consequently',
  'nevertheless',
  'on one hand',
  'prior to',
];

const COMMON_ERRORS: { pattern: RegExp; noteHi: string }[] = [
  { pattern: /\bdiscuss about\b/i, noteHi: '"discuss" के साथ "about" का प्रयोग न करें।' },
  { pattern: /\brevert back\b/i, noteHi: '"revert back" की जगह "reply" या "get back" लिखें।' },
  { pattern: /\bdidn'?t went\b/i, noteHi: '"didn\'t" के बाद V1 ("go") आता है, "went" नहीं।' },
  { pattern: /\balthough\b.*\bbut\b/i, noteHi: '"Although" के साथ एक ही वाक्य में "but" नहीं लगाते।' },
];

export function gradeCefrWrittenSubmission(
  tasks: WrittenTestTask[],
  responses: Record<string, string>
): CefrWrittenReport {
  const levelScoreMap: Record<ExtendedCefrLevel, number> = {
    A1: 1,
    A2: 2,
    B1: 3,
    B2: 4,
    C1: 5,
  };

  let weightedEarned = 0;
  let weightedTotal = 0;

  const results: GradedTaskResult[] = tasks.map((task) => {
    const raw = (responses[task.id] || '').trim();
    const words = raw.split(/\s+/).filter(Boolean);
    const wordCount = words.length;
    const lower = raw.toLowerCase();

    const strengthsHi: string[] = [];
    const improvementsHi: string[] = [];

    // 1. Task length & completeness (40 pts)
    const lengthRatio = Math.min(1, wordCount / Math.max(1, task.minWords));
    let score = Math.round(lengthRatio * 40);
    if (wordCount >= task.minWords) {
      strengthsHi.push(`पर्याप्त विस्तार (${wordCount} शब्द)`);
    } else {
      improvementsHi.push(
        `थोड़ा और विस्तार से लिखें (कम से कम ${task.minWords} शब्द लक्षित करें)।`
      );
    }

    // 2. Keyword / relevance coverage (30 pts)
    const matchedKeywords = task.expectedKeywords.filter((kw) =>
      lower.includes(kw.toLowerCase())
    );
    const kwRatio =
      matchedKeywords.length / Math.max(1, Math.min(4, task.expectedKeywords.length));
    score += Math.round(Math.min(1, kwRatio) * 30);
    if (matchedKeywords.length >= 2) {
      strengthsHi.push('विषय से संबंधित सटीक शब्दावली का प्रयोग');
    } else {
      improvementsHi.push('प्रश्नानुसार मुख्य शब्दों और संदर्भ को स्पष्ट शामिल करें।');
    }

    // 3. Cohesion & punctuation/capitalization (30 pts)
    const usedConnectors = COHESIVE_MARKERS.filter((m) => lower.includes(m));
    const hasSentencePunct = /[.!?]$/.test(raw) && /^[A-Z]/.test(raw);
    let grammarPts = 0;
    if (hasSentencePunct) {
      grammarPts += 15;
      strengthsHi.push('सही Capitalization और विराम चिह्न');
    } else if (wordCount > 0) {
      grammarPts += 5;
      improvementsHi.push('वाक्य को बड़े अक्षर (Capital) से शुरू और (.) पर समाप्त करें।');
    }

    if (usedConnectors.length >= 1) {
      grammarPts += 15;
      strengthsHi.push(`वाक्य जोड़ने वाले शब्द (${usedConnectors.slice(0, 2).join(', ')})`);
    } else if (task.cefrLevel !== 'A1') {
      improvementsHi.push('विचार जोड़ने के लिए because, however, although जैसे शब्द जोड़ें।');
    } else {
      grammarPts += 10;
    }

    // Deduct for common grammar pitfalls
    for (const err of COMMON_ERRORS) {
      if (err.pattern.test(raw)) {
        grammarPts = Math.max(0, grammarPts - 10);
        improvementsHi.push(err.noteHi);
      }
    }

    score = Math.min(100, Math.max(0, score + grammarPts));

    let achievedLevel: ExtendedCefrLevel = 'A1';
    if (score >= 82) achievedLevel = task.cefrLevel;
    else if (score >= 60) {
      const prevIdx = Math.max(1, levelScoreMap[task.cefrLevel] - 1);
      achievedLevel = (['A1', 'A2', 'B1', 'B2', 'C1'] as ExtendedCefrLevel[])[
        prevIdx - 1
      ];
    }

    const w = levelScoreMap[task.cefrLevel];
    weightedTotal += w * 100;
    weightedEarned += w * score;

    return {
      task,
      userText: raw,
      wordCount,
      score,
      achievedLevel,
      strengthsHi,
      improvementsHi,
    };
  });

  const overallScore =
    weightedTotal > 0 ? Math.round((weightedEarned / weightedTotal) * 100) : 0;

  let overallLevel: ExtendedCefrLevel = 'A1';
  if (overallScore >= 85 && tasks.some((t) => t.cefrLevel === 'C1')) overallLevel = 'C1';
  else if (overallScore >= 75 && tasks.some((t) => t.cefrLevel === 'B2' || t.cefrLevel === 'C1'))
    overallLevel = 'B2';
  else if (overallScore >= 60) overallLevel = 'B1';
  else if (overallScore >= 40) overallLevel = 'A2';

  const descriptors: Record<ExtendedCefrLevel, { hi: string; en: string }> = {
    A1: {
      hi: 'CEFR A1: आप सरल वाक्यों में अपना परिचय और छोटे दैनिक संदेश लिख सकते हैं।',
      en: 'Can write simple isolated phrases and short personal messages.',
    },
    A2: {
      hi: 'CEFR A2: आप सरल संयोजकों (and, because) के साथ दैनिक जीवन और भूतकाल की घटनाएं लिख सकते हैं।',
      en: 'Can write short, basic descriptions of events, routines, and simple correspondence.',
    },
    B1: {
      hi: 'CEFR B1: आप परिचित विषयों और कार्यस्थल की स्थितियों पर जुड़े हुए, स्पष्ट अनुच्छेद लिख सकते हैं।',
      en: 'Can produce straightforward connected text on familiar, travel, and workplace topics.',
    },
    B2: {
      hi: 'CEFR B2: आप पेशेवर ईमेल और तर्कपूर्ण विषयों पर संतुलित, विस्तृत लेख लिख सकते हैं।',
      en: 'Can write clear, detailed text highlighting advantages, disadvantages, and professional updates.',
    },
    C1: {
      hi: 'CEFR C1: आप जटिल विषयों पर सटीक शब्दावली और उच्च कोटि की सुसंगति के साथ प्रभावशाली लेख लिख सकते हैं।',
      en: 'Can express ideas fluently in clear, well-structured, complex editorial or academic prose.',
    },
  };

  return {
    overallLevel,
    overallScore,
    canDoHi: descriptors[overallLevel].hi,
    canDoEn: descriptors[overallLevel].en,
    results,
  };
}
