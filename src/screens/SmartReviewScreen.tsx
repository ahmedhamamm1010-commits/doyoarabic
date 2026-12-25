import React, { useMemo, useState } from 'react';
import { Sparkles, RotateCcw, Volume2, Loader2, FileText, BookOpen } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { getDueCards, predictRetention } from '@/src/lib/srs/scheduler';
import { generateExercisesApi, playEnglishSpeech } from '@/src/lib/gemini/client';
import { useUserStore } from '@/src/stores/userStore';
import { LessonScreen } from './LessonScreen';
import type { Exercise } from '@/src/types';

export const SmartReviewScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { exerciseHistory, weakTopics, srsCards, cefrLevel, skillTreePath, settings } = useUserStore();
  const [flippedId, setFlippedId] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [activeLesson, setActiveLesson] = useState<{ title: string; items: Exercise[] } | null>(null);
  const [customText, setCustomText] = useState('');

  const dueCards = useMemo(() => getDueCards(srsCards), [srsCards]);
  const mistakes = useMemo(() => exerciseHistory.filter((h) => !h.correct).slice(0, 20), [exerciseHistory]);

  const groupedMistakes = useMemo(() => {
    const map: Record<string, typeof mistakes> = {};
    for (const m of mistakes) {
      if (!map[m.topic]) map[m.topic] = [];
      map[m.topic].push(m);
    }
    return Object.entries(map);
  }, [mistakes]);

  const handleGenerateSmart = async (sourceText = '') => {
    setLoadingAi(true);
    try {
      const items = await generateExercisesApi({
        weakTopics,
        level: cefrLevel,
        track: skillTreePath,
        count: 5,
        sourceText,
      });
      if (!items.length) throw new Error('لم يتم توليد تمارين.');
      setActiveLesson({
        title: sourceText ? 'اختبار من نصك المخصص' : 'مراجعة ذكية لنقاط ضعفك',
        items,
      });
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر الاتصال بالذكاء الاصطناعي.', 'error');
    } finally {
      setLoadingAi(false);
    }
  };

  if (activeLesson) {
    return (
      <div className="space-y-4">
        <Button3D variant="secondary" size="sm" onClick={() => setActiveLesson(null)}>
          العودة للمراجعة
        </Button3D>
        <LessonScreen customExercises={activeLesson.items} customTitle={activeLesson.title} />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col gap-3 rounded-2xl border-b-4 border-[#CC7700] bg-[#FF9600] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-black">المراجعة الذكية (SM-2)</h1>
          <p className="mt-1 text-sm font-bold opacity-95">
            نقاط التركيز الحالية: {weakTopics.join(' · ') || 'ممتاز! لا توجد أخطاء متكررة.'}
          </p>
        </div>
        <Button3D variant="secondary" onClick={() => handleGenerateSmart()} disabled={loadingAi}>
          {loadingAi ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5 text-[#FF9600]" />}
          ابدأ مراجعة ذكية
        </Button3D>
      </div>

      {/* SRS Flashcards */}
      <section className="space-y-3">
        <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
          بطاقات التكرار المتباعد المستحقة ({dueCards.length})
        </h2>
        {dueCards.length === 0 ? (
          <Card className="text-center text-sm font-bold text-[#777777] dark:text-[#98AEB9]">
            كل بطاقاتك مراجعة! أكمل درسًا جديدًا لإضافة بطاقات ذكية.
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {dueCards.slice(0, 9).map((card) => {
              const flipped = flippedId === card.id;
              const retention = predictRetention(card);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => setFlippedId(flipped ? null : card.id)}
                  className="card-duo flex min-h-[140px] flex-col justify-between p-4 text-right transition-transform hover:-translate-y-0.5 cursor-pointer"
                >
                  <div className="flex w-full items-center justify-between text-xs font-bold text-[#777777] dark:text-[#98AEB9]">
                    <span>ذاكرة: {retention}%</span>
                    <RotateCcw className="h-4 w-4 text-[#1CB0F6]" />
                  </div>
                  {flipped ? (
                    <div className="my-2">
                      <p className="text-lg font-black text-[#58A700] dark:text-[#7CE02B]">{card.backAr}</p>
                      {card.transliteration && <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">{card.transliteration}</p>}
                    </div>
                  ) : (
                    <div className="my-2 flex items-center justify-between gap-2">
                      <p className="font-en text-xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">{card.frontEn}</p>
                      <span
                        onClick={(e) => {
                          e.stopPropagation();
                          playEnglishSpeech(card.frontEn, { accent: settings.accent });
                        }}
                        className="rounded-lg bg-[#DDF4FF] p-2 text-[#1899D6] dark:bg-[#12384D] dark:text-[#7AD7FF]"
                      >
                        <Volume2 className="h-4 w-4" />
                      </span>
                    </div>
                  )}
                  <p className="text-[11px] font-bold text-[#AFAFAF] dark:text-[#667D89]">اضغط لقلب البطاقة</p>
                </button>
              );
            })}
          </div>
        )}
      </section>

      {/* Custom Text -> Exercises */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#1CB0F6]" />
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">حوّل نصك أو مقالك إلى تمارين تلقائية</h2>
        </div>
        <textarea
          rows={4}
          value={customText}
          onChange={(e) => setCustomText(e.target.value)}
          placeholder="ألصق فقرة إنجليزية من كتاب أو مقال أو فيديو YouTube..."
          className="w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89] dark:focus:bg-[#1A2B32]"
        />
        <Button3D
          variant="accent"
          disabled={loadingAi || customText.trim().length < 20}
          onClick={() => handleGenerateSmart(customText)}
        >
          {loadingAi ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
          أنشئ 5 تمارين من النص
        </Button3D>
      </Card>

      {/* Mistakes grouped by topic */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <BookOpen className="h-5 w-5 text-[#FF4B4B]" />
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">سجل الأخطاء الأخيرة ({mistakes.length})</h2>
        </div>
        {groupedMistakes.length === 0 ? (
          <Card className="text-center text-sm font-bold text-[#777777] dark:text-[#98AEB9]">
            لا توجد أخطاء مسجلة بعد. ممتاز!
          </Card>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {groupedMistakes.map(([topic, items]) => (
              <Card key={topic} className="space-y-2">
                <h3 className="font-black text-[#D33131] dark:text-[#FF7878]">{topic} ({items.length})</h3>
                <ul className="space-y-2 text-xs font-bold">
                  {items.slice(0, 4).map((m, i) => (
                    <li key={`${m.exerciseId}-${i}`} className="rounded-xl bg-[#F7F7F7] p-2.5 dark:bg-[#131F24]">
                      <p className="text-[#3C3C3C] dark:text-[#F1F7FB]">{m.promptAr}</p>
                      <p className="font-en mt-1 text-[#58A700] dark:text-[#7CE02B]">✓ {m.correctAnswer}</p>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
