import type { CefrLevel, MistakeTag } from '../types/bhashasetu';

export interface SudharCard {
  hasCorrection: boolean;
  original: string;
  corrected: string;
  explanationHi: string;
  indianEnglishAlt: string;
}

export interface FluencyTip {
  category: string;
  tipHi: string;
  tipEn: string;
}

export interface CoachEvalResult {
  reply: string;
  replyHi: string;
  mistake_tag: MistakeTag;
  sudhar: SudharCard;
  fluencyTip: FluencyTip;
}

function mapCategoryToMistakeTag(category: string): MistakeTag {
  const c = category.toLowerCase();
  if (c.includes('tense')) return 'tenses';
  if (c.includes('article')) return 'articles';
  if (c.includes('preposition')) return 'prepositions';
  if (c.includes('subject') || c.includes('agreement')) return 'subject_verb';
  if (c.includes('hinglish')) return 'hinglish_grammar';
  return 'fluency';
}

interface GrammarRule {
  category: string;
  pattern: RegExp;
  fix: (text: string) => string;
  explanationHi: string;
  indianEnglishAlt: (corrected: string) => string;
  tipHi: string;
  tipEn: string;
}

const DID_PAST_MAP: Record<string, string> = {
  went: 'go',
  ate: 'eat',
  saw: 'see',
  came: 'come',
  told: 'tell',
  took: 'take',
  gave: 'give',
  did: 'do',
  made: 'make',
  wrote: 'write',
  spoke: 'speak',
  bought: 'buy',
  brought: 'bring',
  got: 'get',
  knew: 'know',
  thought: 'think',
  had: 'have',
  drank: 'drink',
  ran: 'run',
  slept: 'sleep',
  met: 'meet',
  said: 'say',
  left: 'leave',
  felt: 'feel',
  found: 'find',
};

const DOES_S_MAP: Record<string, string> = {
  likes: 'like',
  goes: 'go',
  wants: 'want',
  knows: 'know',
  has: 'have',
  needs: 'need',
  works: 'work',
  lives: 'live',
  eats: 'eat',
  drinks: 'drink',
  plays: 'play',
  comes: 'come',
  makes: 'make',
  takes: 'take',
  says: 'say',
  thinks: 'think',
};

const THIRD_PERSON_BASE_TO_S: Record<string, string> = {
  go: 'goes',
  do: 'does',
  have: 'has',
  watch: 'watches',
  teach: 'teaches',
  study: 'studies',
  try: 'tries',
  come: 'comes',
  eat: 'eats',
  drink: 'drinks',
  play: 'plays',
  work: 'works',
  live: 'lives',
  like: 'likes',
  love: 'loves',
  want: 'wants',
  need: 'needs',
  know: 'knows',
  think: 'thinks',
  make: 'makes',
  take: 'takes',
  give: 'gives',
  see: 'sees',
  run: 'runs',
  walk: 'walks',
  read: 'reads',
  write: 'writes',
  speak: 'speaks',
  talk: 'talks',
  help: 'helps',
  say: 'says',
  tell: 'tells',
  sleep: 'sleeps',
  open: 'opens',
  close: 'closes',
  start: 'starts',
  stop: 'stops',
};

const PLURAL_S_TO_BASE: Record<string, string> = Object.fromEntries(
  Object.entries(THIRD_PERSON_BASE_TO_S).map(([base, third]) => [third, base])
);

const STATIVE_VERBS =
  'agree|belong|know|understand|believe|want|need|like|love|hate|remember|forget|seem|depend';

const ACTION_TO_ING: Record<string, string> = {
  go: 'going',
  come: 'coming',
  eat: 'eating',
  work: 'working',
  play: 'playing',
  study: 'studying',
  read: 'reading',
  write: 'writing',
  run: 'running',
  walk: 'walking',
  sleep: 'sleeping',
  wait: 'waiting',
  try: 'trying',
  talk: 'talking',
  speak: 'speaking',
};

const PAST_TENSE_MAP: Record<string, string> = {
  go: 'went',
  come: 'came',
  see: 'saw',
  eat: 'ate',
  buy: 'bought',
  meet: 'met',
  tell: 'told',
  give: 'gave',
  take: 'took',
  make: 'made',
  do: 'did',
  have: 'had',
  am: 'was',
  is: 'was',
  are: 'were',
};

const UNCOUNTABLE_MAP: Record<string, string> = {
  informations: 'information',
  advices: 'advice',
  furnitures: 'furniture',
  equipments: 'equipment',
  homeworks: 'homework',
  luggages: 'luggage',
  baggages: 'baggage',
  knowledges: 'knowledge',
  sceneries: 'scenery',
  poetries: 'poetry',
};

