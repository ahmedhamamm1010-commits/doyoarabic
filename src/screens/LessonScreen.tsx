import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Timer, Volume2, Flag } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { ProgressBar } from '@/src/components/ui/Card';
import { InfiniteHeart } from '@/src/components/indicators/Indicators';
import { DuoMascot } from '@/src/components/mascot/DuoMascot';
import { fireDuolingoConfetti } from '@/src/components/ui/Toast';
import { ExerciseRenderer } from '@/src/components/exercises/ExerciseRenderer';
import { FeedbackBanner } from '@/src/components/feedback/FeedbackBanner';
import { UNITS } from '@/src/lib/content/seedUnits';
import { EXERCISE_TYPE_LABELS, getExercisesForUnit } from '@/src/lib/content/seedExercises';
import { isTolerantMatch } from '@/src/lib/utils/normalize';
import { playComplete, playCorrect, playStreakMilestone, playWrong } from '@/src/lib/audio/sounds';
import { useUserStore } from '@/src/stores/userStore';
import type { Exercise, SpeechEvaluation } from '@/src/types';

export const LessonScreen: React.FC<{ customExercises?: Exercise[]; customTitle?: string }> = ({
  customExercises,
  customTitle,
}) => {
  const { unitId = 'u1' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const mode = searchParams.get('mode') || 'normal';
  const isLegendary = mode === 'legendary';
  const isSpeed = mode === 'speed';

  const {
    settings,
    recordExerciseResult,
    completeLesson,
    addXp,
    toggleHiddenExerciseType,
  } = useUserStore();

  const unitIndex = UNITS.findIndex((u) => u.id === unitId);
  const unit = (unitIndex >= 0 ? UNITS[unitIndex] : UNITS[0]);
  const nextUnit = unitIndex >= 0 && unitIndex + 1 < UNITS.length ? UNITS[unitIndex + 1] : null;
  const exercises = useMemo(
    () => (customExercises && customExercises.length ? customExercises : getExercisesForUnit(unit.id, settings.hiddenExerciseTypes)),
    [customExercises, unit.id] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const [index, setIndex] = useState(0);
  const [userValue, setUserValue] = useState('');
  const [speechEval, setSpeechEval] = useState<SpeechEvaluation | undefined>(undefined);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [earnedXp, setEarnedXp] = useState(0);
  const [floatXpKey, setFloatXpKey] = useState(0);
  const [finished, setFinished] = useState(false);
  const [milestoneStreak, setMilestoneStreak] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(12);
  const startedAtRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());

  // Reset lesson state cleanly when advancing directly from one stage to the next
  useEffect(() => {
    setIndex(0);
    setUserValue('');
    setSpeechEval(undefined);
    setStatus('idle');
    setCorrectCount(0);
    setEarnedXp(0);
    setFloatXpKey(0);
    setFinished(false);
    setMilestoneStreak(0);
    startedAtRef.current = Date.now();
    questionStartRef.current = Date.now();
  }, [unit.id, mode]);

  const current = exercises[index];

  // Speed round countdown
  useEffect(() => {
    if (!isSpeed || status !== 'idle' || finished) return;
    setSecondsLeft(12);
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [index, isSpeed, status, finished]);

  const evaluateAnswer = (overrideCorrect?: boolean) => {
    if (!current || status !== 'idle') return;
    const responseMs = Date.now() - questionStartRef.current;

    let ok = false;
    if (typeof overrideCorrect === 'boolean') {
      ok = overrideCorrect;
    } else if (current.type === 'match_pairs') {
      ok = userValue === 'matched';
    } else if (current.type === 'speak' || current.type === 'shadowing') {
      ok = speechEval ? speechEval.passed : isTolerantMatch(userValue, current.correctAnswer);
    } else {
      ok = isTolerantMatch(userValue, current.correctAnswer);
    }

    const stepXp = ok ? (isLegendary || isSpeed ? 20 : 10) : 0;
    if (ok) {
      if (settings.soundEnabled) playCorrect();
      setStatus('correct');
      setCorrectCount((c) => c + 1);
      setEarnedXp((x) => x + stepXp);
      setFloatXpKey((k) => k + 1);
      addXp(stepXp);
    } else {
      if (settings.soundEnabled) playWrong();
      setStatus('wrong');
    }

    recordExerciseResult({
      exerciseId: current.id,
      type: current.type,
      topic: current.topic,
      correct: ok,
      responseMs,
      timestamp: Date.now(),
      userAnswer: userValue,
      correctAnswer: current.correctAnswer,
      promptAr: current.promptAr,
    });
  };

  const handleContinue = () => {
    if (index + 1 >= exercises.length) {
      const bonus = isLegendary ? unit.xpReward : Math.round(unit.xpReward * 0.5);
      const { newStreak, milestoneHit } = completeLesson(unit.id, bonus, isLegendary);
      setEarnedXp((x) => x + bonus);
      setMilestoneStreak(milestoneHit ? newStreak : 0);
      setFinished(true);
      if (settings.soundEnabled) {
        if (milestoneHit) playStreakMilestone();
        else playComplete();
      }
      fireDuolingoConfetti(true);
      return;
    }
    setIndex((i) => i + 1);
    setUserValue('');
    setSpeechEval(undefined);
    setStatus('idle');
    questionStartRef.current = Date.now();
  };

  if (finished) {
    const accuracy = Math.round((correctCount / Math.max(1, exercises.length)) * 100);
    const totalSec = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto flex min-h-[80vh] max-w-lg flex-col items-center justify-center gap-6 px-4 py-8 text-center"
      >
        <DuoMascot mood="celebrate" size={130} />
        <div className="space-y-2">
          <h1 className="text-3xl font-black text-[#CC8800] dark:text-[#FFD966]">
            {milestoneStreak > 0 ? `إنجاز رائع! سلسلة ${milestoneStreak} يوم 🔥` : 'أحسنت! اكتمل الدرس 🎉'}
          </h1>
          <p className="text-base font-bold text-[#777777] dark:text-[#EEF4F8]">{customTitle || unit.titleAr}</p>
        </div>

        <div className="grid w-full grid-cols-3 gap-3">
          <div className="card-duo border-[#FFC800] border-b-[#D9A700] bg-[#FFF9E0] p-4 dark:bg-[#3B3010]">
            <p className="tabular-nums text-2xl font-black text-[#D9A700] dark:text-[#FFD966]">+{earnedXp}</p>
            <p className="text-xs font-extrabold text-[#777777] dark:text-[#E5D39A]">XP مكتسب</p>
          </div>
          <div className="card-duo border-[#58CC02] border-b-[#58A700] bg-[#EFFFDF] p-4 dark:bg-[#193312]">
            <p className="tabular-nums text-2xl font-black text-[#58A700] dark:text-[#9CFF57]">{accuracy}%</p>
            <p className="text-xs font-extrabold text-[#777777] dark:text-[#B5DF9C]">الدقة</p>
          </div>
          <div className="card-duo border-[#1CB0F6] border-b-[#1899D6] bg-[#EDF9FF] p-4 dark:bg-[#123040]">
            <p className="tabular-nums text-2xl font-black text-[#1899D6] dark:text-[#7AD7FF]">{totalSec}ث</p>
            <p className="text-xs font-extrabold text-[#777777] dark:text-[#E5F4FC]">الوقت</p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3">
          {!customExercises && nextUnit ? (
            <Button3D
              size="lg"
              variant="primary"
              fullWidth
              onClick={() => navigate(`/lesson/${nextUnit.id}${mode !== 'normal' ? `?mode=${mode}` : ''}`)}
            >
              الانتقال للمرحلة التالية: {nextUnit.titleAr} ←
            </Button3D>
          ) : !customExercises ? (
            <Button3D
              size="lg"
              variant="streak"
              fullWidth
              onClick={() => navigate('/endless')}
            >
              أنهيت المسار الأساسي! تابع في المراحل اللانهائية ∞
            </Button3D>
          ) : null}
          <Button3D size="md" variant="secondary" fullWidth onClick={() => navigate('/')}>
            العودة إلى المسار
          </Button3D>
        </div>
      </motion.div>
    );
  }

  if (!current) return null;

  return (
    <motion.div
      initial={{ y: 24, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.24 }}
      className="mx-auto flex min-h-screen max-w-[680px] flex-col bg-white px-4 pb-36 pt-4 dark:bg-[#131F24]"
    >
      {/* Lesson Top Bar */}
      <div className="flex items-center gap-3 pb-5">
        <button
          type="button"
          onClick={() => navigate('/')}
          aria-label="إغلاق الدرس"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#AFAFAF] hover:bg-[#F7F7F7] hover:text-[#3C3C3C] dark:text-[#EEF4F8] dark:hover:bg-[#1A2B32] dark:hover:text-white cursor-pointer"
        >
          <X className="h-6 w-6" />
        </button>

        <div className="flex-1">
          <ProgressBar value={index + (status !== 'idle' ? 1 : 0)} max={exercises.length} height={16} />
        </div>

        {isSpeed && (
          <div className="inline-flex items-center gap-1 rounded-xl bg-[#FFF5CC] px-2.5 py-1 text-sm font-black text-[#CC7700] tabular-nums dark:bg-[#3B3010] dark:text-[#FFD966]">
            <Timer className="h-4 w-4" />
            {secondsLeft}
          </div>
        )}

        <InfiniteHeart compact />
      </div>

      {/* Floating XP Toast */}
      <AnimatePresence>
        {floatXpKey > 0 && status === 'correct' && (
          <div
            key={floatXpKey}
            className="animate-float-up pointer-events-none fixed top-20 left-1/2 z-50 rounded-2xl border-2 border-[#D9A700] bg-[#FFC800] px-4 py-1.5 text-lg font-black text-[#3C3C3C]"
          >
            +{isLegendary || isSpeed ? 20 : 10} XP
          </div>
        )}
      </AnimatePresence>

      {/* Exercise Meta */}
      <div className="mb-3 flex items-center justify-between text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
        <span>
          {EXERCISE_TYPE_LABELS[current.type] || 'تمرين'} · {current.topic}
        </span>
        <span className="tabular-nums">
          {index + 1} / {exercises.length}
        </span>
      </div>

      {/* Prompt */}
      <div className="mb-6 flex items-start gap-3">
        <DuoMascot mood={status === 'correct' ? 'happy' : status === 'wrong' ? 'sad' : 'thinking'} size={62} />
        <div className="flex-1 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 dark:border-[#37464F] dark:bg-[#1A2B32]">
          <h2 className="text-lg font-black text-[#3C3C3C] sm:text-xl leading-snug dark:text-white">{current.promptAr}</h2>
        </div>
      </div>

      {/* Interactive Exercise Body */}
      <div className="flex-1">
        <ExerciseRenderer
          key={current.id}
          exercise={current}
          disabled={status !== 'idle'}
          userValue={userValue}
          onChange={(val, ev) => {
            setUserValue(val);
            if (ev) setSpeechEval(ev);
          }}
          onInstantComplete={(ok) => evaluateAnswer(ok)}
        />
      </div>

      {/* Dialect Comparison Note when available */}
      {(current.dialectUs || current.dialectUk) && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold text-[#777777] dark:bg-[#1A2B32] dark:text-[#EEF4F8]">
          <Volume2 className="h-4 w-4 text-[#1CB0F6]" />
          {current.dialectUs && <span>US: <strong className="font-en text-[#3C3C3C] dark:text-white">{current.dialectUs}</strong></span>}
          {current.dialectUk && <span>UK: <strong className="font-en text-[#3C3C3C] dark:text-white">{current.dialectUk}</strong></span>}
          {current.dialectAu && <span>AU: <strong className="font-en text-[#3C3C3C] dark:text-white">{current.dialectAu}</strong></span>}
        </div>
      )}

      {/* Subtle "don't show this exercise type" feature */}
      {status === 'idle' && (
        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={() => {
              toggleHiddenExerciseType(current.type);
              handleContinue();
            }}
            className="inline-flex items-center gap-1 text-xs font-bold text-[#AFAFAF] hover:text-[#777777] dark:text-[#E5EFF4] dark:hover:text-white cursor-pointer"
          >
            <Flag className="h-3.5 w-3.5" />
            تخطي هذا النوع مستقبلًا
          </button>
        </div>
      )}

      {/* Bottom Check / Skip Action Bar */}
      {status === 'idle' && (
        <div className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-[#E5E5E5] bg-white px-4 py-4 dark:border-[#37464F] dark:bg-[#131F24]">
          <div className="mx-auto flex max-w-[680px] items-center justify-between gap-3">
            <Button3D variant="secondary" size="md" onClick={() => evaluateAnswer(false)}>
              تخطي
            </Button3D>
            <Button3D
              variant="primary"
              size="lg"
              disabled={!userValue.trim() && current.type !== 'match_pairs'}
              onClick={() => evaluateAnswer()}
              className="min-w-[160px]"
            >
              تحقق
            </Button3D>
          </div>
        </div>
      )}

      <FeedbackBanner
        status={status}
        exercise={current}
        userAnswer={userValue}
        onContinue={handleContinue}
        isLast={index + 1 >= exercises.length}
      />
    </motion.div>
  );
};
