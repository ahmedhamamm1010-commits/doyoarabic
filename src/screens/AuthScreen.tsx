import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, User, Eye, EyeOff, Sun, Moon, Sparkles, Loader2 } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { DuoMascot } from '@/src/components/mascot/DuoMascot';
import { useAuthStore } from '@/src/stores/authStore';
import { useLabStore } from '@/src/stores/labStore';

interface AuthScreenProps {
  onToast: (msg: string, kind?: 'success' | 'error' | 'info') => void;
}

export const AuthScreen: React.FC<AuthScreenProps> = ({ onToast }) => {
  const { hasAdmin, siteConfig, login, register } = useAuthStore();
  const { theme, toggleTheme } = useLabStore();
  const [mode, setMode] = useState<'login' | 'register'>(hasAdmin ? 'login' : 'register');
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanUser = username.trim().toLowerCase();
    if (!/^[a-z0-9._-]{3,32}$/.test(cleanUser)) {
      setErrorMsg('اسم المستخدم يجب أن يكون 3 إلى 32 حرفًا إنجليزيًا أو أرقامًا بدون مسافات (مثال: ahmed_1).');
      return;
    }
    if (password.length < 6) {
      setErrorMsg('كلمة المرور يجب أن تكون 6 أحرف على الأقل.');
      return;
    }
    if (mode === 'register' && password !== confirmPassword) {
      setErrorMsg('كلمتا المرور غير متطابقتين.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'register') {
        const res = await register(cleanUser, password, displayName.trim() || cleanUser);
        if (res.isFirstAdmin) {
          onToast('مبروك! تم إنشاء حساب الأدمن الرئيسي بصلاحيات كاملة بلا حدود.', 'success');
        } else {
          onToast('تم إنشاء حسابك بنجاح! مرحبًا بك.', 'success');
        }
      } else {
        const u = await login(cleanUser, password);
        onToast(`أهلًا بعودتك، ${u.displayName}!`, 'success');
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'تعذر إتمام العملية.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7] px-4 py-8 text-[#3C3C3C] dark:bg-[#131F24] dark:text-white flex flex-col items-center justify-center relative">
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'التبديل للوضع الفاتح' : 'التبديل للوضع الداكن'}
        className="btn-3d fixed top-4 left-4 flex h-10 w-10 items-center justify-center rounded-xl border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#1A2B32] dark:text-[#FFD966]"
      >
        {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
      </button>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md space-y-5"
      >
        <div className="flex flex-col items-center text-center space-y-2">
          <DuoMascot mood={hasAdmin ? 'happy' : 'celebrate'} size={92} />
          <h1 className="text-3xl font-black text-[#58CC02]">{siteConfig?.siteName || 'دو-عربي'}</h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
            {siteConfig?.tagline || 'تعلّم الإنجليزية للناطقين بالعربية'}
          </p>
        </div>

        {!hasAdmin && (
          <div className="flex items-start gap-3 rounded-2xl border-2 border-[#FFC800] bg-[#FFF8DB] p-4 text-right dark:border-[#FFC800] dark:bg-[#3A2E10]">
            <ShieldCheck className="h-6 w-6 shrink-0 text-[#B87300] dark:text-[#FFD966] mt-0.5" />
            <div className="space-y-0.5">
              <p className="text-sm font-black text-[#7A5000] dark:text-[#FFD966]">
                إعداد حساب الأدمن الأول
              </p>
              <p className="text-xs font-bold text-[#5C4000] dark:text-white leading-relaxed">
                أول حساب يُنشأ الآن سيصبح تلقائيًا <strong>حساب الأدمن الأساسي</strong> بصلاحيات كاملة وإمكانيات غير محدودة للتحكم في الموقع والخطط والمستخدمين والذكاء الاصطناعي.
              </p>
            </div>
          </div>
        )}

        <Card className="space-y-5">
          {/* Switch tabs */}
          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#F7F7F7] p-1.5 dark:bg-[#131F24]">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setErrorMsg('');
              }}
              className={`rounded-xl py-2.5 text-sm font-black transition-all cursor-pointer ${
                mode === 'login'
                  ? 'bg-white text-[#1899D6] shadow-sm dark:bg-[#1A2B32] dark:text-[#7AD7FF]'
                  : 'text-[#777777] dark:text-[#EEF4F8]'
              }`}
            >
              تسجيل الدخول
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setErrorMsg('');
              }}
              className={`rounded-xl py-2.5 text-sm font-black transition-all cursor-pointer ${
                mode === 'register'
                  ? 'bg-white text-[#58A700] shadow-sm dark:bg-[#1A2B32] dark:text-[#9CFF57]'
                  : 'text-[#777777] dark:text-[#EEF4F8]'
              }`}
            >
              إنشاء حساب
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-extrabold text-[#3C3C3C] dark:text-white">
                اسم المستخدم (بالإنجليزية بدون مسافات)
              </span>
              <div className="relative">
                <User className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#EEF4F8]" />
                <input
                  dir="ltr"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="مثال: ahmed_1"
                  required
                  className="font-en w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-3 pr-10 pl-3 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:focus:bg-[#1A2B32]"
                />
              </div>
            </label>

            {mode === 'register' && (
              <label className="block space-y-1.5">
                <span className="text-xs font-extrabold text-[#3C3C3C] dark:text-white">
                  الاسم الظاهر (اختياري)
                </span>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="مثال: أحمد محمد"
                  className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-3 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:focus:bg-[#1A2B32]"
                />
              </label>
            )}

            <label className="block space-y-1.5">
              <span className="text-xs font-extrabold text-[#3C3C3C] dark:text-white">
                كلمة المرور
              </span>
              <div className="relative">
                <Lock className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#777777] dark:text-[#EEF4F8]" />
                <input
                  dir="ltr"
                  type={showPass ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="font-en w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] py-3 pr-10 pl-10 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:focus:bg-[#1A2B32]"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((v) => !v)}
                  aria-label="إظهار أو إخفاء كلمة المرور"
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-[#777777] hover:text-[#3C3C3C] dark:text-[#EEF4F8] dark:hover:text-white cursor-pointer"
                >
                  {showPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </label>

            {mode === 'register' && (
              <label className="block space-y-1.5">
                <span className="text-xs font-extrabold text-[#3C3C3C] dark:text-white">
                  تأكيد كلمة المرور
                </span>
                <input
                  dir="ltr"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="••••••••"
                  required
                  minLength={6}
                  className="font-en w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3.5 py-3 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:focus:bg-[#1A2B32]"
                />
              </label>
            )}

            {errorMsg && (
              <div className="rounded-xl border-2 border-[#FF4B4B] bg-[#FFDFE0] p-3 text-xs font-bold text-[#A81E1E] dark:border-[#FF4B4B] dark:bg-[#3A171A] dark:text-[#FF9E9E]">
                {errorMsg}
              </div>
            )}

            <Button3D
              type="submit"
              variant={mode === 'login' ? 'accent' : 'primary'}
              size="lg"
              fullWidth
              disabled={busy}
            >
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : mode === 'login' ? (
                'دخول إلى الحساب'
              ) : !hasAdmin ? (
                <>
                  <Sparkles className="h-5 w-5" />
                  إنشاء حساب الأدمن الأساسي
                </>
              ) : (
                'إنشاء حساب جديد'
              )}
            </Button3D>
          </form>
        </Card>

        <p className="text-center text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
          جميع كلمات المرور مشفرة على الخادم بحماية عالية · دخول مباشر باسم المستخدم فقط
        </p>
      </motion.div>
    </div>
  );
};
