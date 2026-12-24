export interface NewspaperWord {
  id: string;
  word: string;
  pos: 'adj' | 'verb' | 'noun';
  ipa: string;
  translitHi: string;
  meaningHi: string;
  synonymEn: string;
  newspaperSentence: string;
  sentenceHi: string;
  blankSentence: string;
}

export const NEWSPAPER_WORDS: NewspaperWord[] = [
  {
    id: 'nw-1',
    word: 'Stringent',
    pos: 'adj',
    ipa: '/ˈstrɪndʒənt/',
    translitHi: 'स्ट्रिंजेंट',
    meaningHi: 'कठोर / सख़्त',
    synonymEn: 'Strict',
    newspaperSentence: 'The court ordered stringent measures to curb air pollution.',
    sentenceHi: 'अदालत ने वायु प्रदूषण रोकने के लिए सख़्त कदम उठाने का आदेश दिया।',
    blankSentence: 'The court ordered ___ measures to curb air pollution.',
  },
  {
    id: 'nw-2',
    word: 'Mitigate',
    pos: 'verb',
    ipa: '/ˈmɪtɪɡeɪt/',
    translitHi: 'मिटिगेट',
    meaningHi: 'कम करना / हल्का करना',
    synonymEn: 'Reduce',
    newspaperSentence: 'Early warnings helped mitigate the impact of the cyclone.',
    sentenceHi: 'समय पर मिली चेतावनी ने चक्रवात के असर को कम करने में मदद की।',
    blankSentence: 'Early warnings helped ___ the impact of the cyclone.',
  },
  {
    id: 'nw-3',
    word: 'Unprecedented',
    pos: 'adj',
    ipa: '/ʌnˈpresɪdentɪd/',
    translitHi: 'अनप्रेसिडेंटेड',
    meaningHi: 'अभूतपूर्व (जो पहले कभी न हुआ हो)',
    synonymEn: 'Never seen before',
    newspaperSentence: 'Digital payments saw unprecedented growth across rural India.',
    sentenceHi: 'ग्रामीण भारत में डिजिटल भुगतान में अभूतपूर्व वृद्धि देखी गई।',
    blankSentence: 'Digital payments saw ___ growth across rural India.',
  },
  {
    id: 'nw-4',
    word: 'Consensus',
    pos: 'noun',
    ipa: '/kənˈsensəs/',
    translitHi: 'कन्सेंसस',
    meaningHi: 'सर्वसम्मति / आम सहमति',
    synonymEn: 'General agreement',
    newspaperSentence: 'All parties reached a consensus on the new education policy.',
    sentenceHi: 'नई शिक्षा नीति पर सभी दलों के बीच आम सहमति बन गई।',
    blankSentence: 'All parties reached a ___ on the new education policy.',
  },
  {
    id: 'nw-5',
    word: 'Expedite',
    pos: 'verb',
    ipa: '/ˈekspədaɪt/',
    translitHi: 'एक्सपेडाइट',
    meaningHi: 'तेज़ करना / शीघ्र पूरा करना',
    synonymEn: 'Speed up',
    newspaperSentence: 'The ministry promised to expedite the pending highway projects.',
    sentenceHi: 'मंत्रालय ने लंबित हाईवे परियोजनाओं को तेज़ करने का वादा किया।',
    blankSentence: 'The ministry promised to ___ the pending highway projects.',
  },
  {
    id: 'nw-6',
    word: 'Pragmatic',
    pos: 'adj',
    ipa: '/præɡˈmætɪk/',
    translitHi: 'प्रैग्मैटिक',
    meaningHi: 'व्यावहारिक (तर्कसंगत)',
    synonymEn: 'Practical',
    newspaperSentence: 'Economists praised the budget for taking a pragmatic approach.',
    sentenceHi: 'अर्थशास्त्रियों ने व्यावहारिक दृष्टिकोण अपनाने के लिए बजट की सराहना की।',
    blankSentence: 'Economists praised the budget for taking a ___ approach.',
  },
  {
    id: 'nw-7',
    word: 'Resilient',
    pos: 'adj',
    ipa: '/rɪˈzɪliənt/',
    translitHi: 'रेज़िलिएंट',
    meaningHi: 'लचीला / मुश्किलों से जल्दी उबरने वाला',
    synonymEn: 'Strong & adaptable',
    newspaperSentence: 'Small businesses proved remarkably resilient after the slowdown.',
    sentenceHi: 'मंदी के बाद छोटे व्यवसाय बेहद मज़बूती से उबरे।',
    blankSentence: 'Small businesses proved remarkably ___ after the slowdown.',
  },
  {
    id: 'nw-8',
    word: 'Scrutiny',
    pos: 'noun',
    ipa: '/ˈskruːtəni/',
    translitHi: 'स्क्रूटिनी',
    meaningHi: 'गहन जांच / बारीकी से निरीक्षण',
    synonymEn: 'Close inspection',
    newspaperSentence: 'The new recruitment process came under strict public scrutiny.',
    sentenceHi: 'नई भर्ती प्रक्रिया कड़ी सार्वजनिक जांच के दायरे में आ गई।',
    blankSentence: 'The new recruitment process came under strict public ___.',
  },
  {
    id: 'nw-9',
    word: 'Bolster',
    pos: 'verb',
    ipa: '/ˈboʊlstər/',
    translitHi: 'बोल्स्टर',
    meaningHi: 'मज़बूत करना / सहारा देना',
    synonymEn: 'Strengthen',
    newspaperSentence: 'Fresh investments will bolster domestic manufacturing.',
    sentenceHi: 'नए निवेश से घरेलू विनिर्माण को मज़बूती मिलेगी।',
    blankSentence: 'Fresh investments will ___ domestic manufacturing.',
  },
  {
    id: 'nw-10',
    word: 'Imperative',
    pos: 'adj',
    ipa: '/ɪmˈperətɪv/',
    translitHi: 'इम्पैरेटिव',
    meaningHi: 'अत्यंत आवश्यक / अनिवार्य',
    synonymEn: 'Crucial / Essential',
    newspaperSentence: 'It is imperative to conserve groundwater before summer.',
    sentenceHi: 'गर्मियों से पहले भूजल को बचाना अत्यंत आवश्यक है।',
    blankSentence: 'It is ___ to conserve groundwater before summer.',
  },
  {
    id: 'nw-11',
    word: 'Ambiguous',
    pos: 'adj',
    ipa: '/æmˈbɪɡjuəs/',
    translitHi: 'एम्बिग्यूअस',
    meaningHi: 'अस्पष्ट (जिसके दो अर्थ निकलें)',
    synonymEn: 'Unclear',
    newspaperSentence: 'Voters criticized the leader for giving an ambiguous statement.',
    sentenceHi: 'मतदाताओं ने अस्पष्ट बयान देने पर नेता की आलोचना की।',
    blankSentence: 'Voters criticized the leader for giving an ___ statement.',
  },
  {
    id: 'nw-12',
    word: 'Exacerbate',
    pos: 'verb',
    ipa: '/ɪɡˈzæsərbeɪt/',
    translitHi: 'इग्ज़ैसर्बेट',
    meaningHi: 'स्थिति को और बिगाड़ना',
    synonymEn: 'Worsen',
    newspaperSentence: 'Heavy traffic jams exacerbate urban air quality issues.',
    sentenceHi: 'भारी ट्रैफिक जाम शहरों की हवा की समस्या को और बिगाड़ देता है।',
    blankSentence: 'Heavy traffic jams ___ urban air quality issues.',
  },
];

