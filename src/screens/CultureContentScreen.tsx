import React, { useState } from 'react';
import { BookOpen, Globe2, History, Music, Volume2, Scale, Stethoscope, Landmark, Headphones } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import {
  ETYMOLOGY_TREES,
  FIVE_DIALECTS_QUIZ,
  HISTORY_TIMELINE,
  LITERARY_EXCERPTS,
  POP_CULTURE_REFS,
  SLANG_TIMELINE,
} from '@/src/lib/content/advancedContent';
import { playEnglishSpeech } from '@/src/lib/gemini/client';
import { useUserStore } from '@/src/stores/userStore';

const STORY_NODES: Record<string, { textEn: string; textAr: string; choices: Array<{ label: string; next: string }> }> = {
  start: {
    textEn: 'You land in London on a rainy morning. You have two hours before your interview.',
    textAr: 'تهبط طائرتك في لندن في صباح ممطر، وأمامك ساعتان قبل مقابلة العمل.',
    choices: [
      { label: 'خذ سيارة أجرة مباشرة', next: 'taxi' },
      { label: 'استقلّ المترو وتوقف لشراء قهوة', next: 'tube' },
    ],
  },
  taxi: {
    textEn: 'Traffic is heavy! You practice your introduction with the friendly driver and arrive calmly.',
    textAr: 'الازدحام شديد! تتمرن على تقديم نفسك مع السائق الودود وتصل بهدوء.',
    choices: [{ label: 'ابدأ قصة جديدة', next: 'start' }],
  },
  tube: {
    textEn: 'At the cafe, the barista says "Cheers, mate!" You learn a British idiom and make it right on time!',
    textAr: 'في المقهى يبتسم الباريستا قائلًا "Cheers, mate!" فتتعلم تعبيرًا بريطانيًا وتصل في الوقت المحدد!',
    choices: [{ label: 'ابدأ قصة جديدة', next: 'start' }],
  },
};

