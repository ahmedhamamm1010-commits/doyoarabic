import React, { useState } from 'react';
import { BookOpen, Moon, Volume2, Loader2, Search, Globe2, AlertTriangle, Plus } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { generateStoryApi, playEnglishSpeech } from '@/src/lib/gemini/client';
import { ARABIC_COGNATES, COMMON_ARABIC_ERRORS, DIALECT_COMPARISON } from '@/src/lib/content/seedUnits';
import { BUILTIN_DICTIONARY } from '@/src/lib/content/seedExercises';
import { useUserStore } from '@/src/stores/userStore';
import type { GeneratedStory } from '@/src/types';

export const StoriesAndLabScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { cefrLevel, weakTopics, settings, addWordsRead, addXp, vocabNotes, addVocabNote } = useUserStore();
  const [tab, setTab] = useState<'stories' | 'dictionary' | 'arabic_lab'>('stories');
  const [loadingStory, setLoadingStory] = useState(false);
  const [story, setStory] = useState<GeneratedStory | null>(null);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [dictQuery, setDictQuery] = useState('');
  const [noteEn, setNoteEn] = useState('');
  const [noteAr, setNoteAr] = useState('');

  const handleGenerate = async (mode: 'daily' | 'bedtime') => {
    setLoadingStory(true);
    setAnswers({});
    try {
      const res = await generateStoryApi({ level: cefrLevel, weakTopics, mode });
      setStory(res);
      addWordsRead(res.bodyEn.split(/\s+/).length);
      addXp(15);
    } catch {
      // Offline curated fallback story
      setStory({
        titleEn: 'Morning Coffee in Amman',
        titleAr: 'قهوة الصباح في عمّان',
        bodyEn:
          'Every morning, Tariq walks to a small bakery near his house. The smell of fresh bread and cardamom coffee fills the quiet street. He always greets the baker with a warm smile and practices a few English sentences before work. Today, a friendly tourist asks him for directions to the nearest museum. Tariq feels proud because he answers clearly and politely in English. Consistency in small daily habits turns a difficult language into a joyful adventure.',
        summaryAr: 'يمارس طارق الإنجليزية في طريقه للعمل ويساعد سائحًا بوضوح وثقة، ليكتشف قوة الاستمرارية اليومية.',
        vocab: [
          { en: 'Bakery', ar: 'مخبز', translit: 'بيكري' },
          { en: 'Directions', ar: 'اتجاهات', translit: 'دايركشنز' },
          { en: 'Consistency', ar: 'استمرارية', translit: 'كونسيستنسي' },
          { en: 'Politely', ar: 'بأدب', translit: 'بولايتلي' },
        ],
        questions: [
          {
            q: 'Where does Tariq walk every morning?',
            options: ['To a small bakery', 'To the airport', 'To the hospital'],
            answer: 'To a small bakery',
          },
          {
            q: 'What does the tourist ask for?',
            options: ['Directions to the museum', 'A cup of tea', 'A job interview'],
            answer: 'Directions to the museum',
          },
        ],
      });
      onToast('تم عرض قصة محفوظة محليًا (يعمل دون إنترنت).', 'info');
    } finally {
      setLoadingStory(false);
    }
  };

  const filteredDict = BUILTIN_DICTIONARY.filter(
    (d) =>
      d.en.toLowerCase().includes(dictQuery.toLowerCase()) ||
      d.ar.includes(dictQuery)
  );

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">القصص ومختبر العربية</h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#98AEB9]">قصص بمستواك، قاموس ناطق، المتشابهات العربية، واللهجات العالمية</p>
        </div>
        <div className="flex gap-1.5 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1 dark:border-[#37464F] dark:bg-[#1A2B32]">
          {[
            { id: 'stories', label: 'القصص', icon: BookOpen },
            { id: 'dictionary', label: 'القاموس', icon: Search },
            { id: 'arabic_lab', label: 'مختبر العربية', icon: Globe2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as 'stories' | 'dictionary' | 'arabic_lab')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  tab === t.id
                    ? 'bg-white text-[#58A700] border border-[#E5E5E5] dark:bg-[#131F24] dark:text-[#7CE02B] dark:border-[#37464F]'
                    : 'text-[#777777] dark:text-[#98AEB9]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {tab === 'stories' && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-3">
            <Button3D variant="primary" onClick={() => handleGenerate('daily')} disabled={loadingStory}>
              {loadingStory ? <Loader2 className="h-4 w-4 animate-spin" /> : <BookOpen className="h-4 w-4" />}
              قصة يومية بمستواي ({cefrLevel})
            </Button3D>
            <Button3D variant="premium" onClick={() => handleGenerate('bedtime')} disabled={loadingStory}>
              <Moon className="h-4 w-4" />
              قصة ما قبل النوم للأطفال
            </Button3D>
          </div>

          {story && (
            <Card className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="font-en text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">{story.titleEn}</h2>
                  <p className="text-sm font-extrabold text-[#58A700] dark:text-[#7CE02B]">{story.titleAr}</p>
                </div>
                <Button3D
                  variant="accent"
                  size="sm"
                  onClick={() => playEnglishSpeech(story.bodyEn, { accent: settings.accent, speed: settings.voiceSpeed })}
                >
                  <Volume2 className="h-4 w-4" />
                  استمع للقصة
                </Button3D>
              </div>

              <p className="font-en rounded-2xl bg-[#F7F7F7] p-5 text-lg font-bold leading-9 text-[#3C3C3C] dark:bg-[#131F24] dark:text-[#E5EFF4]">
                {story.bodyEn}
              </p>

              <p className="text-sm font-bold text-[#555555] dark:text-[#BFD1DA]">الملخص: {story.summaryAr}</p>

              <div className="space-y-2">
                <h3 className="text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">مفردات القصة</h3>
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {story.vocab.map((v, i) => (
                    <div key={i} className="flex items-center justify-between rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F] dark:bg-[#131F24]">
                      <div>
                        <p className="font-en font-black text-[#3C3C3C] dark:text-[#F1F7FB]">{v.en}</p>
                        <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">{v.ar} · {v.translit}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playEnglishSpeech(v.en, { accent: settings.accent })}
                        className="text-[#1CB0F6] cursor-pointer"
                        aria-label={`نطق ${v.en}`}
                      >
                        <Volume2 className="h-5 w-5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h3 className="text-base font-black text-[#3C3C3C] dark:text-[#F1F7FB]">اختبر فهمك</h3>
                {story.questions.map((q, qi) => (
                  <div key={qi} className="space-y-2 rounded-2xl bg-[#F7F7F7] p-4 dark:bg-[#131F24]">
                    <p className="font-en font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">{q.q}</p>
                    <div className="flex flex-wrap gap-2">
                      {q.options.map((opt) => {
                        const chosen = answers[qi] === opt;
                        const isRight = opt === q.answer;
                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setAnswers((a) => ({ ...a, [qi]: opt }))}
                            className={`font-en btn-3d px-3 py-1.5 text-xs font-extrabold ${
                              chosen
                                ? isRight
                                  ? 'border-[#58A700] bg-[#58CC02] text-white'
                                  : 'border-[#D33131] bg-[#FF4B4B] text-white'
                                : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-[#F1F7FB]'
                            }`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {tab === 'dictionary' && (
        <div className="space-y-5">
          <div className="relative">
            <Search className="pointer-events-none absolute right-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#AFAFAF]" />
            <input
              type="text"
              value={dictQuery}
              onChange={(e) => setDictQuery(e.target.value)}
              placeholder="ابحث عن كلمة بالإنجليزية أو بالعربية..."
              className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-white py-3 pr-12 pl-4 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:outline-none dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89]"
            />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {filteredDict.map((w) => (
              <Card key={w.en} padding="sm" className="flex items-center justify-between gap-2">
                <div>
                  <p className="font-en text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">{w.en}</p>
                  <p className="text-sm font-bold text-[#58A700] dark:text-[#7CE02B]">{w.ar}</p>
                  <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">{w.translit} · {w.pos}</p>
                </div>
                <button
                  type="button"
                  onClick={() => playEnglishSpeech(w.en, { accent: settings.accent })}
                  className="btn-3d flex h-11 w-11 shrink-0 items-center justify-center border-[#1899D6] bg-[#1CB0F6] text-white"
                  aria-label={`نطق ${w.en}`}
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </Card>
            ))}
          </div>

          <Card className="space-y-3">
            <h3 className="font-black text-[#3C3C3C] dark:text-[#F1F7FB]">دفتر مفرداتي الخاصة ({vocabNotes.length})</h3>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                dir="ltr"
                value={noteEn}
                onChange={(e) => setNoteEn(e.target.value)}
                placeholder="Word in English"
                className="font-en flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89]"
              />
              <input
                type="text"
                value={noteAr}
                onChange={(e) => setNoteAr(e.target.value)}
                placeholder="المعنى بالعربية"
                className="flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89]"
              />
              <Button3D
                size="sm"
                onClick={() => {
                  if (!noteEn.trim() || !noteAr.trim()) return;
                  addVocabNote(noteEn.trim(), noteAr.trim(), '');
                  setNoteEn('');
                  setNoteAr('');
                  onToast('أُضيفت الكلمة إلى دفترك المحلي!', 'success');
                }}
              >
                <Plus className="h-4 w-4" />
                حفظ
              </Button3D>
            </div>
            {vocabNotes.length > 0 && (
              <div className="grid gap-2 sm:grid-cols-2">
                {vocabNotes.slice(0, 8).map((n) => (
                  <div key={n.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-3 py-2 text-sm font-bold text-[#3C3C3C] dark:bg-[#131F24] dark:text-[#F1F7FB]">
                    <span>
                      <strong className="font-en">{n.en}</strong> — {n.ar}
                    </span>
                    <button
                      type="button"
                      onClick={() => playEnglishSpeech(n.en, { accent: settings.accent })}
                      className="text-[#1CB0F6] cursor-pointer"
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      )}

      {tab === 'arabic_lab' && (
        <div className="space-y-6">
          {/* Arabic Cognates */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">كاشف المتشابهات: كلمات إنجليزية أصلها عربي</h2>
            <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-5">
              {ARABIC_COGNATES.map((c) => (
                <div key={c.en} className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-center dark:border-[#37464F] dark:bg-[#131F24]">
                  <p className="font-en font-black text-[#3C3C3C] dark:text-[#F1F7FB]">{c.en}</p>
                  <p className="text-sm font-extrabold text-[#58A700] dark:text-[#7CE02B]">{c.ar}</p>
                  <p className="text-[11px] font-bold text-[#777777] dark:text-[#98AEB9]">{c.translit}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Common Arabic Speaker Errors */}
          <Card className="space-y-3">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-[#FF4B4B]" />
              <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">قاعدة الأخطاء الشائعة للناطقين بالعربية</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {COMMON_ARABIC_ERRORS.map((err, i) => (
                <div key={i} className="space-y-1.5 rounded-xl border-2 border-[#E5E5E5] p-3.5 dark:border-[#37464F] dark:bg-[#131F24]">
                  <p className="font-en text-sm font-bold text-[#D33131] line-through dark:text-[#FF7878]">✗ {err.wrong}</p>
                  <p className="font-en text-sm font-black text-[#58A700] dark:text-[#7CE02B]">✓ {err.right}</p>
                  <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">{err.whyAr}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* Dialect Comparison Table */}
          <Card className="space-y-3 overflow-x-auto">
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">مقارنة اللهجات: الأمريكية / البريطانية / الأسترالية</h2>
            <table className="w-full min-w-[480px] text-right text-sm">
              <thead>
                <tr className="border-b-2 border-[#E5E5E5] text-[#777777] dark:border-[#37464F] dark:text-[#98AEB9]">
                  <th className="py-2 font-extrabold">المعنى</th>
                  <th className="py-2 font-extrabold">US 🇺🇸</th>
                  <th className="py-2 font-extrabold">UK 🇬🇧</th>
                  <th className="py-2 font-extrabold">AU 🇦🇺</th>
                </tr>
              </thead>
              <tbody>
                {DIALECT_COMPARISON.map((row) => (
                  <tr key={row.conceptAr} className="border-b border-[#F0F0F0] font-bold dark:border-[#24323A]">
                    <td className="py-2.5 text-[#3C3C3C] dark:text-[#F1F7FB]">{row.conceptAr}</td>
                    <td className="font-en py-2.5 text-[#1899D6] dark:text-[#58C4FF]">{row.us}</td>
                    <td className="font-en py-2.5 text-[#A55EDB] dark:text-[#D19BFF]">{row.uk}</td>
                    <td className="font-en py-2.5 text-[#CC7700] dark:text-[#FFB84D]">{row.au}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        </div>
      )}
    </div>
  );
};
