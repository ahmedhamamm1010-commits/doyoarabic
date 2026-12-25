import React, { useRef, useState } from 'react';
import { Download, Upload, Trash2, Volume2, ShieldCheck, Sun, Moon } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { Modal } from '@/src/components/ui/Overlay';
import { PWAInstallButton } from '@/src/components/ui/PWAControls';
import { useUserStore } from '@/src/stores/userStore';
import { useLabStore } from '@/src/stores/labStore';
import type { AccentType, CefrLevel, TutorPersona } from '@/src/types';

export const SettingsScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { settings, updateSettings, cefrLevel, setCefrLevel, exportBackupJson, importBackupJson, resetAllProgress } =
    useUserStore();
  const { theme, setTheme } = useLabStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleExport = () => {
    const json = exportBackupJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duo-arabi-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('تم تصدير النسخة الاحتياطية بنجاح!', 'success');
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const ok = importBackupJson(String(reader.result || ''));
      if (ok) onToast('تم استيراد التقدم بنجاح! 🎉', 'success');
      else onToast('ملف النسخة الاحتياطية غير صالح.', 'error');
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const ToggleRow: React.FC<{ title: string; desc: string; value: boolean; onToggle: () => void }> = ({
    title,
    desc,
    value,
    onToggle,
  }) => (
    <div className="flex items-center justify-between gap-4 border-b border-[#E5E5E5] py-3.5 last:border-b-0 dark:border-[#37464F]">
      <div>
        <p className="font-extrabold text-[#3C3C3C] dark:text-white">{title}</p>
        <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{desc}</p>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className={`relative h-8 w-14 shrink-0 rounded-full border-2 transition-colors cursor-pointer ${
          value
            ? 'border-[#58A700] bg-[#58CC02]'
            : 'border-[#CFCFCF] bg-[#E5E5E5] dark:border-[#4A5E69] dark:bg-[#2A3D46]'
        }`}
        aria-pressed={value}
      >
        <span
          className={`block h-6 w-6 rounded-full bg-white transition-transform ${
            value ? '-translate-x-6' : '-translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">الإعدادات والتخصيص</h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">كل بياناتك محفوظة محليًا في متصفحك (IndexedDB) بدون حسابات</p>
        </div>
        <PWAInstallButton />
      </div>

      {/* Appearance: Light / Dark Mode */}
      <Card className="space-y-3">
        <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">المظهر (الوضع الفاتح / الداكن)</h2>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`btn-3d flex items-center justify-center gap-2 border-2 p-3.5 font-extrabold ${
              theme === 'light'
                ? 'border-[#1899D6] bg-[#DDF4FF] text-[#1899D6] dark:border-[#1CB0F6] dark:bg-[#12384D] dark:text-[#7AD7FF]'
                : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#131F24] dark:text-[#EEF4F8]'
            }`}
          >
            <Sun className="h-5 w-5" />
            الوضع الفاتح
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`btn-3d flex items-center justify-center gap-2 border-2 p-3.5 font-extrabold ${
              theme === 'dark'
                ? 'border-[#1CB0F6] bg-[#12384D] text-[#7AD7FF]'
                : 'border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#131F24] dark:text-[#EEF4F8]'
            }`}
          >
            <Moon className="h-5 w-5" />
            الوضع الداكن
          </button>
        </div>
      </Card>

      {/* Learner profile */}
      <Card className="space-y-4">
        <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">ملف المتعلّم المحلي</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 text-sm font-bold text-[#3C3C3C] dark:text-white">
            <span>الاسم (يظهر في الشهادات)</span>
            <input
              type="text"
              value={settings.learnerName}
              onChange={(e) => updateSettings({ learnerName: e.target.value })}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:focus:bg-[#1A2B32]"
            />
          </label>
          <label className="space-y-1.5 text-sm font-bold text-[#3C3C3C] dark:text-white">
            <span>الهدف اليومي (XP)</span>
            <select
              value={settings.dailyGoalXp}
              onChange={(e) => updateSettings({ dailyGoalXp: Number(e.target.value) })}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            >
              <option value={20}>خفيف — 20 XP</option>
              <option value={50}>عادي — 50 XP</option>
              <option value={100}>مكثف — 100 XP</option>
              <option value={150}>بطولي — 150 XP</option>
            </select>
          </label>
        </div>

        <div className="space-y-2">
          <p className="text-sm font-bold text-[#3C3C3C] dark:text-white">مستوى CEFR المستهدف</p>
          <div className="flex flex-wrap gap-2">
            {(['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as CefrLevel[]).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setCefrLevel(lvl)}
                className={`btn-3d font-en px-4 py-2 text-sm font-black ${
                  cefrLevel === lvl
                    ? 'border-[#1899D6] bg-[#1CB0F6] text-white'
                    : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#131F24] dark:text-white'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Audio & Dialect */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <Volume2 className="h-5 w-5 text-[#1CB0F6]" />
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">الصوت واللهجة والمعلم الذكي</h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm font-bold text-[#3C3C3C] dark:text-white">
            <span>سرعة النطق</span>
            <select
              value={settings.voiceSpeed}
              onChange={(e) => updateSettings({ voiceSpeed: e.target.value as 'normal' | 'slow' | 'ultra_slow' })}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            >
              <option value="normal">عادي (1.0x)</option>
              <option value="slow">بطيء (0.75x)</option>
              <option value="ultra_slow">بطيء جدًا (0.5x)</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-bold text-[#3C3C3C] dark:text-white">
            <span>اللهجة</span>
            <select
              value={settings.accent}
              onChange={(e) => updateSettings({ accent: e.target.value as AccentType })}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            >
              <option value="en-US">الأمريكية (US)</option>
              <option value="en-GB">البريطانية (UK)</option>
              <option value="en-AU">الأسترالية (AU)</option>
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-bold text-[#3C3C3C] dark:text-white">
            <span>شخصية المعلم</span>
            <select
              value={settings.tutorPersona}
              onChange={(e) => updateSettings({ tutorPersona: e.target.value as TutorPersona })}
              className="w-full rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2.5 font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
            >
              <option value="friendly">ودود ومشجع</option>
              <option value="strict">دقيق ومنضبط</option>
              <option value="british">أستاذ بريطاني</option>
              <option value="kids">مرح للأطفال</option>
            </select>
          </label>
        </div>

        <div>
          <ToggleRow
            title="المؤثرات الصوتية"
            desc="أصوات الإجابات الصحيحة والخاطئة والنقر"
            value={settings.soundEnabled}
            onToggle={() => updateSettings({ soundEnabled: !settings.soundEnabled })}
          />
          <ToggleRow
            title="النقل الحرفي بالعربية"
            desc="إظهار طريقة النطق التقريبية تحت الجمل الإنجليزية"
            value={settings.showTransliteration}
            onToggle={() => updateSettings({ showTransliteration: !settings.showTransliteration })}
          />
          <ToggleRow
            title="وضع الهمس (Whisper Mode)"
            desc="تسامح أكبر في تمارين التحدث عند الدراسة في مكان هادئ"
            value={settings.whisperMode}
            onToggle={() => updateSettings({ whisperMode: !settings.whisperMode })}
          />
          <ToggleRow
            title="وضع بلا ضغط (إيقاف تجميد السلسلة)"
            desc="تعلّم بهدوء دون القلق من فقدان سلسلة الأيام"
            value={settings.noPressureMode}
            onToggle={() => updateSettings({ noPressureMode: !settings.noPressureMode })}
          />
          <ToggleRow
            title="وضع الأطفال (Kid Mode)"
            desc="واجهة مرحة وجمل قصيرة مناسبة للصغار"
            value={settings.kidsMode}
            onToggle={() => updateSettings({ kidsMode: !settings.kidsMode })}
          />
        </div>
      </Card>

      {/* Backup & Restore */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-[#58CC02]" />
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">النسخ الاحتياطي ونقل التقدم</h2>
        </div>
        <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
          صدّر كل نقاطك وسجلك وبطاقاتك كملف JSON واحفظه أو استورده على أي جهاز آخر بضغطة واحدة.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button3D variant="primary" size="sm" onClick={handleExport}>
            <Download className="h-4 w-4" />
            تصدير JSON
          </Button3D>
          <Button3D variant="accent" size="sm" onClick={() => fileRef.current?.click()}>
            <Upload className="h-4 w-4" />
            استيراد JSON
          </Button3D>
          <input ref={fileRef} type="file" accept="application/json" className="hidden" onChange={handleImport} />
          <Button3D variant="danger" size="sm" onClick={() => setConfirmReset(true)}>
            <Trash2 className="h-4 w-4" />
            إعادة تعيين التقدم
          </Button3D>
        </div>
      </Card>

      <Modal open={confirmReset} onClose={() => setConfirmReset(false)} title="تأكيد إعادة التعيين">
        <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
          هل أنت متأكد من حذف جميع الدروس المكتملة والنقاط والبطاقات المحلية؟ يُنصح بتصدير نسخة احتياطية أولًا.
        </p>
        <div className="mt-5 flex gap-3">
          <Button3D variant="secondary" fullWidth onClick={() => setConfirmReset(false)}>
            إلغاء
          </Button3D>
          <Button3D
            variant="danger"
            fullWidth
            onClick={() => {
              resetAllProgress();
              setConfirmReset(false);
              onToast('تمت إعادة تعيين التقدم.', 'info');
            }}
          >
            نعم، احذف التقدم
          </Button3D>
        </div>
      </Modal>
    </div>
  );
};
