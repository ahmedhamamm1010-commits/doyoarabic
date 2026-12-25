import type { SrsCard } from '@/src/types';

/**
 * Modified SM-2 Spaced Repetition Scheduler
 * Adapts interval and ease factor based on correctness and user forgetting speed.
 */
export function reviewSrsCard(existing: SrsCard | undefined, meta: {
  id: string;
  exerciseId: string;
  frontEn: string;
  backAr: string;
  transliteration?: string;
}, quality: 0 | 1 | 2 | 3 | 4 | 5): SrsCard {
  const now = Date.now();
  const base: SrsCard = existing ?? {
    id: meta.id,
    exerciseId: meta.exerciseId,
    frontEn: meta.frontEn,
    backAr: meta.backAr,
    transliteration: meta.transliteration,
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    nextReviewAt: now,
    lastResult: quality >= 3 ? 'correct' : 'wrong',
  };

  let { easeFactor, intervalDays, repetitions } = base;

  if (quality < 3) {
    repetitions = 0;
    intervalDays = 0.25; // Review again in ~6 hours
  } else {
    if (repetitions === 0) intervalDays = 1;
    else if (repetitions === 1) intervalDays = 4;
    else intervalDays = Math.round(intervalDays * easeFactor);
    repetitions += 1;
  }

  easeFactor = Math.max(1.3, +(easeFactor + (0.1 - (5 - quality) * (0.08 + (5 - quality) * 0.02))).toFixed(2));

  return {
    ...base,
    frontEn: meta.frontEn || base.frontEn,
    backAr: meta.backAr || base.backAr,
    transliteration: meta.transliteration || base.transliteration,
    easeFactor,
    intervalDays,
    repetitions,
    lastResult: quality >= 3 ? 'correct' : 'wrong',
    nextReviewAt: now + Math.round(intervalDays * 86400000),
  };
}

export function getDueCards(cards: SrsCard[]): SrsCard[] {
  const now = Date.now();
  return [...cards]
    .filter((c) => c.nextReviewAt <= now)
    .sort((a, b) => a.nextReviewAt - b.nextReviewAt);
}

export function predictRetention(card: SrsCard): number {
  const elapsedDays = Math.max(0, (Date.now() - (card.nextReviewAt - card.intervalDays * 86400000)) / 86400000);
  const stability = Math.max(0.5, card.intervalDays * 1.15);
  return Math.max(5, Math.min(100, Math.round(Math.exp(-elapsedDays / stability) * 100)));
}
