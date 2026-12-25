import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Infinity as InfinityIcon,
  Play,
  Crown,
  Skull,
  Zap,
  Sparkles,
  Flame,
  Trophy,
  History,
  Timer,
  Pause,
  ArrowLeft,
  Loader2,
  CheckCircle2,
  RotateCcw,
  Star,
  Volume2,
  ShieldCheck,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { DuoMascot } from '@/src/components/mascot/DuoMascot';
import { fireDuolingoConfetti } from '@/src/components/ui/Toast';
import { ExerciseRenderer } from '@/src/components/exercises/ExerciseRenderer';
import { FeedbackBanner } from '@/src/components/feedback/FeedbackBanner';
import { InfiniteHeart } from '@/src/components/indicators/Indicators';
import {
  buildStageBlueprint,
  generateProceduralStage,
  type GeneratedEndlessStage,
} from '@/src/lib/content/endlessEngine';
import { fetchEndlessStageApi } from '@/src/lib/gemini/client';
import { EXERCISE_TYPE_LABELS } from '@/src/lib/content/seedExercises';
import { isTolerantMatch } from '@/src/lib/utils/normalize';
import { playComplete, playCorrect, playStreakMilestone, playWrong } from '@/src/lib/audio/sounds';
import {
  ENDLESS_MILESTONES,
  useEndlessStore,
  type EndlessChallengeMode,
  type EndlessTrack,
} from '@/src/stores/endlessStore';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/src/stores/authStore';
import { useUserStore } from '@/src/stores/userStore';
import type { SpeechEvaluation } from '@/src/types';

const TRACK_OPTIONS: Array<{ id: EndlessTrack; label: string }> = [
  { id: 'auto', label: 'تلقائي ذكي' },
  { id: 'general', label: 'عام' },
  { id: 'travel', label: 'السفر' },
  { id: 'business', label: 'الأعمال' },
  { id: 'medical', label: 'الطب' },
  { id: 'engineering', label: 'الهندسة' },
  { id: 'ielts', label: 'IELTS' },
  { id: 'phrasal', label: 'أفعال مركبة' },
  { id: 'idioms', label: 'تعابير' },
];

const MODE_OPTIONS: Array<{ id: EndlessChallengeMode; label: string; badge: string }> = [
  { id: 'standard', label: 'تدرّج قياسي', badge: '×1' },
  { id: 'blitz', label: 'خاطف (12ث)', badge: '×1.75' },
  { id: 'boss_rush', label: 'كلها زعماء', badge: '×2' },
  { id: 'hardcore', label: 'النخبة (18ث)', badge: '×2.5' },
];

