import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Loader2, Lock, UserX, Moon, Sun, Sparkles } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { ProfileShareCard } from '@/src/components/profile/ProfileShareCard';
import { platformApi, type PublicProfile } from '@/src/lib/api/platform';
import { useAuthStore } from '@/src/stores/authStore';
import { useLabStore } from '@/src/stores/labStore';

export const PublicProfileScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { handle = '' } = useParams<{ handle: string }>();
  const navigate = useNavigate();
  const { user, siteConfig } = useAuthStore();
  const { theme, toggleTheme } = useLabStore();

  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<PublicProfile | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [isPrivate, setIsPrivate] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setErrorMsg('');
    setIsPrivate(false);
    platformApi
      .getPublicProfile(handle)
      .then((res) => {
        if (!active) return;
        setProfile(res.profile);
      })
      .catch((err) => {
        if (!active) return;
        const msg = err instanceof Error ? err.message : 'تعذر تحميل البروفايل.';
        setIsPrivate(msg.includes('خاص'));
        setErrorMsg(msg);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [handle]);

  return (
    <div className="min-h-screen bg-[#F7F7F7] px-4 py-6 text-[#3C3C3C] dark:bg-[#131F24] dark:text-white">
      <div className="mx-auto max-w-2xl space-y-5">
        {/* Top bar */}
        <div className="flex items-center justify-between gap-2">
          <Button3D variant="secondary" size="sm" onClick={() => navigate('/')}>
            <ArrowRight className="h-4 w-4" />
            {user ? 'العودة للتطبيق' : `دخول ${siteConfig?.siteName || 'دو-عربي'}`}
          </Button3D>
          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
            className="btn-3d flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-[#FFC800]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>

        {loading ? (
          <Card className="flex flex-col items-center justify-center gap-3 py-16">
            <Loader2 className="h-8 w-8 animate-spin text-[#58CC02]" />
            <p className="text-sm font-extrabold text-[#777777] dark:text-[#EEF4F8]">جارٍ تحميل بطاقة البروفايل...</p>
          </Card>
        ) : profile ? (
          <div className="space-y-4">
            <ProfileShareCard
              profile={{
                displayName: profile.displayName,
                shareHandle: profile.shareHandle,
                role: profile.role,
                unlimited: profile.unlimited,
                avatar: profile.avatar,
                avatarFrame: profile.avatarFrame,
                coverTheme: profile.coverTheme,
                qrTheme: profile.qrTheme,
                bio: profile.bio,
                country: profile.country,
                cefrGoal: profile.cefrGoal,
                learningFocus: profile.learningFocus,
                xp: profile.publicStats?.xp ?? 0,
                streak: profile.publicStats?.streak ?? 0,
                lessons: profile.publicStats?.lessons ?? 0,
                isPublic: true,
              }}
              onToast={onToast}
            />
            {!user && (
              <Card className="flex flex-wrap items-center justify-between gap-3 border-[#58CC02]/40 bg-white dark:bg-[#1A2B32]">
                <div className="flex items-center gap-2 text-sm font-extrabold text-[#3C3C3C] dark:text-white">
                  <Sparkles className="h-5 w-5 text-[#58CC02]" />
                  أنشئ حسابك المجاني واحصل على بطاقة QR خاصة بك!
                </div>
                <Button3D variant="primary" size="sm" onClick={() => navigate('/')}>
                  ابدأ الآن
                </Button3D>
              </Card>
            )}
          </div>
        ) : (
          <Card className="space-y-3 py-14 text-center">
            {isPrivate ? (
              <Lock className="mx-auto h-12 w-12 text-[#FFC800]" />
            ) : (
              <UserX className="mx-auto h-12 w-12 text-[#FF4B4B]" />
            )}
            <h1 className="text-xl font-black text-[#3C3C3C] dark:text-white">
              {isPrivate ? 'هذا البروفايل خاص' : 'الملف الشخصي غير موجود'}
            </h1>
            <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
              {errorMsg || 'تأكد من صحة رابط المشاركة أو اسم المستخدم.'}
            </p>
            <Button3D variant="accent" size="sm" onClick={() => navigate('/')}>
              العودة للصفحة الرئيسية
            </Button3D>
          </Card>
        )}
      </div>
    </div>
  );
};
