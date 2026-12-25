import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera,
  Save,
  LogOut,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  ShieldCheck,
  Calculator,
  Infinity as InfinityIcon,
  Moon,
  Sun,
  Sparkles,
  QrCode,
  SlidersHorizontal,
  Palette,
  Lock,
  Crown,
  Volume2,
  Globe2,
  Download,
  Upload,
  RotateCcw,
  Copy,
  Check,
  AtSign,
  MapPin,
  Brain,
  ExternalLink,
  AlertTriangle,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { Modal } from '@/src/components/ui/Overlay';
import { AVATAR_PRESETS, UserAvatar } from '@/src/components/ui/UserAvatar';
import { ProfileShareCard } from '@/src/components/profile/ProfileShareCard';
import { platformApi, type PlanRecord } from '@/src/lib/api/platform';
import {
  AVATAR_FRAMES,
  COUNTRY_OPTIONS,
  COVER_THEMES,
  getCoverTheme,
  LEARNING_FOCUS_LABELS,
} from '@/src/lib/profileThemes';
import { useAuthStore } from '@/src/stores/authStore';
import { useLabStore } from '@/src/stores/labStore';
import { useUserStore } from '@/src/stores/userStore';
import type { AccentType, ExerciseType, TutorPersona } from '@/src/types';

type ProfileTab = 'studio' | 'share' | 'settings' | 'security' | 'plan';

const ROLE_LABELS: Record<string, string> = {
  admin: 'أدمن (صلاحيات بلا حدود)',
  accountant: 'محاسب مالي',
  user: 'متعلّم',
};

const CEFR_OPTIONS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const EXERCISE_FILTER_LABELS: { type: ExerciseType; labelAr: string }[] = [
  { type: 'translate_mcq', labelAr: 'الترجمة بالاختيار' },
  { type: 'translate_free', labelAr: 'الترجمة الحرة' },
  { type: 'word_bank', labelAr: 'بنك الكلمات' },
  { type: 'listen_type', labelAr: 'استمع واكتب' },
  { type: 'speak', labelAr: 'المحادثة والنطق' },
  { type: 'fill_blank', labelAr: 'أكمل الفراغ' },
  { type: 'match_pairs', labelAr: 'مطابقة الأزواج' },
  { type: 'word_order', labelAr: 'ترتيب الجملة' },
  { type: 'shadowing', labelAr: 'التقليد الصوتي' },
];