export const CultureContentScreen: React.FC = () => {
  const { settings } = useUserStore();
  const [tab, setTab] = useState<'content' | 'culture' | 'history'>('content');
  const [nodeKey, setNodeKey] = useState('start');
  const storyNode = STORY_NODES[nodeKey] ?? STORY_NODES.start;

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">
          المحتوى المتقدم والثقافة وأصول اللغة
        </h1>
        <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
          الميزات #41–#50 و #69–#78: بودكاست، قصص متشعبة، مانغا، قانون/طب/مال، أصول الكلمات، وتاريخ الإنجليزية
        </p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1.5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        {[
          { id: 'content', label: 'بودكاست وقصص وتخصصات (#41–#50)', icon: BookOpen },
          { id: 'culture', label: 'الثقافة واللهجات والأدب (#69–#78)', icon: Globe2 },
          { id: 'history', label: 'تاريخ الإنجليزية والأصول (#70–#71)', icon: History },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                tab === t.id ? 'bg-white text-[#58A700] border border-[#E5E5E5] dark:bg-[#131F24] dark:border-[#37464F]' : 'text-[#777777] dark:text-[#EEF4F8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'content' && (
        <div className="space-y-5">
          {/* Interactive Branching Story (#43) */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black">قصة تفاعلية متشعبة (#43)</h2>
            <p className="font-en text-base font-extrabold">{storyNode.textEn}</p>
            <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">{storyNode.textAr}</p>
            <div className="flex flex-wrap gap-2">
              {storyNode.choices.map((ch) => (
                <Button3D key={ch.label} variant="accent" size="sm" onClick={() => setNodeKey(ch.next)}>
                  {ch.label}
                </Button3D>
              ))}
              <Button3D variant="secondary" size="sm" onClick={() => playEnglishSpeech(storyNode.textEn, { accent: settings.accent })}>
                <Volume2 className="h-4 w-4" />
                استمع
              </Button3D>
            </div>
          </Card>

          {/* Podcast & Documentary & Specialized Tracks */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="space-y-2">
              <div className="flex items-center gap-2 text-[#1CB0F6]">
                <Headphones className="h-5 w-5" />
                <h3 className="font-black">درس بودكاست (#41)</h3>
              </div>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">"How habits shape fluency" — حوار ثنائي المتحدثين مع ملخص.</p>
              <Button3D size="sm" variant="accent" onClick={() => playEnglishSpeech('Welcome back! Today we explore how tiny daily habits build lasting English fluency.', { accent: settings.accent })}>
                تشغيل الحلقة
              </Button3D>
            </Card>
            <Card className="space-y-2">
              <div className="flex items-center gap-2 text-[#FF4B4B]">
                <Scale className="h-5 w-5" />
                <h3 className="font-black">إنجليزية قانونية (#47)</h3>
              </div>
              <p className="font-en text-xs font-extrabold">Liability · Clause · Compliance · Indemnity</p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">المسؤولية القانونية · بند · امتثال · تعويض</p>
            </Card>
            <Card className="space-y-2">
              <div className="flex items-center gap-2 text-[#58CC02]">
                <Stethoscope className="h-5 w-5" />
                <h3 className="font-black">دراسة حالة طبية (#48)</h3>
              </div>
              <p className="font-en text-xs font-extrabold">Differential diagnosis · Vital signs · Prognosis</p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">تشخيص تفريقي · علامات حيوية · مآل المرض</p>
            </Card>
            <Card className="space-y-2">
              <div className="flex items-center gap-2 text-[#B87300] dark:text-[#FFD966]">
                <Landmark className="h-5 w-5" />
                <h3 className="font-black">إنجليزية مالية (#49)</h3>
              </div>
              <p className="font-en text-xs font-extrabold">Revenue · Equity · Liquidity · Dividend</p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">إيرادات · حقوق ملكية · سيولة · توزيعات أرباح</p>
            </Card>
            <Card className="space-y-2">
              <h3 className="font-black">مانغا وكوميكس (#44)</h3>
              <div className="rounded-xl border-2 border-[#3C3C3C] bg-[#FFF5CC] p-3 text-center text-[#3C3C3C] dark:border-[#FFC800] dark:bg-[#3A3012] dark:text-white">
                <p className="font-en font-black">"Wait… did we just miss the train?!"</p>
                <p className="text-xs font-bold">انتظر… هل فاتنا القطار للتو؟</p>
              </div>
            </Card>
            <Card className="space-y-2">
              <h3 className="font-black">تحليل إعلامي وأكاديمي (#45 / #46)</h3>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                تعرف على لغة العناوين الصحفية المختصرة ومفردات الأوراق البحثية مثل <span className="font-en font-extrabold">whereas, empirical, imply</span>.
              </p>
            </Card>
          </div>
        </div>
      )}

      {tab === 'culture' && (
        <div className="space-y-5">
          {/* 5 Dialects (#72) */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black">الفروق الإقليمية — 5 لهجات (#72)</h2>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {FIVE_DIALECTS_QUIZ.map((d) => (
                <div key={d.dialect} className="rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F]">
                  <p className="text-xs font-black text-[#1CB0F6]">{d.dialect}</p>
                  <p className="font-en mt-1 text-sm font-extrabold">"{d.phrase}"</p>
                  <p className="mt-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{d.meaningAr}</p>
                </div>
              ))}
            </div>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Pop Culture (#73) */}
            <Card className="space-y-2.5">
              <h2 className="text-lg font-black">إشارات الثقافة الشعبية (#73)</h2>
              {POP_CULTURE_REFS.map((p) => (
                <div key={p.ref} className="rounded-xl bg-[#F7F7F7] p-3 dark:bg-[#131F24]">
                  <p className="font-en font-black text-[#CE82FF]">{p.ref} <span className="text-[11px] opacity-75">({p.origin})</span></p>
                  <p className="text-xs font-bold">{p.meaningAr}</p>
                </div>
              ))}
            </Card>

            {/* Literary Excerpts (#74) */}
            <Card className="space-y-2.5">
              <h2 className="text-lg font-black">مقتطفات أدبية خالدة (#74)</h2>
              {LITERARY_EXCERPTS.map((l) => (
                <div key={l.author} className="rounded-xl bg-[#F7F7F7] p-3 dark:bg-[#131F24]">
                  <p className="font-en text-sm font-extrabold">"{l.text}"</p>
                  <p className="mt-1 text-xs font-bold text-[#58A700] dark:text-[#9CFF57]">{l.ar}</p>
                  <p className="font-en mt-1 text-[11px] font-bold opacity-70">— {l.author}</p>
                </div>
              ))}
            </Card>
          </div>

          {/* Slang Timeline (#78) & Lyrics (#76) */}
          <Card className="space-y-3">
            <div className="flex items-center gap-2">
              <Music className="h-5 w-5 text-[#FF9600]" />
              <h2 className="text-lg font-black">تطور العامية عبر العقود (#78)</h2>
            </div>
            <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-3 lg:grid-cols-6">
              {SLANG_TIMELINE.map((s) => (
                <div key={s.decade} className="rounded-xl border-2 border-[#E5E5E5] p-3 text-center dark:border-[#37464F]">
                  <p className="font-en text-xs font-black text-[#FF9600]">{s.decade}</p>
                  <p className="font-en mt-1 text-xs font-extrabold">{s.word}</p>
                  <p className="mt-1 text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">{s.meaningAr}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'history' && (
        <div className="space-y-5">
          {/* Etymology Trees (#70) */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black">أصول المصطلحات — شجرة الكلمة (#70)</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {ETYMOLOGY_TREES.map((e) => (
                <div key={e.word} className="rounded-xl border-2 border-[#E5E5E5] p-4 space-y-2 dark:border-[#37464F]">
                  <p className="font-en text-xl font-black text-[#1CB0F6]">{e.word}</p>
                  <p className="text-xs font-extrabold text-[#58A700] dark:text-[#9CFF57]">{e.root}</p>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs font-bold">
                    {e.steps.map((st, idx) => (
                      <span key={st} className="rounded-lg bg-[#F7F7F7] px-2 py-1 dark:bg-[#131F24]">
                        {idx > 0 ? '← ' : ''}{st}
                      </span>
                    ))}
                  </div>
                  <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{e.ar}</p>
                </div>
              ))}
            </div>
          </Card>

          {/* 10-lesson History Timeline (#71) */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black">تاريخ اللغة الإنجليزية — 10 محطات (#71)</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {HISTORY_TIMELINE.map((h) => (
                <div key={h.era} className="rounded-xl border-2 border-[#E5E5E5] p-3.5 dark:border-[#37464F]">
                  <p className="text-xs font-black text-[#CE82FF]">{h.era}</p>
                  <p className="text-sm font-black">{h.title}</p>
                  <p className="mt-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{h.desc}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
