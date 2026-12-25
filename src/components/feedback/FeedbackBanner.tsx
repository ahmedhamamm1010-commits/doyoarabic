import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, Sparkles, Loader2, ArrowLeft } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { DuoMascot } from '@/src/components/mascot/DuoMascot';
import { Sheet } from '@/src/components/ui/Overlay';
import { explainAnswerApi } from '@/src/lib/gemini/client';
import type { Exercise } from '@/src/types';

interface FeedbackBannerProps {
  status: 'idle' | 'correct' | 'wrong';
  exercise: Exercise;
  userAnswer: string;
  onContinue: () => void;
  isLast: boolean;
}

export const FeedbackBanner: React.FC<FeedbackBannerProps> = ({
  status,
  exercise,
  userAnswer,
  onContinue,
  isLast,
}) => {
  const [explainOpen, setExplainOpen] = useState(false);
  const [loadingExplain, setLoadingExplain] = useState(false);
  const [explanation, setExplanation] = useState('');
  const [explainError, setExplainError] = useState('');

  const handleExplain = async () => {
    setExplainOpen(true);
    if (explanation) return;
    setLoadingExplain(true);
    setExplainError('');
    try {
      const text = await explainAnswerApi({
        question: exercise.promptAr,
        userAnswer,
        correctAnswer: exercise.correctAnswer,
        isCorrect: status === 'correct',
        grammarNote: exercise.grammarTip,
      });
      setExplanation(text);
    } catch (err) {
      setExplainError(
        err instanceof Error
          ? err.message
          : 'تعذر جلب الشرح الذكي حاليًا.'
      );
    } finally {
      setLoadingExplain(false);
    }
  };

  return (
    <>
      <AnimatePresence>
        {status !== 'idle' && (
          <motion.div
            initial={{ y: '100%', opacity: 0.7 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 360, damping: 32 }}
            className={`fixed bottom-0 left-0 right-0 z-40 border-t-2 px-4 py-4 sm:py-5 ${
              status === 'correct'
                ? 'border-[#A5E765] bg-[#D7FFB8] text-[#3B7600] dark:border-[#58A700] dark:bg-[#193312] dark:text-[#9CFF57]'
                : 'border-[#FFA3A6] bg-[#FFDFE0] text-[#A81E1E] dark:border-[#D33131] dark:bg-[#3A171A] dark:text-[#FF9E9E]'
            }`}
          >
            <div className="mx-auto flex max-w-2xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <DuoMascot mood={status === 'correct' ? 'happy' : 'sad'} size={58} className="hidden sm:block" />
                <div>
                  <div className="flex items-center gap-2 text-lg font-black">
                    {status === 'correct' ? (
                      <>
                        <CheckCircle2 className="h-6 w-6 text-[#58A700] dark:text-[#9CFF57]" />
                        <span>إجابة رائعة! 🎉</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="h-6 w-6 text-[#D33131] dark:text-[#FF9E9E]" />
                        <span>إجابة غير دقيقة</span>
                      </>
                    )}
                  </div>
                  {status === 'wrong' && exercise.correctAnswer !== 'matched' && (
                    <p className="mt-1 text-sm font-bold text-[#A81E1E] dark:text-[#FFB3B3]">
                      الإجابة الصحيحة:{' '}
                      <span className="font-en rounded-lg bg-white/70 px-2 py-0.5 font-extrabold text-[#3C3C3C] dark:bg-[#131F24] dark:text-white">
                        {exercise.correctAnswer}
                      </span>
                    </p>
                  )}
                  {exercise.grammarTip && (
                    <p className="mt-1 text-xs font-bold opacity-90">{exercise.grammarTip}</p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button3D variant={status === 'correct' ? 'secondary' : 'accent'} size="sm" onClick={handleExplain}>
                  <Sparkles className="h-4 w-4" />
                  اشرح لي
                </Button3D>
                <Button3D variant={status === 'correct' ? 'primary' : 'danger'} size="md" onClick={onContinue}>
                  <span>{isLast ? 'إنهاء الدرس' : 'متابعة'}</span>
                  <ArrowLeft className="h-4 w-4" />
                </Button3D>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <Sheet open={explainOpen} onClose={() => setExplainOpen(false)} title="شرح المعلم الذكي">
        <div className="space-y-4">
          {exercise.arabicAnalogy && (
            <div className="rounded-2xl border-2 border-[#DDF4FF] bg-[#F2FAFF] p-3.5 text-sm font-bold text-[#0E6D9C] dark:border-[#1899D6]/40 dark:bg-[#123344] dark:text-[#7AD7FF]">
              تشبيه من اللغة العربية: {exercise.arabicAnalogy}
            </div>
          )}
          {loadingExplain ? (
            <div className="flex flex-col items-center gap-3 py-8 text-[#777777] dark:text-[#EEF4F8]">
              <Loader2 className="h-8 w-8 animate-spin text-[#1CB0F6]" />
              <p className="text-sm font-bold">جاري إعداد شرح مبسّط لك...</p>
            </div>
          ) : explainError ? (
            <div className="space-y-2 rounded-2xl border-2 border-[#FFC800] bg-[#FFF8D6] p-4 text-sm font-bold text-[#7A5B00] dark:bg-[#3A3012] dark:text-[#FFD966]">
              <p>{explainError}</p>
              {exercise.grammarTip && <p className="text-[#3C3C3C] dark:text-white">القاعدة المختصرة: {exercise.grammarTip}</p>}
            </div>
          ) : (
            <div className="whitespace-pre-line text-sm leading-8 font-medium text-[#3C3C3C] dark:text-[#E5EFF4]">
              {explanation}
            </div>
          )}
          <Button3D fullWidth onClick={() => setExplainOpen(false)}>
            فهمت، شكرًا!
          </Button3D>
        </div>
      </Sheet>
    </>
  );
};