export const EndlessScreen: React.FC<{ onToast: (msg: string, kind?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const {
    currentStage,
    bestStage,
    totalStagesCleared,
    totalEndlessXp,
    totalEndlessGems,
    comboCount,
    bestCombo,
    selectedTrack,
    challengeMode,
    autoAdvance,
    aiEnabled,
    clearedHistory,
    milestonesUnlocked,
    setSelectedTrack,
    setChallengeMode,
    setAutoAdvance,
    setAiEnabled,
    incrementCombo,
    resetCombo,
    recordStageClear,
    jumpToStage,
  } = useEndlessStore();

  const navigate = useNavigate();
  const { user: authUser, plans } = useAuthStore();
  const {
    weakTopics,
    settings,
    addXp,
    addGems,
    recordExerciseResult,
  } = useUserStore();

  // Lobby vs Active Run vs Stage Summary
  const [view, setView] = useState<'hub' | 'playing' | 'cleared'>('hub');
  const [hubTab, setHubTab] = useState<'map' | 'milestones' | 'history'>('map');
  const [loadingStage, setLoadingStage] = useState(false);

  const [activeStage, setActiveStage] = useState<GeneratedEndlessStage | null>(null);
  const preloadedNextRef = useRef<{ stage: number; data: GeneratedEndlessStage } | null>(null);

  // Per-stage exercise state
  const [index, setIndex] = useState(0);
  const [userValue, setUserValue] = useState('');
  const [speechEval, setSpeechEval] = useState<SpeechEvaluation | undefined>(undefined);
  const [status, setStatus] = useState<'idle' | 'correct' | 'wrong'>('idle');
  const [correctCount, setCorrectCount] = useState(0);
  const [stageXp, setStageXp] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [lastClear, setLastClear] = useState<{
    stage: number;
    nextStage: number;
    accuracy: number;
    xp: number;
    gems: number;
    durationSec: number;
    milestone: number | null;
    prestigeUp: boolean;
    source: 'ai' | 'local';
  } | null>(null);
  const [countdown, setCountdown] = useState<number | null>(null);

  const stageStartRef = useRef<number>(Date.now());
  const questionStartRef = useRef<number>(Date.now());

  const currentBlueprint = useMemo(
    () => buildStageBlueprint(currentStage, selectedTrack, challengeMode),
    [currentStage, selectedTrack, challengeMode]
  );

  // Strip of 7 surrounding stages around currentStage (always infinite forward!)
  const upcomingStrip = useMemo(() => {
    const start = Math.max(1, currentStage - 2);
    return Array.from({ length: 8 }, (_, i) =>
      buildStageBlueprint(start + i, selectedTrack, challengeMode)
    );
  }, [currentStage, selectedTrack, challengeMode]);

  const buildStageData = useCallback(
    async (stageNum: number): Promise<GeneratedEndlessStage> => {
      const blueprint = buildStageBlueprint(stageNum, selectedTrack, challengeMode);
      if (aiEnabled) {
        try {
          const aiRes = await fetchEndlessStageApi({
            stage: stageNum,
            cefr: blueprint.cefr,
            themeAr: blueprint.theme.titleAr,
            track: selectedTrack === 'auto' ? blueprint.theme.track : selectedTrack,
            weakTopics,
            count: blueprint.exerciseCount,
            isBoss: blueprint.isBoss,
            challengeMode,
          });
          if (aiRes.exercises.length >= 3) {
            return {
              blueprint: {
                ...blueprint,
                titleAr: aiRes.titleAr || blueprint.titleAr,
                subtitleAr: aiRes.subtitleAr || blueprint.subtitleAr,
              },
              exercises: aiRes.exercises,
              source: 'ai',
            };
          }
        } catch {
          // Seamless instant fallback to local infinite procedural engine
        }
      }
      return generateProceduralStage(
        stageNum,
        selectedTrack,
        challengeMode,
        weakTopics,
        settings.hiddenExerciseTypes
      );
    },
    [aiEnabled, challengeMode, selectedTrack, settings.hiddenExerciseTypes, weakTopics]
  );

  const preloadNextStage = useCallback(
    async (nextStageNum: number) => {
      if (preloadedNextRef.current?.stage === nextStageNum) return;
      const data = await buildStageData(nextStageNum);
      preloadedNextRef.current = { stage: nextStageNum, data };
    },
    [buildStageData]
  );

  const startStage = useCallback(
    async (stageNum: number) => {
      const isUnlimited = authUser?.role === 'admin' || Boolean(authUser?.unlimited);
      if (!isUnlimited && authUser) {
        const activePlan = plans.find((p) => p.id === authUser.planId);
        const stageLimit = activePlan?.endlessStagesLimit ?? 20;
        if (stageLimit >= 0 && stageNum > stageLimit) {
          onToast(
            `وصلت إلى الحد الأقصى لباقتك (${stageLimit} مرحلة). يمكنك طلب الترقية من صفحة حسابي للوصول إلى مراحل بلا حدود!`,
            'info'
          );
          navigate('/profile');
          return;
        }
      }
      setCountdown(null);
      setLoadingStage(true);
      try {
        let data: GeneratedEndlessStage;
        if (preloadedNextRef.current?.stage === stageNum) {
          data = preloadedNextRef.current.data;
          preloadedNextRef.current = null;
        } else {
          data = await buildStageData(stageNum);
        }
        setActiveStage(data);
        setIndex(0);
        setUserValue('');
        setSpeechEval(undefined);
        setStatus('idle');
        setCorrectCount(0);
        setStageXp(0);
        stageStartRef.current = Date.now();
        questionStartRef.current = Date.now();
        setSecondsLeft(data.blueprint.timePerQuestionSec);
        setView('playing');

        // Immediately preload stage N+1 in the background for instant transitions!
        void preloadNextStage(stageNum + 1);
      } finally {
        setLoadingStage(false);
      }
    },
    [authUser, buildStageData, navigate, onToast, plans, preloadNextStage]
  );

  // Per-question timer in Blitz / Hardcore / Mythic modes
  const currentExercise = activeStage?.exercises[index];
  useEffect(() => {
    if (view !== 'playing' || !activeStage?.blueprint.timePerQuestionSec || status !== 'idle') {
      return;
    }
    const limit = activeStage.blueprint.timePerQuestionSec;
    setSecondsLeft(limit);
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [view, index, status, activeStage?.blueprint.timePerQuestionSec]);

  // Auto-advance countdown on cleared screen
  useEffect(() => {
    if (view !== 'cleared' || !autoAdvance || !lastClear) {
      setCountdown(null);
      return;
    }
    setCountdown(3);
    const id = setInterval(() => {
      setCountdown((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          clearInterval(id);
          void startStage(lastClear.nextStage);
          return null;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [view, autoAdvance, lastClear, startStage]);

  const comboMultiplier = comboCount >= 10 ? 3 : comboCount >= 5 ? 2 : comboCount >= 3 ? 1.5 : 1;

  const evaluateAnswer = (overrideCorrect?: boolean) => {
    if (!currentExercise || !activeStage || status !== 'idle') return;
    const responseMs = Date.now() - questionStartRef.current;

    let ok = false;
    if (typeof overrideCorrect === 'boolean') {
      ok = overrideCorrect;
    } else if (currentExercise.type === 'match_pairs') {
      ok = userValue === 'matched';
    } else if (currentExercise.type === 'speak' || currentExercise.type === 'shadowing') {
      ok = speechEval ? speechEval.passed : isTolerantMatch(userValue, currentExercise.correctAnswer);
    } else {
      ok = isTolerantMatch(userValue, currentExercise.correctAnswer);
    }

    if (ok) {
      const nextCombo = incrementCombo();
      const mult = nextCombo >= 10 ? 3 : nextCombo >= 5 ? 2 : nextCombo >= 3 ? 1.5 : 1;
      const earned = Math.round(10 * activeStage.blueprint.multiplier * mult);
      setStageXp((x) => x + earned);
      setCorrectCount((c) => c + 1);
      addXp(earned);
      if (settings.soundEnabled) playCorrect();
      setStatus('correct');
    } else {
      resetCombo();
      if (settings.soundEnabled) playWrong();
      setStatus('wrong');
    }

    recordExerciseResult({
      exerciseId: currentExercise.id,
      type: currentExercise.type,
      topic: currentExercise.topic,
      correct: ok,
      responseMs,
      timestamp: Date.now(),
      userAnswer: userValue,
      correctAnswer: currentExercise.correctAnswer,
      promptAr: currentExercise.promptAr,
    });
  };

  const handleContinue = () => {
    if (!activeStage) return;
    if (index + 1 >= activeStage.exercises.length) {
      const durationSec = Math.max(1, Math.round((Date.now() - stageStartRef.current) / 1000));
      const accuracy = Math.round((correctCount / Math.max(1, activeStage.exercises.length)) * 100);
      const clearBonusXp = Math.round(activeStage.blueprint.xpReward * (accuracy >= 85 ? 1.25 : 1));
      const clearGems = activeStage.blueprint.gemsReward + (accuracy === 100 ? 15 : 0);

      addXp(clearBonusXp);
      addGems(clearGems);

      const { nextStage, newMilestone, prestigeUp } = recordStageClear({
        stage: activeStage.blueprint.stage,
        titleAr: activeStage.blueprint.titleAr,
        themeAr: activeStage.blueprint.theme.titleAr,
        cefr: activeStage.blueprint.cefr,
        tierNameAr: activeStage.blueprint.tierNameAr,
        accuracy,
        xpEarned: stageXp + clearBonusXp,
        gemsEarned: clearGems,
        durationSec,
        isBoss: activeStage.blueprint.isBoss,
        isMythic: activeStage.blueprint.isMythic,
        source: activeStage.source,
        clearedAt: Date.now(),
      });

      setLastClear({
        stage: activeStage.blueprint.stage,
        nextStage,
        accuracy,
        xp: stageXp + clearBonusXp,
        gems: clearGems,
        durationSec,
        milestone: newMilestone,
        prestigeUp,
        source: activeStage.source,
      });

      if (settings.soundEnabled) {
        if (newMilestone || activeStage.blueprint.isMythic) playStreakMilestone();
        else playComplete();
      }
      fireDuolingoConfetti(activeStage.blueprint.isBoss || activeStage.blueprint.isMythic || Boolean(newMilestone));
      if (newMilestone) {
        onToast(`إنجاز لانهائي جديد! تجاوزت المرحلة #${newMilestone} 🏆`, 'success');
      }
      setView('cleared');
      return;
    }
    setIndex((i) => i + 1);
    setUserValue('');
    setSpeechEval(undefined);
    setStatus('idle');
    questionStartRef.current = Date.now();
  };

  // --- VIEW: ACTIVE STAGE RUN ---
  if (view === 'playing' && activeStage && currentExercise) {
    const bp = activeStage.blueprint;
    return (
      <div className="mx-auto max-w-[700px] space-y-5 pb-36 pt-2">
        {/* HUD Header */}
        <div className="flex flex-wrap items-center gap-3">
          <Button3D
            variant="secondary"
            size="sm"
            onClick={() => {
              setView('hub');
              setCountdown(null);
            }}
          >
            خروج
          </Button3D>

          <div className="flex-1 min-w-[140px]">
            <ProgressBar
              value={index + (status !== 'idle' ? 1 : 0)}
              max={activeStage.exercises.length}
              height={16}
            />
          </div>

          {secondsLeft !== null && (
            <div
              className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-1 text-sm font-black tabular-nums ${
                secondsLeft <= 4
                  ? 'animate-pulse bg-[#FFDFE0] text-[#D33131] dark:bg-[#3F1A1D] dark:text-[#FF9E9E]'
                  : 'bg-[#FFF5CC] text-[#CC7700] dark:bg-[#3B3010] dark:text-[#FFD966]'
              }`}
            >
              <Timer className="h-4 w-4" />
              {secondsLeft}
            </div>
          )}

          <div className="inline-flex items-center gap-1 rounded-xl bg-[#DDF4FF] px-2.5 py-1 text-xs font-black text-[#1899D6] tabular-nums dark:bg-[#12384D] dark:text-[#7AD7FF]">
            <Flame className="h-4 w-4 text-[#FF9600]" />
            ×{comboMultiplier}
          </div>

          <InfiniteHeart compact />
        </div>

        {/* Stage Strip Banner */}
        <div
          className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-b-4 px-4 py-3 text-white"
          style={{ backgroundColor: bp.theme.color, borderBottomColor: bp.theme.edgeColor }}
        >
          <div className="flex items-center gap-2.5">
            <span className="text-2xl">{bp.isMythic ? '👑' : bp.isBoss ? '💀' : bp.theme.emoji}</span>
            <div>
              <p className="text-sm font-black">{bp.titleAr}</p>
              <p className="text-[11px] font-bold opacity-90">
                {bp.cefr} · {bp.tierNameAr} · {activeStage.source === 'ai' ? 'تمارين ذكية متجددة' : 'محرك فوري محلي'}
              </p>
            </div>
          </div>
          <span className="rounded-xl bg-black/20 px-2.5 py-1 text-xs font-black tabular-nums">
            {index + 1} / {activeStage.exercises.length}
          </span>
        </div>

        {/* Prompt */}
        <div className="flex items-start gap-3">
          <DuoMascot mood={status === 'correct' ? 'happy' : status === 'wrong' ? 'sad' : 'thinking'} size={62} />
          <div className="flex-1 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-3 dark:border-[#37464F] dark:bg-[#1A2B32]">
            <p className="mb-1 text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">
              {EXERCISE_TYPE_LABELS[currentExercise.type] || 'تمرين'} · {currentExercise.topic}
            </p>
            <h2 className="text-lg font-black text-[#3C3C3C] sm:text-xl leading-snug dark:text-white">
              {currentExercise.promptAr}
            </h2>
          </div>
        </div>

        {/* Exercise Renderer */}
        <ExerciseRenderer
          key={currentExercise.id}
          exercise={currentExercise}
          disabled={status !== 'idle'}
          userValue={userValue}
          onChange={(val, ev) => {
            setUserValue(val);
            if (ev) setSpeechEval(ev);
          }}
          onInstantComplete={(ok) => evaluateAnswer(ok)}
        />

        {/* Dialect comparison bar */}
        {(currentExercise.dialectUs || currentExercise.dialectUk) && (
          <div className="flex flex-wrap items-center gap-3 rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold text-[#777777] dark:bg-[#1A2B32] dark:text-[#EEF4F8]">
            <Volume2 className="h-4 w-4 text-[#1CB0F6]" />
            {currentExercise.dialectUs && (
              <span>US: <strong className="font-en text-[#3C3C3C] dark:text-white">{currentExercise.dialectUs}</strong></span>
            )}
            {currentExercise.dialectUk && (
              <span>UK: <strong className="font-en text-[#3C3C3C] dark:text-white">{currentExercise.dialectUk}</strong></span>
            )}
          </div>
        )}

        {/* Action Bar */}
        {status === 'idle' && (
          <div className="fixed bottom-0 left-0 right-0 z-30 border-t-2 border-[#E5E5E5] bg-white px-4 py-4 dark:border-[#37464F] dark:bg-[#131F24]">
            <div className="mx-auto flex max-w-[700px] items-center justify-between gap-3">
              <Button3D variant="secondary" size="md" onClick={() => evaluateAnswer(false)}>
                تخطي
              </Button3D>
              <Button3D
                variant="primary"
                size="lg"
                disabled={!userValue.trim() && currentExercise.type !== 'match_pairs'}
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
          exercise={currentExercise}
          userAnswer={userValue}
          onContinue={handleContinue}
          isLast={index + 1 >= activeStage.exercises.length}
        />
      </div>
    );
  }

  // --- VIEW: STAGE CLEARED -> AUTO ADVANCE ---
  if (view === 'cleared' && lastClear) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        className="mx-auto flex min-h-[72vh] max-w-xl flex-col items-center justify-center gap-6 py-6 text-center"
      >
        <DuoMascot mood="celebrate" size={126} />
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#D7FFB8] px-4 py-1 text-xs font-black text-[#3B7600] dark:bg-[#1E3B16] dark:text-[#9CFF57]">
            <CheckCircle2 className="h-4 w-4" />
            اجتياز المرحلة #{lastClear.stage}
          </div>
          <h1 className="text-3xl font-black text-[#CC8800] dark:text-[#FFD966]">
            {lastClear.prestigeUp
              ? `ترقية أسطورية جديدة! 🎉`
              : lastClear.milestone
                ? `إنجاز المرحلة #${lastClear.milestone} 🏆`
                : 'ممتاز! إلى المرحلة التالية ∞'}
          </h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
            {lastClear.source === 'ai' ? 'تمارين مولّدة خصيصًا لك' : 'محرك التدريب اللانهائي المحلي'} · زمن المرحلة {lastClear.durationSec}ث
          </p>
        </div>

        <div className="grid w-full grid-cols-3 gap-3">
          <div className="card-duo border-[#FFC800] border-b-[#D9A700] bg-[#FFF9E0] p-4 dark:bg-[#3B3010]">
            <p className="tabular-nums text-2xl font-black text-[#D9A700] dark:text-[#FFD966]">+{lastClear.xp}</p>
            <p className="text-xs font-extrabold text-[#777777] dark:text-[#E5D39A]">XP مكتسب</p>
          </div>
          <div className="card-duo border-[#58CC02] border-b-[#58A700] bg-[#EFFFDF] p-4 dark:bg-[#193312]">
            <p className="tabular-nums text-2xl font-black text-[#58A700] dark:text-[#9CFF57]">{lastClear.accuracy}%</p>
            <p className="text-xs font-extrabold text-[#777777] dark:text-[#B5DF9C]">الدقة</p>
          </div>
          <div className="card-duo border-[#1CB0F6] border-b-[#1899D6] bg-[#EDF9FF] p-4 dark:bg-[#123040]">
            <p className="tabular-nums text-2xl font-black text-[#1899D6] dark:text-[#7AD7FF]">+{lastClear.gems}</p>
            <p className="text-xs font-extrabold text-[#777777] dark:text-[#E5F4FC]">جواهر</p>
          </div>
        </div>

        <div className="flex w-full flex-col gap-3 sm:flex-row">
          <Button3D
            variant="primary"
            size="lg"
            fullWidth
            disabled={loadingStage}
            onClick={() => void startStage(lastClear.nextStage)}
          >
            {loadingStage ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <ArrowLeft className="h-5 w-5" />
            )}
            ابدأ المرحلة #{lastClear.nextStage}
            {countdown !== null && autoAdvance ? ` (${countdown})` : ''}
          </Button3D>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => setAutoAdvance(!autoAdvance)}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white cursor-pointer"
          >
            {autoAdvance ? <Pause className="h-3.5 w-3.5 text-[#FF9600]" /> : <Play className="h-3.5 w-3.5 text-[#58CC02]" />}
            {autoAdvance ? 'إيقاف الانتقال التلقائي' : 'تفعيل الانتقال التلقائي'}
          </button>
          <button
            type="button"
            onClick={() => {
              setCountdown(null);
              setView('hub');
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#E5E5E5] bg-white px-3.5 py-2 text-xs font-extrabold text-[#777777] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#EEF4F8] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            العودة لخريطة المراحل
          </button>
        </div>
      </motion.div>
    );
  }

  // --- VIEW: ENDLESS HUB & INFINITE MAP ---
  return (
    <div className="space-y-6 pb-8">
      {/* Hero Banner */}
      <div
        className="relative overflow-hidden rounded-3xl border-b-4 p-6 text-white sm:p-7"
        style={{
          background: `linear-gradient(135deg, ${currentBlueprint.theme.color} 0%, ${currentBlueprint.theme.edgeColor} 100%)`,
          borderBottomColor: '#24323A',
        }}
      >
        <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/20 px-3 py-1 text-xs font-black">
              <InfinityIcon className="h-4 w-4" />
              مراحل بلا نهاية · انتقال تلقائي فوري
            </div>
            <h1 className="text-3xl font-black sm:text-4xl">
              {currentBlueprint.titleAr}
            </h1>
            <p className="text-sm font-bold opacity-95">{currentBlueprint.subtitleAr}</p>
            <div className="flex flex-wrap items-center gap-3 pt-1 text-xs font-extrabold">
              <span className="rounded-xl bg-black/20 px-3 py-1">
                {currentBlueprint.tierBadge} {currentBlueprint.tierNameAr}
              </span>
              <span className="rounded-xl bg-black/20 px-3 py-1 tabular-nums">
                مكافأة: +{currentBlueprint.xpReward} XP · +{currentBlueprint.gemsReward} جوهرة
              </span>
              <span className="rounded-xl bg-black/20 px-3 py-1 tabular-nums">
                أعلى مرحلة: #{bestStage}
              </span>
            </div>
          </div>

          <div className="flex flex-col items-center gap-3">
            <DuoMascot mood={currentBlueprint.isBoss ? 'thinking' : 'celebrate'} size={92} />
            <Button3D
              variant="banner"
              size="lg"
              disabled={loadingStage}
              onClick={() => void startStage(currentStage)}
              className="min-w-[200px]"
            >
              {loadingStage ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin" />
                  جاري التجهيز...
                </>
              ) : (
                <>
                  <Play className="h-5 w-5 fill-[#58CC02] text-[#58CC02]" />
                  ابدأ المرحلة #{currentStage}
                </>
              )}
            </Button3D>
          </div>
        </div>
      </div>

      {/* Live KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Card padding="sm" className="text-center">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">المرحلة الحالية</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#58CC02]">#{currentStage}</p>
        </Card>
        <Card padding="sm" className="text-center">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">المراحل المكتملة</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#1899D6] dark:text-[#58C4FF]">{totalStagesCleared}</p>
        </Card>
        <Card padding="sm" className="text-center">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">أفضل كومبو</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#FF9600]">×{bestCombo >= 10 ? 3 : bestCombo >= 5 ? 2 : bestCombo >= 3 ? 1.5 : 1} ({bestCombo})</p>
        </Card>
        <Card padding="sm" className="text-center">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">إجمالي XP اللانهائي</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#D9A700] dark:text-[#FFD966]">{totalEndlessXp}</p>
        </Card>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1.5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        {[
          { id: 'map', label: 'خريطة المراحل ∞', icon: InfinityIcon },
          { id: 'milestones', label: `الإنجازات (${milestonesUnlocked.length}/${ENDLESS_MILESTONES.length})`, icon: Trophy },
          { id: 'history', label: `السجل (${clearedHistory.length})`, icon: History },
        ].map((t) => {
          const Icon = t.icon;
          const active = hubTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setHubTab(t.id as 'map' | 'milestones' | 'history')}
              className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-xs font-extrabold whitespace-nowrap cursor-pointer ${
                active
                  ? 'bg-white text-[#58A700] border border-[#E5E5E5] dark:bg-[#131F24] dark:text-[#7CE02B] dark:border-[#37464F]'
                  : 'text-[#777777] dark:text-[#EEF4F8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {hubTab === 'map' && (
        <div className="space-y-5">
          {/* Infinite Winding Stage Strip */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">مسار المراحل اللانهائي</h2>
              <span className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                كل 5 مراحل زعيم 💀 · كل 10 مراحل أسطورية 👑
              </span>
            </div>

            <div className="flex items-center gap-4 overflow-x-auto pb-3 pt-2">
              <AnimatePresence mode="popLayout">
                {upcomingStrip.map((node) => {
                  const isPast = node.stage < currentStage;
                  const isCurrent = node.stage === currentStage;
                  const bg = node.isMythic
                    ? '#CE82FF'
                    : node.isBoss
                      ? '#FF4B4B'
                      : isPast
                        ? '#FFC800'
                        : node.theme.color;
                  const edge = node.isMythic
                    ? '#A55EDB'
                    : node.isBoss
                      ? '#D33131'
                      : isPast
                        ? '#D9A700'
                        : node.theme.edgeColor;
                  const Icon = node.isMythic ? Crown : node.isBoss ? Skull : isPast ? CheckCircle2 : Star;

                  return (
                    <motion.div
                      key={node.stage}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex shrink-0 flex-col items-center gap-2 min-w-[92px]"
                    >
                      <button
                        type="button"
                        onClick={() => {
                          if (node.stage <= bestStage) {
                            jumpToStage(node.stage);
                            void startStage(node.stage);
                          } else {
                            onToast(`أكمل المرحلة #${currentStage} أولًا للانتقال إلى #${node.stage}!`, 'info');
                          }
                        }}
                        className={`btn-3d relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-b-[6px] text-white transition-transform ${
                          isCurrent ? 'scale-110 ring-4 ring-[#58CC02]/35' : node.stage > bestStage ? 'opacity-65' : 'hover:scale-105'
                        }`}
                        style={{
                          borderRadius: '9999px',
                          backgroundColor: bg,
                          borderBottomColor: edge,
                        }}
                      >
                        <Icon className="h-8 w-8 stroke-[2.5]" />
                      </button>
                      <div className="text-center">
                        <p className={`text-sm font-black tabular-nums ${isCurrent ? 'text-[#58CC02]' : 'text-[#3C3C3C] dark:text-white'}`}>
                          #{node.stage}
                        </p>
                        <p className="text-[10px] font-bold text-[#777777] dark:text-[#EEF4F8]">
                          {node.isMythic ? 'أسطورية ×3' : node.isBoss ? 'زعيم ×2' : node.cefr}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              <div className="flex shrink-0 flex-col items-center gap-2 min-w-[82px] text-[#AFAFAF] dark:text-[#DCE8EF]">
                <div className="flex h-[68px] w-[68px] items-center justify-center rounded-full border-2 border-dashed border-[#CFCFCF] dark:border-[#37464F]">
                  <InfinityIcon className="h-7 w-7" />
                </div>
                <p className="text-[11px] font-extrabold">بلا نهاية</p>
              </div>
            </div>
          </Card>

          {/* Controls: Mode, Track, Auto-Advance, AI */}
          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-[#FF9600]" />
                <h3 className="font-black text-[#3C3C3C] dark:text-white">وضع التحدي ومضاعف XP</h3>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                {MODE_OPTIONS.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setChallengeMode(m.id)}
                    className={`btn-3d flex items-center justify-between border-2 px-3 py-2.5 text-xs font-extrabold ${
                      challengeMode === m.id
                        ? 'border-[#FF9600] bg-[#FFF5CC] text-[#B86300] dark:bg-[#3B3010] dark:text-[#FFD966]'
                        : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#131F24] dark:text-white'
                    }`}
                  >
                    <span>{m.label}</span>
                    <span className="font-en font-black">{m.badge}</span>
                  </button>
                ))}
              </div>
            </Card>

            <Card className="space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#CE82FF]" />
                <h3 className="font-black text-[#3C3C3C] dark:text-white">المسار والقدرات الذكية</h3>
              </div>
              <div className="flex flex-wrap gap-2">
                {TRACK_OPTIONS.map((tr) => (
                  <button
                    key={tr.id}
                    type="button"
                    onClick={() => setSelectedTrack(tr.id)}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold cursor-pointer ${
                      selectedTrack === tr.id
                        ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#12384D] dark:text-[#7AD7FF]'
                        : 'border-[#E5E5E5] bg-white text-[#777777] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#EEF4F8]'
                    }`}
                  >
                    {tr.label}
                  </button>
                ))}
              </div>

              <div className="grid gap-2 pt-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setAutoAdvance(!autoAdvance)}
                  className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-xs font-extrabold cursor-pointer ${
                    autoAdvance
                      ? 'border-[#58CC02] bg-[#EFFFDF] text-[#3B7600] dark:bg-[#193312] dark:text-[#9CFF57]'
                      : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#777777] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#EEF4F8]'
                  }`}
                >
                  <span>انتقال تلقائي</span>
                  <span>{autoAdvance ? 'مفعّل ✓' : 'موقوف'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setAiEnabled(!aiEnabled)}
                  className={`flex items-center justify-between rounded-xl border-2 px-3 py-2 text-xs font-extrabold cursor-pointer ${
                    aiEnabled
                      ? 'border-[#CE82FF] bg-[#FBF5FF] text-[#8E44AD] dark:bg-[#2F1E3F] dark:text-[#DDA8FF]'
                      : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#777777] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#EEF4F8]'
                  }`}
                >
                  <span>توليد AI متجدد</span>
                  <span>{aiEnabled ? 'مفعّل ✓' : 'محلي فقط'}</span>
                </button>
              </div>
            </Card>
          </div>

          <Card padding="sm" className="flex items-center gap-3 bg-[#F7F7F7] dark:bg-[#1A2B32]">
            <ShieldCheck className="h-5 w-5 shrink-0 text-[#58CC02]" />
            <p className="text-xs font-bold text-[#555555] dark:text-[#EEF4F8]">
              تُجهّز المرحلة التالية تلقائيًا في الخلفية أثناء اللعب لضمان انتقال لحظي بلا توقف، وتحفظ إنجازاتك محليًا في IndexedDB مع عمل كامل دون إنترنت عبر المحرك الإجرائي الذكي.
            </p>
          </Card>
        </div>
      )}

      {hubTab === 'milestones' && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {ENDLESS_MILESTONES.map((m) => {
            const unlocked = milestonesUnlocked.includes(m);
            return (
              <Card
                key={m}
                padding="sm"
                className={`text-center space-y-1.5 ${
                  unlocked
                    ? 'border-[#FFC800] bg-[#FFFDF0] dark:bg-[#3A3012]'
                    : 'opacity-55'
                }`}
              >
                <p className="text-2xl">{unlocked ? '🏆' : '🔒'}</p>
                <p className="tabular-nums text-lg font-black text-[#3C3C3C] dark:text-white">المرحلة #{m}</p>
                <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">
                  {unlocked ? 'مفتوح ومُنجز' : `متبقٍ ${Math.max(0, m - bestStage + 1)} مرحلة`}
                </p>
              </Card>
            );
          })}
        </div>
      )}

      {hubTab === 'history' && (
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[#3C3C3C] dark:text-white">سجل المراحل المُجتازة</h3>
            <span className="text-xs font-bold text-[#1899D6] dark:text-[#58C4FF] tabular-nums">
              إجمالي الجواهر المكتسبة: {totalEndlessGems}
            </span>
          </div>
          {clearedHistory.length === 0 ? (
            <p className="py-6 text-center text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
              لم تُنهِ أي مرحلة بعد — اضغط "ابدأ المرحلة #1" وانطلق في رحلتك اللانهائية!
            </p>
          ) : (
            <div className="space-y-2">
              {clearedHistory.map((item, idx) => (
                <div
                  key={`${item.stage}-${item.clearedAt}-${idx}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm dark:border-[#37464F] dark:bg-[#131F24]"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{item.isMythic ? '👑' : item.isBoss ? '💀' : '⭐'}</span>
                    <div>
                      <p className="font-black text-[#3C3C3C] dark:text-white">
                        #{item.stage} — {item.themeAr}
                      </p>
                      <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">
                        {item.cefr} · {item.tierNameAr} · {item.source === 'ai' ? 'AI' : 'محلي'} · {item.durationSec}ث
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-black tabular-nums">
                    <span className="text-[#58A700] dark:text-[#7CE02B]">{item.accuracy}%</span>
                    <span className="text-[#D9A700] dark:text-[#FFD966]">+{item.xpEarned} XP</span>
                    <span className="text-[#1899D6] dark:text-[#58C4FF]">+{item.gemsEarned} 💎</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