const IRREGULAR_PLURAL_MAP: Record<string, string> = {
  childs: 'children',
  mans: 'men',
  womans: 'women',
  peoples: 'people',
  tooths: 'teeth',
  foots: 'feet',
  mouses: 'mice',
};

function preserveInitialCase(source: string, replacement: string): string {
  if (!source) return replacement;
  if (source[0] === source[0].toUpperCase() && source[0] !== source[0].toLowerCase()) {
    return replacement[0].toUpperCase() + replacement.slice(1);
  }
  return replacement;
}

const GRAMMAR_RULES: GrammarRule[] = [
  {
    category: 'Tenses',
    pattern: new RegExp(
      `\\b(didn'?t|did\\s+not)\\s+(${Object.keys(DID_PAST_MAP).join('|')})\\b`,
      'i'
    ),
    fix: (text) =>
      text.replace(
        new RegExp(
          `\\b(didn'?t|did\\s+not)\\s+(${Object.keys(DID_PAST_MAP).join('|')})\\b`,
          'gi'
        ),
        (_, aux: string, verb: string) =>
          `${aux} ${DID_PAST_MAP[verb.toLowerCase()] ?? verb}`
      ),
    explanationHi:
      '"Did not / didn\'t" के बाद हमेशा verb का पहला रूप (V1) आता है, past tense (V2) नहीं।',
    indianEnglishAlt: (c) => c,
    tipHi: 'नियम याद रखें: did / didn\'t + V1 (मूल क्रिया)।',
    tipEn: 'Always use the base verb (V1) after "did" or "didn\'t".',
  },
  {
    category: 'Tenses',
    pattern: new RegExp(
      `\\b(doesn'?t|does\\s+not)\\s+(${Object.keys(DOES_S_MAP).join('|')})\\b`,
      'i'
    ),
    fix: (text) =>
      text.replace(
        new RegExp(
          `\\b(doesn'?t|does\\s+not)\\s+(${Object.keys(DOES_S_MAP).join('|')})\\b`,
          'gi'
        ),
        (_, aux: string, verb: string) =>
          `${aux} ${DOES_S_MAP[verb.toLowerCase()] ?? verb}`
      ),
    explanationHi:
      '"Does not / doesn\'t" के बाद verb में "-s/-es" नहीं लगता — मूल क्रिया (V1) का प्रयोग करें।',
    indianEnglishAlt: (c) => c,
    tipHi: 'नियम: doesn\'t + V1 (बिना -s/-es के)।',
    tipEn: 'Use the base verb without "-s" after "doesn\'t".',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: /\b(he|she|it)\s+(don'?t|do\s+not)\b/i,
    fix: (text) =>
      text.replace(
        /\b(he|she|it)\s+(don'?t|do\s+not)\b/gi,
        (_, subj: string, aux: string) =>
          `${subj} ${aux.toLowerCase().includes('not') ? 'does not' : "doesn't"}`
      ),
    explanationHi:
      '"He / She / It" के साथ "don\'t" नहीं, बल्कि "doesn\'t" (does not) का प्रयोग होता है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'He/She/It + doesn\'t; I/You/We/They + don\'t।',
    tipEn: 'Use "doesn\'t" with he, she, and it.',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: /\b(i|you|we|they)\s+(doesn'?t|does\s+not)\b/i,
    fix: (text) =>
      text.replace(
        /\b(i|you|we|they)\s+(doesn'?t|does\s+not)\b/gi,
        (_, subj: string, aux: string) =>
          `${subj} ${aux.toLowerCase().includes('not') ? 'do not' : "don't"}`
      ),
    explanationHi:
      '"I / You / We / They" के साथ "doesn\'t" नहीं, बल्कि "don\'t" (do not) लगता है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'I/You/We/They के साथ हमेशा "don\'t" का प्रयोग करें।',
    tipEn: 'Use "don\'t" with I, you, we, and they.',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: /\bi\s+(is|are)\b/i,
    fix: (text) => text.replace(/\b(i)\s+(is|are)\b/gi, '$1 am'),
    explanationHi: '"I" के साथ वर्तमान काल में हमेशा "am" लगता है ("is" या "are" नहीं)।',
    indianEnglishAlt: (c) => c,
    tipHi: 'I के साथ हमेशा "am" (या भूतकाल में "was") का प्रयोग करें।',
    tipEn: 'Always pair "I" with "am" in the present tense.',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: /\b(you|we|they)\s+(is|am|was)\b/i,
    fix: (text) =>
      text.replace(
        /\b(you|we|they)\s+(is|am|was)\b/gi,
        (_, subj: string, be: string) =>
          `${subj} ${be.toLowerCase() === 'was' ? 'were' : 'are'}`
      ),
    explanationHi:
      '"You / We / They" के साथ "is/am/was" की जगह "are" (या भूतकाल में "were") का प्रयोग करें।',
    indianEnglishAlt: (c) => c,
    tipHi: 'You/We/They के साथ "are" या "were" लगता है।',
    tipEn: 'Use "are" or "were" with you, we, and they.',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: /\b(he|she|it)\s+(am|are|were)\b/i,
    fix: (text) =>
      text.replace(
        /\b(he|she|it)\s+(am|are|were)\b/gi,
        (_, subj: string, be: string) =>
          `${subj} ${be.toLowerCase() === 'were' ? 'was' : 'is'}`
      ),
    explanationHi:
      '"He / She / It" के साथ "are/were" की जगह "is" (या भूतकाल में "was") लगता है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'एकवचन कर्ता (He/She/It) के साथ "is" या "was" का प्रयोग करें।',
    tipEn: 'Use "is" or "was" with singular subjects (he, she, it).',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: /\b(i|you|we|they)\s+has\b/i,
    fix: (text) => text.replace(/\b(i|you|we|they)\s+has\b/gi, '$1 have'),
    explanationHi: '"I / You / We / They" के साथ "has" नहीं, "have" का प्रयोग होता है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'I/You/We/They + have; He/She/It + has।',
    tipEn: 'Use "have" with I, you, we, and they.',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: /\b(he|she|it)\s+have\b/i,
    fix: (text) => text.replace(/\b(he|she|it)\s+have\b/gi, '$1 has'),
    explanationHi: '"He / She / It" के साथ "have" नहीं, "has" का प्रयोग होता है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'He/She/It के साथ "has" का प्रयोग करें।',
    tipEn: 'Use "has" with he, she, and it.',
  },
  {
    category: 'Tenses',
    pattern: new RegExp(
      `\\b(i|you|we|they|he|she|it)\\s+(am|is|are)\\s+(${STATIVE_VERBS})\\b`,
      'i'
    ),
    fix: (text) =>
      text.replace(
        new RegExp(
          `\\b(i|you|we|they|he|she|it)\\s+(am|is|are)\\s+(${STATIVE_VERBS})\\b`,
          'gi'
        ),
        (_, subj: string, _be: string, verb: string) => {
          const lowerSubj = subj.toLowerCase();
          const lowerVerb = verb.toLowerCase();
          const fixedVerb =
            lowerSubj === 'he' || lowerSubj === 'she' || lowerSubj === 'it'
              ? THIRD_PERSON_BASE_TO_S[lowerVerb] ?? `${lowerVerb}s`
              : lowerVerb;
          return `${subj} ${fixedVerb}`;
        }
      ),
    explanationHi:
      '"Agree, know, believe, want, like" जैसी क्रियाओं (stative verbs) के साथ "am/is/are" नहीं लगता — सीधे Simple Present बोलें।',
    indianEnglishAlt: (c) => c,
    tipHi: '"I am agree" की जगह सीधे "I agree" बोलें।',
    tipEn: 'Do not use "am/is/are" before stative verbs like agree, know, or want.',
  },
  {
    category: 'Tenses',
    pattern: new RegExp(
      `\\b(i|you|we|they|he|she|it)\\s+(am|is|are)\\s+(${Object.keys(ACTION_TO_ING).join('|')})\\b`,
      'i'
    ),
    fix: (text) =>
      text.replace(
        new RegExp(
          `\\b(i|you|we|they|he|she|it)\\s+(am|is|are)\\s+(${Object.keys(ACTION_TO_ING).join('|')})\\b`,
          'gi'
        ),
        (_, subj: string, be: string, verb: string) =>
          `${subj} ${be} ${ACTION_TO_ING[verb.toLowerCase()] ?? `${verb}ing`}`
      ),
    explanationHi:
      '"am / is / are" के बाद मुख्य क्रिया में "-ing" (Continuous form) लगता है, केवल V1 नहीं।',
    indianEnglishAlt: (c) => c,
    tipHi: 'नियम: is / am / are + Verb-ing (जैसे "I am going")।',
    tipEn: 'Use the "-ing" form of the verb after am, is, or are.',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: new RegExp(
      `(?<!\\b(?:did|does|will|would|can|could|should|must|may|might|to|let\\s+him|let\\s+her)\\s+)\\b(he|she|it)\\s+(${Object.keys(THIRD_PERSON_BASE_TO_S).join('|')})\\b`,
      'i'
    ),
    fix: (text) =>
      text.replace(
        new RegExp(
          `(?<!\\b(?:did|does|will|would|can|could|should|must|may|might|to)\\s+)\\b(he|she|it)\\s+(${Object.keys(THIRD_PERSON_BASE_TO_S).join('|')})\\b`,
          'gi'
        ),
        (_, subj: string, verb: string) =>
          `${subj} ${THIRD_PERSON_BASE_TO_S[verb.toLowerCase()] ?? `${verb}s`}`
      ),
    explanationHi:
      'Simple Present में "He / She / It" के साथ क्रिया (verb) में "-s" या "-es" जोड़ना ज़रूरी है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'He/She/It + V1(-s/-es) — जैसे "He goes", "She likes"।',
    tipEn: 'Add "-s" or "-es" to present-tense verbs after he, she, or it.',
  },
  {
    category: 'Subject-Verb Agreement',
    pattern: new RegExp(
      `\\b(i|you|we|they)\\s+(${Object.keys(PLURAL_S_TO_BASE).join('|')})\\b`,
      'i'
    ),
    fix: (text) =>
      text.replace(
        new RegExp(
          `\\b(i|you|we|they)\\s+(${Object.keys(PLURAL_S_TO_BASE).join('|')})\\b`,
          'gi'
        ),
        (_, subj: string, verb: string) =>
          `${subj} ${PLURAL_S_TO_BASE[verb.toLowerCase()] ?? verb}`
      ),
    explanationHi:
      '"I / You / We / They" के साथ Simple Present में क्रिया में "-s/-es" नहीं लगता।',
    indianEnglishAlt: (c) => c,
    tipHi: 'I/You/We/They के साथ verb का मूल रूप (बिना -s) बोलें।',
    tipEn: 'Do not add "-s" to verbs after I, you, we, or they.',
  },
  {
    category: 'Tenses',
    pattern: new RegExp(
      `\\b(yesterday|last\\s+(?:night|week|month|year))\\b[^.?!]*\\b(${Object.keys(PAST_TENSE_MAP).join('|')})\\b`,
      'i'
    ),
    fix: (text) =>
      text.replace(
        new RegExp(
          `(\\b(?:yesterday|last\\s+(?:night|week|month|year))\\b[^.?!]*?)\\b(${Object.keys(PAST_TENSE_MAP).join('|')})\\b`,
          'gi'
        ),
        (_, prefix: string, verb: string) =>
          `${prefix}${PAST_TENSE_MAP[verb.toLowerCase()] ?? verb}`
      ),
    explanationHi:
      '"Yesterday" या "Last week/night" भूतकाल (Past) बताते हैं, इसलिए इनके साथ verb का Past form (V2) लगाएं।',
    indianEnglishAlt: (c) => c,
    tipHi: 'बीते समय के शब्दों (yesterday, last week) के साथ हमेशा Past Tense (V2) प्रयोग करें।',
    tipEn: 'Use past-tense verbs with past time expressions like "yesterday".',
  },
  {
    category: 'Prepositions',
    pattern: /\bdiscuss\s+about\b/i,
    fix: (text) => text.replace(/\bdiscuss\s+about\b/gi, (m) => preserveInitialCase(m, 'discuss')),
    explanationHi: '"Discuss" के साथ "about" नहीं लगता — सीधे "discuss + topic" बोलें।',
    indianEnglishAlt: () => 'Let us talk about this topic together.',
    tipHi: 'Verb "discuss" के बाद किसी preposition की ज़रूरत नहीं होती।',
    tipEn: 'Avoid adding "about" after "discuss".',
  },
  {
    category: 'Workplace Usage',
    pattern: /\brevert\s+back\b/i,
    fix: (text) => text.replace(/\brevert\s+back\b/gi, (m) => preserveInitialCase(m, 'reply')),
    explanationHi:
      '"Revert" का अर्थ ही वापस आना होता है, इसलिए "revert back" की जगह "reply" या "get back to you" बोलें।',
    indianEnglishAlt: () => 'I will get back to you shortly.',
    tipHi: 'ईमेल और बातचीत में "reply" या "get back to you" सबसे पेशेवर लगता है।',
    tipEn: 'Use "reply" or "get back to you" instead of "revert back".',
  },
  {
    category: 'Redundancy',
    pattern: /\breturn\s+back\b/i,
    fix: (text) => text.replace(/\breturn\s+back\b/gi, (m) => preserveInitialCase(m, 'return')),
    explanationHi: '"Return" का अर्थ ही वापस आना/लौटाना है, इसलिए इसके साथ "back" न लगाएं।',
    indianEnglishAlt: (c) => c,
    tipHi: '"Return back" के बजाय सिर्फ़ "return" या "come back" बोलें।',
    tipEn: 'Avoid "back" after "return" or "repeat again".',
  },
  {
    category: 'Redundancy',
    pattern: /\brepeat\s+again\b/i,
    fix: (text) => text.replace(/\brepeat\s+again\b/gi, (m) => preserveInitialCase(m, 'repeat')),
    explanationHi: '"Repeat" का अर्थ ही दोबारा कहना है, इसलिए "again" की ज़रूरत नहीं है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'सिर्फ़ "Please repeat that" बोलें।',
    tipEn: 'Use "repeat" without "again".',
  },
  {
    category: 'Tenses',
    pattern: /\bi\s+am\s+having\b(?=.*\b(doubt|question|problem|car|brother|sister|fever|headache)\b)/i,
    fix: (text) =>
      text.replace(/\bi\s+am\s+having\b/gi, 'I have'),
    explanationHi:
      'स्वामित्व, बीमारी या सवाल बताने के लिए "I am having" की जगह "I have" का प्रयोग होता है।',
    indianEnglishAlt: () => 'I have a quick question about this.',
    tipHi: 'Stative verbs (have, know, like) के साथ "-ing" रूप से बचें।',
    tipEn: 'Use Simple Present "I have" for possession or questions.',
  },
  {
    category: 'Articles',
    pattern: /\ba\s+(apple|orange|umbrella|egg|elephant|hour|honest|idea|indian|interview|example|email|office|answer|animal|uncle|aunt)\b/i,
    fix: (text) =>
      text.replace(
        /\b(a)\s+(apple|orange|umbrella|egg|elephant|hour|honest|idea|indian|interview|example|email|office|answer|animal|uncle|aunt)\b/gi,
        (_, a: string, word: string) => `${preserveInitialCase(a, 'an')} ${word}`
      ),
    explanationHi:
      'Vowel sound (स्वर ध्वनि — a, e, i, o, u या silent h जैसे hour) से शुरू होने वाले शब्दों से पहले "a" नहीं, "an" लगता है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'शब्द के उच्चारण की पहली ध्वनि स्वर हो तो "an" लगाएं।',
    tipEn: 'Use "an" before words that start with a vowel sound.',
  },
  {
    category: 'Articles',
    pattern: /\ban\s+(book|boy|girl|car|dog|cat|house|home|man|woman|pen|table|chair|school|teacher|student|university|european|useful|one)\b/i,
    fix: (text) =>
      text.replace(
        /\b(an)\s+(book|boy|girl|car|dog|cat|house|home|man|woman|pen|table|chair|school|teacher|student|university|european|useful|one)\b/gi,
        (_, an: string, word: string) => `${preserveInitialCase(an, 'a')} ${word}`
      ),
    explanationHi:
      'व्यंजन ध्वनि (consonant sound — जैसे book, car, university, useful) से पहले "an" नहीं, "a" लगता है।',
    indianEnglishAlt: (c) => c,
    tipHi: '"University" और "useful" की ध्वनि "य" से शुरू होती है, इसलिए "a" लगता है।',
    tipEn: 'Use "a" before words starting with a consonant sound.',
  },
  {
    category: 'Comparatives',
    pattern: /\bmore\s+(better|taller|shorter|bigger|smaller|faster|slower|older|younger|easier|harder|cheaper|richer|poorer|stronger|weaker|happier|nicer|wiser|greater|higher|lower)\b/i,
    fix: (text) =>
      text.replace(
        /\bmore\s+(better|taller|shorter|bigger|smaller|faster|slower|older|younger|easier|harder|cheaper|richer|poorer|stronger|weaker|happier|nicer|wiser|greater|higher|lower)\b/gi,
        (_, adj: string) => adj
      ),
    explanationHi:
      '"Better, taller, bigger" पहले से comparative रूप हैं, इनके आगे "more" नहीं लगता।',
    indianEnglishAlt: (c) => c,
    tipHi: 'एक साथ दो comparative ("more better") का प्रयोग न करें।',
    tipEn: 'Never use "more" before "-er" comparatives or "better".',
  },
  {
    category: 'Nouns',
    pattern: new RegExp(`\\b(${Object.keys(UNCOUNTABLE_MAP).join('|')})\\b`, 'i'),
    fix: (text) =>
      text.replace(
        new RegExp(`\\b(${Object.keys(UNCOUNTABLE_MAP).join('|')})\\b`, 'gi'),
        (word) => preserveInitialCase(word, UNCOUNTABLE_MAP[word.toLowerCase()] ?? word)
      ),
    explanationHi:
      '"Information, advice, furniture, luggage, homework" uncountable nouns हैं — इनका बहुवचन (-s) नहीं बनता।',
    indianEnglishAlt: (c) => c,
    tipHi: 'Uncountable nouns को हमेशा singular रखें (जैसे "some information")।',
    tipEn: 'Keep uncountable nouns like information and advice singular.',
  },
  {
    category: 'Nouns',
    pattern: new RegExp(`\\b(${Object.keys(IRREGULAR_PLURAL_MAP).join('|')})\\b`, 'i'),
    fix: (text) =>
      text.replace(
        new RegExp(`\\b(${Object.keys(IRREGULAR_PLURAL_MAP).join('|')})\\b`, 'gi'),
        (word) =>
          preserveInitialCase(word, IRREGULAR_PLURAL_MAP[word.toLowerCase()] ?? word)
      ),
    explanationHi:
      'यह एक irregular plural है — सही बहुवचन रूप (children, men, women, people) का प्रयोग करें।',
    indianEnglishAlt: (c) => c,
    tipHi: 'Irregular plurals में "-s" नहीं जोड़ा जाता।',
    tipEn: 'Use standard irregular plural forms like children and people.',
  },
  {
    category: 'Prepositions',
    pattern: /\b(explain|listen)\s+me\b/i,
    fix: (text) =>
      text.replace(/\b(explain|listen)\s+me\b/gi, (_, v: string) => `${v} to me`),
    explanationHi: '"Explain" और "listen" के बाद व्यक्ति से पहले "to" लगाना ज़रूरी है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'सही प्रयोग: "listen to me" और "explain to me"।',
    tipEn: 'Always include "to" in "listen to me" and "explain to me".',
  },
  {
    category: 'Word Choice',
    pattern: /\bsaid\s+me\b/i,
    fix: (text) => text.replace(/\bsaid\s+me\b/gi, (m) => preserveInitialCase(m, 'told me')),
    explanationHi: '"Said me" गलत है — "told me" या "said to me" बोलें।',
    indianEnglishAlt: (c) => c,
    tipHi: 'Tell + व्यक्ति ("told me"), Say + to + व्यक्ति ("said to me")।',
    tipEn: 'Use "told me" or "said to me" instead of "said me".',
  },
  {
    category: 'Prepositions',
    pattern: /\bgood\s+in\b/i,
    fix: (text) => text.replace(/\bgood\s+in\b/gi, (m) => preserveInitialCase(m, 'good at')),
    explanationHi: 'किसी विषय या कौशल में अच्छा होने के लिए "good in" नहीं, "good at" बोलते हैं।',
    indianEnglishAlt: (c) => c,
    tipHi: 'कौशल के लिए हमेशा "good at" प्रयोग करें।',
    tipEn: 'Use "good at" for skills and subjects.',
  },
  {
    category: 'Prepositions',
    pattern: /\bmarried\s+with\b/i,
    fix: (text) => text.replace(/\bmarried\s+with\b/gi, (m) => preserveInitialCase(m, 'married to')),
    explanationHi: '"Married" के साथ "with" नहीं, "to" लगता है ("married to")।',
    indianEnglishAlt: (c) => c,
    tipHi: 'सही प्रयोग: "married to someone"।',
    tipEn: 'Use "married to" instead of "married with".',
  },
  {
    category: 'Indian English',
    pattern: /\bmyself\s+([A-Z][a-z]+)\b/,
    fix: (text) => text.replace(/\bmyself\s+([A-Z][a-z]+)\b/g, 'I am $1'),
    explanationHi: 'परिचय देते समय "Myself + नाम" के बजाय "I am + नाम" या "My name is + नाम" बोलें।',
    indianEnglishAlt: () => 'Hi, my name is ...',
    tipHi: 'परिचय की शुरुआत हमेशा "I am ..." या "My name is ..." से करें।',
    tipEn: 'Introduce yourself with "I am ..." or "My name is ...".',
  },
  {
    category: 'Indian English',
    pattern: /\bwhat\s+is\s+your\s+good\s+name\b/i,
    fix: (text) =>
      text.replace(/\bwhat\s+is\s+your\s+good\s+name\b/gi, (m) =>
        preserveInitialCase(m, 'what is your name')
      ),
    explanationHi: 'अंग्रेज़ी में "good name" नहीं बोला जाता — सीधे "What is your name?" पूछें।',
    indianEnglishAlt: () => 'May I know your name, please?',
    tipHi: 'विनम्रता के लिए "May I know your name?" बोल सकते हैं।',
    tipEn: 'Use "What is your name?" or "May I know your name?".',
  },
  {
    category: 'Indian English',
    pattern: /\bcousin\s+(brother|sister)\b/i,
    fix: (text) => text.replace(/\bcousin\s+(brother|sister)\b/gi, 'cousin'),
    explanationHi: '"Cousin" के साथ "brother" या "sister" नहीं जोड़ते — सिर्फ़ "cousin" बोलें।',
    indianEnglishAlt: (c) => c,
    tipHi: 'सिर्फ़ "He/She is my cousin" कहना सही है।',
    tipEn: 'Say "cousin" without adding "brother" or "sister".',
  },
  {
    category: 'Modals',
    pattern: /\bcan\s+able\s+to\b/i,
    fix: (text) => text.replace(/\bcan\s+able\s+to\b/gi, 'can'),
    explanationHi: '"Can" और "able to" का अर्थ एक ही है — दोनों एक साथ नहीं लगते।',
    indianEnglishAlt: (c) => c,
    tipHi: 'या तो "I can ..." बोलें या "I am able to ..."।',
    tipEn: 'Never combine "can" and "able to" together.',
  },
  {
    category: 'Nouns',
    pattern: /\bone\s+of\s+(?:my|the)\s+(friend|brother|sister|teacher|student|colleague|book|movie)\b/i,
    fix: (text) =>
      text.replace(
        /\b(one\s+of\s+(?:my|the)\s+)(friend|brother|sister|teacher|student|colleague|book|movie)\b/gi,
        (_, prefix: string, noun: string) => `${prefix}${noun}s`
      ),
    explanationHi: '"One of my / the" के बाद हमेशा बहुवचन (plural noun — जैसे friends) आता है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'नियम: one of my + plural noun (एक से ज़्यादा में से एक)।',
    tipEn: 'Use a plural noun after "one of my" or "one of the".',
  },
  {
    category: 'Questions',
    pattern: /^(why|where|when|what|how)\s+(you|he|she|they|we|it)\s+(are|is|were|was|can|will)\b/i,
    fix: (text) =>
      text.replace(
        /^(why|where|when|what|how)\s+(you|he|she|they|we|it)\s+(are|is|were|was|can|will)\b/i,
        (_, wh: string, subj: string, aux: string) =>
          `${wh} ${aux.toLowerCase()} ${subj.toLowerCase()}`
      ),
    explanationHi:
      'सवाल पूछते समय सहायक क्रिया (is/are/can/will) कर्ता (you/he/she) से पहले आती है।',
    indianEnglishAlt: (c) => c,
    tipHi: 'प्रश्न संरचना: Wh-word + helping verb + subject।',
    tipEn: 'Place the auxiliary verb before the subject in questions.',
  },
];

const HINGLISH_PATTERN =
  /\b(main|mujhe|mera|meri|mere|kya|hai|hain|hoon|nahi|kaise|karna|chahiye|kal|aaj|thik|achha|yaar|bhai|batao|bolo|samjha)\b/i;

export function evaluateGrammarLocally(
  userMessage: string,
  cefrLevel: CefrLevel,
  scenario: string
): CoachEvalResult {
  const trimmed = userMessage.trim();

  if (HINGLISH_PATTERN.test(trimmed)) {
    const corrected = `Try saying that fully in English: "${trimmed}"`;
    return {
      reply: `I understood your Hinglish! Let's practice saying that cleanly in English. How would you phrase it without Hindi words?`,
      replyHi:
        'आपका Hinglish भाव बिल्कुल समझ में आया! अब इसे पूरा अंग्रेज़ी में बोलने का अभ्यास करें।',
      mistake_tag: 'hinglish_grammar',
      sudhar: {
        hasCorrection: true,
        original: trimmed,
        corrected,
        explanationHi:
          'आपका Hinglish भाव बिल्कुल सही है! पूरा वाक्य अंग्रेज़ी में बोलने का अभ्यास करें।',
        indianEnglishAlt: 'Could you help me express this in natural English?',
      },
      fluencyTip: {
        category: 'Hinglish → English',
        tipHi: 'Hinglish में सोचना सामान्य है—धीरे-धीरे मुख्य क्रियाएं अंग्रेज़ी में बदलें।',
        tipEn: 'Great intent! Gradually replace Hindi filler words with English equivalents.',
      },
    };
  }

  let working = trimmed;
  const matchedRules: GrammarRule[] = [];

  for (const rule of GRAMMAR_RULES) {
    if (rule.pattern.test(working)) {
      const next = rule.fix(working);
      if (next !== working) {
        working = next;
        matchedRules.push(rule);
      }
    }
  }

  if (matchedRules.length > 0) {
    const primary = matchedRules[0];
    const explanationHi =
      matchedRules.length === 1
        ? primary.explanationHi
        : matchedRules.map((r) => `• ${r.explanationHi}`).join(' ');

    return {
      reply: `Good effort! Watch the grammar here—instead of "${trimmed}", say "${working}". Want to try another sentence?`,
      replyHi: `अच्छी कोशिश! व्याकरण में थोड़ा सुधार है—"${working}" बोलना सही होगा। एक और वाक्य बनाकर देखें?`,
      mistake_tag: mapCategoryToMistakeTag(primary.category),
      sudhar: {
        hasCorrection: true,
        original: trimmed,
        corrected: working,
        explanationHi,
        indianEnglishAlt: primary.indianEnglishAlt(working),
      },
      fluencyTip: {
        category: primary.category,
        tipHi: primary.tipHi,
        tipEn: primary.tipEn,
      },
    };
  }

  if (trimmed.split(/\s+/).length < 3) {
    const expanded = `${trimmed.replace(/[.!?]+$/, '')}, please.`;
    return {
      reply: `Good start! Try making it a complete sentence, like "${expanded}". What would you like to say next?`,
      replyHi: `अच्छी शुरुआत! इसे पूरा वाक्य बनाकर बोलें, जैसे "${expanded}"।`,
      mistake_tag: 'fluency',
      sudhar: {
        hasCorrection: true,
        original: trimmed,
        corrected: expanded,
        explanationHi:
          'बातचीत को विनम्र और पूरा बनाने के लिए कम से कम 4–5 शब्दों का पूरा वाक्य बोलने की कोशिश करें।',
        indianEnglishAlt: `Could you help me with ${trimmed.toLowerCase()}?`,
      },
      fluencyTip: {
        category: 'Fluency',
        tipHi: 'एक-दो शब्दों के बजाय पूरा वाक्य बोलने की आदत डालें।',
        tipEn: 'Try expanding short replies into full polite sentences.',
      },
    };
  }

  const repliesByLevel: Record<CefrLevel, { reply: string; replyHi: string }> = {
    A1: {
      reply: `Well done! Your sentence is grammatically clear for "${scenario}". What would you like to say next?`,
      replyHi: 'शाबाश! आपका वाक्य व्याकरण की दृष्टि से सही है। अब आप आगे क्या बोलना चाहेंगे?',
    },
    A2: {
      reply: `Nice, accurate sentence for "${scenario}"! Keep going—tell me one more detail in English.`,
      replyHi: 'बढ़िया और सही वाक्य! अब इसी बातचीत में एक और जानकारी अंग्रेज़ी में जोड़ें।',
    },
    B1: {
      reply: `Good, natural phrasing for "${scenario}"! How would you respond if someone asked a follow-up question?`,
      replyHi: 'अच्छा और सही वाक्य! अगर सामने वाला एक और सवाल पूछे तो आप क्या कहेंगे?',
    },
    B2: {
      reply: `Well articulated and accurate! Can you add one more supporting detail in "${scenario}"?`,
      replyHi: 'बहुत सधा हुआ और सही वाक्य! अब इसी विषय में एक और विवरण जोड़ें।',
    },
  };

  return {
    ...repliesByLevel[cefrLevel],
    mistake_tag: 'none',
    sudhar: {
      hasCorrection: false,
      original: trimmed,
      corrected: trimmed,
      explanationHi: 'आपका वाक्य व्याकरण की दृष्टि से सही है!',
      indianEnglishAlt: trimmed,
    },
    fluencyTip: {
      category: 'Fluency',
      tipHi: 'आत्मविश्वास के साथ पूरे वाक्य बोलें और छोटे शब्दों (a, the, to) पर ध्यान दें।',
      tipEn: 'Speak in complete sentences and keep a steady, natural rhythm.',
    },
  };
}
