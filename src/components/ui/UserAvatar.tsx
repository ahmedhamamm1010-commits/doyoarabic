import React from 'react';
import {
  Crown,
  GraduationCap,
  Rocket,
  Sparkles,
  Shield,
  Star,
  User,
  Flame,
  Zap,
  Globe2,
  BookOpen,
  Compass,
  Award,
  Heart,
} from 'lucide-react';
import { getAvatarFrame } from '@/src/lib/profileThemes';

export const AVATAR_PRESETS: { id: string; labelAr: string; bg: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'preset:duo', labelAr: 'متعلّم', bg: 'bg-[#58CC02]', icon: GraduationCap },
  { id: 'preset:crown', labelAr: 'ملكي', bg: 'bg-[#FFC800]', icon: Crown },
  { id: 'preset:rocket', labelAr: 'مغامر', bg: 'bg-[#1CB0F6]', icon: Rocket },
  { id: 'preset:sparkles', labelAr: 'مبدع', bg: 'bg-[#CE82FF]', icon: Sparkles },
  { id: 'preset:shield', labelAr: 'حارس', bg: 'bg-[#FF9600]', icon: Shield },
  { id: 'preset:star', labelAr: 'نجم', bg: 'bg-[#FF4B4B]', icon: Star },
  { id: 'preset:flame', labelAr: 'متحمس', bg: 'bg-gradient-to-br from-[#FF4B4B] to-[#FF9600]', icon: Flame },
  { id: 'preset:zap', labelAr: 'سريع', bg: 'bg-gradient-to-br from-[#1CB0F6] to-[#0077B6]', icon: Zap },
  { id: 'preset:globe', labelAr: 'عالمي', bg: 'bg-gradient-to-br from-[#14B8A6] to-[#0284C7]', icon: Globe2 },
  { id: 'preset:book', labelAr: 'قارئ', bg: 'bg-gradient-to-br from-[#6366F1] to-[#A855F7]', icon: BookOpen },
  { id: 'preset:compass', labelAr: 'مستكشف', bg: 'bg-gradient-to-br from-[#58CC02] to-[#0EA5E9]', icon: Compass },
  { id: 'preset:award', labelAr: 'بطل', bg: 'bg-gradient-to-br from-[#D9A700] to-[#FF9600]', icon: Award },
];

export const UserAvatar: React.FC<{
  avatar?: string;
  name?: string;
  frame?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
}> = ({ avatar = 'preset:duo', name = '', frame = 'none', size = 'md', className = '' }) => {
  const sizeClass =
    size === 'sm'
      ? 'h-9 w-9 text-xs rounded-xl'
      : size === 'lg'
        ? 'h-16 w-16 text-xl rounded-2xl'
        : size === 'xl'
          ? 'h-24 w-24 text-2xl rounded-3xl'
          : size === '2xl'
            ? 'h-28 w-28 text-3xl rounded-3xl'
            : 'h-11 w-11 text-sm rounded-2xl';
  const iconClass =
    size === 'sm'
      ? 'h-4 w-4'
      : size === 'lg'
        ? 'h-8 w-8'
        : size === 'xl'
          ? 'h-11 w-11'
          : size === '2xl'
            ? 'h-12 w-12'
            : 'h-5 w-5';

  const frameMeta = getAvatarFrame(frame);
  const frameRing = frame !== 'none' ? `p-0.5 bg-white dark:bg-[#131F24] ${frameMeta.ringClass}` : '';
  const innerRadius = size === 'xl' || size === '2xl' ? 'rounded-[22px]' : size === 'sm' ? 'rounded-[10px]' : 'rounded-[14px]';

  const isSafeDataImage = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(avatar);
  if (isSafeDataImage) {
    return (
      <div className={`inline-flex shrink-0 ${sizeClass} ${frameRing} ${className}`}>
        <img
          src={avatar}
          alt={name || 'صورة الملف الشخصي'}
          className={`h-full w-full ${innerRadius} border-2 border-[#E5E5E5] object-cover dark:border-[#37464F]`}
        />
      </div>
    );
  }

  const preset = AVATAR_PRESETS.find((p) => p.id === avatar);
  if (preset) {
    const Icon = preset.icon;
    const textCol = preset.id === 'preset:crown' ? 'text-[#3C3C3C]' : 'text-white';
    return (
      <div className={`inline-flex shrink-0 ${sizeClass} ${frameRing} ${className}`}>
        <div
          className={`flex h-full w-full items-center justify-center ${innerRadius} ${preset.bg} ${textCol} border-b-4 border-black/15 font-black`}
        >
          <Icon className={iconClass} />
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex shrink-0 ${sizeClass} ${frameRing} ${className}`}>
      <div
        className={`flex h-full w-full items-center justify-center ${innerRadius} bg-[#1CB0F6] font-black text-white`}
      >
        {avatar === 'preset:heart' ? <Heart className={iconClass} /> : <User className={iconClass} />}
      </div>
    </div>
  );
};