async function compressImageToDataUrl(file: File): Promise<string> {
  const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/gif'];
  if (!allowed.includes(file.type)) {
    throw new Error('صيغة الصورة غير مدعومة. اختر PNG أو JPG أو WebP.');
  }
  if (file.size > 6 * 1024 * 1024) {
    throw new Error('حجم الصورة كبير جدًا (الحد الأقصى 6 ميجابايت قبل الضغط).');
  }
  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error('تعذر قراءة ملف الصورة.'));
      image.src = objectUrl;
    });

    const maxDim = 280;
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const width = Math.max(1, Math.round(img.width * scale));
    const height = Math.max(1, Math.round(img.height * scale));
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('تعذر معالجة الصورة.');
    ctx.drawImage(img, 0, 0, width, height);

    let dataUrl = canvas.toDataURL('image/webp', 0.84);
    if (dataUrl.length > 220_000 || !dataUrl.startsWith('data:image/webp')) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.8);
    }
    if (dataUrl.length > 240_000) {
      dataUrl = canvas.toDataURL('image/jpeg', 0.58);
    }
    if (dataUrl.length > 250_000) {
      throw new Error('الصورة بعد الضغط ما زالت كبيرة. اختر صورة أبسط.');
    }
    return dataUrl;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const ToggleRow: React.FC<{
  title: string;
  desc?: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ title, desc, checked, onChange }) => (
  <button
    type="button"
    onClick={() => onChange(!checked)}
    className="flex w-full items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-right transition-colors hover:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24]"
  >
    <div>
      <p className="text-sm font-black text-[#3C3C3C] dark:text-white">{title}</p>
      {desc && <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">{desc}</p>}
    </div>
    <span
      className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full p-1 transition-colors ${
        checked ? 'bg-[#58CC02]' : 'bg-[#CFCFCF] dark:bg-[#37464F]'
      }`}
    >
      <span
        className={`h-5 w-5 rounded-full bg-white shadow transition-transform ${
          checked ? '-translate-x-5' : 'translate-x-0'
        }`}
      />
    </span>
  </button>
);

export const ProfileScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const navigate = useNavigate();
  const { user, plans, setUser, logout } = useAuthStore();
  const { theme, toggleTheme } = useLabStore();
  const {
    xp,
    streak,
    gems,
    completedLessons,
    cefrLevel,
    settings,
    updateSettings,
    toggleHiddenExerciseType,
    exportBackupJson,
    importBackupJson,
    resetAllProgress,
  } = useUserStore();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const backupInputRef = useRef<HTMLInputElement>(null);

  const [tab, setTab] = useState<ProfileTab>('studio');
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [shareHandle, setShareHandle] = useState(user?.shareHandle || user?.username || '');
  const [avatar, setAvatar] = useState(user?.avatar || 'preset:duo');
  const [avatarFrame, setAvatarFrame] = useState(user?.avatarFrame || 'emerald');
  const [coverTheme, setCoverTheme] = useState(user?.coverTheme || 'emerald');
  const [qrTheme, setQrTheme] = useState(user?.qrTheme || 'emerald');
  const [bio, setBio] = useState(user?.bio || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [country, setCountry] = useState(user?.country || '');
  const [learningFocus, setLearningFocus] = useState(user?.learningFocus || 'general');
  const [cefrGoal, setCefrGoal] = useState(user?.cefrGoal || 'B1');
  const [dailyGoalXp, setDailyGoalXp] = useState(user?.dailyGoalXp || settings.dailyGoalXp || 50);
  const [isPublicProfile, setIsPublicProfile] = useState(user?.isPublicProfile !== false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [copiedHandle, setCopiedHandle] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrentPw, setShowCurrentPw] = useState(false);
  const [showNewPw, setShowNewPw] = useState(false);
  const [changingPw, setChangingPw] = useState(false);

  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');
  const [requestPlanModal, setRequestPlanModal] = useState<PlanRecord | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('فودافون كاش / تحويل بنكي');
  const [requestNote, setRequestNote] = useState('');
  const [submittingPlan, setSubmittingPlan] = useState(false);

  // Keep local form synchronized when user switches accounts
  useEffect(() => {
    if (!user) return;
    setDisplayName(user.displayName || user.username);
    setShareHandle(user.shareHandle || user.username);
    setAvatar(user.avatar || 'preset:duo');
    setAvatarFrame(user.avatarFrame || 'emerald');
    setCoverTheme(user.coverTheme || 'emerald');
    setQrTheme(user.qrTheme || 'emerald');
    setBio(user.bio || '');
    setPhone(user.phone || '');
    setCountry(user.country || '');
    setLearningFocus(user.learningFocus || 'general');
    setCefrGoal(user.cefrGoal || 'B1');
    setDailyGoalXp(user.dailyGoalXp || 50);
    setIsPublicProfile(user.isPublicProfile !== false);
  }, [user?.id]);

  if (!user) return null;

  const isUnlimited = user.role === 'admin' || user.unlimited;
  const activePlan = plans.find((p) => p.id === user.planId);
  const dailyLimit = isUnlimited ? -1 : (activePlan?.dailyAiLimit ?? 15);
  const aiPercent = dailyLimit > 0 ? Math.min(100, Math.round((user.aiCallsToday / dailyLimit) * 100)) : 100;
  const coverMeta = getCoverTheme(coverTheme);

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      setAvatar(dataUrl);
      onToast('تم تجهيز صورتك الجديدة! اضغط "حفظ التغييرات" لتطبيقها فورًا.', 'info');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر رفع الصورة.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const persistProfile = async (overrides?: Partial<{
    qrTheme: string;
    isPublicProfile: boolean;
    coverTheme: string;
    avatarFrame: string;
  }>) => {
    const cleanHandle = shareHandle.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(cleanHandle)) {
      onToast('اسم المشاركة يجب أن يكون 3–32 حرفًا إنجليزيًا أو أرقامًا بدون مسافات.', 'error');
      return;
    }
    setSavingProfile(true);
    try {
      const finalDaily = Math.max(10, Math.min(500, Number(dailyGoalXp) || 50));
      const res = await platformApi.updateProfile({
        displayName: displayName.trim() || user.username,
        shareHandle: cleanHandle,
        avatar,
        avatarFrame: overrides?.avatarFrame ?? avatarFrame,
        coverTheme: overrides?.coverTheme ?? coverTheme,
        qrTheme: overrides?.qrTheme ?? qrTheme,
        bio: bio.trim(),
        phone: phone.trim(),
        country: country.trim(),
        learningFocus,
        cefrGoal,
        dailyGoalXp: finalDaily,
        isPublicProfile: overrides?.isPublicProfile ?? isPublicProfile,
        publicStats: {
          xp,
          streak,
          lessons: completedLessons.length,
          level: cefrLevel || cefrGoal || 'A1',
        },
      });
      setUser(res.user);
      updateSettings({
        learnerName: res.user.displayName,
        dailyGoalXp: res.user.dailyGoalXp,
      });
      onToast('تم حفظ جميع إعداداتك وملفك الشخصي بنجاح!', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر حفظ التغييرات.', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleCopyHandle = async () => {
    try {
      await navigator.clipboard.writeText(`@${shareHandle}`);
      setCopiedHandle(true);
      setTimeout(() => setCopiedHandle(false), 1800);
      onToast('تم نسخ اسم المشاركة!', 'success');
    } catch {
      onToast('تعذر النسخ التلقائي.', 'error');
    }
  };

  const handleExportBackup = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duo-arabi-backup-${user.shareHandle || user.username}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('تم تصدير النسخة الاحتياطية بنجاح!', 'success');
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const ok = importBackupJson(text);
      if (ok) onToast('تم استيراد تقدمك وإعداداتك بنجاح!', 'success');
      else onToast('ملف النسخة الاحتياطية غير صالح.', 'error');
    } catch {
      onToast('تعذر قراءة الملف.', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) {
      onToast('أدخل كلمة المرور الحالية والجديدة.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      onToast('كلمة المرور الجديدة يجب أن تكون 6 أحرف على الأقل.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast('كلمتا المرور الجديدتان غير متطابقتين.', 'error');
      return;
    }
    setChangingPw(true);
    try {
      const res = await platformApi.changePassword({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      onToast(res.message || 'تم تغيير كلمة المرور بنجاح.', 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تغيير كلمة المرور.', 'error');
    } finally {
      setChangingPw(false);
    }
  };

  const handleRequestPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestPlanModal) return;
    setSubmittingPlan(true);
    try {
      await platformApi.requestPlan({
        planId: requestPlanModal.id,
        billingCycle,
        paymentMethod: paymentMethod.trim(),
        note: requestNote.trim(),
      });
      onToast('تم إرسال طلب الترقية بنجاح! سيراجعه المحاسب أو الأدمن لتفعيل الباقة.', 'success');
      setRequestPlanModal(null);
      setRequestNote('');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إرسال الطلب.', 'error');
    } finally {
      setSubmittingPlan(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    onToast('تم تسجيل الخروج بنجاح.', 'info');
    navigate('/');
  };

  const tabs: { id: ProfileTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'studio', label: 'الصورة والمظهر', icon: Palette },
    { id: 'share', label: 'المشاركة و QR', icon: QrCode },
    { id: 'settings', label: 'الإعدادات الشاملة', icon: SlidersHorizontal },
    { id: 'security', label: 'الأمان وكلمة السر', icon: Lock },
    { id: 'plan', label: 'باقتي والترقية', icon: Crown },
  ];

  return (
    <div className="space-y-5">
      {/* World-Class Hero Profile Banner */}
      <div className="overflow-hidden rounded-[2rem] border-2 border-[#E5E5E5] bg-white shadow-sm dark:border-[#37464F] dark:bg-[#1A2B32]">
        <div className={`relative h-36 sm:h-44 ${coverMeta.gradientClass}`}>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.28),transparent_55%)]" />
          <div className="absolute top-3 left-3 flex items-center gap-2">
            <button
              type="button"
              onClick={() => setTab('share')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-black/30 px-3 py-1.5 text-xs font-black text-white backdrop-blur-sm transition-colors hover:bg-black/45"
            >
              <QrCode className="h-4 w-4" />
              كود QR والمشاركة
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
              className="flex h-8 w-8 items-center justify-center rounded-xl bg-black/30 text-white backdrop-blur-sm hover:bg-black/45"
            >
              {theme === 'dark' ? <Sun className="h-4 w-4 text-[#FFC800]" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
          <div className="absolute top-3 right-3 flex items-center gap-1.5 rounded-xl bg-black/30 px-3 py-1.5 text-xs font-black text-white backdrop-blur-sm">
            {isPublicProfile ? (
              <>
                <Globe2 className="h-3.5 w-3.5" /> بروفايل عام
              </>
            ) : (
              <>
                <Lock className="h-3.5 w-3.5" /> بروفايل خاص
              </>
            )}
          </div>
        </div>

        <div className="px-5 pb-5 sm:px-7">
          <div className="-mt-14 flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-4">
              <div className="relative">
                <UserAvatar avatar={avatar} name={displayName} frame={avatarFrame} size="2xl" />
                <button
                  type="button"
                  onClick={() => {
                    setTab('studio');
                    fileInputRef.current?.click();
                  }}
                  title="تغيير صورة البروفايل"
                  className="absolute -bottom-1 -left-1 flex h-9 w-9 items-center justify-center rounded-xl border-2 border-white bg-[#1CB0F6] text-white shadow-md hover:bg-[#2EC0FF] dark:border-[#1A2B32]"
                >
                  <Camera className="h-4 w-4" />
                </button>
              </div>
              <div className="pb-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">
                    {displayName || user.username}
                  </h1>
                  <span
                    className={`inline-flex items-center gap-1 rounded-xl px-2.5 py-0.5 text-xs font-black ${
                      user.role === 'admin'
                        ? 'bg-[#FFC800] text-[#3C3C3C]'
                        : user.role === 'accountant'
                          ? 'bg-[#1CB0F6] text-white'
                          : 'bg-[#58CC02] text-white'
                    }`}
                  >
                    {user.role === 'admin' && <Crown className="h-3.5 w-3.5" />}
                    {ROLE_LABELS[user.role] || user.role}
                  </span>
                </div>
                <div className="mt-1 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void handleCopyHandle()}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#F7F7F7] px-2.5 py-0.5 text-xs font-extrabold text-[#1899D6] hover:bg-[#DDF4FF] font-en dark:bg-[#131F24] dark:text-[#7AD7FF]"
                    dir="ltr"
                  >
                    @{shareHandle}
                    {copiedHandle ? <Check className="h-3 w-3 text-[#58CC02]" /> : <Copy className="h-3 w-3" />}
                  </button>
                  {country && (
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                      <MapPin className="h-3 w-3" /> {country}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button3D
                variant="accent"
                size="sm"
                onClick={() => navigate(`/u/${encodeURIComponent(user.shareHandle || user.username)}`)}
              >
                <ExternalLink className="h-4 w-4" />
                صفحتي العامة
              </Button3D>
              <Button3D variant="danger" size="sm" onClick={() => void handleLogout()}>
                <LogOut className="h-4 w-4" />
                خروج
              </Button3D>
            </div>
          </div>

          {bio && (
            <p className="mt-3 max-w-2xl text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">{bio}</p>
          )}

          {/* Hero Stats Strip */}
          <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-center dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="text-lg font-black text-[#FF9600]">{streak} يوم</p>
              <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">سلسلة الحماس</p>
            </div>
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-center dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="text-lg font-black text-[#58CC02]">{xp} XP</p>
              <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">مجموع النقاط</p>
            </div>
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-center dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="text-lg font-black text-[#1CB0F6]">{gems}</p>
              <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">الجواهر</p>
            </div>
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-center dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="text-lg font-black text-[#CE82FF]">{cefrGoal}</p>
              <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">المستوى المستهدف</p>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn-3d inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold transition-colors ${
                active
                  ? 'border-[#58A700] bg-[#58CC02] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white dark:hover:bg-[#223841]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Hidden File Input for Avatar Upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/gif"
        className="hidden"
        onChange={(e) => void handleAvatarFile(e)}
      />

      {/* TAB 1: STUDIO (Avatar, Frames, Covers, Theme) */}
      {tab === 'studio' && (
        <div className="grid gap-5 lg:grid-cols-3">
          <div className="space-y-5 lg:col-span-2">
            <Card className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">استوديو صورة البروفايل</h2>
                  <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                    ارفع صورتك الحقيقية أو اختر أيقونة احترافية مميزة
                  </p>
                </div>
                <Button3D variant="accent" size="sm" onClick={() => fileInputRef.current?.click()}>
                  <Camera className="h-4 w-4" />
                  رفع صورة من جهازي
                </Button3D>
              </div>

              <div className="grid grid-cols-3 gap-2.5 sm:grid-cols-6">
                {AVATAR_PRESETS.map((preset) => {
                  const selected = avatar === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setAvatar(preset.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-2xl border-2 p-2.5 transition-all ${
                        selected
                          ? 'border-[#58CC02] bg-[#E8F9DA] shadow-sm dark:bg-[#193514]'
                          : 'border-[#E5E5E5] bg-white hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#131F24] dark:hover:bg-[#223841]'
                      }`}
                    >
                      <UserAvatar avatar={preset.id} size="md" />
                      <span className="text-[11px] font-extrabold text-[#3C3C3C] dark:text-white">
                        {preset.labelAr}
                      </span>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">إطار الصورة الشخصية (Avatar Frame)</h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {AVATAR_FRAMES.map((fr) => {
                  const selected = avatarFrame === fr.id;
                  return (
                    <button
                      key={fr.id}
                      type="button"
                      onClick={() => setAvatarFrame(fr.id)}
                      className={`flex flex-col items-center gap-2 rounded-2xl border-2 p-3 transition-all ${
                        selected
                          ? 'border-[#1CB0F6] bg-[#DDF4FF] dark:bg-[#1C3A4A]'
                          : 'border-[#E5E5E5] bg-white hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#131F24]'
                      }`}
                    >
                      <UserAvatar avatar={avatar} frame={fr.id} size="md" />
                      <span className="text-xs font-extrabold text-[#3C3C3C] dark:text-white">{fr.labelAr}</span>
                    </button>
                  );
                })}
              </div>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">خلفية غلاف البروفايل (Cover Theme)</h3>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {COVER_THEMES.map((ct) => {
                  const selected = coverTheme === ct.id;
                  return (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => setCoverTheme(ct.id)}
                      className={`overflow-hidden rounded-2xl border-2 text-right transition-all ${
                        selected
                          ? 'border-[#58CC02] ring-2 ring-[#58CC02]/40'
                          : 'border-[#E5E5E5] dark:border-[#37464F]'
                      }`}
                    >
                      <div className={`h-14 ${ct.gradientClass}`} />
                      <div className="bg-white px-3 py-2 text-xs font-black text-[#3C3C3C] dark:bg-[#131F24] dark:text-white">
                        {ct.labelAr}
                      </div>
                    </button>
                  );
                })}
              </div>
            </Card>

            <div className="flex flex-wrap gap-3">
              <Button3D variant="primary" disabled={savingProfile} onClick={() => void persistProfile()}>
                {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                حفظ الصورة والمظهر
              </Button3D>
              <Button3D variant="secondary" onClick={toggleTheme}>
                {theme === 'dark' ? <Sun className="h-4 w-4 text-[#FFC800]" /> : <Moon className="h-4 w-4" />}
                تبديل إلى {theme === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن'}
              </Button3D>
            </div>
          </div>

          {/* Side Live Shortcuts */}
          <div className="space-y-4">
            <Card className="space-y-3 text-center">
              <p className="text-xs font-black text-[#777777] dark:text-[#EEF4F8]">معاينة مظهرك الجديد</p>
              <div className={`h-16 rounded-2xl ${coverMeta.gradientClass}`} />
              <div className="-mt-10 flex justify-center">
                <UserAvatar avatar={avatar} name={displayName} frame={avatarFrame} size="xl" />
              </div>
              <div>
                <p className="text-lg font-black text-[#3C3C3C] dark:text-white">{displayName}</p>
                <p className="text-xs font-bold text-[#1899D6] font-en dark:text-[#7AD7FF]" dir="ltr">
                  @{shareHandle}
                </p>
              </div>
              <Button3D variant="accent" size="sm" fullWidth onClick={() => setTab('share')}>
                <QrCode className="h-4 w-4" />
                إنشاء وطباعة بطاقة QR
              </Button3D>
            </Card>

            <Card className="space-y-2.5">
              <h3 className="text-sm font-black text-[#3C3C3C] dark:text-white">وصول سريع</h3>
              {(user.role === 'accountant' || user.role === 'admin') && (
                <Button3D variant="accent" fullWidth size="sm" onClick={() => navigate('/accountant')}>
                  <Calculator className="h-4 w-4" />
                  مساحة المحاسب
                </Button3D>
              )}
              {user.role === 'admin' && (
                <Button3D variant="gold" fullWidth size="sm" onClick={() => navigate('/admin')}>
                  <ShieldCheck className="h-4 w-4" />
                  لوحة الأدمن الكاملة
                </Button3D>
              )}
              <Button3D variant="secondary" fullWidth size="sm" onClick={() => setTab('settings')}>
                <SlidersHorizontal className="h-4 w-4" />
                الإعدادات الشاملة
              </Button3D>
            </Card>
          </div>
        </div>
      )}

      {/* TAB 2: SHARE HANDLE & WORLD-CLASS QR CODE */}
      {tab === 'share' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <Card className="space-y-4">
              <div className="flex items-center gap-2">
                <AtSign className="h-5 w-5 text-[#1CB0F6]" />
                <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">اسم المشاركة والخصوصية</h2>
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                  اسم المشاركة الفريد (Handle)
                </label>
                <div className="flex items-center gap-2">
                  <span className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 text-sm font-black text-[#1899D6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#7AD7FF]">
                    @
                  </span>
                  <input
                    value={shareHandle}
                    onChange={(e) => setShareHandle(e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, ''))}
                    placeholder="your_name"
                    dir="ltr"
                    maxLength={32}
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] font-en outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                </div>
                <p className="mt-1 text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">
                  أحرف إنجليزية وأرقام فقط. رابطك العام: <span className="font-en text-[#1899D6] dark:text-[#7AD7FF]" dir="ltr">/u/{shareHandle || user.username}</span>
                </p>
              </div>

              <ToggleRow
                title="جعل الملف الشخصي عامًا وقابلًا للمشاركة"
                desc="عند إغلاقه، لن يظهر بروفايلك لأي شخص يمسح رمز QR."
                checked={isPublicProfile}
                onChange={(val) => setIsPublicProfile(val)}
              />

              <Button3D variant="primary" fullWidth disabled={savingProfile} onClick={() => void persistProfile()}>
                {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                حفظ اسم المشاركة وإعدادات QR
              </Button3D>
            </Card>

            <Card className="space-y-2 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              <h3 className="text-sm font-black text-[#3C3C3C] dark:text-white">كيف تستفيد من بطاقتك الرقمية؟</h3>
              <p>• شارك صورة البطاقة (PNG) في واتساب أو إنستغرام أو تيليجرام ليتواصل معك أصدقاؤك.</p>
              <p>• أي شخص يمسح رمز QR بكاميرا هاتفه سيفتح صفحتك الشخصية مباشرة حتى بدون تسجيل دخول.</p>
              <p>• يمكنك اختيار لون رمز QR وإطار الصورة وغلاف البروفايل بما يناسب ذوقك.</p>
            </Card>
          </div>

          <ProfileShareCard
            profile={{
              displayName: displayName || user.username,
              shareHandle: shareHandle || user.username,
              role: user.role,
              unlimited: user.unlimited,
              avatar,
              avatarFrame,
              coverTheme,
              qrTheme,
              bio,
              country,
              cefrGoal,
              learningFocus,
              xp,
              streak,
              lessons: completedLessons.length,
              isPublic: isPublicProfile,
            }}
            onQrThemeChange={(nextQr) => {
              setQrTheme(nextQr);
              void persistProfile({ qrTheme: nextQr });
            }}
            onOpenPublicPage={() => navigate(`/u/${encodeURIComponent(user.shareHandle || user.username)}`)}
            onToast={onToast}
          />
        </div>
      )}

      {/* TAB 3: SUPER COMPREHENSIVE SETTINGS */}
      {tab === 'settings' && (
        <div className="space-y-5">
          {/* Section 1: Identity & Goals */}
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Globe2 className="h-5 w-5 text-[#58CC02]" />
              <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">الهوية والأهداف الدراسية</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">الاسم المعروض</label>
                <input
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={50}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">الدولة / البلد</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  {COUNTRY_OPTIONS.map((c) => (
                    <option key={c || 'none'} value={c}>
                      {c || 'غير محدد'}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">رقم الهاتف (خاص)</label>
                <input
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  dir="ltr"
                  placeholder="+20 10..."
                  maxLength={32}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] font-en outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">المستوى المستهدف (CEFR)</label>
                <select
                  value={cefrGoal}
                  onChange={(e) => setCefrGoal(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  {CEFR_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">مسار التركيز</label>
                <select
                  value={learningFocus}
                  onChange={(e) => setLearningFocus(e.target.value)}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  {Object.entries(LEARNING_FOCUS_LABELS).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">الهدف اليومي (XP)</label>
                <input
                  type="number"
                  min={10}
                  max={500}
                  step={10}
                  value={dailyGoalXp}
                  onChange={(e) => setDailyGoalXp(Number(e.target.value))}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">نبذة شخصية تظهر في صفحتك العامة</label>
              <textarea
                rows={2}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                maxLength={240}
                placeholder="اكتب هدفك أو جملتك المفضلة..."
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
            <Button3D variant="primary" disabled={savingProfile} onClick={() => void persistProfile()}>
              {savingProfile ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              حفظ بيانات الحساب على الخادم
            </Button3D>
          </Card>

          {/* Section 2: Audio, Accent & AI Tutor Persona */}
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Volume2 className="h-5 w-5 text-[#1CB0F6]" />
              <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">الصوت واللهجة وشخصية المعلم</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">اللهجة المفضلة</label>
                <select
                  value={settings.accent}
                  onChange={(e) => {
                    updateSettings({ accent: e.target.value as AccentType });
                    onToast('تم تحديث اللهجة المفضلة.', 'info');
                  }}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  <option value="en-US">الأمريكية (US)</option>
                  <option value="en-GB">البريطانية (UK)</option>
                  <option value="en-AU">الأسترالية (AU)</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">سرعة النطق</label>
                <select
                  value={settings.voiceSpeed}
                  onChange={(e) => updateSettings({ voiceSpeed: e.target.value as 'normal' | 'slow' | 'ultra_slow' })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  <option value="normal">عادية طبيعية</option>
                  <option value="slow">بطيئة وواضحة</option>
                  <option value="ultra_slow">بطيئة جدًا للمبتدئين</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">شخصية المعلم</label>
                <select
                  value={settings.tutorPersona}
                  onChange={(e) => updateSettings({ tutorPersona: e.target.value as TutorPersona })}
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  <option value="friendly">ودود ومشجّع</option>
                  <option value="strict">مدرب صارم ودقيق</option>
                  <option value="british">بريطاني أكاديمي</option>
                  <option value="kids">بسيط وممتع للأطفال</option>
                </select>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ToggleRow
                title="المؤثرات الصوتية داخل الدروس"
                desc="أصوات الإجابات الصحيحة والاحتفالات والتفاعل"
                checked={settings.soundEnabled}
                onChange={(v) => updateSettings({ soundEnabled: v })}
              />
              <ToggleRow
                title="وضع الهمس الهادئ"
                desc="مثالي للدراسة في الأماكن العامة أو ليلًا"
                checked={settings.whisperMode}
                onChange={(v) => updateSettings({ whisperMode: v })}
              />
            </div>
          </Card>

          {/* Section 3: Study & Focus Modes */}
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Brain className="h-5 w-5 text-[#CE82FF]" />
              <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">تجربة التعلّم والتركيز</h2>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <ToggleRow
                title="إظهار النطق بالعربية (Transliteration)"
                desc="عرض طريقة نطق الجمل الإنجليزية بحروف عربية"
                checked={settings.showTransliteration}
                onChange={(v) => updateSettings({ showTransliteration: v })}
              />
              <ToggleRow
                title="وضع بلا ضغط (No-Pressure Mode)"
                desc="يوقف عداد السلسلة والتوتر لتتعلم على راحتك"
                checked={settings.noPressureMode}
                onChange={(v) => updateSettings({ noPressureMode: v })}
              />
              <ToggleRow
                title="وضع الأطفال المبسط"
                desc="لغة مشجّعة وأمثلة أكثر بساطة ومرحًا"
                checked={settings.kidsMode}
                onChange={(v) => updateSettings({ kidsMode: v })}
              />
              <ToggleRow
                title="تذكير الاستراحة كل 20 دقيقة"
                desc="ينبهك لأخذ نفس عميق وشرب الماء"
                checked={settings.breakReminderEnabled}
                onChange={(v) => updateSettings({ breakReminderEnabled: v })}
              />
            </div>
          </Card>

          {/* Section 4: Exercise Type Customization */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">تخصيص أنواع التمارين المفضّلة</h2>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              اضغط لإخفاء أو تفعيل أي نوع تمرين في دروسك (المفعل بالأخضر)
            </p>
            <div className="flex flex-wrap gap-2">
              {EXERCISE_FILTER_LABELS.map((item) => {
                const hidden = settings.hiddenExerciseTypes.includes(item.type);
                return (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => toggleHiddenExerciseType(item.type)}
                    className={`rounded-2xl border-2 px-3.5 py-2 text-xs font-black transition-all ${
                      hidden
                        ? 'border-[#E5E5E5] bg-[#F7F7F7] text-[#AFAFAF] line-through dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#9CB0BA]'
                        : 'border-[#58CC02] bg-[#E8F9DA] text-[#3B8700] dark:bg-[#193514] dark:text-[#C4FF94]'
                    }`}
                  >
                    {item.labelAr}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Section 5: Data Backup & Reset */}
          <Card className="space-y-3">
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">النسخ الاحتياطي وإدارة البيانات</h2>
            <input
              ref={backupInputRef}
              type="file"
              accept="application/json"
              className="hidden"
              onChange={(e) => void handleImportBackup(e)}
            />
            <div className="flex flex-wrap gap-2.5">
              <Button3D variant="accent" size="sm" onClick={handleExportBackup}>
                <Download className="h-4 w-4" />
                تصدير تقدمي (JSON)
              </Button3D>
              <Button3D variant="secondary" size="sm" onClick={() => backupInputRef.current?.click()}>
                <Upload className="h-4 w-4" />
                استيراد نسخة احتياطية
              </Button3D>
              <Button3D variant="danger" size="sm" onClick={() => setResetModalOpen(true)}>
                <RotateCcw className="h-4 w-4" />
                تصفير التقدم المحلي
              </Button3D>
            </div>
          </Card>
        </div>
      )}

      {/* TAB 4: SECURITY */}
      {tab === 'security' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="space-y-4">
            <div className="flex items-center gap-2">
              <Lock className="h-5 w-5 text-[#1CB0F6]" />
              <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">تغيير كلمة المرور</h2>
            </div>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              كلمة مرورك تُحفظ مشفّرة بالكامل ولا يمكن لأي شخص الاطلاع عليها.
            </p>
            <form onSubmit={handleChangePassword} className="space-y-3">
              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                  كلمة المرور الحالية
                </label>
                <div className="relative">
                  <input
                    type={showCurrentPw ? 'text' : 'password'}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    autoComplete="current-password"
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 pl-10 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPw((v) => !v)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777] dark:text-[#EEF4F8]"
                  >
                    {showCurrentPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                  كلمة المرور الجديدة
                </label>
                <div className="relative">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    autoComplete="new-password"
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 pl-10 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPw((v) => !v)}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777] dark:text-[#EEF4F8]"
                  >
                    {showNewPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                  تأكيد كلمة المرور الجديدة
                </label>
                <input
                  type={showNewPw ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  autoComplete="new-password"
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#1CB0F6] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                />
              </div>

              <Button3D type="submit" variant="accent" disabled={changingPw}>
                {changingPw ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                تحديث كلمة المرور
              </Button3D>
            </form>
          </Card>

          <Card className="space-y-3 text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">معلومات الحساب والأمان</h3>
            <p>
              اسم المستخدم الثابت:{' '}
              <span className="font-black text-[#3C3C3C] font-en dark:text-white" dir="ltr">
                @{user.username}
              </span>
            </p>
            <p>
              اسم المشاركة العام:{' '}
              <span className="font-black text-[#1899D6] font-en dark:text-[#7AD7FF]" dir="ltr">
                @{user.shareHandle || user.username}
              </span>
            </p>
            <p>
              تاريخ الإنشاء:{' '}
              <span className="font-black text-[#3C3C3C] dark:text-white">
                {new Date(user.createdAt).toLocaleDateString('ar-EG')}
              </span>
            </p>
            <p>
              آخر دخول:{' '}
              <span className="font-black text-[#3C3C3C] dark:text-white">
                {new Date(user.lastLoginAt).toLocaleString('ar-EG')}
              </span>
            </p>
            <p>
              الحالة:{' '}
              <span className="font-black text-[#58CC02]">{user.status === 'active' ? 'نشط ومفعّل' : 'موقوف'}</span>
            </p>
          </Card>
        </div>
      )}

      {/* TAB 5: PLAN & UPGRADE */}
      {tab === 'plan' && (
        <div className="space-y-5">
          <Card className="space-y-3 border-[#58CC02]/50">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">باقتك الحالية</p>
                <div className="flex items-center gap-2">
                  <h2 className="text-2xl font-black text-[#3C3C3C] dark:text-white">
                    {isUnlimited ? 'الباقة المطلقة (بلا حدود)' : activePlan?.nameAr || user.planId}
                  </h2>
                  {isUnlimited && (
                    <span className="inline-flex items-center gap-1 rounded-xl bg-[#FFC800] px-2.5 py-1 text-xs font-black text-[#3C3C3C]">
                      <InfinityIcon className="h-3.5 w-3.5" /> غير محدود
                    </span>
                  )}
                </div>
              </div>
              <div className="text-left">
                <p className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">طلبات الذكاء اليوم</p>
                <p className="text-xl font-black text-[#1CB0F6]">
                  {user.aiCallsToday} / {dailyLimit < 0 ? '∞' : dailyLimit}
                </p>
              </div>
            </div>
            <ProgressBar value={aiPercent} color={aiPercent >= 90 && !isUnlimited ? '#FF4B4B' : '#58CC02'} />
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              المراحل اللانهائية المتاحة:{' '}
              <span className="font-black text-[#3C3C3C] dark:text-white">
                {isUnlimited || (activePlan?.endlessStagesLimit ?? -1) < 0
                  ? 'مفتوحة بلا حدود ∞'
                  : `حتى المرحلة ${activePlan?.endlessStagesLimit}`}
              </span>
            </p>
          </Card>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-lg font-black text-[#3C3C3C] dark:text-white">جميع الباقات المتاحة</h3>
            <div className="inline-flex rounded-2xl border-2 border-[#E5E5E5] bg-white p-1 dark:border-[#37464F] dark:bg-[#1A2B32]">
              <button
                type="button"
                onClick={() => setBillingCycle('monthly')}
                className={`rounded-xl px-4 py-1.5 text-xs font-black transition-colors ${
                  billingCycle === 'monthly' ? 'bg-[#58CC02] text-white' : 'text-[#777777] dark:text-[#EEF4F8]'
                }`}
              >
                شهري
              </button>
              <button
                type="button"
                onClick={() => setBillingCycle('yearly')}
                className={`rounded-xl px-4 py-1.5 text-xs font-black transition-colors ${
                  billingCycle === 'yearly' ? 'bg-[#58CC02] text-white' : 'text-[#777777] dark:text-[#EEF4F8]'
                }`}
              >
                سنوي (وفّر أكثر)
              </button>
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {plans.map((p) => {
              const isCurrent = user.planId === p.id;
              const price = billingCycle === 'yearly' ? p.priceYearly : p.priceMonthly;
              return (
                <Card
                  key={p.id}
                  className={`flex flex-col justify-between gap-4 ${
                    p.highlighted ? 'border-[#FFC800] ring-2 ring-[#FFC800]/40' : ''
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-lg font-black text-[#3C3C3C] dark:text-white">{p.nameAr}</h4>
                      {p.badgeAr && (
                        <span className="rounded-lg bg-[#FFC800] px-2 py-0.5 text-[10px] font-black text-[#3C3C3C]">
                          {p.badgeAr}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{p.descriptionAr}</p>
                    <p className="mt-3 text-3xl font-black text-[#58CC02]">
                      {price === 0 ? 'مجاني' : `${price} ${p.currency}`}
                      {price > 0 && (
                        <span className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                          {' '}
                          / {billingCycle === 'yearly' ? 'سنة' : 'شهر'}
                        </span>
                      )}
                    </p>
                    <ul className="mt-3 space-y-1.5 text-xs font-bold text-[#3C3C3C] dark:text-[#EEF4F8]">
                      <li className="flex items-center gap-1.5">
                        <Sparkles className="h-3.5 w-3.5 text-[#1CB0F6]" />
                        الذكاء اليومي: {p.dailyAiLimit < 0 ? 'بلا حدود ∞' : `${p.dailyAiLimit} طلب`}
                      </li>
                      <li className="flex items-center gap-1.5">
                        <InfinityIcon className="h-3.5 w-3.5 text-[#FF9600]" />
                        المراحل: {p.endlessStagesLimit < 0 ? 'بلا حدود ∞' : `حتى ${p.endlessStagesLimit}`}
                      </li>
                      {(p.features || []).map((f, idx) => (
                        <li key={idx} className="flex items-center gap-1.5">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#58CC02]" />
                          {f}
                        </li>
                      ))}
                    </ul>
                  </div>

                  {isCurrent ? (
                    <Button3D variant="secondary" fullWidth size="sm" disabled>
                      باقتك الحالية
                    </Button3D>
                  ) : isUnlimited ? (
                    <Button3D variant="gold" fullWidth size="sm" disabled>
                      لديك وصول بلا حدود بالفعل
                    </Button3D>
                  ) : (
                    <Button3D
                      variant={p.highlighted ? 'gold' : 'primary'}
                      fullWidth
                      size="sm"
                      onClick={() => setRequestPlanModal(p)}
                    >
                      طلب الترقية إلى {p.nameAr}
                    </Button3D>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* Plan Upgrade Request Modal */}
      <Modal
        open={Boolean(requestPlanModal)}
        onClose={() => setRequestPlanModal(null)}
        title={`طلب الاشتراك في ${requestPlanModal?.nameAr || ''}`}
      >
        {requestPlanModal && (
          <form onSubmit={handleRequestPlan} className="space-y-3">
            <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white">
              القيمة:{' '}
              <span className="font-black text-[#58CC02]">
                {billingCycle === 'yearly' ? requestPlanModal.priceYearly : requestPlanModal.priceMonthly}{' '}
                {requestPlanModal.currency}
              </span>{' '}
              ({billingCycle === 'yearly' ? 'سنوي' : 'شهري'})
            </div>
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">طريقة الدفع</label>
              <input
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-black text-[#3C3C3C] dark:text-white">
                رقم التحويل أو ملاحظة للإدارة
              </label>
              <textarea
                rows={3}
                value={requestNote}
                onChange={(e) => setRequestNote(e.target.value)}
                placeholder="اكتب رقم المرجع أو وسيلة التواصل لتسريع التفعيل..."
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold text-[#3C3C3C] outline-none focus:border-[#58CC02] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
              />
            </div>
            <div className="flex gap-2 pt-2">
              <Button3D type="submit" variant="primary" fullWidth disabled={submittingPlan}>
                {submittingPlan ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle2 className="h-4 w-4" />}
                إرسال الطلب
              </Button3D>
              <Button3D variant="secondary" onClick={() => setRequestPlanModal(null)}>
                إلغاء
              </Button3D>
            </div>
          </form>
        )}
      </Modal>

      {/* Reset Local Progress Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="تأكيد تصفير التقدم المحلي"
      >
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-2xl border-2 border-[#FF4B4B]/40 bg-[#FFE5E5] p-3 text-sm font-bold text-[#B81F1F] dark:bg-[#3D1A1A] dark:text-[#FF9E9E]">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <p>سيتم مسح النقاط والسلسلة والدروس المكتملة على هذا الجهاز فقط. حسابك وكلمة مرورك ستبقى محفوظة.</p>
          </div>
          <div className="flex gap-2">
            <Button3D
              variant="danger"
              fullWidth
              onClick={() => {
                resetAllProgress();
                setResetModalOpen(false);
                onToast('تم تصفير التقدم المحلي بنجاح.', 'info');
              }}
            >
              نعم، صفّر التقدم
            </Button3D>
            <Button3D variant="secondary" onClick={() => setResetModalOpen(false)}>
              إلغاء
            </Button3D>
          </div>
        </div>
      </Modal>
    </div>
  );
};
