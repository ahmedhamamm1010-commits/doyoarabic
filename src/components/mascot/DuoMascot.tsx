import React from 'react';
import type { MascotMood } from '@/src/types';

interface DuoMascotProps {
  mood?: MascotMood;
  size?: number;
  className?: string;
}

export const DuoMascot: React.FC<DuoMascotProps> = ({
  mood = 'idle',
  size = 96,
  className = '',
}) => {
  const animClass =
    mood === 'celebrate'
      ? 'animate-celebrate'
      : mood === 'happy'
        ? 'animate-pop'
        : mood === 'sad'
          ? 'animate-shake'
          : 'animate-bob';

  const bodyColor = mood === 'sad' ? '#4EB306' : '#58CC02';
  const faceColor = mood === 'sad' ? '#7AD41A' : '#89E219';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      className={`shrink-0 ${animClass} ${className}`}
      role="img"
      aria-label="بومة دو-عربي"
    >
      {/* Subtle ground shadow */}
      <ellipse cx="60" cy="110" rx="30" ry="6" fill="#000000" opacity="0.08" />

      {/* Left & Right ear tufts */}
      <path d="M29 44 L23 21 L45 34 Z" fill={bodyColor} stroke="#46A302" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M91 44 L97 21 L75 34 Z" fill={bodyColor} stroke="#46A302" strokeWidth="2.5" strokeLinejoin="round" />

      {/* Wings */}
      {mood === 'celebrate' ? (
        <>
          <ellipse cx="18" cy="54" rx="11" ry="22" transform="rotate(-38 18 54)" fill="#58A700" />
          <ellipse cx="102" cy="54" rx="11" ry="22" transform="rotate(38 102 54)" fill="#58A700" />
        </>
      ) : (
        <>
          <ellipse cx="22" cy="69" rx="10" ry="20" transform="rotate(14 22 69)" fill="#58A700" />
          <ellipse cx="98" cy="69" rx="10" ry="20" transform="rotate(-14 98 69)" fill="#58A700" />
        </>
      )}

      {/* Body */}
      <ellipse cx="60" cy="66" rx="37" ry="36" fill={bodyColor} stroke="#46A302" strokeWidth="2.5" />
      <ellipse cx="60" cy="61" rx="31" ry="29" fill={faceColor} />

      {/* Belly */}
      <ellipse cx="60" cy="79" rx="22" ry="18" fill="#F4FDE8" />
      <path d="M49 78 Q54 83 59 78 Q64 83 69 78" fill="none" stroke="#C6EB9E" strokeWidth="2.5" strokeLinecap="round" />

      {/* Eyes */}
      <ellipse cx="45" cy="52" rx="14" ry="15" fill="#FFFFFF" />
      <ellipse cx="75" cy="52" rx="14" ry="15" fill="#FFFFFF" />

      {mood === 'happy' || mood === 'celebrate' ? (
        <>
          <path d="M36 53 Q45 41 54 53" fill="none" stroke="#3C3C3C" strokeWidth="4.2" strokeLinecap="round" />
          <path d="M66 53 Q75 41 84 53" fill="none" stroke="#3C3C3C" strokeWidth="4.2" strokeLinecap="round" />
        </>
      ) : mood === 'sad' ? (
        <>
          <circle cx="46" cy="55" r="6.5" fill="#3C3C3C" />
          <circle cx="74" cy="55" r="6.5" fill="#3C3C3C" />
          <circle cx="44" cy="52" r="2.2" fill="#FFFFFF" />
          <circle cx="72" cy="52" r="2.2" fill="#FFFFFF" />
          <path d="M34 41 L52 46" stroke="#46A302" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M86 41 L68 46" stroke="#46A302" strokeWidth="3.5" strokeLinecap="round" />
          {/* teardrop */}
          <path d="M82 61 Q86 68 82 71 Q78 68 82 61 Z" fill="#1CB0F6" />
        </>
      ) : mood === 'thinking' ? (
        <>
          <circle cx="47" cy="49" r="6.5" fill="#3C3C3C" />
          <circle cx="77" cy="49" r="6.5" fill="#3C3C3C" />
          <circle cx="45" cy="46" r="2.3" fill="#FFFFFF" />
          <circle cx="75" cy="46" r="2.3" fill="#FFFFFF" />
          <path d="M65 39 Q75 35 84 40" fill="none" stroke="#46A302" strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="47" cy="53" r="6.8" fill="#3C3C3C" />
          <circle cx="73" cy="53" r="6.8" fill="#3C3C3C" />
          <circle cx="44.5" cy="50" r="2.4" fill="#FFFFFF" />
          <circle cx="70.5" cy="50" r="2.4" fill="#FFFFFF" />
        </>
      )}

      {/* Beak */}
      <path d="M53 60 L67 60 L60 72 Z" fill="#FFC800" stroke="#D9A700" strokeWidth="2" strokeLinejoin="round" />

      {/* Cheeks */}
      {(mood === 'happy' || mood === 'celebrate') && (
        <>
          <ellipse cx="33" cy="64" rx="5" ry="3" fill="#FF9600" opacity="0.35" />
          <ellipse cx="87" cy="64" rx="5" ry="3" fill="#FF9600" opacity="0.35" />
        </>
      )}

      {/* Celebrate crown sparkles */}
      {mood === 'celebrate' && (
        <>
          <path d="M46 21 L52 10 L60 18 L68 10 L74 21 Z" fill="#FFC800" stroke="#D9A700" strokeWidth="2" strokeLinejoin="round" />
        </>
      )}

      {/* Feet */}
      <rect x="44" y="98" width="12" height="7" rx="3.5" fill="#FF9600" />
      <rect x="64" y="98" width="12" height="7" rx="3.5" fill="#FF9600" />
    </svg>
  );
};
