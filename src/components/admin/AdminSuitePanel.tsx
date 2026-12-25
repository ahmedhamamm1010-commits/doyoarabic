import React, { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  Trophy,
  Bell,
  Coins,
  BookOpen,
  ShieldAlert,
  LifeBuoy,
  Users,
  Trash2,
  Plus,
  Sparkles,
  Download,
  Save,
  Gift,
  Ban,
  CheckCircle2,
  RefreshCw,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import {
  hubApi,
  type AuditLogItem,
  type CmsLesson,
  type CompetitionItem,
  type CouponItem,
  type ModerationReport,
  type PointsConfig,
  type RealtimeStats,
  type ShopItem,
  type SupportTicket,
} from '@/src/lib/api/hub';
import type { PlatformUser } from '@/src/lib/api/platform';

type SuiteSubTab = 'realtime' | 'competitions' | 'notifications' | 'economy' | 'cms' | 'moderation' | 'tickets' | 'growth';

export const AdminSuitePanel: React.FC<{
  users: PlatformUser[];
  onRefreshUsers: () => void;
  onToast: (m: string, k?: 'success' | 'error' | 'info') => void;
}> = ({ users, onRefreshUsers, onToast }) => {
  const [sub, setSub] = useState<SuiteSubTab>('realtime');
  const [rt, setRt] = useState<RealtimeStats | null>(null);
  const [competitions, setCompetitions] = useState<CompetitionItem[]>([]);
  const [shopItems, setShopItems] = useState<ShopItem[]>([]);
  const [coupons, setCoupons] = useState<CouponItem[]>([]);
  const [pointsCfg, setPointsCfg] = useState<PointsConfig | null>(null);
  const [cmsLessons, setCmsLessons] = useState<CmsLesson[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [reports, setReports] = useState<ModerationReport[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<{ id: string; severity: string; user: string; reasonAr: string }[]>([]);
  const [bannedWordsText, setBannedWordsText] = useState('');
  const [segments, setSegments] = useState<{ id: string; nameAr: string; filterRole: string; filterCountry: string; minXp: number }[]>([]);
  const [abTests, setAbTests] = useState<{ id: string; nameAr: string; variantA: string; variantB: string; conversionsA: number; conversionsB: number }[]>([]);
  const [drips, setDrips] = useState<{ id: string; nameAr: string; titleAr: string; active: boolean; sentCount: number }[]>([]);

  // Forms
  const [cmpForm, setCmpForm] = useState({ titleAr: '', descriptionAr: '', kind: 'xp', region: 'global', rewardCoins: 200, rewardGems: 25, rewardTitleAr: 'بطل الأسبوع' });
  const [ntfForm, setNtfForm] = useState({ titleAr: '', bodyAr: '', targetType: 'all', targetValue: 'all', category: 'admin', scheduledFor: '' });
  const [shopForm, setShopForm] = useState({ nameAr: '', descriptionAr: '', category: 'title' as ShopItem['category'], costCoins: 150, costGems: 0, payloadValue: '' });
  const [cpnForm, setCpnForm] = useState({ code: '', discountType: 'percent', amount: 20, maxUses: 100, descriptionAr: '' });
  const [cmsForm, setCmsForm] = useState({ titleAr: '', unitAr: 'الوحدة 1', cefr: 'A2', descriptionAr: '', published: true });
  const [segForm, setSegForm] = useState({ nameAr: '', filterRole: 'user', filterCountry: '', minXp: 0 });
  const [rewardTargetId, setRewardTargetId] = useState('');
  const [rewardCoins, setRewardCoins] = useState(100);
  const [rewardGems, setRewardGems] = useState(15);
  const [rewardTitle, setRewardTitle] = useState('');
  const [banReason, setBanReason] = useState('مخالفة قواعد المجتمع');
  const [replyText, setReplyText] = useState<Record<string, string>>({});

  const loadAll = useCallback(async () => {
    try {
      const [
        rtRes,
        cmpRes,
        shopRes,
        cpnRes,
        ptsRes,
        cmsRes,
        tktRes,
        rptRes,
        audRes,
        frdRes,
        modRes,
        segRes,
        abRes,
        dripRes,
      ] = await Promise.all([
        hubApi.getRealtime(),
        hubApi.getCompetitions(),
        hubApi.getAdminShop(),
        hubApi.getAdminCoupons(),
        hubApi.getPointsConfig(),
        hubApi.getCmsLessons(),
        hubApi.getAdminTickets(),
        hubApi.getAdminReports(),
        hubApi.getAuditLogs(),
        hubApi.getFraudAlerts(),
        hubApi.getModeration(),
        hubApi.getSegments(),
        hubApi.getAbTests(),
        hubApi.getDripCampaigns(),
      ]);
      setRt(rtRes);
      setCompetitions(cmpRes.competitions);
      setShopItems(shopRes.shopItems);
      setCoupons(cpnRes.coupons);
      setPointsCfg(ptsRes.pointsConfig);
      setCmsLessons(cmsRes.lessons);
      setTickets(tktRes.tickets);
      setReports(rptRes.reports);
      setAuditLogs(audRes.auditLogs);
      setFraudAlerts(frdRes.alerts);
      setBannedWordsText(modRes.bannedWords.join('\n'));
      setSegments(segRes.segments);
      setAbTests(abRes.abTests);
      setDrips(dripRes.dripCampaigns);
    } catch {
      // silent
    }
  }, []);

  useEffect(() => {
    void loadAll();
    const id = setInterval(() => void hubApi.getRealtime().then(setRt).catch(() => {}), 30_000);
    return () => clearInterval(id);
  }, [loadAll]);

  const subTabs: { id: SuiteSubTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'realtime', label: 'المؤشرات الحية (30ث)', icon: Activity },
    { id: 'competitions', label: 'المسابقات والجوائز', icon: Trophy },
    { id: 'notifications', label: 'الإشعارات و AI', icon: Bell },
    { id: 'economy', label: 'الاقتصاد والمتجر والكوبونات', icon: Coins },
    { id: 'cms', label: 'المحتوى (CMS)', icon: BookOpen },
    { id: 'moderation', label: 'الأمان والإشراف والتدقيق', icon: ShieldAlert },
    { id: 'tickets', label: 'التذاكر والمكافآت/الحظر', icon: LifeBuoy },
    { id: 'growth', label: 'الشرائح و A/B و Drip', icon: Users },
  ];

  const handleBackup = async () => {
    const res = await hubApi.exportFullBackup();
    const blob = new Blob([JSON.stringify(res, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duo-arabi-platform-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('تم تحميل النسخة الاحتياطية الكاملة للمنصة.', 'success');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {subTabs.map((t) => {
          const Icon = t.icon;
          const active = sub === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSub(t.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border-2 px-3 py-2 text-xs font-black transition-colors ${
                active
                  ? 'border-[#1CB0F6] bg-[#1CB0F6] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* 1. Real-Time Dashboard (30s auto-refresh) */}
      {sub === 'realtime' && rt && (
        <div className="space-y-4">
          <div className="flex justify-end gap-2">
            <Button3D variant="secondary" size="sm" onClick={() => void handleBackup()}>
              <Download className="h-4 w-4" /> نسخة احتياطية كاملة (JSON)
            </Button3D>
            <Button3D variant="accent" size="sm" onClick={() => void loadAll()}>
              <RefreshCw className="h-4 w-4" /> تحديث الآن
            </Button3D>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: 'نشطون الآن', val: rt.onlineNow, color: 'text-[#58CC02]' },
              { label: 'تسجيلات اليوم', val: rt.newToday, color: 'text-[#1CB0F6]' },
              { label: 'إيرادات اليوم', val: `${rt.revenueToday} ${rt.currency}`, color: 'text-[#58CC02]' },
              { label: 'إجمالي XP الموزّع', val: rt.totalXp, color: 'text-[#FFC800]' },
              { label: 'المسابقات الجارية', val: rt.activeCompetitions, color: 'text-[#FF9600]' },
              { label: 'الغرف الجماعية النشطة', val: rt.activeRooms, color: 'text-[#CE82FF]' },
              { label: 'تذاكر دعم مفتوحة', val: rt.openTickets, color: 'text-[#FF4B4B]' },
              { label: 'بلاغات قيد المراجعة', val: rt.openReports, color: 'text-[#FF4B4B]' },
            ].map((kpi) => (
              <Card key={kpi.label}>
                <p className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">{kpi.label}</p>
                <p className={`mt-1 text-2xl font-black ${kpi.color}`}>{kpi.val}</p>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 2. Competitions & Rewards */}
      {sub === 'competitions' && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">إنشاء مسابقة جديدة</h3>
              <Button3D
                variant="premium"
                size="sm"
                onClick={async () => {
                  const res = await hubApi.aiGenerateCompetition();
                  setCmpForm((p) => ({
                    ...p,
                    titleAr: String(res.titleAr || p.titleAr),
                    descriptionAr: String(res.descriptionAr || p.descriptionAr),
                    kind: String(res.kind || 'xp'),
                    rewardCoins: Number(res.rewardCoins || 200),
                    rewardGems: Number(res.rewardGems || 30),
                    rewardTitleAr: String(res.rewardTitleAr || 'بطل التحدي'),
                  }));
                  onToast('تم توليد فكرة مسابقة بالذكاء الاصطناعي!', 'success');
                }}
              >
                <Sparkles className="h-4 w-4" /> توليد مسابقة ذكية AI
              </Button3D>
            </div>
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              <input value={cmpForm.titleAr} onChange={(e) => setCmpForm({ ...cmpForm, titleAr: e.target.value })} placeholder="عنوان المسابقة" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              <select value={cmpForm.kind} onChange={(e) => setCmpForm({ ...cmpForm, kind: e.target.value })} className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white">
                <option value="xp">سباق XP</option>
                <option value="speed">السرعة</option>
                <option value="accuracy">الدقة</option>
                <option value="speaking">المحادثة</option>
                <option value="writing">الكتابة</option>
                <option value="translation">الترجمة</option>
              </select>
              <input value={cmpForm.rewardTitleAr} onChange={(e) => setCmpForm({ ...cmpForm, rewardTitleAr: e.target.value })} placeholder="اللقب الممنوح للفائز" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              <input type="number" value={cmpForm.rewardCoins} onChange={(e) => setCmpForm({ ...cmpForm, rewardCoins: Number(e.target.value) })} placeholder="عملات" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              <input type="number" value={cmpForm.rewardGems} onChange={(e) => setCmpForm({ ...cmpForm, rewardGems: Number(e.target.value) })} placeholder="جواهر" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              <input value={cmpForm.region} onChange={(e) => setCmpForm({ ...cmpForm, region: e.target.value })} placeholder="global أو اسم الدولة" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            </div>
            <input value={cmpForm.descriptionAr} onChange={(e) => setCmpForm({ ...cmpForm, descriptionAr: e.target.value })} placeholder="وصف المسابقة وشروطها..." className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            <Button3D variant="primary" size="sm" onClick={async () => {
              await hubApi.createCompetition(cmpForm);
              setCmpForm({ titleAr: '', descriptionAr: '', kind: 'xp', region: 'global', rewardCoins: 200, rewardGems: 25, rewardTitleAr: 'بطل الأسبوع' });
              onToast('تم نشر المسابقة وإرسال إشعار للجميع!', 'success');
              void loadAll();
            }}>
              <Plus className="h-4 w-4" /> نشر المسابقة
            </Button3D>
          </Card>

          <div className="grid gap-3 md:grid-cols-2">
            {competitions.map((c) => (
              <Card key={c.id} className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h4 className="font-black text-[#3C3C3C] dark:text-white">{c.titleAr}</h4>
                  <span className="rounded-lg bg-[#1CB0F6] px-2 py-0.5 text-[10px] font-black text-white">{c.status}</span>
                </div>
                <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{c.participants.length} مشارك · {c.rewardCoins} عملة + {c.rewardGems} جوهرة</p>
                <div className="flex gap-2">
                  {!c.rewardsDistributed && (
                    <Button3D variant="gold" size="sm" onClick={async () => {
                      const res = await hubApi.distributeCompetitionRewards(c.id);
                      onToast(`تم توزيع الجوائز على ${res.winnersCount} فائزين تلقائيًا!`, 'success');
                      void loadAll();
                    }}>
                      <Gift className="h-4 w-4" /> توزيع الجوائز
                    </Button3D>
                  )}
                  <Button3D variant="danger" size="sm" onClick={async () => {
                    await hubApi.deleteCompetition(c.id);
                    void loadAll();
                  }}>
                    <Trash2 className="h-4 w-4" />
                  </Button3D>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 3. Notifications Broadcast + Scheduled + AI Suggest */}
      {sub === 'notifications' && (
        <Card className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">إرسال إشعار جماعي أو مجدول</h3>
            <Button3D variant="premium" size="sm" onClick={async () => {
              const s = await hubApi.aiSuggestNotification('تحفيز المستخدمين على إكمال درس اليوم');
              setNtfForm((p) => ({ ...p, titleAr: s.titleAr, bodyAr: s.bodyAr }));
              onToast(`اقتراح AI · أفضل وقت: ${s.bestTimeAr}`, 'info');
            }}>
              <Sparkles className="h-4 w-4" /> اقتراح إشعار ذكي AI
            </Button3D>
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            <input value={ntfForm.titleAr} onChange={(e) => setNtfForm({ ...ntfForm, titleAr: e.target.value })} placeholder="عنوان الإشعار" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            <select value={ntfForm.targetType} onChange={(e) => setNtfForm({ ...ntfForm, targetType: e.target.value })} className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white">
              <option value="all">جميع المستخدمين</option>
              <option value="role">حسب الدور</option>
              <option value="user">مستخدم محدد</option>
              <option value="segment">شريحة مخصصة</option>
            </select>
          </div>
          {ntfForm.targetType !== 'all' && (
            <input value={ntfForm.targetValue} onChange={(e) => setNtfForm({ ...ntfForm, targetValue: e.target.value })} placeholder="اسم المستخدم أو الدور (user/accountant/admin) أو معرف الشريحة" className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
          )}
          <textarea rows={3} value={ntfForm.bodyAr} onChange={(e) => setNtfForm({ ...ntfForm, bodyAr: e.target.value })} placeholder="نص الرسالة..." className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
          <div className="flex flex-wrap items-center gap-3">
            <input type="datetime-local" value={ntfForm.scheduledFor} onChange={(e) => setNtfForm({ ...ntfForm, scheduledFor: e.target.value })} className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            <Button3D variant="primary" size="sm" onClick={async () => {
              await hubApi.sendAdminNotification({ ...ntfForm, scheduledFor: ntfForm.scheduledFor || undefined });
              setNtfForm({ titleAr: '', bodyAr: '', targetType: 'all', targetValue: 'all', category: 'admin', scheduledFor: '' });
              onToast('تم إرسال/جدولة الإشعار بنجاح!', 'success');
            }}>
              <Bell className="h-4 w-4" /> إرسال الآن
            </Button3D>
          </div>
        </Card>
      )}

      {/* 4. Economy, Points Engine, Shop & Coupons */}
      {sub === 'economy' && pointsCfg && (
        <div className="space-y-4">
          <Card className="space-y-3">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">محرك النقاط والاقتصاد (Points Engine)</h3>
            <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-4">
              {[
                { k: 'lessonXp', l: 'XP لكل درس' },
                { k: 'lessonCoins', l: 'عملات لكل درس' },
                { k: 'competitionWinCoins', l: 'عملات الفوز بمسابقة' },
                { k: 'competitionWinGems', l: 'جواهر الفوز بمسابقة' },
                { k: 'referralRewardCoins', l: 'عملات الدعوة' },
                { k: 'dailyChallengeCoins', l: 'عملات تحدي اليوم' },
                { k: 'dailyCoinCap', l: 'الحد اليومي للعملات' },
                { k: 'eloKFactor', l: 'معامل ELO (K-Factor)' },
              ].map((f) => (
                <div key={f.k}>
                  <label className="mb-1 block text-[11px] font-black text-[#777777] dark:text-[#EEF4F8]">{f.l}</label>
                  <input
                    type="number"
                    value={Number(pointsCfg[f.k as keyof PointsConfig])}
                    onChange={(e) => setPointsCfg({ ...pointsCfg, [f.k]: Number(e.target.value) })}
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                </div>
              ))}
            </div>
            <Button3D variant="primary" size="sm" onClick={async () => {
              await hubApi.updatePointsConfig(pointsCfg);
              onToast('تم حفظ قواعد الاقتصاد الداخلي بنجاح!', 'success');
            }}>
              <Save className="h-4 w-4" /> حفظ قواعد النقاط
            </Button3D>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card className="space-y-3">
              <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">المتجر الداخلي ({shopItems.length})</h3>
              <div className="grid grid-cols-2 gap-2">
                <input value={shopForm.nameAr} onChange={(e) => setShopForm({ ...shopForm, nameAr: e.target.value })} placeholder="اسم العنصر" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
                <input value={shopForm.payloadValue} onChange={(e) => setShopForm({ ...shopForm, payloadValue: e.target.value })} placeholder="القيمة (gold / لقب)" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
                <input type="number" value={shopForm.costCoins} onChange={(e) => setShopForm({ ...shopForm, costCoins: Number(e.target.value) })} placeholder="عملات" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
                <input type="number" value={shopForm.costGems} onChange={(e) => setShopForm({ ...shopForm, costGems: Number(e.target.value) })} placeholder="جواهر" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              </div>
              <Button3D variant="accent" size="sm" onClick={async () => {
                await hubApi.createShopItem(shopForm);
                setShopForm({ nameAr: '', descriptionAr: '', category: 'title', costCoins: 150, costGems: 0, payloadValue: '' });
                void loadAll();
              }}>
                <Plus className="h-4 w-4" /> إضافة للمتجر
              </Button3D>
              <div className="max-h-52 space-y-1.5 overflow-y-auto">
                {shopItems.map((i) => (
                  <div key={i.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold dark:bg-[#131F24]">
                    <span className="dark:text-white">{i.nameAr} ({i.costCoins}c / {i.costGems}g)</span>
                    <button type="button" onClick={async () => { await hubApi.deleteShopItem(i.id); void loadAll(); }} className="text-[#FF4B4B]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="space-y-3">
              <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">كوبونات الخصم ({coupons.length})</h3>
              <div className="grid grid-cols-2 gap-2">
                <input value={cpnForm.code} onChange={(e) => setCpnForm({ ...cpnForm, code: e.target.value.toUpperCase() })} placeholder="SAVE30" dir="ltr" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold font-en dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
                <input type="number" value={cpnForm.amount} onChange={(e) => setCpnForm({ ...cpnForm, amount: Number(e.target.value) })} placeholder="النسبة %" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              </div>
              <Button3D variant="gold" size="sm" onClick={async () => {
                await hubApi.createCoupon({ ...cpnForm, discountType: cpnForm.discountType as 'percent' | 'fixed' });
                setCpnForm({ code: '', discountType: 'percent', amount: 20, maxUses: 100, descriptionAr: '' });
                void loadAll();
              }}>
                <Plus className="h-4 w-4" /> إنشاء كوبون
              </Button3D>
              <div className="max-h-52 space-y-1.5 overflow-y-auto">
                {coupons.map((c) => (
                  <div key={c.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold dark:bg-[#131F24]">
                    <span className="font-en dark:text-white">{c.code} (-{c.amount}{c.discountType === 'percent' ? '%' : ''})</span>
                    <button type="button" onClick={async () => { await hubApi.deleteCoupon(c.id); void loadAll(); }} className="text-[#FF4B4B]"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        </div>
      )}

      {/* 5. CMS Lessons */}
      {sub === 'cms' && (
        <Card className="space-y-3">
          <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">إدارة المحتوى والدروس (CMS)</h3>
          <div className="grid gap-2 sm:grid-cols-3">
            <input value={cmsForm.titleAr} onChange={(e) => setCmsForm({ ...cmsForm, titleAr: e.target.value })} placeholder="عنوان الدرس" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            <input value={cmsForm.unitAr} onChange={(e) => setCmsForm({ ...cmsForm, unitAr: e.target.value })} placeholder="الوحدة" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            <select value={cmsForm.cefr} onChange={(e) => setCmsForm({ ...cmsForm, cefr: e.target.value })} className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white">
              {['A1', 'A2', 'B1', 'B2', 'C1', 'C2'].map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
          </div>
          <Button3D variant="primary" size="sm" onClick={async () => {
            await hubApi.createCmsLesson(cmsForm);
            setCmsForm({ titleAr: '', unitAr: 'الوحدة 1', cefr: 'A2', descriptionAr: '', published: true });
            onToast('تم نشر الدرس في CMS!', 'success');
            void loadAll();
          }}>
            <Plus className="h-4 w-4" /> نشر درس جديد
          </Button3D>
          <div className="space-y-2 pt-2">
            {cmsLessons.map((l) => (
              <div key={l.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold dark:bg-[#131F24]">
                <span className="dark:text-white">{l.titleAr} · {l.unitAr} ({l.cefr})</span>
                <button type="button" onClick={async () => { await hubApi.deleteCmsLesson(l.id); void loadAll(); }} className="text-[#FF4B4B]"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* 6. Security, Moderation, Fraud & Audit Log */}
      {sub === 'moderation' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-3">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">فلتر الكلمات المحظورة (سطر لكل كلمة)</h3>
            <textarea rows={4} value={bannedWordsText} onChange={(e) => setBannedWordsText(e.target.value)} className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            <Button3D variant="primary" size="sm" onClick={async () => {
              await hubApi.updateModeration(bannedWordsText.split('\n').map((x) => x.trim()).filter(Boolean));
              onToast('تم تحديث فلتر الإشراف التلقائي!', 'success');
            }}>
              <Save className="h-4 w-4" /> حفظ القائمة
            </Button3D>
            <h4 className="pt-2 text-sm font-black text-[#FF4B4B]">تنبيهات مكافحة الاحتيال ({fraudAlerts.length})</h4>
            {fraudAlerts.length === 0 ? <p className="text-xs font-bold text-[#58CC02]">لا توجد أنماط مشبوهة حاليًا ✓</p> : fraudAlerts.map((f) => (
              <p key={f.id} className="rounded-xl bg-[#FFE5E5] p-2 text-xs font-bold text-[#B81F1F] dark:bg-[#3D1A1A] dark:text-[#FF9E9E]">{f.user}: {f.reasonAr}</p>
            ))}
          </Card>

          <Card className="space-y-3">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">سجل التدقيق (Audit Log)</h3>
            <div className="max-h-72 space-y-1.5 overflow-y-auto">
              {auditLogs.length === 0 ? <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">لا توجد أحداث بعد.</p> : auditLogs.map((a) => (
                <div key={a.id} className="rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold dark:bg-[#131F24]">
                  <p className="text-[#3C3C3C] dark:text-white">{a.action} · <span className="text-[#1CB0F6]">{a.actorUsername}</span></p>
                  <p className="text-[#777777] dark:text-[#EEF4F8]">{a.detailAr}</p>
                </div>
              ))}
            </div>
          </Card>

          <Card className="space-y-2 lg:col-span-2">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">البلاغات المفتوحة ({reports.length})</h3>
            {reports.map((r) => (
              <div key={r.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F7F7] p-2.5 text-xs font-bold dark:bg-[#131F24]">
                <span className="dark:text-white">{r.reporterUsername}: {r.reasonAr} ({r.status})</span>
                <Button3D variant="primary" size="sm" onClick={async () => { await hubApi.updateReport(r.id, { status: 'resolved' }); void loadAll(); }}>
                  <CheckCircle2 className="h-3.5 w-3.5" /> حل البلاغ
                </Button3D>
              </div>
            ))}
          </Card>
        </div>
      )}

      {/* 7. Support Tickets + Manual Reward / Warn / Ban */}
      {sub === 'tickets' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-3">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">مكافأة أو تحذير/حظر مستخدم</h3>
            <select value={rewardTargetId} onChange={(e) => setRewardTargetId(e.target.value)} className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white">
              <option value="">اختر مستخدمًا...</option>
              {users.map((u) => <option key={u.id} value={u.id}>{u.displayName} (@{u.username})</option>)}
            </select>
            <div className="grid grid-cols-3 gap-2">
              <input type="number" value={rewardCoins} onChange={(e) => setRewardCoins(Number(e.target.value))} placeholder="عملات" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              <input type="number" value={rewardGems} onChange={(e) => setRewardGems(Number(e.target.value))} placeholder="جواهر" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              <input value={rewardTitle} onChange={(e) => setRewardTitle(e.target.value)} placeholder="لقب (اختياري)" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            </div>
            <Button3D variant="gold" size="sm" disabled={!rewardTargetId} onClick={async () => {
              await hubApi.rewardUser(rewardTargetId, { coins: rewardCoins, gems: rewardGems, title: rewardTitle || undefined });
              onToast('تم إرسال المكافأة وإشعار المستخدم!', 'success');
              onRefreshUsers();
            }}>
              <Gift className="h-4 w-4" /> منح مكافأة فورية
            </Button3D>
            <input value={banReason} onChange={(e) => setBanReason(e.target.value)} placeholder="سبب التحذير أو الحظر" className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            <div className="flex flex-wrap gap-2">
              <Button3D variant="streak" size="sm" disabled={!rewardTargetId} onClick={async () => { await hubApi.warnOrBanUser(rewardTargetId, { action: 'warn', reason: banReason }); onToast('تم إرسال تحذير.', 'info'); }}>تحذير</Button3D>
              <Button3D variant="danger" size="sm" disabled={!rewardTargetId} onClick={async () => { await hubApi.warnOrBanUser(rewardTargetId, { action: 'ban_temp', hours: 24, reason: banReason }); onToast('تم الحظر 24 ساعة.', 'info'); }}><Ban className="h-3.5 w-3.5" /> حظر يوم</Button3D>
              <Button3D variant="primary" size="sm" disabled={!rewardTargetId} onClick={async () => { await hubApi.warnOrBanUser(rewardTargetId, { action: 'unban', reason: 'فك الحظر' }); onToast('تم فك الحظر.', 'success'); }}>فك الحظر</Button3D>
            </div>
          </Card>

          <Card className="space-y-3">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">تذاكر الدعم والشكاوى ({tickets.length})</h3>
            <div className="max-h-80 space-y-2 overflow-y-auto">
              {tickets.map((t) => (
                <div key={t.id} className="space-y-1.5 rounded-xl bg-[#F7F7F7] p-3 text-xs font-bold dark:bg-[#131F24]">
                  <p className="text-sm font-black text-[#3C3C3C] dark:text-white">{t.subjectAr} (@{t.username})</p>
                  <p className="text-[#777777] dark:text-[#EEF4F8]">{t.messageAr}</p>
                  <div className="flex gap-1.5">
                    <input value={replyText[t.id] || ''} onChange={(e) => setReplyText({ ...replyText, [t.id]: e.target.value })} placeholder="رد الإدارة..." className="flex-1 rounded-lg border border-[#E5E5E5] bg-white px-2 py-1 dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white" />
                    <Button3D variant="accent" size="sm" onClick={async () => {
                      if (!replyText[t.id]?.trim()) return;
                      await hubApi.replyTicket(t.id, replyText[t.id]);
                      await hubApi.updateTicketStatus(t.id, 'resolved');
                      setReplyText({ ...replyText, [t.id]: '' });
                      onToast('تم الرد وحل التذكرة.', 'success');
                      void loadAll();
                    }}>رد</Button3D>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* 8. Segments, A/B Testing & Drip Campaigns */}
      {sub === 'growth' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <Card className="space-y-3">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">شرائح المستخدمين (Segments)</h3>
            <div className="grid grid-cols-2 gap-2">
              <input value={segForm.nameAr} onChange={(e) => setSegForm({ ...segForm, nameAr: e.target.value })} placeholder="اسم الشريحة (مثال: متعلمو مصر)" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
              <input value={segForm.filterCountry} onChange={(e) => setSegForm({ ...segForm, filterCountry: e.target.value })} placeholder="الدولة" className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white" />
            </div>
            <Button3D variant="primary" size="sm" onClick={async () => {
              await hubApi.createSegment(segForm);
              setSegForm({ nameAr: '', filterRole: 'user', filterCountry: '', minXp: 0 });
              void loadAll();
            }}>
              <Plus className="h-4 w-4" /> حفظ الشريحة
            </Button3D>
            {segments.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold dark:bg-[#131F24]">
                <span className="dark:text-white">{s.nameAr} ({s.filterCountry || 'الكل'})</span>
                <button type="button" onClick={async () => { await hubApi.deleteSegment(s.id); void loadAll(); }} className="text-[#FF4B4B]"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            ))}
          </Card>

          <Card className="space-y-3">
            <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">حملات الإشعارات التلقائية (Drip) & A/B</h3>
            {drips.map((d) => (
              <div key={d.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-3 py-2 text-xs font-bold dark:bg-[#131F24]">
                <span className="dark:text-white">{d.nameAr}</span>
                <button
                  type="button"
                  onClick={async () => { await hubApi.toggleDripCampaign(d.id, !d.active); void loadAll(); }}
                  className={`rounded-lg px-2.5 py-1 text-[10px] font-black ${d.active ? 'bg-[#58CC02] text-white' : 'bg-[#CFCFCF] text-[#3C3C3C]'}`}
                >
                  {d.active ? 'مفعّلة' : 'موقوفة'}
                </button>
              </div>
            ))}
            {abTests.map((ab) => (
              <div key={ab.id} className="rounded-xl border border-[#1CB0F6]/40 bg-[#DDF4FF]/40 p-2.5 text-xs font-bold dark:bg-[#1C3A4A]">
                <p className="font-black text-[#1899D6] dark:text-[#9CE0FF]">{ab.nameAr}</p>
                <p className="dark:text-white">A: {ab.variantA} ({ab.conversionsA}) · B: {ab.variantB} ({ab.conversionsB})</p>
              </div>
            ))}
          </Card>
        </div>
      )}
    </div>
  );
};
