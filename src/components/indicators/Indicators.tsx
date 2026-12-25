import React from 'react';
import { Flame, Star, Infinity as InfinityIcon, Gem } from 'lucide-react';

export const StreakFlame: React.FC<{ count: number; compact?: boolean }> = ({ count, compact }) => (
  <div className="inline-flex items-center gap-1.5 font-extrabold text-[#FF9600] tabular-nums" title="سلسلة الأيام المتتالية">
    <Flame className={compact ? 'h-5 w-5 fill-[#FF9600]' : 'h-6 w-6 fill-[#FF9600]'} />
    <span className={compact ? 'text-sm' : 'text-base'}>{count}</span>
  </div>
);

export const XPBadge: React.FC<{ xp: number; compact?: boolean }> = ({ xp, compact }) => (
  <div className="inline-flex items-center gap-1.5 font-extrabold text-[#D9A700] dark:text-[#FFD966] tabular-nums" title="نقاط الخبرة">
    <Star className={compact ? 'h-5 w-5 fill-[#FFC800] text-[#FFC800]' : 'h-6 w-6 fill-[#FFC800] text-[#FFC800]'} />
    <span className={compact ? 'text-sm' : 'text-base'}>{xp}</span>
  </div>
);

export const GemBadge: React.FC<{ gems: number; compact?: boolean }> = ({ gems, compact }) => (
  <div className="inline-flex items-center gap-1.5 font-extrabold text-[#1CB0F6] tabular-nums" title="الجواهر">
    <Gem className={compact ? 'h-5 w-5 fill-[#1CB0F6]/20' : 'h-6 w-6 fill-[#1CB0F6]/20'} />
    <span className={compact ? 'text-sm' : 'text-base'}>{gems}</span>
  </div>
);

export const InfiniteHeart: React.FC<{ compact?: boolean }> = ({ compact }) => (
  <div
    className="inline-flex items-center gap-1 font-extrabold text-[#58CC02]"
    title="قلوب لا نهائية مفعّلة دائمًا للجميع"
  >
    <InfinityIcon className={compact ? 'h-5 w-5 stroke-[2.8]' : 'h-6 w-6 stroke-[2.8]'} />
    {!compact && <span className="text-xs font-extrabold">قلوب ∞</span>}
  </div>
);
