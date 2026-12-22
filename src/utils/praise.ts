export interface PraisePhrase {
  en: string;
  hi: string;
}

export const CORRECT_PRAISES: PraisePhrase[] = [
  { en: 'Awesome!', hi: 'बहुत बढ़िया!' },
  { en: 'Fantastic!', hi: 'शानदार!' },
  { en: 'Well done!', hi: 'शाबाश!' },
  { en: 'Brilliant!', hi: 'लाजवाब!' },
  { en: 'Spot on!', hi: 'बिल्कुल सही!' },
  { en: 'Superb!', hi: 'उत्कृष्ट!' },
  { en: 'Way to go!', hi: 'वाह, बहुत खूब!' },
  { en: 'You nailed it!', hi: 'कमाल कर दिया!' },
  { en: 'Great job!', hi: 'बहुत अच्छे!' },
  { en: 'Impressive!', hi: 'प्रभावशाली!' },
];

export const COMBO_PRAISES: PraisePhrase[] = [
  { en: 'On fire!', hi: 'लगातार सही! कमाल!' },
  { en: 'Unstoppable!', hi: 'रुकने वाले नहीं! शानदार!' },
  { en: 'Amazing streak!', hi: 'ग़ज़ब की लय!' },
  { en: 'Pure genius!', hi: 'अद्भुत! बहुत तेज़!' },
];

export const COMPLETION_PRAISES: PraisePhrase[] = [
  {
    en: 'Amazing progress!',
    hi: 'शाबाश! आपकी अंग्रेज़ी हर दिन बेहतर हो रही है।',
  },
  {
    en: 'You are shining!',
    hi: 'बहुत खूब! आपने यह सत्र शानदार तरीके से पूरा किया।',
  },
  {
    en: 'Proud of your effort!',
    hi: 'ग़ज़ब! लगातार अभ्यास ही सफलता की कुंजी है।',
  },
  {
    en: 'Keep up the great work!',
    hi: 'लाजवाब! ऐसे ही मज़े से सीखते रहिए।',
  },
];

export function getRandomPraise(isCombo: boolean = false): PraisePhrase {
  const pool = isCombo ? COMBO_PRAISES : CORRECT_PRAISES;
  return pool[Math.floor(Math.random() * pool.length)];
}

export function getRandomCompletionPraise(): PraisePhrase {
  return COMPLETION_PRAISES[Math.floor(Math.random() * COMPLETION_PRAISES.length)];
}
