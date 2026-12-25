import React, { useMemo, useState } from 'react';
import { Volume2, Turtle, CheckCircle2, Keyboard } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { playEnglishSpeech } from '@/src/lib/gemini/client';
import { playCorrect, playPop, playWrong } from '@/src/lib/audio/sounds';
import { shuffleArray } from '@/src/lib/utils/normalize';
import { useUserStore } from '@/src/stores/userStore';
import { DragWordOrderExercise } from './DragWordOrderExercise';
import { SpeakShadowExercise } from './SpeakShadowExercise';
import type { Exercise, SpeechEvaluation } from '@/src/types';

interface ExerciseRendererProps {
  exercise: Exercise;
  disabled: boolean;
  userValue: string;
  onChange: (value: string, speechEval?: SpeechEvaluation) => void;
  onInstantComplete?: (correct: boolean) => void;
}

const KEYBOARD_HELPERS = ["'", '?', ',', 'th', 'sh', 'ch', 'ing', 'the'];

export const ExerciseRenderer: React.FC<ExerciseRendererProps> = ({
  exercise,
  disabled,
  userValue,
  onChange,
  onInstantComplete,
}) => {
  const accent = useUserStore((s) => s.settings.accent);
  const showTranslit = useUserStore((s) => s.settings.showTransliteration);
  const soundEnabled = useUserStore((s) => s.settings.soundEnabled);

  const [selectedBankIndices, setSelectedBankIndices] = useState<number[]>([]);
  const [selectedEnId, setSelectedEnId] = useState<string | null>(null);
  const [selectedArId, setSelectedArId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPairKey, setWrongPairKey] = useState<string | null>(null);
  const [showKbHelper, setShowKbHelper] = useState(false);

  const shuffledOptions = useMemo(
    () => shuffleArray(exercise.options ?? []),
    [exercise.id] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const shuffledArPairs = useMemo(
    () => shuffleArray(exercise.pairs ?? []),
    [exercise.id] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const handlePlay = (text: string, speed: 'normal' | 'slow' | 'ultra_slow' = 'normal') => {
    playEnglishSpeech(text, { speed, accent });
  };

  // Match Pairs handler
  const checkMatch = (enId: string | null, arId: string | null) => {
    if (!enId || !arId) return;
    if (enId === arId) {
      if (soundEnabled) playCorrect();
      const next = [...matchedIds, enId];
      setMatchedIds(next);
      setSelectedEnId(null);
      setSelectedArId(null);
      if (next.length === (exercise.pairs?.length ?? 0)) {
        onChange('matched');
        onInstantComplete?.(true);
      }
    } else {
      if (soundEnabled) playWrong();
      setWrongPairKey(`${enId}:${arId}`);
      setTimeout(() => {
        setWrongPairKey(null);
        setSelectedEnId(null);
        setSelectedArId(null);
      }, 380);
    }
  };

  // 1 & 6: Translate MCQ & Fill in the Blank
  if (exercise.type === 'translate_mcq' || exercise.type === 'fill_blank') {
    return (
      <div className="space-y-6">
        {exercise.englishSentence && (
          <div className="card-duo flex items-center justify-between gap-3 bg-[#F7F7F7] p-4 dark:bg-[#1F3139]">
            <p className="font-en text-xl font-extrabold text-[#3C3C3C] sm:text-2xl dark:text-white">
              {exercise.englishSentence}
            </p>
            <button
              type="button"
              onClick={() => handlePlay(exercise.englishSentence!.replace('___', exercise.correctAnswer))}
              aria-label="استمع للجملة"
              className="btn-3d flex h-11 w-11 shrink-0 items-center justify-center border-[#1899D6] bg-[#1CB0F6] text-white"
            >
              <Volume2 className="h-5 w-5" />
            </button>
          </div>
        )}
        <div className="grid gap-3 sm:grid-cols-2">
          {shuffledOptions.map((opt, idx) => {
            const active = userValue === opt;
            return (
              <button
                key={`${opt}-${idx}`}
                type="button"
                disabled={disabled}
                onClick={() => {
                  if (soundEnabled) playPop();
                  onChange(opt);
                }}
                className={[
                  'btn-3d flex min-h-[58px] items-center justify-between gap-3 border-2 px-4 py-3 text-right font-bold transition-colors',
                  active
                    ? 'border-[#1CB0F6] border-b-[#1899D6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#12384D] dark:text-[#7AD7FF]'
                    : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-white dark:hover:bg-[#223841]',
                ].join(' ')}
              >
                <span className={/^[A-Za-z0-9\s.,'’?!-]+$/.test(opt) ? 'font-en flex-1 text-left text-base font-extrabold' : 'flex-1 text-base'}>
                  {opt}
                </span>
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border-2 border-[#E5E5E5] text-xs font-extrabold text-[#AFAFAF] tabular-nums dark:border-[#37464F] dark:text-[#EEF4F8]">
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </div>
        {showTranslit && exercise.transliteration && (
          <p className="text-sm font-bold text-[#1899D6] dark:text-[#7AD7FF]">تلميح النطق: {exercise.transliteration}</p>
        )}
      </div>
    );
  }

  // 2: Translate Free
  if (exercise.type === 'translate_free') {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">اكتب الترجمة بالإنجليزية</span>
          <button
            type="button"
            onClick={() => setShowKbHelper((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#1899D6] hover:underline cursor-pointer dark:text-[#58C4FF]"
          >
            <Keyboard className="h-4 w-4" />
            مساعد الكتابة
          </button>
        </div>
        <textarea
          dir="ltr"
          rows={3}
          disabled={disabled}
          value={userValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type your English translation here..."
          className="font-en w-full resize-none rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-[#F7F7F7] p-4 text-lg font-bold text-[#3C3C3C] placeholder:text-[#AFAFAF] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:placeholder:text-[#CBD9E2] dark:focus:bg-[#1A2B32]"
        />
        {showKbHelper && (
          <div className="flex flex-wrap gap-2" dir="ltr">
            {KEYBOARD_HELPERS.map((token) => (
              <button
                key={token}
                type="button"
                disabled={disabled}
                onClick={() => onChange(userValue + token)}
                className="btn-3d border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white px-3 py-1.5 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-white"
              >
                {token}
              </button>
            ))}
          </div>
        )}
        {showTranslit && exercise.transliteration && (
          <p className="text-sm font-bold text-[#1899D6] dark:text-[#7AD7FF]">تلميح النطق: {exercise.transliteration}</p>
        )}
      </div>
    );
  }

  // 3: Word Bank
  if (exercise.type === 'word_bank') {
    const chosenWords = selectedBankIndices.map((i) => shuffledOptions[i]);
    const toggleWord = (idx: number) => {
      if (disabled) return;
      if (soundEnabled) playPop();
      const exists = selectedBankIndices.includes(idx);
      const nextIndices = exists
        ? selectedBankIndices.filter((i) => i !== idx)
        : [...selectedBankIndices, idx];
      setSelectedBankIndices(nextIndices);
      onChange(nextIndices.map((i) => shuffledOptions[i]).join(' '));
    };

    return (
      <div className="space-y-6">
        <div
          dir="ltr"
          className="flex min-h-[88px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-[#CFCFCF] bg-[#F7F7F7] p-4 dark:border-[#37464F] dark:bg-[#131F24]"
        >
          {chosenWords.length === 0 ? (
            <span className="w-full text-center text-sm font-bold text-[#AFAFAF] dark:text-[#DCE8EF]">اضغط على الكلمات بالأسفل لتكوين الجملة</span>
          ) : (
            selectedBankIndices.map((idx) => (
              <button
                key={`picked-${idx}`}
                type="button"
                disabled={disabled}
                onClick={() => toggleWord(idx)}
                className="font-en btn-3d border-2 border-[#1CB0F6] border-b-[#1899D6] bg-[#DDF4FF] px-4 py-2 text-base font-extrabold text-[#1899D6] dark:bg-[#12384D] dark:text-[#7AD7FF]"
              >
                {shuffledOptions[idx]}
              </button>
            ))
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2.5" dir="ltr">
          {shuffledOptions.map((word, idx) => {
            const used = selectedBankIndices.includes(idx);
            return (
              <button
                key={`pool-${idx}-${word}`}
                type="button"
                disabled={disabled || used}
                onClick={() => toggleWord(idx)}
                className={[
                  'font-en btn-3d border-2 px-4 py-2.5 text-base font-extrabold',
                  used
                    ? 'border-[#E5E5E5] border-b-[#E5E5E5] bg-[#E5E5E5] text-transparent pointer-events-none dark:border-[#24323A] dark:border-b-[#24323A] dark:bg-[#24323A]'
                    : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-white dark:hover:bg-[#223841]',
                ].join(' ')}
              >
                {word}
              </button>
            );
          })}
        </div>
        {showTranslit && exercise.transliteration && (
          <p className="text-center text-sm font-bold text-[#1899D6] dark:text-[#7AD7FF]">النطق: {exercise.transliteration}</p>
        )}
      </div>
    );
  }

  // 4: Listen & Type
  if (exercise.type === 'listen_type') {
    const sentence = exercise.englishSentence || exercise.correctAnswer;
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-center gap-3 py-2">
          <Button3D variant="accent" size="lg" onClick={() => handlePlay(sentence, 'normal')}>
            <Volume2 className="h-6 w-6" />
            تشغيل الصوت
          </Button3D>
          <Button3D variant="secondary" size="md" onClick={() => handlePlay(sentence, 'slow')}>
            <Turtle className="h-5 w-5" />
            بطيء 0.75x
          </Button3D>
          <Button3D variant="secondary" size="sm" onClick={() => handlePlay(sentence, 'ultra_slow')}>
            0.5x
          </Button3D>
        </div>
        <textarea
          dir="ltr"
          rows={3}
          disabled={disabled}
          value={userValue}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Type what you hear..."
          className="font-en w-full resize-none rounded-2xl border-2 border-[#E5E5E5] border-b-4 bg-[#F7F7F7] p-4 text-lg font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:placeholder:text-[#CBD9E2] dark:focus:bg-[#1A2B32]"
        />
      </div>
    );
  }

  // 5 & 9: Speak & Shadowing
  if (exercise.type === 'speak' || exercise.type === 'shadowing') {
    return (
      <SpeakShadowExercise
        targetText={exercise.englishSentence || exercise.correctAnswer}
        transliteration={exercise.transliteration}
        isShadowing={exercise.type === 'shadowing'}
        disabled={disabled}
        onResult={onChange}
      />
    );
  }

  // 7: Match Pairs
  if (exercise.type === 'match_pairs') {
    const pairs = exercise.pairs ?? [];
    return (
      <div className="space-y-3">
        <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">اختر كلمة إنجليزية ثم مقابلها بالعربية ({matchedIds.length}/{pairs.length})</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-2.5" dir="ltr">
            {pairs.map((p) => {
              const isMatched = matchedIds.includes(p.id);
              const isSelected = selectedEnId === p.id;
              const isWrong = wrongPairKey?.startsWith(`${p.id}:`);
              return (
                <button
                  key={`en-${p.id}`}
                  type="button"
                  disabled={disabled || isMatched}
                  onClick={() => {
                    if (soundEnabled) playPop();
                    handlePlay(p.en);
                    setSelectedEnId(p.id);
                    checkMatch(p.id, selectedArId);
                  }}
                  className={[
                    'font-en btn-3d flex w-full min-h-[54px] items-center justify-center gap-2 border-2 px-3 py-2 text-base font-extrabold',
                    isMatched
                      ? 'border-[#58A700] bg-[#D7FFB8] text-[#3B7600] opacity-70 dark:bg-[#1E3B16] dark:text-[#9CFF57]'
                      : isWrong
                        ? 'animate-shake border-[#D33131] bg-[#FFDFE0] text-[#A81E1E] dark:bg-[#3F1A1D] dark:text-[#FF9E9E]'
                        : isSelected
                          ? 'border-[#1CB0F6] border-b-[#1899D6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#12384D] dark:text-[#7AD7FF]'
                          : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-white',
                  ].join(' ')}
                >
                  {isMatched && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                  {p.en}
                </button>
              );
            })}
          </div>
          <div className="space-y-2.5">
            {shuffledArPairs.map((p) => {
              const isMatched = matchedIds.includes(p.id);
              const isSelected = selectedArId === p.id;
              const isWrong = wrongPairKey?.endsWith(`:${p.id}`);
              return (
                <button
                  key={`ar-${p.id}`}
                  type="button"
                  disabled={disabled || isMatched}
                  onClick={() => {
                    if (soundEnabled) playPop();
                    setSelectedArId(p.id);
                    checkMatch(selectedEnId, p.id);
                  }}
                  className={[
                    'btn-3d flex w-full min-h-[54px] items-center justify-center gap-2 border-2 px-3 py-2 text-base font-bold',
                    isMatched
                      ? 'border-[#58A700] bg-[#D7FFB8] text-[#3B7600] opacity-70 dark:bg-[#1E3B16] dark:text-[#9CFF57]'
                      : isWrong
                        ? 'animate-shake border-[#D33131] bg-[#FFDFE0] text-[#A81E1E] dark:bg-[#3F1A1D] dark:text-[#FF9E9E]'
                        : isSelected
                          ? 'border-[#1CB0F6] border-b-[#1899D6] bg-[#DDF4FF] text-[#1899D6] dark:bg-[#12384D] dark:text-[#7AD7FF]'
                          : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-white',
                  ].join(' ')}
                >
                  {isMatched && <CheckCircle2 className="h-4 w-4 shrink-0" />}
                  {p.ar}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 8: Word Order (Drag & Drop)
  return (
    <DragWordOrderExercise
      initialWords={shuffledOptions}
      disabled={disabled}
      onChange={(sentence) => onChange(sentence)}
    />
  );
};
