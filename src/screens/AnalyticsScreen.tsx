import React, { useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { jsPDF } from 'jspdf';
import { QRCodeSVG } from 'qrcode.react';
import { Download, Award, HeartPulse, Sparkles, TrendingUp } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { BADGES, GRAMMAR_CARDS, UNITS } from '@/src/lib/content/seedUnits';
import { useUserStore } from '@/src/stores/userStore';
import { useLabStore } from '@/src/stores/labStore';
import type { CertificateRecord } from '@/src/types';

export const AnalyticsScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const {
    xp,
    streak,
    completedLessons,
    exerciseHistory,
    hourlyActivity,
    cefrLevel,
    skillTreePath,
    settings,
    badgesUnlocked,
    cardsUnlocked,
    moodHistory,
    addMoodEntry,
    victoryJournal,
    addVictoryEntry,
    certificates,
    issueCertificate,
    wordsReadTotal,
  } = useUserStore();

  const theme = useLabStore((s) => s.theme);
  const isDark = theme === 'dark';
  const [victoryText, setVictoryText] = useState('');
  const [latestCert, setLatestCert] = useState<CertificateRecord | null>(certificates[0] ?? null);

  const accuracy = useMemo(() => {
    if (!exerciseHistory.length) return 100;
    const right = exerciseHistory.filter((h) => h.correct).length;
    return Math.round((right / exerciseHistory.length) * 100);
  }, [exerciseHistory]);

  const peakHour = useMemo(() => {
    const sorted = [...hourlyActivity].sort((a, b) => b.count - a.count);
    return sorted[0]?.count > 0 ? sorted[0].hour : 20;
  }, [hourlyActivity]);

  const chartData = useMemo(() => {
    return [6, 9, 12, 15, 18, 21].map((h) => {
      const slice = hourlyActivity.filter((x) => x.hour >= h && x.hour < h + 3);
      const count = slice.reduce((acc, s) => acc + s.count, 0);
      return { slot: `${h}:00`, exercises: count };
    });
  }, [hourlyActivity]);

  const monthsToNext = useMemo(() => {
    const remaining = Math.max(1, UNITS.length - completedLessons.length);
    return Math.max(1, Math.round(remaining / 5));
  }, [completedLessons.length]);

  const burnoutRisk = exerciseHistory.slice(0, 12).filter((h) => !h.correct).length >= 8;

  const exportPdfReport = () => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text('Duo-Arabi Weekly Learning Report', 20, 24);
    doc.setFontSize(12);
    doc.text(`Learner: ${settings.learnerName}`, 20, 40);
    doc.text(`CEFR Level: ${cefrLevel}  |  Track: ${skillTreePath}`, 20, 50);
    doc.text(`Total XP: ${xp}  |  Streak: ${streak} days`, 20, 60);
    doc.text(`Completed Units: ${completedLessons.length}/${UNITS.length}`, 20, 70);
    doc.text(`Accuracy: ${accuracy}%  |  Words Read: ${wordsReadTotal}`, 20, 80);
    doc.text(`Issued: ${new Date().toISOString().slice(0, 10)}`, 20, 95);
    doc.save('duo-arabi-report.pdf');
    onToast('تم تحميل تقرير PDF الأسبوعي!', 'success');
  };

  const handleIssueCert = () => {
    const cert = issueCertificate({
      learnerName: settings.learnerName,
      level: cefrLevel,
      track: skillTreePath,
      score: accuracy,
    });
    setLatestCert(cert);
    const doc = new jsPDF({ orientation: 'landscape' });
    doc.setDrawColor(88, 204, 2);
    doc.setLineWidth(3);
    doc.rect(12, 12, 273, 186);
    doc.setFontSize(28);
    doc.text('Certificate of Completion', 148, 52, { align: 'center' });
    doc.setFontSize(18);
    doc.text(cert.learnerName, 148, 86, { align: 'center' });
    doc.setFontSize(13);
    doc.text(`Awarded for English Mastery — Level ${cert.level} (${cert.track})`, 148, 108, { align: 'center' });
    doc.text(`Accuracy: ${cert.score}%  |  Code: ${cert.verifyCode}`, 148, 126, { align: 'center' });
    doc.text(`Date: ${cert.issuedAt}`, 148, 144, { align: 'center' });
    doc.save(`duo-arabi-certificate-${cert.verifyCode}.pdf`);
    onToast('تم إصدار شهادتك وتحميلها بصيغة PDF! 🎓', 'success');
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">التحليلات، الإنجازات، والشهادات</h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">رؤى حقيقية من تقدمك المحلي وتوقعات الطلاقة</p>
        </div>
        <Button3D variant="accent" size="sm" onClick={exportPdfReport}>
          <Download className="h-4 w-4" />
          تقرير PDF
        </Button3D>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Card padding="sm">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">الدقة الكلية</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#58A700] dark:text-[#7CE02B]">{accuracy}%</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">التمارين المحلولة</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#1899D6] dark:text-[#58C4FF]">{exerciseHistory.length}</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">وقت الذروة (Circadian)</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#FF9600]">{peakHour}:00</p>
        </Card>
        <Card padding="sm">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">توقع الوصول للمستوى التالي</p>
          <p className="tabular-nums mt-1 text-2xl font-black text-[#A55EDB] dark:text-[#D19BFF]">{monthsToNext} أشهر</p>
        </Card>
      </div>

      {/* Burnout Gentle Notice */}
      {burnoutRisk && (
        <Card className="flex items-center gap-3 border-[#FF9600] bg-[#FFF5CC] dark:bg-[#3B3010]">
          <HeartPulse className="h-7 w-7 shrink-0 text-[#CC7700] dark:text-[#FFD966]" />
          <p className="text-sm font-bold text-[#7A5000] dark:text-[#FFE082]">
            رصدنا بعض الإرهاق في التمارين الأخيرة. خذ استراحة 5 دقائق أو فعّل "وضع بلا ضغط" من الإعدادات!
          </p>
        </Card>
      )}

      {/* Activity Chart */}
      <Card className="space-y-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-[#1CB0F6]" />
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">نشاطك خلال اليوم</h2>
        </div>
        <div className="h-60 w-full" dir="ltr">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke={isDark ? '#37464F' : '#E5E5E5'} />
              <XAxis dataKey="slot" tick={{ fontSize: 12, fontWeight: 700, fill: isDark ? '#FFFFFF' : '#555555' }} stroke={isDark ? '#37464F' : '#CFCFCF'} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fontWeight: 700, fill: isDark ? '#FFFFFF' : '#555555' }} stroke={isDark ? '#37464F' : '#CFCFCF'} />
              <Tooltip
                contentStyle={{
                  backgroundColor: isDark ? '#1A2B32' : '#FFFFFF',
                  border: `2px solid ${isDark ? '#37464F' : '#E5E5E5'}`,
                  borderRadius: '12px',
                  color: isDark ? '#FFFFFF' : '#3C3C3C',
                  fontWeight: 700,
                }}
                labelStyle={{ color: isDark ? '#FFFFFF' : '#3C3C3C', fontWeight: 800 }}
                itemStyle={{ color: isDark ? '#9CFF57' : '#58A700', fontWeight: 700 }}
              />
              <Bar dataKey="exercises" fill="#58CC02" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
            <span>التقدم في المنهج الشامل</span>
            <span className="tabular-nums">{completedLessons.length} / {UNITS.length} وحدة</span>
          </div>
          <ProgressBar value={completedLessons.length} max={UNITS.length} height={14} />
        </div>
      </Card>

      {/* Wellness: Mood & Victory Journal */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">كيف تشعر اليوم؟</h2>
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'energetic', label: 'نشيط 💪' },
              { id: 'calm', label: 'هادئ 🌿' },
              { id: 'tired', label: 'متعب 😴' },
              { id: 'stressed', label: 'مضغوط 🫧' },
            ].map((m) => (
              <Button3D
                key={m.id}
                variant="secondary"
                size="sm"
                onClick={() => {
                  addMoodEntry({ date: new Date().toISOString().slice(0, 10), mood: m.id as 'energetic' | 'calm' | 'tired' | 'stressed', note: '' });
                  onToast('تم تسجيل حالتك لتخصيص وتيرة المذاكرة لك.', 'info');
                }}
              >
                {m.label}
              </Button3D>
            ))}
          </div>
          {moodHistory.length > 0 && (
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">آخر تسجيلاتك: {moodHistory.length} يوم</p>
          )}
        </Card>

        <Card className="space-y-3">
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">مذكرة الانتصارات اليومية</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={victoryText}
              onChange={(e) => setVictoryText(e.target.value)}
              placeholder="اكتب إنجازًا صغيرًا حققته اليوم..."
              className="flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white dark:placeholder:text-[#CBD9E2]"
            />
            <Button3D
              size="sm"
              onClick={() => {
                if (!victoryText.trim()) return;
                addVictoryEntry(victoryText.trim());
                setVictoryText('');
                onToast('إنجاز رائع! احتفظنا به في مذكرتك 🎉', 'success');
              }}
            >
              إضافة
            </Button3D>
          </div>
          <ul className="space-y-1.5 text-xs font-bold text-[#555555] dark:text-[#EEF4F8]">
            {victoryJournal.slice(0, 3).map((v) => (
              <li key={v.id} className="rounded-xl bg-[#F7F7F7] px-3 py-2 dark:bg-[#131F24]">
                {v.date} · {v.text}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      {/* Badges & Collectible Grammar Cards */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="space-y-3">
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">الشارات ({badgesUnlocked.length}/{BADGES.length})</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {BADGES.map((b) => {
              const unlocked = badgesUnlocked.includes(b.id);
              return (
                <div
                  key={b.id}
                  className={`rounded-xl border-2 p-3 ${
                    unlocked
                      ? 'border-[#FFC800] bg-[#FFFDF0] dark:bg-[#3A3012]'
                      : 'border-[#E5E5E5] bg-[#F7F7F7] opacity-55 dark:border-[#37464F] dark:bg-[#131F24]'
                  }`}
                >
                  <p className="text-xl">{b.icon}</p>
                  <p className="mt-1 text-sm font-black text-[#3C3C3C] dark:text-white">{b.titleAr}</p>
                  <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">{b.descriptionAr}</p>
                </div>
              );
            })}
          </div>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-[#CE82FF]" />
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">البطاقات النحوية القابلة للتجميع</h2>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {GRAMMAR_CARDS.map((c) => {
              const unlocked = cardsUnlocked.includes(c.id);
              return (
                <div
                  key={c.id}
                  className={`rounded-xl border-2 p-3 ${
                    unlocked
                      ? 'border-[#CE82FF] bg-[#FBF5FF] dark:bg-[#2F1E3F]'
                      : 'border-[#E5E5E5] bg-[#F7F7F7] opacity-60 dark:border-[#37464F] dark:bg-[#131F24]'
                  }`}
                >
                  <p className="text-xs font-extrabold text-[#A55EDB] dark:text-[#D19BFF]">{c.rarity.toUpperCase()}</p>
                  <p className="text-sm font-black text-[#3C3C3C] dark:text-white">{c.titleAr}</p>
                  <p className="font-en mt-1 text-[11px] font-bold text-[#555555] dark:text-[#EEF4F8]">{c.ruleEn}</p>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Certificate with QR */}
      <Card className="flex flex-col items-center justify-between gap-5 sm:flex-row">
        <div className="space-y-2 text-right">
          <div className="flex items-center gap-2">
            <Award className="h-6 w-6 text-[#FFC800]" />
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">شهادة الإتمام القابلة للتحقق (PDF + QR)</h2>
          </div>
          <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
            أصدر شهادة موثّقة بكود QR باسم <strong className="dark:text-white">{settings.learnerName}</strong> للمستوى {cefrLevel}.
          </p>
          <Button3D variant="gold" onClick={handleIssueCert}>
            إصدار وتحميل الشهادة PDF
          </Button3D>
        </div>
        {latestCert && (
          <div className="flex flex-col items-center gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-white p-4">
            <QRCodeSVG value={`duo-arabi-cert:${latestCert.verifyCode}:${latestCert.level}:${latestCert.score}`} size={108} />
            <p className="font-en text-xs font-black text-[#777777]">{latestCert.verifyCode}</p>
          </div>
        )}
      </Card>
    </div>
  );
};
