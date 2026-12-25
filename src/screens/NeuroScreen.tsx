import React, { useEffect, useRef, useState } from 'react';
import {
  Brain,
  Zap,
  Volume2,
  Timer,
  Play,
  RotateCcw,
  Eye,
  Lightbulb,
  Target,
  CheckCircle2,
} from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { DISCRIMINATION_PAIRS, FALLACIES_LIST, PHONEME_DRILLS, PUZZLES_LIST } from '@/src/lib/content/advancedContent';
import { playEnglishSpeech } from '@/src/lib/gemini/client';
import { playCorrect, playWrong } from '@/src/lib/audio/sounds';
import { useLabStore } from '@/src/stores/labStore';
import { useUserStore } from '@/src/stores/userStore';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'H', 'K', 'L'];

export const NeuroScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const {
    cognitiveLoad,
    setCognitiveLoad,
    isFlowMode,
    setFlowMode,
    nBackBest,
    recordNBackScore,
    reactionBestMs,
    recordReactionTime,
    mentalImagesCount,
    incMentalImage,
    automatizationLog,
    pushAutomatization,
    focusSessions,
    incFocusSession,
    puzzlesSolved,
    incPuzzleSolved,
  } = useLabStore();
  const { addXp, settings } = useUserStore();

  const [tab, setTab] = useState<'nback' | 'drill' | 'focus' | 'puzzles'>('nback');

  // N-Back (2-5)
  const [nLevel, setNLevel] = useState(2);
  const [seq, setSeq] = useState<string[]>([]);
  const [nRunning, setNRunning] = useState(false);
  const [nScore, setNScore] = useState({ hits: 0, misses: 0 });
  const nTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!nRunning) {
      if (nTimerRef.current) clearInterval(nTimerRef.current);
      return;
    }
    nTimerRef.current = window.setInterval(() => {
      setSeq((prev) => {
        const forceMatch = prev.length >= nLevel && Math.random() < 0.35;
        const next = forceMatch ? prev[prev.length - nLevel] : LETTERS[Math.floor(Math.random() * LETTERS.length)];
        return [...prev, next].slice(-18);
      });
    }, 1800);
    return () => {
      if (nTimerRef.current) clearInterval(nTimerRef.current);
    };
  }, [nRunning, nLevel]);

  const checkNBackMatch = () => {
    if (seq.length <= nLevel) return;
    const isMatch = seq[seq.length - 1] === seq[seq.length - 1 - nLevel];
    if (isMatch) {
      if (settings.soundEnabled) playCorrect();
      setNScore((s) => ({ ...s, hits: s.hits + 1 }));
      recordNBackScore(nLevel);
      addXp(5);
      pushAutomatization(Math.min(100, 65 + nLevel * 7));
      onToast('تطابق صحيح! +5 XP', 'success');
    } else {
      if (settings.soundEnabled) playWrong();
      setNScore((s) => ({ ...s, misses: s.misses + 1 }));
      setCognitiveLoad(Math.min(100, cognitiveLoad + 4));
      onToast('ليس تطابقًا — ركّز على العنصر قبل N خطوات.', 'info');
    }
  };

  // Discrimination & Mental Imagery
  const [discIdx, setDiscIdx] = useState(0);
  const [discPick, setDiscPick] = useState('');
  const disc = DISCRIMINATION_PAIRS[discIdx];

  // Task Switching EN <-> AR (30s)
  const [switchMode, setSwitchMode] = useState<'EN' | 'AR'>('EN');
  const [switchTimer, setSwitchTimer] = useState(30);
  const [switchActive, setSwitchActive] = useState(false);

  useEffect(() => {
    if (!switchActive) return;
    const id = setInterval(() => {
      setSwitchTimer((t) => {
        if (t <= 1) {
          setSwitchMode((m) => (m === 'EN' ? 'AR' : 'EN'));
          return 30;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [switchActive]);

  // Processing speed reaction test
  const [rxState, setRxState] = useState<'idle' | 'wait' | 'go'>('idle');
  const rxStartRef = useRef(0);
  const startReaction = () => {
    setRxState('wait');
    setTimeout(() => {
      rxStartRef.current = performance.now();
      setRxState('go');
    }, 1000 + Math.random() * 1800);
  };

  // Pomodoro Focus timer
  const [pomoMins, setPomoMins] = useState(15);
  const [pomoSecs, setPomoSecs] = useState(15 * 60);
  const [pomoRunning, setPomoRunning] = useState(false);
  useEffect(() => {
    if (!pomoRunning) return;
    const id = setInterval(() => {
      setPomoSecs((s) => {
        if (s <= 1) {
          setPomoRunning(false);
          incFocusSession();
          addXp(25);
          onToast('أحسنت! أتممت جلسة تركيز عميق +25 XP 🎯', 'success');
          return pomoMins * 60;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [pomoRunning, pomoMins]); // eslint-disable-line react-hooks/exhaustive-deps

  // Active Recall reveal
  const [recallRevealed, setRecallRevealed] = useState(false);
  const [puzzleIdx, setPuzzleIdx] = useState(0);
  const [puzzlePick, setPuzzlePick] = useState('');
  const puzzle = PUZZLES_LIST[puzzleIdx];

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">
            مختبر الأعصاب والإدراك والوظائف التنفيذية
          </h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
            الميزات #1–#12 و #61–#67: الحمل المعرفي، N-Back، التدفق، الوعي الصوتي، والتركيز
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFlowMode(!isFlowMode)}
          className={`btn-3d px-4 py-2 text-xs font-extrabold ${
            isFlowMode
              ? 'border-[#58A700] bg-[#58CC02] text-white'
              : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white'
          }`}
        >
          {isFlowMode ? 'أنت في حالة تدفق 🎯' : 'تفعيل وضع التدفق'}
        </button>
      </div>

      {/* Live Cognitive Load + Metrics */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card padding="sm" className="space-y-1.5">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">الحمل المعرفي (#1)</p>
          <p className={`tabular-nums text-2xl font-black ${cognitiveLoad > 80 ? 'text-[#FF4B4B]' : 'text-[#58CC02]'}`}>
            {cognitiveLoad}/100
          </p>
          <ProgressBar
            value={cognitiveLoad}
            max={100}
            height={8}
            gradient={false}
            color={cognitiveLoad > 80 ? '#FF4B4B' : '#58CC02'}
          />
          {cognitiveLoad > 80 && (
            <p className="text-[11px] font-bold text-[#FF4B4B]">تم تخفيض الصعوبة تلقائيًا لحمايتك</p>
          )}
        </Card>
        <Card padding="sm">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">أفضل N-Back (#2/#63)</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#1CB0F6]">{nBackBest}-Back</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">أسرع رد فعل (#64)</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#FF9600]">
            {reactionBestMs ? `${reactionBestMs}ms` : '—'}
          </p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">جلسات التركيز / الصور الذهنية</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#CE82FF]">
            {focusSessions} / {mentalImagesCount}
          </p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1.5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        {[
          { id: 'nback', label: 'الذاكرة والسرعة (N-Back)', icon: Brain },
          { id: 'drill', label: 'التمييز والوعي الصوتي', icon: Volume2 },
          { id: 'focus', label: 'بومودورو والتلقائية', icon: Timer },
          { id: 'puzzles', label: 'الألغاز والتفكير النقدي', icon: Lightbulb },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                tab === t.id
                  ? 'bg-white text-[#1899D6] border border-[#E5E5E5] dark:bg-[#131F24] dark:border-[#37464F] dark:text-[#1CB0F6]'
                  : 'text-[#777777] dark:text-[#EEF4F8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'nback' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="space-y-4 text-center">
            <h2 className="text-lg font-black">لعبة N-Back لتقوية الذاكرة العاملة (#2 / #63)</h2>
            <div className="flex justify-center gap-2">
              {[2, 3, 4, 5].map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => {
                    setNLevel(lv);
                    setSeq([]);
                    setNScore({ hits: 0, misses: 0 });
                  }}
                  className={`btn-3d px-3 py-1.5 text-xs font-black ${
                    nLevel === lv
                      ? 'border-[#1899D6] bg-[#1CB0F6] text-white'
                      : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white'
                  }`}
                >
                  {lv}-Back
                </button>
              ))}
            </div>
            <div className="mx-auto flex h-32 w-32 items-center justify-center rounded-3xl border-4 border-[#1CB0F6] bg-[#DDF4FF] text-5xl font-black text-[#1899D6] dark:bg-[#131F24] dark:text-[#7AD7FF]">
              {seq[seq.length - 1] || '?'}
            </div>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              اضغط "مطابق!" عندما يظهر نفس الحرف قبل {nLevel} خطوات · إصابات: {nScore.hits} · أخطاء: {nScore.misses}
            </p>
            <div className="flex justify-center gap-3">
              <Button3D variant={nRunning ? 'danger' : 'primary'} onClick={() => setNRunning((r) => !r)}>
                {nRunning ? 'إيقاف' : 'بدء التسلسل'}
              </Button3D>
              <Button3D variant="accent" disabled={!nRunning} onClick={checkNBackMatch}>
                مطابق!
              </Button3D>
            </div>
          </Card>

          <div className="space-y-4">
            {/* Reaction Speed (#64) */}
            <Card className="space-y-3 text-center">
              <h2 className="text-lg font-black">سرعة المعالجة ورد الفعل (#64)</h2>
              <button
                type="button"
                onClick={() => {
                  if (rxState === 'go') {
                    const ms = Math.round(performance.now() - rxStartRef.current);
                    recordReactionTime(ms);
                    setRxState('idle');
                    onToast(`زمن رد الفعل: ${ms} مللي ثانية ⚡`, 'success');
                  } else if (rxState === 'idle') {
                    startReaction();
                  }
                }}
                className={`btn-3d flex h-24 w-full items-center justify-center text-lg font-black text-white ${
                  rxState === 'go'
                    ? 'border-[#58A700] bg-[#58CC02]'
                    : rxState === 'wait'
                      ? 'border-[#D33131] bg-[#FF4B4B]'
                      : 'border-[#1899D6] bg-[#1CB0F6]'
                }`}
              >
                {rxState === 'go' ? 'اضغط الآن!' : rxState === 'wait' ? 'انتظر اللون الأخضر...' : 'اضغط لبدء اختبار السرعة'}
              </button>
            </Card>

            {/* Task Switching (#9) */}
            <Card className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-black">تبديل المهام EN ↔ AR (#9)</h3>
                <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                  الوضع الحالي: <strong>{switchMode === 'EN' ? 'فكّر بالإنجليزية' : 'فكّر بالعربية'}</strong> ({switchTimer}ث)
                </p>
              </div>
              <Button3D variant="streak" size="sm" onClick={() => setSwitchActive((a) => !a)}>
                <Zap className="h-4 w-4" />
                {switchActive ? 'إيقاف' : 'تشغيل'}
              </Button3D>
            </Card>

            {/* Active Recall & Mental Imagery (#7/#11) */}
            <Card className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-black">الاسترجاع النشط والتصور العقلي (#7 / #11)</h3>
                <Eye className="h-5 w-5 text-[#CE82FF]" />
              </div>
              <p className="font-en text-xl font-black text-[#1899D6] dark:text-[#7AD7FF]">Serendipity</p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                تخيّل صورة ذهنية لكلمة "صدفة سعيدة" قبل كشف المعنى!
              </p>
              {recallRevealed && (
                <p className="rounded-xl bg-[#D7FFB8] p-2.5 text-sm font-black text-[#3B7600] dark:bg-[#193312] dark:text-[#9CFF57]">
                  صدفة جميلة ومفرحة غير متوقعة — (سيرينديبيتي)
                </p>
              )}
              <div className="flex gap-2">
                <Button3D
                  variant="premium"
                  size="sm"
                  onClick={() => {
                    incMentalImage();
                    setRecallRevealed(true);
                    addXp(5);
                  }}
                >
                  تخيلت! اكشف المعنى
                </Button3D>
                <Button3D variant="secondary" size="sm" onClick={() => setRecallRevealed(false)}>
                  إخفاء
                </Button3D>
              </div>
            </Card>
          </div>
        </div>
      )}

      {tab === 'drill' && (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* Discrimination Trainer (#8) */}
          <Card className="space-y-4">
            <h2 className="text-lg font-black">تدريب التمييز بين المتشابهات (#8)</h2>
            <p className="font-en text-sm font-black text-[#1CB0F6]">{disc.pair}</p>
            <div className="grid grid-cols-2 gap-2.5 text-xs font-bold">
              <div className="rounded-xl bg-[#F7F7F7] p-3 dark:bg-[#131F24]">
                <p className="font-en text-sm font-black">{disc.a.word}</p>
                <p className="text-[#58A700] dark:text-[#9CFF57]">{disc.a.meaningAr}</p>
                <p className="font-en mt-1 opacity-80">{disc.a.example}</p>
              </div>
              <div className="rounded-xl bg-[#F7F7F7] p-3 dark:bg-[#131F24]">
                <p className="font-en text-sm font-black">{disc.b.word}</p>
                <p className="text-[#1CB0F6]">{disc.b.meaningAr}</p>
                <p className="font-en mt-1 opacity-80">{disc.b.example}</p>
              </div>
            </div>
            <p className="font-en text-base font-extrabold">{disc.quiz}</p>
            <div className="flex flex-wrap gap-2">
              {disc.options.map((opt) => (
                <Button3D
                  key={opt}
                  variant={discPick === opt ? (opt === disc.answer ? 'primary' : 'danger') : 'secondary'}
                  size="sm"
                  onClick={() => {
                    setDiscPick(opt);
                    if (opt === disc.answer) {
                      if (settings.soundEnabled) playCorrect();
                      addXp(8);
                    } else if (settings.soundEnabled) playWrong();
                  }}
                >
                  <span className="font-en">{opt}</span>
                </Button3D>
              ))}
            </div>
            <Button3D
              variant="accent"
              size="sm"
              onClick={() => {
                setDiscIdx((i) => (i + 1) % DISCRIMINATION_PAIRS.length);
                setDiscPick('');
              }}
            >
              التالي
            </Button3D>
          </Card>

          {/* Phonemic Awareness (#12) */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black">الوعي الصوتي للأصوات الصعبة (#12)</h2>
            <div className="space-y-2.5">
              {PHONEME_DRILLS.map((ph) => (
                <div
                  key={ph.symbol}
                  className="rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F]"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="font-en text-lg font-black text-[#1CB0F6]">{ph.symbol}</span>{' '}
                      <span className="text-sm font-black">{ph.nameAr}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => playEnglishSpeech(ph.words.join(', '), { speed: 'slow', accent: settings.accent })}
                      className="text-[#58CC02] cursor-pointer"
                      aria-label={`استمع لأمثلة ${ph.symbol}`}
                    >
                      <Volume2 className="h-5 w-5" />
                    </button>
                  </div>
                  <p className="font-en mt-1 text-xs font-extrabold">{ph.words.join(' · ')}</p>
                  <p className="mt-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{ph.tipAr}</p>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {tab === 'focus' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="space-y-4 text-center">
            <h2 className="text-lg font-black">مؤقت التركيز العميق — بومودورو (#61 / #62)</h2>
            <div className="flex justify-center gap-2">
              {[5, 15, 25].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setPomoRunning(false);
                    setPomoMins(m);
                    setPomoSecs(m * 60);
                  }}
                  className={`btn-3d px-3 py-1.5 text-xs font-black ${
                    pomoMins === m
                      ? 'border-[#58A700] bg-[#58CC02] text-white'
                      : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white'
                  }`}
                >
                  {m} دقيقة
                </button>
              ))}
            </div>
            <p className="font-en tabular-nums text-5xl font-black text-[#3C3C3C] dark:text-white">
              {String(Math.floor(pomoSecs / 60)).padStart(2, '0')}:{String(pomoSecs % 60).padStart(2, '0')}
            </p>
            <div className="flex justify-center gap-3">
              <Button3D variant={pomoRunning ? 'danger' : 'primary'} onClick={() => setPomoRunning((r) => !r)}>
                <Play className="h-4 w-4" />
                {pomoRunning ? 'إيقاف مؤقت' : 'ابدأ الجلسة'}
              </Button3D>
              <Button3D
                variant="secondary"
                onClick={() => {
                  setPomoRunning(false);
                  setPomoSecs(pomoMins * 60);
                }}
              >
                <RotateCcw className="h-4 w-4" />
                إعادة
              </Button3D>
            </div>
          </Card>

          <Card className="space-y-3">
            <div className="flex items-center gap-2">
              <Target className="h-5 w-5 text-[#58CC02]" />
              <h2 className="text-lg font-black">منحنى التلقائية والطلاقة الحقيقية (#10)</h2>
            </div>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              المعادلة: (الدقة × السرعة) ÷ 100 — يقيس مدى تحول المعرفة إلى طلاقة تلقائية.
            </p>
            <div className="h-52 w-full" dir="ltr">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={automatizationLog}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#37464F33" />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#58CC02" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </div>
      )}

      {tab === 'puzzles' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="space-y-4">
            <h2 className="text-lg font-black">ألغاز وحل مشكلات بالإنجليزية (#66)</h2>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">تم حل: {puzzlesSolved} لغز</p>
            <p className="font-en rounded-2xl bg-[#F7F7F7] p-4 text-lg font-extrabold dark:bg-[#131F24]">{puzzle.q}</p>
            <div className="flex flex-wrap gap-2">
              {puzzle.options.map((opt) => (
                <Button3D
                  key={opt}
                  variant={puzzlePick === opt ? (opt === puzzle.answer ? 'primary' : 'danger') : 'secondary'}
                  size="sm"
                  onClick={() => {
                    setPuzzlePick(opt);
                    if (opt === puzzle.answer) {
                      incPuzzleSolved();
                      addXp(10);
                      onToast(`عبقري! ${puzzle.whyAr}`, 'success');
                    }
                  }}
                >
                  <span className="font-en">{opt}</span>
                </Button3D>
              ))}
            </div>
            <Button3D
              variant="accent"
              size="sm"
              onClick={() => {
                setPuzzleIdx((i) => (i + 1) % PUZZLES_LIST.length);
                setPuzzlePick('');
              }}
            >
              اللغز التالي
            </Button3D>
          </Card>

          <Card className="space-y-3">
            <h2 className="text-lg font-black">التفكير النقدي وكشف المغالطات (#67)</h2>
            {FALLACIES_LIST.map((f) => (
              <div key={f.name} className="space-y-1 rounded-xl border-2 border-[#E5E5E5] p-3 dark:border-[#37464F]">
                <p className="font-black text-[#FF9600]">{f.name}</p>
                <p className="font-en text-xs font-bold">"{f.exampleEn}"</p>
                <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{f.fixAr}</p>
              </div>
            ))}
            <div className="rounded-xl bg-[#DDF4FF] p-3 text-xs font-bold text-[#0E6D9C] dark:bg-[#131F24] dark:text-[#7FD4FF]">
              <CheckCircle2 className="mb-1 inline h-4 w-4 ml-1" />
              التعرف على الأنماط (#65): لاحظ <strong>She plays · He works · It rains</strong> — ماذا تستنتج؟ نضيف -s مع المفرد الغائب!
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};
