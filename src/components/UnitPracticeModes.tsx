import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  Mic,
  MicOff,
  PenTool,
  RotateCcw,
  Turtle,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  READING_PASSAGES,
  SPEAKING_DRILLS,
  WRITING_PROMPTS,
} from '../data/bhashasetuData';
import { useAppStore } from '../store/useAppStore';
import type { CefrLevel } from '../types/bhashasetu';
import { sfx } from '../utils/sound';
import { analyzeSpokenEnglish } from '../utils/speakingFeedback';
import {
  isSpeechRecognitionSupported,
  normalizeText,
  speakEnglish,
  startEnglishRecognition,
} from '../utils/speech';

/* ============================================================================
 * 1. READING PRACTICE (Tap-to-Translate + Audio + Comprehension MCQ)
 * ========================================================================== */
export const ReadingPracticeMode: React.FC<{
  cefrLevel: CefrLevel;
  onExit: () => void;
}> = ({ cefrLevel, onExit }) => {
  const { showIpa, showEnglishGloss, earnGameReward } = useAppStore();

  const passages = useMemo(() => {
    const matched = READING_PASSAGES.filter((p) => p.cefrLevel === cefrLevel);
    return matched.length > 0 ? matched : READING_PASSAGES;
  }, [cefrLevel]);

  const [idx, setIdx] = useState(0);
  const [activeWord, setActiveWord] = useState<{
    word: string;
    meaningHi: string;
    ipa: string;
    translitHi: string;
  } | null>(null);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const passage = passages[idx % passages.length];
  const tokens = passage.passageEn.split(/\s+/);

  const handleWordTap = (rawToken: string) => {
    const clean = rawToken.toLowerCase().replace(/[.,!?;:'"’‘“”]/g, '');
    speakEnglish(clean);
    sfx.tap();
    const gloss = passage.glossary[clean];
    if (gloss) {
      setActiveWord({ word: clean, ...gloss });
    } else {
      setActiveWord({
        word: clean,
        meaningHi: 'ऊपर दिए संदर्भ में इसका अर्थ देखें (उच्चारण सुनें)',
        ipa: '',
        translitHi: '',
      });
    }
  };

  const isCorrect = selectedOption === passage.correctAnswer;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="max-w-2xl w-full mx-auto px-4 pt-6 pb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-black text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> वापस (Back)
        </button>
        <span className="px-3 py-1 rounded-full bg-sky-100 text-sky-700 text-xs font-black inline-flex items-center gap-1.5">
          <BookOpen className="w-3.5 h-3.5" /> पठन अभ्यास • CEFR {passage.cefrLevel}
        </span>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 space-y-6 pb-20">
        <div>
          <span className="text-xs font-black uppercase text-emerald-600">
            {passage.scenario}
          </span>
          <h2 className="text-2xl font-black text-slate-800 mt-0.5">{passage.titleHi}</h2>
          {showEnglishGloss && (
            <p className="text-xs font-bold text-slate-400">{passage.titleEn}</p>
          )}
        </div>

        {/* Interactive Passage Card */}
        <div className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-slate-500">
              किसी भी शब्द पर टैप करके हिन्दी अर्थ देखें:
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakEnglish(passage.passageEn, false)}
                className="p-2 rounded-xl bg-sky-100 text-sky-600 hover:bg-sky-200 cursor-pointer"
                title="Listen normal"
              >
                <Volume2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(passage.passageEn, true)}
                className="p-2 rounded-xl bg-white border border-slate-200 text-sky-600 hover:bg-slate-100 cursor-pointer"
                title="Listen slowly"
              >
                <Turtle className="w-4 h-4" />
              </button>
            </div>
          </div>

          <p className="text-lg font-bold text-slate-800 leading-loose flex flex-wrap gap-x-1.5 gap-y-1">
            {tokens.map((tok, i) => {
              const clean = tok.toLowerCase().replace(/[.,!?;:'"’‘“”]/g, '');
              const hasGlossary = Boolean(passage.glossary[clean]);
              return (
                <button
                  key={`${tok}-${i}`}
                  type="button"
                  onClick={() => handleWordTap(tok)}
                  className={`px-1 rounded-lg transition cursor-pointer ${
                    hasGlossary
                      ? 'underline decoration-dotted decoration-sky-500 hover:bg-sky-100 text-slate-900'
                      : 'hover:bg-slate-200/70'
                  }`}
                >
                  {tok}
                </button>
              );
            })}
          </p>

          {activeWord && (
            <div className="rounded-2xl border-2 border-sky-300 bg-white p-3.5 flex items-center justify-between gap-3">
              <div>
                <div className="font-black text-sky-700 text-base">{activeWord.word}</div>
                <div className="text-sm font-bold text-slate-800">{activeWord.meaningHi}</div>
                {showIpa && (activeWord.ipa || activeWord.translitHi) && (
                  <div className="text-xs font-semibold text-slate-500 mt-0.5">
                    {activeWord.ipa} {activeWord.translitHi && `• ${activeWord.translitHi}`}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() => speakEnglish(activeWord.word)}
                className="p-2 rounded-xl bg-sky-50 text-sky-600 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Comprehension MCQ */}
        <div className="space-y-3">
          <h3 className="text-lg font-black text-slate-800">{passage.questionHi}</h3>
          {showEnglishGloss && (
            <p className="text-xs font-bold text-slate-400 -mt-2">{passage.questionEn}</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {passage.options.map((opt) => {
              const active = selectedOption === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={checked}
                  onClick={() => {
                    sfx.tap();
                    setSelectedOption(opt);
                  }}
                  className={`p-4 rounded-2xl border-2 text-left font-bold transition cursor-pointer ${
                    checked && opt === passage.correctAnswer
                      ? 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : checked && active && !isCorrect
                      ? 'border-rose-400 bg-rose-50 text-rose-700'
                      : active
                      ? 'border-sky-400 bg-sky-50 text-sky-700 shadow-[0_4px_0_#38bdf8]'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 shadow-[0_4px_0_#e2e8f0]'
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
        </div>

        {!checked ? (
          <button
            type="button"
            disabled={!selectedOption}
            onClick={() => {
              setChecked(true);
              if (isCorrect) {
                sfx.correct();
                earnGameReward(15, 5);
              } else {
                sfx.wrong();
              }
            }}
            className={`w-full py-4 rounded-2xl font-black uppercase ${
              selectedOption
                ? 'btn-3d btn-3d-green cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            उत्तर जांचें (Check)
          </button>
        ) : (
          <div
            className={`rounded-2xl p-4 border-2 space-y-3 ${
              isCorrect
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-rose-50 border-rose-300 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2 font-black">
              {isCorrect ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
              {isCorrect ? 'बहुत बढ़िया! +15 XP' : `सही उत्तर: ${passage.correctAnswer}`}
            </div>
            <p className="text-sm font-bold">{passage.explanationHi}</p>
            <button
              type="button"
              onClick={() => {
                setChecked(false);
                setSelectedOption(null);
                setActiveWord(null);
                setIdx((i) => i + 1);
              }}
              className="w-full py-3 rounded-xl font-black btn-3d btn-3d-blue cursor-pointer"
            >
              अगला गद्यांश (Next Passage)
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

/* ============================================================================
 * 2. WRITING PRACTICE (Tiles + Free Typing + Inline Diff + Why This Works)
 * ========================================================================== */
export const WritingPracticeMode: React.FC<{
  cefrLevel: CefrLevel;
  onExit: () => void;
}> = ({ cefrLevel, onExit }) => {
  const { earnGameReward, addMistakeBankItem } = useAppStore();

  const prompts = useMemo(() => {
    const matched = WRITING_PROMPTS.filter((p) => p.cefrLevel === cefrLevel);
    return matched.length > 0 ? matched : WRITING_PROMPTS;
  }, [cefrLevel]);

  const [idx, setIdx] = useState(0);
  const [textInput, setTextInput] = useState('');
  const [checked, setChecked] = useState(false);

  const prompt = prompts[idx % prompts.length];

  const diffTokens = useMemo(() => {
    if (!checked) return [];
    const expectedWords = prompt.expectedAnswer.split(/\s+/);
    const userWords = new Set(normalizeText(textInput).split(' ').filter(Boolean));
    return expectedWords.map((w) => ({
      word: w,
      matched: userWords.has(normalizeText(w)),
    }));
  }, [checked, prompt.expectedAnswer, textInput]);

  const isExactOrAccepted = useMemo(() => {
    const valid = [prompt.expectedAnswer, ...(prompt.acceptedAnswers ?? [])].map(normalizeText);
    return valid.includes(normalizeText(textInput));
  }, [prompt, textInput]);

  const handleCheck = () => {
    if (!textInput.trim()) return;
    setChecked(true);
    if (isExactOrAccepted) {
      sfx.correct();
      earnGameReward(15, 5);
    } else {
      sfx.wrong();
      addMistakeBankItem({
        id: `write-${prompt.id}`,
        conceptTag: prompt.conceptTag,
        prompt: prompt.promptHi,
        expectedAnswer: prompt.expectedAnswer,
        userAnswer: textInput.trim(),
        explanationHi: prompt.whyItWorksHi,
      });
    }
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="max-w-2xl w-full mx-auto px-4 pt-6 pb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-sm font-black text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> वापस (Back)
        </button>
        <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-black inline-flex items-center gap-1.5">
          <PenTool className="w-3.5 h-3.5" /> लेखन अभ्यास • CEFR {prompt.cefrLevel}
        </span>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 space-y-5 pb-20">
        <div className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-5 space-y-2">
          <div className="text-xs font-black uppercase text-emerald-600">
            अंग्रेज़ी में अनुवाद लिखें (Translate to English)
          </div>
          <h2 className="text-2xl font-black text-slate-800">{prompt.promptHi}</h2>
          <p className="text-xs font-bold text-slate-500">💡 संकेत: {prompt.hintHi}</p>
        </div>

        {/* Helpful Word Tiles to tap into input */}
        <div className="space-y-2">
          <div className="text-xs font-extrabold text-slate-400">
            टैप करके शब्द जोड़ें या सीधे नीचे टाइप करें:
          </div>
          <div className="flex flex-wrap gap-2">
            {prompt.wordTiles.map((tile, i) => (
              <button
                key={`${tile}-${i}`}
                type="button"
                disabled={checked}
                onClick={() => {
                  sfx.tap();
                  setTextInput((prev) => (prev.trim() ? `${prev.trim()} ${tile}` : tile));
                }}
                className="px-3.5 py-2 rounded-xl font-bold text-sm btn-3d btn-3d-white cursor-pointer"
              >
                {tile}
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={3}
          value={textInput}
          disabled={checked}
          onChange={(e) => setTextInput(e.target.value)}
          placeholder="यहाँ अंग्रेज़ी वाक्य लिखें..."
          className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-white focus:border-sky-400 focus:outline-none text-lg font-bold text-slate-800"
        />

        {!checked ? (
          <button
            type="button"
            disabled={!textInput.trim()}
            onClick={handleCheck}
            className={`w-full py-4 rounded-2xl font-black uppercase ${
              textInput.trim()
                ? 'btn-3d btn-3d-green cursor-pointer'
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            जांचें (Check Writing)
          </button>
        ) : (
          <div
            className={`rounded-2xl p-5 border-2 space-y-3 ${
              isExactOrAccepted
                ? 'bg-emerald-50 border-emerald-300'
                : 'bg-amber-50 border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between">
              <span
                className={`font-black text-base flex items-center gap-2 ${
                  isExactOrAccepted ? 'text-emerald-700' : 'text-amber-800'
                }`}
              >
                {isExactOrAccepted ? (
                  <>
                    <CheckCircle2 className="w-5 h-5" /> बिल्कुल सही! +15 XP
                  </>
                ) : (
                  <>
                    <XCircle className="w-5 h-5" /> सुधार देखें (Inline Diff):
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => speakEnglish(prompt.expectedAnswer)}
                className="p-2 rounded-xl bg-white text-sky-600 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
              </button>
            </div>

            {/* Inline Word-Level Diff */}
            <div className="flex flex-wrap gap-1.5 bg-white/80 p-3 rounded-xl border border-slate-200">
              {diffTokens.map((dt, i) => (
                <span
                  key={`${dt.word}-${i}`}
                  className={`px-2 py-0.5 rounded-lg text-sm font-extrabold ${
                    dt.matched
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-rose-100 text-rose-700 underline decoration-wavy'
                  }`}
                >
                  {dt.word}
                </span>
              ))}
            </div>

            <div className="text-xs font-bold text-slate-700 bg-white/70 p-3 rounded-xl">
              <span className="font-black text-indigo-700">यह क्यों सही है (Why this works): </span>
              {prompt.whyItWorksHi}
            </div>

            <button
              type="button"
              onClick={() => {
                setChecked(false);
                setTextInput('');
                setIdx((i) => i + 1);
              }}
              className="w-full py-3 rounded-xl font-black btn-3d btn-3d-blue cursor-pointer"
            >
              अगला वाक्य (Next Prompt)
            </button>
          </div>
        )}
      </main>
    </div>
  );
};

/* ============================================================================
 * 3. SPEAKING PRACTICE (Shadowing + Word Highlights + Retry Controls)
 * ========================================================================== */
export const SpeakingPracticeMode: React.FC<{
  cefrLevel: CefrLevel;
  onExit: () => void;
}> = ({ cefrLevel, onExit }) => {
  const { showIpa, earnGameReward } = useAppStore();

  const drills = useMemo(() => {
    const matched = SPEAKING_DRILLS.filter((d) => d.cefrLevel === cefrLevel);
    return matched.length > 0 ? matched : SPEAKING_DRILLS;
  }, [cefrLevel]);

  const [idx, setIdx] = useState(0);
  const [spoken, setSpoken] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const stopRef = useRef<(() => void) | null>(null);

  const drill = drills[idx % drills.length];
  const analysis = useMemo(
    () => (spoken.trim() ? analyzeSpokenEnglish(drill.targetEn, spoken) : null),
    [drill.targetEn, spoken]
  );

  const handleMic = () => {
    if (!isSpeechRecognitionSupported()) {
      setError('इस ब्राउज़र में SpeechRecognition उपलब्ध नहीं है। कृपया Chrome/Edge का उपयोग करें।');
      return;
    }
    setError(null);
    setIsListening(true);
    stopRef.current = startEnglishRecognition(
      (transcript) => {
        setSpoken(transcript);
        const res = analyzeSpokenEnglish(drill.targetEn, transcript);
        if (res.isPass) {
          sfx.correct();
          earnGameReward(15, 5);
        } else {
          sfx.wrong();
        }
      },
      (err) => setError(`माइक समस्या: ${err}`),
      () => setIsListening(false)
    );
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <header className="max-w-2xl w-full mx-auto px-4 pt-6 pb-4 flex items-center justify-between">
        <button
          type="button"
          onClick={() => {
            stopRef.current?.();
            onExit();
          }}
          className="inline-flex items-center gap-1.5 text-sm font-black text-slate-500 hover:text-slate-800 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" /> वापस (Back)
        </button>
        <span className="px-3 py-1 rounded-full bg-purple-100 text-purple-700 text-xs font-black inline-flex items-center gap-1.5">
          <Mic className="w-3.5 h-3.5" /> बोलने का अभ्यास • CEFR {drill.cefrLevel}
        </span>
      </header>

      <main className="flex-1 max-w-2xl w-full mx-auto px-4 py-4 space-y-5 pb-20">
        <div className="rounded-3xl border-2 border-slate-200 bg-slate-50 p-6 space-y-3">
          <div className="text-xs font-black text-indigo-600">{drill.contextHi}</div>
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-2xl font-black text-slate-800">{drill.targetEn}</h2>
              <p className="text-sm font-bold text-emerald-700 mt-1">{drill.meaningHi}</p>
              {showIpa && (
                <p className="text-xs font-semibold text-slate-500 mt-1">
                  {drill.ipa} • {drill.translitHi}
                </p>
              )}
            </div>
            <div className="flex gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => speakEnglish(drill.targetEn, false)}
                className="p-2.5 rounded-xl bg-sky-100 text-sky-600 cursor-pointer"
                title="Normal"
              >
                <Volume2 className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => speakEnglish(drill.targetEn, true)}
                className="p-2.5 rounded-xl bg-white border border-slate-200 text-sky-600 cursor-pointer"
                title="Slow"
              >
                <Turtle className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="text-xs font-bold text-slate-600 pt-2 border-t border-slate-200">
            🎯 टिप: {drill.focusTipHi}
          </div>
        </div>

        <button
          type="button"
          disabled={isListening}
          onClick={handleMic}
          className={`w-full py-4 rounded-2xl font-black text-base flex items-center justify-center gap-2 btn-3d cursor-pointer ${
            isListening ? 'btn-3d-red animate-pulse' : 'btn-3d-blue'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="w-5 h-5" /> सुन रहा हूँ... अभी बोलें
            </>
          ) : (
            <>
              <Mic className="w-5 h-5" /> सुनकर दोहराएं (Shadow &amp; Speak)
            </>
          )}
        </button>

        {error && <p className="text-xs font-bold text-rose-500 text-center">{error}</p>}

        {analysis && (
          <div
            className={`rounded-2xl border-2 p-4 space-y-3 ${
              analysis.isPass
                ? 'bg-emerald-50 border-emerald-300'
                : 'bg-amber-50 border-amber-300'
            }`}
          >
            <div className="flex items-center justify-between font-black text-sm">
              <span>सुना गया: &ldquo;{spoken}&rdquo;</span>
              <span className="px-2.5 py-0.5 rounded-full bg-white text-slate-800">
                {analysis.accuracyPct}% Match
              </span>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {analysis.wordResults.map((wr, i) => (
                <span
                  key={`${wr.word}-${i}`}
                  className={`px-2 py-0.5 rounded-lg text-xs font-extrabold ${
                    wr.matched
                      ? 'bg-emerald-200 text-emerald-900'
                      : 'bg-amber-200 text-amber-900 underline'
                  }`}
                >
                  {wr.word}
                </span>
              ))}
            </div>

            <div className="text-xs font-bold text-slate-700">
              <p>💡 {analysis.suggestionHi}</p>
              <p className="text-slate-500 mt-0.5">{analysis.suggestionEn}</p>
            </div>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setSpoken('');
                  setError(null);
                }}
                className="flex-1 py-2.5 rounded-xl font-black text-xs btn-3d btn-3d-white flex items-center justify-center gap-1 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" /> फिर से बोलें (Retry)
              </button>
              <button
                type="button"
                onClick={() => {
                  setSpoken('');
                  setError(null);
                  setIdx((i) => i + 1);
                }}
                className="flex-1 py-2.5 rounded-xl font-black text-xs btn-3d btn-3d-green cursor-pointer"
              >
                अगला अभ्यास (Next)
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
};
