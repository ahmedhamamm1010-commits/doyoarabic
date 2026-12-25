import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Users, Trophy, Download, Flame, Copy, Check } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { useUserStore } from '@/src/stores/userStore';
import { fireDuolingoConfetti } from '@/src/components/ui/Toast';

export const CommunityScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { roomCode, friends, addFriend, xp, streak, settings, srsCards, repairStreak } = useUserStore();
  const [friendCode, setFriendCode] = useState('');
  const [friendName, setFriendName] = useState('');
  const [copied, setCopied] = useState(false);

  const board = [
    { name: `${settings.learnerName} (أنت)`, xp, streak, isMe: true },
    ...friends.map((f) => ({ name: f.name, xp: f.xp, streak: f.streak, isMe: false })),
    { name: 'مريم (منافسة إقليمية)', xp: 640, streak: 9, isMe: false },
    { name: 'خالد (منافس إقليمي)', xp: 480, streak: 6, isMe: false },
    { name: 'سارة (منافسة إقليمية)', xp: 390, streak: 4, isMe: false },
  ].sort((a, b) => b.xp - a.xp);

  const exportAnkiCsv = () => {
    const lines = srsCards.map((c) => `"${c.frontEn.replace(/"/g, '""')}","${c.backAr.replace(/"/g, '""')}"`);
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'duo-arabi-anki-cards.csv';
    a.click();
    URL.revokeObjectURL(url);
    onToast('تم تصدير بطاقاتك لصيغة Anki/CSV!', 'success');
  };

  const handleCopy = () => {
    navigator.clipboard?.writeText(roomCode).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
    onToast('تم نسخ كود الغرفة!', 'success');
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">المجتمع بدون حسابات والتكاملات</h1>
        <p className="text-sm font-bold text-[#777777] dark:text-[#98AEB9]">شارك كود غرفتك أو رمز QR للتنافس مع عائلتك وأصدقائك بخصوصية كاملة</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Room Code & QR */}
        <Card className="flex flex-col items-center gap-4 text-center sm:flex-row sm:text-right">
          <div className="rounded-2xl border-2 border-[#E5E5E5] bg-white p-3">
            <QRCodeSVG value={`duo-arabi-room:${roomCode}:${xp}`} size={120} />
          </div>
          <div className="flex-1 space-y-2">
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">كود غرفتك الخاص</h2>
            <div className="flex items-center justify-center gap-2 sm:justify-start">
              <span className="font-en rounded-xl border-2 border-[#1CB0F6] bg-[#DDF4FF] px-4 py-1.5 text-xl font-black text-[#1899D6] dark:bg-[#12384D] dark:text-[#7AD7FF]">
                {roomCode}
              </span>
              <Button3D variant="secondary" size="sm" onClick={handleCopy}>
                {copied ? <Check className="h-4 w-4 text-[#58A700]" /> : <Copy className="h-4 w-4" />}
              </Button3D>
            </div>
            <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">
              يمكن لولي الأمر أو شريك الدراسة مسح الرمز لمتابعة التحديات دون تسجيل.
            </p>
          </div>
        </Card>

        {/* Add Friend */}
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#1CB0F6]" />
            <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">أضف شريك دراسة أو أخًا</h2>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              placeholder="الاسم"
              className="rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89]"
            />
            <input
              type="text"
              dir="ltr"
              value={friendCode}
              onChange={(e) => setFriendCode(e.target.value)}
              placeholder="DUO-XXXX"
              className="font-en rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-3 py-2 text-sm font-bold uppercase text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89]"
            />
          </div>
          <Button3D
            variant="primary"
            size="sm"
            onClick={() => {
              if (!friendCode.trim()) return;
              addFriend(friendCode, friendName);
              setFriendCode('');
              setFriendName('');
              fireDuolingoConfetti(false);
              onToast('تمت إضافة الشريك إلى لوحة الصدارة المحلية!', 'success');
            }}
          >
            إضافة إلى المجموعة
          </Button3D>
        </Card>
      </div>

      {/* Leaderboard */}
      <Card className="space-y-3">
        <div className="flex items-center gap-2">
          <Trophy className="h-5 w-5 text-[#FFC800]" />
          <h2 className="text-lg font-black text-[#3C3C3C] dark:text-[#F1F7FB]">لوحة الصدارة المحلية والعائلية</h2>
        </div>
        <div className="space-y-2">
          {board.map((row, idx) => (
            <div
              key={`${row.name}-${idx}`}
              className={`flex items-center justify-between rounded-2xl border-2 px-4 py-3 ${
                row.isMe
                  ? 'border-[#58CC02] bg-[#F0FDE4] dark:bg-[#193312]'
                  : 'border-[#E5E5E5] bg-white dark:border-[#37464F] dark:bg-[#131F24]'
              }`}
            >
              <div className="flex items-center gap-3">
                <span className="tabular-nums flex h-8 w-8 items-center justify-center rounded-full bg-[#F7F7F7] text-sm font-black text-[#3C3C3C] dark:bg-[#223841] dark:text-[#F1F7FB]">
                  {idx + 1}
                </span>
                <span className="font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">{row.name}</span>
              </div>
              <div className="flex items-center gap-4 text-sm font-black tabular-nums">
                <span className="text-[#FF9600]">{row.streak}🔥</span>
                <span className="text-[#D9A700] dark:text-[#FFD966]">{row.xp} XP</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Streak repair & Anki export */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Flame className="h-5 w-5 text-[#FF9600]" />
            <h3 className="font-black text-[#3C3C3C] dark:text-[#F1F7FB]">حماية وإصلاح السلسلة</h3>
          </div>
          <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">
            فاتك يوم؟ يمكنك إصلاح سلسلتك مجانًا لأن كل ميزات Super مفعّلة للجميع!
          </p>
          <Button3D
            variant="streak"
            size="sm"
            onClick={() => {
              repairStreak();
              fireDuolingoConfetti(false);
              onToast('تم حماية وإصلاح سلسلتك بنجاح! 🔥', 'success');
            }}
          >
            إصلاح السلسلة الآن
          </Button3D>
        </Card>

        <Card className="space-y-3">
          <div className="flex items-center gap-2">
            <Download className="h-5 w-5 text-[#1CB0F6]" />
            <h3 className="font-black text-[#3C3C3C] dark:text-[#F1F7FB]">تصدير Anki / Notion / Obsidian</h3>
          </div>
          <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">
            حمّل بطاقات التكرار المتباعد ({srsCards.length} بطاقة) كملف CSV متوافق مع Anki وNotion.
          </p>
          <Button3D variant="accent" size="sm" onClick={exportAnkiCsv}>
            <Download className="h-4 w-4" />
            تصدير Anki CSV
          </Button3D>
        </Card>
      </div>
    </div>
  );
};
