import React, { useMemo, useState } from 'react';
import { BookOpen, Search, Volume2 } from 'lucide-react';
import { VOCABULARY } from '../data/curriculum';
import { sfx } from '../utils/sound';
import { speakEnglish } from '../utils/speech';

export const Phrasebook: React.FC = () => {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(VOCABULARY.map((v) => v.category)))],
    []
  );

  const filtered = useMemo(() => {
    const q = query.toLowerCase().trim();
    return VOCABULARY.filter((item) => {
      const matchCat = category === 'All' || item.category === category;
      const matchText =
        !q ||
        item.english.toLowerCase().includes(q) ||
        item.hindi.includes(q) ||
        item.pronunciationHi.includes(q);
      return matchCat && matchText;
    });
  }, [query, category]);

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-20">
      <div className="rounded-3xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-6">
        <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider opacity-90">
          <BookOpen className="w-4 h-4" /> English ↔ हिन्दी Phrasebook
        </div>
        <h2 className="text-2xl font-black mt-1">Vocabulary &amp; Phrases</h2>
        <p className="text-sm font-bold opacity-90 mt-1">
          अंग्रेज़ी शब्द, हिन्दी अर्थ, उच्चारण और उदाहरण सुनें।
        </p>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search English or Hindi word..."
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl border-2 border-slate-200 focus:border-emerald-500 focus:outline-none font-bold text-slate-800"
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => {
              sfx.tap();
              setCategory(cat);
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold transition cursor-pointer ${
              category === cat
                ? 'bg-emerald-500 text-white'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Phrase Cards */}
      <div className="space-y-3">
        {filtered.map((item) => (
          <div
            key={item.id}
            className="rounded-2xl border-2 border-slate-200 bg-white p-4 hover:border-sky-300 transition space-y-2"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                  {item.category}
                </span>
                <h3 className="text-lg font-black text-slate-800 mt-1">{item.english}</h3>
                <p className="text-base font-bold text-emerald-700">{item.hindi}</p>
                <p className="text-xs font-bold text-slate-400 mt-0.5">
                  उच्चारण: {item.pronunciationHi}
                </p>
              </div>
              <button
                type="button"
                onClick={() => speakEnglish(item.english)}
                className="p-3 rounded-xl bg-sky-100 text-sky-600 hover:bg-sky-200 transition shrink-0 cursor-pointer"
                title="Listen"
              >
                <Volume2 className="w-5 h-5" />
              </button>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="text-xs">
                <span className="font-bold text-slate-700">{item.exampleEn}</span>
                <span className="text-slate-400 mx-1.5">•</span>
                <span className="font-semibold text-slate-500">{item.exampleHi}</span>
              </div>
              <button
                type="button"
                onClick={() => speakEnglish(item.exampleEn)}
                className="text-xs font-extrabold text-sky-600 hover:underline shrink-0 cursor-pointer"
              >
                Play Example
              </button>
            </div>
          </div>
        ))}

        {filtered.length === 0 && (
          <div className="text-center py-10 text-slate-400 font-bold">
            No matching phrases found.
          </div>
        )}
      </div>
    </div>
  );
};
