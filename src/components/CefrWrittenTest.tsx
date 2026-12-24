import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  Printer,
  RefreshCw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import {
  type CefrWrittenReport,
  generateCefrWrittenTest,
  gradeCefrWrittenSubmission,
  type TestBand,
  type WrittenTestTask,
} from '../utils/cefrWrittenTest';
import { sfx } from '../utils/sound';

interface CefrWrittenTestProps {
  onExit: () => void;
}

export const CefrWrittenTest: React.FC<CefrWrittenTestProps> = ({ onExit }) => {
  const { earnGameReward, addMistakeBankItem } = useAppStore();

  const [band, setBand] = useState<TestBand>('full');
  const [tasks, setTasks] = useState<WrittenTestTask[]>(() =>
    generateCefrWrittenTest('full')
  );
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [report, setReport] = useState<CefrWrittenReport | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = (nextBand: TestBand) => {
    sfx.tap();
    setBand(nextBand);
    setTasks(generateCefrWrittenTest(nextBand));
    setResponses({});
    setReport(null);
  };

  const handleSubmit = () => {
    const graded = gradeCefrWrittenSubmission(tasks, responses);
    setReport(graded);
    sfx.complete();
    if (graded.overallScore >= 60) {
      confetti({ particleCount: 80, spread: 70, origin: { y: 0.65 } });
    }
    earnGameReward(35, 15);

    graded.results.forEach((r) => {
      if (r.score < 60) {
        addMistakeBankItem({
          id: `cefr-w-${r.task.id}`,
          conceptTag: `cefr_${r.task.cefrLevel}_writing`,
          prompt: r.task.promptHi,
          expectedAnswer: r.task.modelAnswer,
          userAnswer: r.userText || '(skipped)',
          explanationHi: r.task.rubricNoteHi,
        });
      }
    });
  };

  const handleCopyPaper = async () => {
    const text = tasks
      .map(
        (t, i) =>
          `Q${i + 1} [${t.cefrLevel} - ${t.competency}] (Min ${t.minWords} words):\n${t.promptEn}\n(${t.promptHi})\n`
      )
      .join('\n');
    try {
      await navigator.clipboard.writeText(
        `BhashaSetu — CEFR Written Level-Check Test (${band.toUpperCase()})\n\n${text}`
      );
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const answeredCount = tasks.filter(
    (t) => (responses[t.id] || '').trim().length > 0
  ).length;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b-2 border-slate-200 px-4 py-4 sticky top-0 z-10 print:hidden">
        <div className="max-w-3xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-sm font-black text-slate-500 hover:text-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> वापस (Back)
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopyPaper}
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-xs font-black text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" />
              {copied ? 'Copied!' : 'Copy Paper'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="px-3 py-1.5 rounded-xl border-2 border-slate-200 bg-white hover:bg-slate-50 text-xs font-black text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-6 space-y-6 pb-24">
        {/* Generator Controls */}
        <div className="rounded-3xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white p-6 space-y-4 shadow-md">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-black uppercase">
                <FileText className="w-3.5 h-3.5" /> CEFR Companion Volume Rubric
              </div>
              <h1 className="text-2xl font-black mt-1.5">
                CEFR लिखित स्तर परीक्षण (Written Test Generator)
              </h1>
              <p className="text-sm font-bold opacity-90 mt-1">
                नवीनतम CEFR दिशानिर्देशों (A1–C1) के अनुसार अपने लिए नया लिखित टेस्ट जनरेट करें और तुरंत मूल्यांकन पाएं।
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1 print:hidden">
            {[
              { id: 'full' as const, label: 'Full Diagnostic (A1–C1)' },
              { id: 'foundation' as const, label: 'Foundation (A1–A2)' },
              { id: 'professional' as const, label: 'Professional (B1–C1)' },
            ].map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => handleGenerate(b.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-black transition cursor-pointer ${
                  band === b.id
                    ? 'bg-white text-emerald-800 shadow-sm'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {b.label}
              </button>
            ))}

            <button
              type="button"
              onClick={() => handleGenerate(band)}
              className="ml-auto px-3.5 py-2 rounded-xl bg-amber-300 hover:bg-amber-200 text-amber-950 text-xs font-black inline-flex items-center gap-1.5 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> नया टेस्ट बनाएं
            </button>
          </div>
        </div>

        {/* Diagnostic Report View */}
        {report && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl border-2 border-emerald-300 bg-white p-6 space-y-5 shadow-sm"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-14 h-14 rounded-2xl bg-[#58cc02] text-white font-black text-xl flex items-center justify-center shadow-[0_3px_0_#46a302]">
                  {report.overallLevel}
                </div>
                <div>
                  <div className="text-xs font-black uppercase text-emerald-600 inline-flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" /> CEFR Written Evaluation (+35 XP, +15 Gems)
                  </div>
                  <h2 className="text-xl font-black text-slate-800">
                    अनुमानित लिखित स्तर: CEFR {report.overallLevel} ({report.overallScore}%)
                  </h2>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-1">
              <p className="text-sm font-black text-emerald-800">{report.canDoHi}</p>
              <p className="text-xs font-bold text-emerald-700">{report.canDoEn}</p>
            </div>

            <div className="space-y-4">
              {report.results.map((r, i) => (
                <div
                  key={r.task.id}
                  className="rounded-2xl border-2 border-slate-200 p-4 space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-indigo-700">
                      Q{i + 1} • {r.task.competencyHi}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-black ${
                        r.score >= 70
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}
                    >
                      {r.score}% • {r.wordCount} words
                    </span>
                  </div>

                  {r.strengthsHi.length > 0 && (
                    <div className="text-xs font-bold text-emerald-700 flex items-start gap-1.5">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{r.strengthsHi.join(' • ')}</span>
                    </div>
                  )}
                  {r.improvementsHi.length > 0 && (
                    <div className="text-xs font-bold text-amber-800 flex items-start gap-1.5">
                      <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{r.improvementsHi.join(' • ')}</span>
                    </div>
                  )}

                  <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 text-xs space-y-1">
                    <div className="font-black text-slate-600 inline-flex items-center gap-1">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-500" /> आदर्श उत्तर (Model Answer):
                    </div>
                    <p className="font-bold text-slate-800">{r.task.modelAnswer}</p>
                    <p className="font-semibold text-slate-500">{r.task.rubricNoteHi}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        )}

        {/* Written Test Questions */}
        {!report && (
          <div className="space-y-5">
            {tasks.map((task, idx) => {
              const text = responses[task.id] || '';
              const wc = text.trim() ? text.trim().split(/\s+/).length : 0;
              return (
                <div
                  key={task.id}
                  className="rounded-3xl border-2 border-slate-200 bg-white p-5 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 text-xs font-black">
                      प्रश्न {idx + 1} • CEFR {task.cefrLevel} • {task.competencyHi}
                    </span>
                    <span className="text-xs font-extrabold text-slate-400">
                      Words: {wc} / {task.minWords}+ recommended
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base sm:text-lg font-black text-slate-800">
                      {task.promptHi}
                    </h3>
                    <p className="text-sm font-bold text-slate-600 mt-1">
                      {task.promptEn}
                    </p>
                    <p className="text-xs font-bold text-emerald-700 mt-1.5">
                      💡 संकेत: {task.hintHi}
                    </p>
                  </div>

                  <textarea
                    rows={4}
                    value={text}
                    onChange={(e) =>
                      setResponses((prev) => ({
                        ...prev,
                        [task.id]: e.target.value,
                      }))
                    }
                    placeholder="यहाँ अंग्रेज़ी में अपना उत्तर लिखें..."
                    className="w-full p-4 rounded-2xl border-2 border-slate-200 bg-slate-50 focus:bg-white focus:border-emerald-500 focus:outline-none text-sm sm:text-base font-bold text-slate-800"
                  />
                </div>
              );
            })}

            <button
              type="button"
              disabled={answeredCount === 0}
              onClick={handleSubmit}
              className={`w-full py-4 rounded-2xl font-black text-base uppercase tracking-wide ${
                answeredCount > 0
                  ? 'btn-3d btn-3d-green cursor-pointer'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed'
              }`}
            >
              CEFR मूल्यांकन देखें ({answeredCount}/{tasks.length} उत्तर लिखे)
            </button>
          </div>
        )}
      </main>
    </div>
  );
};