export interface VocabQuizQuestion {
  id: string;
  wordItem: NewspaperWord;
  mode: 'context' | 'meaning';
  promptHi: string;
  promptEn: string;
  options: string[];
  correctAnswer: string;
}

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

export function buildNewspaperVocabQuiz(count: number = 8): VocabQuizQuestion[] {
  const selected = shuffle(NEWSPAPER_WORDS).slice(0, count);

  return selected.map((item, idx) => {
    const isContext = idx % 2 === 0;
    const distractors = shuffle(
      NEWSPAPER_WORDS.filter((w) => w.id !== item.id)
    ).slice(0, 3);

    if (isContext) {
      return {
        id: `nwq-${item.id}-ctx`,
        wordItem: item,
        mode: 'context',
        promptHi: 'अख़बार के इस वाक्य को पूरा करने के लिए सही शब्द चुनें:',
        promptEn: item.blankSentence,
        options: shuffle([item.word, ...distractors.map((d) => d.word)]),
        correctAnswer: item.word,
      };
    }

    return {
      id: `nwq-${item.id}-mean`,
      wordItem: item,
      mode: 'meaning',
      promptHi: `"${item.word}" (${item.synonymEn}) का सही हिन्दी अर्थ चुनें:`,
      promptEn: item.newspaperSentence,
      options: shuffle([item.meaningHi, ...distractors.map((d) => d.meaningHi)]),
      correctAnswer: item.meaningHi,
    };
  });
}
