import React from 'react';
import { playClick } from '@/src/lib/audio/sounds';
import { useUserStore } from '@/src/stores/userStore';

export type ButtonVariant =
  | 'primary'
  | 'secondary'
  | 'accent'
  | 'danger'
  | 'gold'
  | 'premium'
  | 'streak'
  | 'banner'
  | 'ghost';

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  silent?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-[#58CC02] hover:bg-[#61E002] text-white border-[#58A700] disabled:bg-[#E5E5E5] disabled:text-[#AFAFAF] disabled:border-[#CFCFCF] dark:disabled:bg-[#24363E] dark:disabled:text-[#D5E3EB] dark:disabled:border-[#1F2F36]',
  accent:
    'bg-[#1CB0F6] hover:bg-[#2EC0FF] text-white border-[#1899D6] disabled:bg-[#E5E5E5] disabled:text-[#AFAFAF] disabled:border-[#CFCFCF] dark:disabled:bg-[#24363E] dark:disabled:text-[#D5E3EB] dark:disabled:border-[#1F2F36]',
  danger:
    'bg-[#FF4B4B] hover:bg-[#FF5F5F] text-white border-[#D33131] disabled:bg-[#E5E5E5] disabled:text-[#AFAFAF] disabled:border-[#CFCFCF] dark:disabled:bg-[#24363E] dark:disabled:text-[#D5E3EB] dark:disabled:border-[#1F2F36]',
  gold:
    'bg-[#FFC800] hover:bg-[#FFD433] text-[#3C3C3C] border-[#D9A700] disabled:bg-[#E5E5E5] disabled:text-[#AFAFAF] disabled:border-[#CFCFCF] dark:disabled:bg-[#24363E] dark:disabled:text-[#D5E3EB] dark:disabled:border-[#1F2F36]',
  premium:
    'bg-[#CE82FF] hover:bg-[#DA9BFF] text-white border-[#A55EDB] disabled:bg-[#E5E5E5] disabled:text-[#AFAFAF] disabled:border-[#CFCFCF] dark:disabled:bg-[#24363E] dark:disabled:text-[#D5E3EB] dark:disabled:border-[#1F2F36]',
  streak:
    'bg-[#FF9600] hover:bg-[#FFA826] text-white border-[#CC7700] disabled:bg-[#E5E5E5] disabled:text-[#AFAFAF] disabled:border-[#CFCFCF] dark:disabled:bg-[#24363E] dark:disabled:text-[#D5E3EB] dark:disabled:border-[#1F2F36]',
  secondary:
    'bg-white hover:bg-[#F7F7F7] text-[#3C3C3C] border-2 border-[#E5E5E5] border-b-[#CFCFCF] dark:bg-[#1A2B32] dark:hover:bg-[#223841] dark:text-[#FFFFFF] dark:border-[#37464F] dark:border-b-[#24323A] dark:disabled:bg-[#18252B] dark:disabled:text-[#D5E3EB]',
  banner:
    'bg-white hover:bg-[#F7F7F7] text-[#3C3C3C] border-2 border-[#E5E5E5] border-b-[#CFCFCF] dark:bg-[#131F24] dark:hover:bg-[#1E2F37] dark:text-white dark:border-[#37464F] dark:border-b-[#0B1418] dark:disabled:bg-[#18252B] dark:disabled:text-[#D5E3EB]',
  ghost:
    'bg-transparent hover:bg-[#F7F7F7] text-[#777777] border-transparent border-b-0 active:translate-y-0 dark:hover:bg-[#1A2B32] dark:text-[#EEF4F8] dark:hover:text-white',
};

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'px-4 py-2 text-sm min-h-[40px]',
  md: 'px-6 py-3.5 text-[15px] min-h-[48px]',
  lg: 'px-7 py-4 text-base min-h-[54px]',
};

export const Button3D: React.FC<Button3DProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  silent = false,
  className = '',
  onClick,
  children,
  ...props
}) => {
  const soundEnabled = useUserStore((s) => s.settings.soundEnabled);

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!silent && soundEnabled && !props.disabled) {
      playClick();
    }
    onClick?.(e);
  };

  return (
    <button
      type={props.type ?? 'button'}
      onClick={handleClick}
      className={[
        'btn-3d inline-flex items-center justify-center gap-2 font-extrabold tracking-wide whitespace-nowrap focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#1CB0F6]/40',
        VARIANT_CLASSES[variant],
        SIZE_CLASSES[size],
        fullWidth ? 'w-full' : '',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </button>
  );
};
