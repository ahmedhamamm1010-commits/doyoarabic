import React, { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import {
  Copy,
  Check,
  Download,
  Share2,
  ExternalLink,
  Crown,
  Flame,
  Zap,
  Globe2,
  Lock,
  Sparkles,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { UserAvatar } from '@/src/components/ui/UserAvatar';
import {
  buildPublicProfileUrl,
  getCoverTheme,
  getQrTheme,
  LEARNING_FOCUS_LABELS,
  QR_THEMES,
} from '@/src/lib/profileThemes';

export interface ShareCardData {
  displayName: string;
  shareHandle: string;
  role: string;
  unlimited?: boolean;
  avatar: string;
  avatarFrame: string;
  coverTheme: string;
  qrTheme: string;
  bio?: string;
  country?: string;
  cefrGoal?: string;
  learningFocus?: string;
  xp: number;
  streak: number;
  lessons?: number;
  isPublic?: boolean;
}

interface ProfileShareCardProps {
  profile: ShareCardData;
  onQrThemeChange?: (themeId: string) => void;
  onOpenPublicPage?: () => void;
  onToast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
  compact?: boolean;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export const ProfileShareCard: React.FC<ProfileShareCardProps> = ({
  profile,
  onQrThemeChange,
  onOpenPublicPage,
  onToast,
  compact = false,
}) => {
  const qrWrapRef = useRef<HTMLDivElement>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);
  const [downloading, setDownloading] = useState(false);

  const shareUrl = buildPublicProfileUrl(profile.shareHandle);
  const coverMeta = getCoverTheme(profile.coverTheme);
  const qrMeta = getQrTheme(profile.qrTheme);
  const isAdmin = profile.role === 'admin';

  const handleCopy = async (text: string, type: 'link' | 'handle') => {
    try {
      await navigator.clipboard.writeText(text);
      if (type === 'link') {
        setCopiedLink(true);
        setTimeout(() => setCopiedLink(false), 2000);
        onToast('تم نسخ رابط البروفايل بنجاح!', 'success');
      } else {
        setCopiedHandle(true);
        setTimeout(() => setCopiedHandle(false), 2000);
        onToast('تم نسخ اسم المشاركة!', 'success');
      }
    } catch {
      onToast('تعذر النسخ التلقائي. يمكنك نسخه يدويًا من المربع.', 'error');
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `${profile.displayName} (@${profile.shareHandle})`,
          text: `تعرّف على ملفي الشخصي في دو-عربي! المستوى المستهدف: ${profile.cefrGoal || 'B1'}`,
          url: shareUrl,
        });
        return;
      } catch {
        // User cancelled or unsupported — fall back to copy
      }
    }
    await handleCopy(shareUrl, 'link');
  };

  const handleDownloadQrOnly = () => {
    const canvas = qrWrapRef.current?.querySelector('canvas');
    if (!canvas) {
      onToast('تعذر تجهيز رمز QR للتحميل.', 'error');
      return;
    }
    const url = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = url;
    a.download = `qr-${profile.shareHandle}.png`;
    a.click();
    onToast('تم تحميل صورة رمز QR بدقة عالية!', 'success');
  };

  const handleDownloadFullCard = async () => {
    const qrCanvas = qrWrapRef.current?.querySelector('canvas');
    if (!qrCanvas) {
      onToast('تعذر تجهيز البطاقة للتحميل.', 'error');
      return;
    }
    setDownloading(true);
    try {
      const W = 720;
      const H = 1040;
      const canvas = document.createElement('canvas');
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas unavailable');

      // Background card gradient
      const bgGrad = ctx.createLinearGradient(0, 0, W, H);
      bgGrad.addColorStop(0, coverMeta.canvasFrom);
      bgGrad.addColorStop(1, coverMeta.canvasTo);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Subtle glowing circles
      ctx.fillStyle = 'rgba(255,255,255,0.12)';
      ctx.beginPath();
      ctx.arc(110, 120, 140, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(W - 80, H - 140, 170, 0, Math.PI * 2);
      ctx.fill();

      // White inner digital pass
      ctx.fillStyle = '#FFFFFF';
      drawRoundedRect(ctx, 56, 86, W - 112, H - 172, 42);
      ctx.fill();

      // Inner top header strip
      ctx.save();
      drawRoundedRect(ctx, 56, 86, W - 112, 165, 42);
      ctx.clip();
      ctx.fillStyle = bgGrad;
      ctx.fillRect(56, 86, W - 112, 165);
      ctx.restore();

      // Brand watermark
      ctx.fillStyle = 'rgba(255,255,255,0.92)';
      ctx.font = 'bold 26px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('دو-عربي · DUO-ARABI', W / 2, 148);

      // Avatar circle
      const cx = W / 2;
      const cy = 250;
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(cx, cy, 78, 0, Math.PI * 2);
      ctx.fill();

      const isRaster = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(profile.avatar);
      if (isRaster) {
        const img = await new Promise<HTMLImageElement | null>((resolve) => {
          const im = new Image();
          im.onload = () => resolve(im);
          im.onerror = () => resolve(null);
          im.src = profile.avatar;
        });
        if (img) {
          ctx.save();
          ctx.beginPath();
          ctx.arc(cx, cy, 68, 0, Math.PI * 2);
          ctx.clip();
          ctx.drawImage(img, cx - 68, cy - 68, 136, 136);
          ctx.restore();
        }
      } else {
        ctx.fillStyle = coverMeta.accentHex;
        ctx.beginPath();
        ctx.arc(cx, cy, 68, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '900 54px system-ui, -apple-system, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const initial = (profile.displayName || profile.shareHandle).slice(0, 1).toUpperCase();
        ctx.fillText(initial, cx, cy + 2);
        ctx.textBaseline = 'alphabetic';
      }

      // Display name & handle
      ctx.fillStyle = '#1E293B';
      ctx.font = '900 40px system-ui, -apple-system, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(profile.displayName.slice(0, 26), W / 2, 378);

      ctx.fillStyle = '#64748B';
      ctx.font = '700 26px system-ui, -apple-system, sans-serif';
      ctx.fillText(`@${profile.shareHandle}`, W / 2, 418);

      // Stats pill strip
      ctx.fillStyle = '#F1F5F9';
      drawRoundedRect(ctx, 110, 448, W - 220, 74, 22);
      ctx.fill();

      ctx.fillStyle = '#0F172A';
      ctx.font = '900 22px system-ui, -apple-system, sans-serif';
      ctx.fillText(`${profile.xp} XP   •   ${profile.streak} يوم حماس   •   ${profile.cefrGoal || 'B1'}`, W / 2, 493);

      // QR container
      const qrSize = 310;
      const qrX = (W - qrSize) / 2;
      const qrY = 556;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#E2E8F0';
      ctx.lineWidth = 4;
      drawRoundedRect(ctx, qrX - 24, qrY - 24, qrSize + 48, qrSize + 48, 32);
      ctx.fill();
      ctx.stroke();

      ctx.drawImage(qrCanvas, qrX, qrY, qrSize, qrSize);

      // Footer CTA
      ctx.fillStyle = '#334155';
      ctx.font = '800 22px system-ui, -apple-system, sans-serif';
      ctx.fillText('امسح الكود لفتح البروفايل الشخصي مباشرة', W / 2, 922);

      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `duo-arabi-card-${profile.shareHandle}.png`;
      a.click();
      onToast('تم تحميل بطاقة البروفايل الكاملة (PNG)!', 'success');
    } catch {
      onToast('تعذر تصدير البطاقة الكاملة. جرّب تحميل رمز QR مباشرة.', 'error');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* World-class Digital Pass Card */}
      <div className="mx-auto max-w-md overflow-hidden rounded-[2rem] border-4 border-white bg-white shadow-2xl dark:border-[#37464F] dark:bg-[#1A2B32]">
        <div className={`relative ${coverMeta.gradientClass} px-6 pb-14 pt-6 text-center text-white`}>
          <div className="mb-3 flex items-center justify-between text-xs font-black opacity-95">
            <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5" />
              دو-عربي
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-black/20 px-3 py-1">
              {profile.isPublic === false ? (
                <>
                  <Lock className="h-3 w-3" /> خاص
                </>
              ) : (
                <>
                  <Globe2 className="h-3 w-3" /> عام للمشاركة
                </>
              )}
            </span>
          </div>
          {profile.country && (
            <p className="text-xs font-extrabold opacity-90">{profile.country}</p>
          )}
        </div>

        <div className="-mt-12 flex flex-col items-center px-6 pb-6 text-center">
          <UserAvatar
            avatar={profile.avatar}
            name={profile.displayName}
            frame={profile.avatarFrame}
            size="2xl"
          />

          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <h3 className="text-2xl font-black text-[#3C3C3C] dark:text-white">{profile.displayName}</h3>
            {isAdmin && (
              <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFC800] px-2 py-0.5 text-[11px] font-black text-[#3C3C3C]">
                <Crown className="h-3 w-3" /> أدمن
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => void handleCopy(`@${profile.shareHandle}`, 'handle')}
            className="mt-1 inline-flex items-center gap-1.5 rounded-xl bg-[#F7F7F7] px-3 py-1 text-sm font-extrabold text-[#1899D6] transition-colors hover:bg-[#DDF4FF] font-en dark:bg-[#131F24] dark:text-[#7AD7FF] dark:hover:bg-[#1C3A4A]"
            dir="ltr"
          >
            @{profile.shareHandle}
            {copiedHandle ? <Check className="h-3.5 w-3.5 text-[#58CC02]" /> : <Copy className="h-3.5 w-3.5" />}
          </button>

          {!compact && profile.bio && (
            <p className="mt-2 max-w-xs text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{profile.bio}</p>
          )}

          {/* Mini Stats Row */}
          <div className="mt-4 grid w-full grid-cols-3 gap-2">
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-2 dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="flex items-center justify-center gap-1 text-sm font-black text-[#58CC02]">
                <Zap className="h-3.5 w-3.5" /> {profile.xp}
              </p>
              <p className="text-[10px] font-bold text-[#777777] dark:text-[#EEF4F8]">نقاط XP</p>
            </div>
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-2 dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="flex items-center justify-center gap-1 text-sm font-black text-[#FF9600]">
                <Flame className="h-3.5 w-3.5" /> {profile.streak}
              </p>
              <p className="text-[10px] font-bold text-[#777777] dark:text-[#EEF4F8]">يوم متواصل</p>
            </div>
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-2 dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="text-sm font-black text-[#1CB0F6]">{profile.cefrGoal || 'B1'}</p>
              <p className="text-[10px] font-bold text-[#777777] dark:text-[#EEF4F8]">الهدف</p>
            </div>
          </div>

          {profile.learningFocus && (
            <p className="mt-2.5 text-[11px] font-extrabold text-[#777777] dark:text-[#D5E3EB]">
              التركيز: {LEARNING_FOCUS_LABELS[profile.learningFocus] || profile.learningFocus}
            </p>
          )}

          {/* Crisp QR Code Frame */}
          <div
            ref={qrWrapRef}
            className="mt-4 rounded-3xl border-4 border-[#E5E5E5] bg-white p-4 shadow-inner dark:border-[#37464F]"
            style={{ backgroundColor: qrMeta.bgColor }}
          >
            <QRCodeCanvas
              value={shareUrl}
              size={196}
              level="H"
              includeMargin={false}
              fgColor={qrMeta.fgColor}
              bgColor={qrMeta.bgColor}
            />
          </div>

          <p className="mt-2.5 text-[11px] font-extrabold text-[#777777] dark:text-[#EEF4F8]">
            امسح رمز QR بكاميرا الهاتف لفتح الملف الشخصي فورًا
          </p>

          {/* URL Copy Bar */}
          <div className="mt-3 flex w-full items-center gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 dark:border-[#37464F] dark:bg-[#131F24]">
            <span
              className="min-w-0 flex-1 truncate text-left text-xs font-bold text-[#3C3C3C] font-en dark:text-white"
              dir="ltr"
            >
              {shareUrl}
            </span>
            <button
              type="button"
              onClick={() => void handleCopy(shareUrl, 'link')}
              className="shrink-0 rounded-xl bg-[#1CB0F6] px-2.5 py-1.5 text-[11px] font-black text-white hover:bg-[#2EC0FF]"
            >
              {copiedLink ? 'تم النسخ' : 'نسخ'}
            </button>
          </div>
        </div>
      </div>

      {/* Optional QR Color Palette Switcher */}
      {onQrThemeChange && (
        <div className="mx-auto max-w-md space-y-2 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4 text-center dark:border-[#37464F] dark:bg-[#1A2B32]">
          <p className="text-xs font-black text-[#3C3C3C] dark:text-white">لون رمز QR الخاص بك</p>
          <div className="flex flex-wrap justify-center gap-2">
            {QR_THEMES.map((qt) => {
              const selected = profile.qrTheme === qt.id;
              return (
                <button
                  key={qt.id}
                  type="button"
                  onClick={() => onQrThemeChange(qt.id)}
                  className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-1.5 text-xs font-extrabold transition-all ${
                    selected
                      ? 'border-[#58CC02] bg-[#E8F9DA] text-[#3B8700] dark:bg-[#193514] dark:text-[#C4FF94]'
                      : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white'
                  }`}
                >
                  <span className={`h-3.5 w-3.5 rounded-full ${qt.swatchClass}`} />
                  {qt.labelAr}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="mx-auto grid max-w-md grid-cols-2 gap-2.5">
        <Button3D variant="primary" size="sm" onClick={() => void handleDownloadFullCard()} disabled={downloading}>
          <Download className="h-4 w-4" />
          {downloading ? 'جارٍ التصدير...' : 'تحميل البطاقة PNG'}
        </Button3D>
        <Button3D variant="accent" size="sm" onClick={() => void handleNativeShare()}>
          <Share2 className="h-4 w-4" />
          مشاركة البروفايل
        </Button3D>
        <Button3D variant="secondary" size="sm" onClick={handleDownloadQrOnly}>
          <Download className="h-4 w-4" />
          تحميل QR فقط
        </Button3D>
        {onOpenPublicPage && (
          <Button3D variant="gold" size="sm" onClick={onOpenPublicPage}>
            <ExternalLink className="h-4 w-4" />
            معاينة صفحتي
          </Button3D>
        )}
      </div>
    </div>
  );
};
