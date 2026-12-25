import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

const PAD = {
  none: 'p-0',
  sm: 'p-3.5',
  md: 'p-5',
  lg: 'p-6',
};

export const Card: React.FC<CardProps> = ({
  padding = 'md',
  className = '',
  children,
  ...props
}) => {
  return (
    <div className={`card-duo ${PAD[padding]} ${className}`} {...props}>
      {children}
    </div>
  );
};

interface ProgressBarProps {
  value: number;
  max?: number;
  height?: number;
  gradient?: boolean;
  color?: string;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  value,
  max = 100,
  height = 16,
  gradient = true,
  color = '#58CC02',
  className = '',
}) => {
  const pct = Math.max(0, Math.min(100, max > 0 ? (value / max) * 100 : 0));
  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-[#E5E5E5] dark:bg-[#37464F] ${className}`}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-all duration-300 ease-out relative"
        style={{
          width: `${pct}%`,
          background: gradient
            ? 'linear-gradient(90deg, #58CC02 0%, #89E219 55%, #FFC800 100%)'
            : color,
        }}
      >
        {pct > 8 && (
          <div className="absolute top-[22%] left-2 right-2 h-[26%] rounded-full bg-white/35" />
        )}
      </div>
    </div>
  );
};
