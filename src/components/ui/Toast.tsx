import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export function fireDuolingoConfetti(epic = false) {
  const colors = ['#58CC02', '#89E219', '#FFC800', '#1CB0F6', '#CE82FF'];
  if (epic) {
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.55 }, colors });
    setTimeout(() => confetti({ particleCount: 65, angle: 60, spread: 55, origin: { x: 0, y: 0.65 }, colors }), 200);
    setTimeout(() => confetti({ particleCount: 65, angle: 120, spread: 55, origin: { x: 1, y: 0.65 }, colors }), 350);
  } else {
    confetti({ particleCount: 65, spread: 68, origin: { y: 0.65 }, colors });
  }
}

export interface ToastItem {
  id: string;
  message: string;
  kind: 'success' | 'error' | 'info';
}

export const ToastStack: React.FC<{ toasts: ToastItem[]; onDismiss: (id: string) => void }> = ({
  toasts,
  onDismiss,
}) => {
  return (
    <div className="pointer-events-none fixed top-4 left-1/2 z-[60] flex w-full max-w-md -translate-x-1/2 flex-col gap-2 px-4">
      <AnimatePresence>
        {toasts.map((t) => {
          const style =
            t.kind === 'success'
              ? 'bg-[#D7FFB8] border-[#58A700] text-[#3B7600] dark:bg-[#1E3B16] dark:border-[#58CC02] dark:text-[#9CFF57]'
              : t.kind === 'error'
                ? 'bg-[#FFDFE0] border-[#D33131] text-[#A81E1E] dark:bg-[#3F1A1D] dark:border-[#FF4B4B] dark:text-[#FF9E9E]'
                : 'bg-[#DDF4FF] border-[#1899D6] text-[#0E6D9C] dark:bg-[#123344] dark:border-[#1CB0F6] dark:text-[#7AD7FF]';
          const Icon = t.kind === 'success' ? CheckCircle2 : t.kind === 'error' ? AlertCircle : Info;
          return (
            <motion.button
              key={t.id}
              type="button"
              initial={{ opacity: 0, y: -16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.96 }}
              onClick={() => onDismiss(t.id)}
              className={`pointer-events-auto flex w-full items-center gap-2.5 rounded-2xl border-2 border-b-4 px-4 py-3 text-sm font-bold text-right ${style}`}
            >
              <Icon className="h-5 w-5 shrink-0" />
              <span className="flex-1">{t.message}</span>
            </motion.button>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
