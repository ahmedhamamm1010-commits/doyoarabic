import React, { useCallback, useEffect, useState } from 'react';
import {
  Trophy,
  ShoppingBag,
  Gift,
  LifeBuoy,
  Coins,
  Gem,
  Crown,
  Flame,
  Copy,
  Send,
  Loader2,
  Sparkles,
  CheckCircle2,
  UserPlus,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { UserAvatar } from '@/src/components/ui/UserAvatar';
import {
  hubApi,
  type CompetitionItem,
  type LeaderboardRow,
  type ShopItem,
  type SupportTicket,
} from '@/src/lib/api/hub';
import { useAuthStore } from '@/src/stores/authStore';

type ArenaTab = 'competitions' | 'leagues' | 'shop' | 'referrals' | 'support';

const LEAGUE_BADGE: Record<string, string> = {
  Bronze: 'bg-[#CD7F32] text-white',
  Silver: 'bg-[#94A3B8] text-white',
  Gold: 'bg-[#FFC800] text-[#3C3C3C]',
  Sapphire: 'bg-[#1CB0F6] text-white',
  Ruby: 'bg-[#FF4B4B] text-white',
  Diamond: 'bg-[#67E8F9] text-[#0E7490]',
  Legendary: 'bg-gradient-to-l from-[#7B2CBF] to-[#FF9600] text-white',
};

export const ArenaEconomyScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { user, initialize } = useAuthStore();
  const [tab, setTab] = useState<ArenaTab>('competitions');
  const [loading, setLoading] = useState(true);

  const [competitions, setCompetitions] = useState<CompetitionItem[]>([]);
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [regionFilter, setRegionFilter] = useState('global');
  const [daily, setDaily] = useState<{ titleAr: string; rewardCoins: number; rewardGems: number; claimed: boolean } | null>(null);

  const [economy, setEconomy] = useState<{
    coins: number;
    gems: number;
    elo: number;
    league: string;
    title: string;
    referralCode: string;
    referralsCount: number;
    shopItems: ShopItem[];
  } | null>(null);

  const [refCodeInput, setRefCodeInput] = useState('');
  const [mysteryReward, setMysteryReward] = useState('');
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [tktForm, setTktForm] = useState({ subjectAr: '', messageAr: '', priority: 'normal' });

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [cmpRes, lbRes, dRes, ecoRes, tktRes] = await Promise.all([
        hubApi.getCompetitions(),
        hubApi.getLeaderboard(regionFilter),
        hubApi.getDailyChallenge(),
        hubApi.getEconomy(),
        hubApi.getMyTickets(),
      ]);
      setCompetitions(cmpRes.competitions);
      setLeaderboard(lbRes.leaderboard);
      setDaily(dRes);
      setEconomy(ecoRes);
      setTickets(tktRes.tickets);
    } catch {
      // ignore transient error
    } finally {
      setLoading(false);
    }
  }, [regionFilter]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleJoinCmp = async (id: string) => {
    try {
      await hubApi.joinCompetition(id);
      onToast('تم انضمامك للمسابقة بنجاح! ابدأ بتجميع النقاط.', 'success');
      await loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر الانضمام.', 'error');
    }
  };

  const handleScoreCmp = async (id: string) => {
    try {
      await hubApi.submitCompetitionScore(id, { scoreDelta: 35, accuracy: 92, speedMs: 2900 });
      onToast('+35 نقطة مسابقة مسجّلة في الترتيب الحي!', 'success');
      await loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تسجيل النقاط.', 'error');
    }
  };

  const handleClaimDaily = async () => {
    try {
      const res = await hubApi.claimDailyChallenge();
      onToast('مبروك! حصلت على مكافأة تحدي اليوم.', 'success');
      setEconomy((prev) => (prev ? { ...prev, coins: res.coins, gems: res.gems } : prev));
      setDaily((prev) => (prev ? { ...prev, claimed: true } : prev));
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر استلام المكافأة.', 'error');
    }
  };

  const handleBuy = async (item: ShopItem) => {
    try {
      await hubApi.buyShopItem(item.id);
      onToast(`تم شراء "${item.nameAr}" وتطبيقه على حسابك!`, 'success');
      await Promise.all([loadAll(), initialize()]);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر الشراء.', 'error');
    }
  };

  const handleMystery = async () => {
    try {
      const res = await hubApi.openMysteryBox();
      setMysteryReward(res.rewardLabel);
      onToast(`مفاجأة الصندوق: ${res.rewardLabel}`, 'success');
      await loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر فتح الصندوق.', 'error');
    }
  };

  const handleApplyReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refCodeInput.trim()) return;
    try {
      const res = await hubApi.applyReferral(refCodeInput.trim());
      onToast(`تم تطبيق كود الدعوة! ربحت +${res.bonusCoins} عملة.`, 'success');
      setRefCodeInput('');
      await loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'كود غير صالح.', 'error');
    }
  };

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tktForm.subjectAr.trim() || !tktForm.messageAr.trim()) {
      onToast('أدخل عنوان التذكرة والوصف.', 'error');
      return;
    }
    try {
      await hubApi.createTicket(tktForm);
      setTktForm({ subjectAr: '', messageAr: '', priority: 'normal' });
      onToast('تم فتح تذكرة الدعم بنجاح! سترد الإدارة قريبًا.', 'success');
      await loadAll();
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر إرسال التذكرة.', 'error');
    }
  };

  return (
    <div className="space-y-5">
      {/* Economy Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-3xl border-2 border-[#E5E5E5] bg-white p-5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFC800] text-[#3C3C3C]">
            <Trophy className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">المسابقات، الدوريات والمتجر</h1>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              نافس عالميًا، افتح الصناديق الغامضة، واجمع العملات والجواهر والألقاب
            </p>
          </div>
        </div>
        {economy && (
          <div className="flex flex-wrap gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-2xl bg-[#FFF4E0] px-3.5 py-2 text-sm font-black text-[#CC7700] dark:bg-[#3A2B14] dark:text-[#FFCA6B]">
              <Coins className="h-4 w-4" /> {economy.coins} عملة
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-2xl bg-[#DDF4FF] px-3.5 py-2 text-sm font-black text-[#1899D6] dark:bg-[#1C3A4A] dark:text-[#9CE0FF]">
              <Gem className="h-4 w-4" /> {economy.gems} جوهرة
            </span>
            <span className={`rounded-2xl px-3.5 py-2 text-sm font-black ${LEAGUE_BADGE[economy.league] || 'bg-[#58CC02] text-white'}`}>
              دوري {economy.league}
            </span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'competitions' as const, label: 'المسابقات', icon: Trophy },
          { id: 'leagues' as const, label: 'الصدارة والدوريات', icon: Crown },
          { id: 'shop' as const, label: 'المتجر والصناديق', icon: ShoppingBag },
          { id: 'referrals' as const, label: 'الدعوات والمكافآت', icon: UserPlus },
          { id: 'support' as const, label: 'الدعم والشكاوى', icon: LifeBuoy },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`btn-3d inline-flex items-center gap-2 rounded-2xl border-2 px-4 py-2.5 text-sm font-extrabold ${
                active
                  ? 'border-[#58A700] bg-[#58CC02] text-white'
                  : 'border-[#E5E5E5] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loading ? (
        <Card className="flex items-center justify-center gap-2 py-12">
          <Loader2 className="h-6 w-6 animate-spin text-[#58CC02]" />
          <span className="font-bold dark:text-white">جارٍ التحميل...</span>
        </Card>
      ) : (
        <>
          {tab === 'competitions' && (
            <div className="space-y-4">
              {daily && (
                <Card className="flex flex-wrap items-center justify-between gap-3 border-[#FFC800] bg-[#FFFBEB] dark:bg-[#2F2811]">
                  <div>
                    <p className="text-xs font-black text-[#B45309] dark:text-[#FFE066]">تحدي اليوم</p>
                    <h3 className="text-lg font-black text-[#3C3C3C] dark:text-white">{daily.titleAr}</h3>
                    <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                      المكافأة: +{daily.rewardCoins} عملة و+{daily.rewardGems} جوهرة
                    </p>
                  </div>
                  <Button3D variant={daily.claimed ? 'secondary' : 'gold'} size="sm" disabled={daily.claimed} onClick={() => void handleClaimDaily()}>
                    {daily.claimed ? 'تم الاستلام اليوم ✓' : 'استلم مكافأة اليوم'}
                  </Button3D>
                </Card>
              )}

              <div className="grid gap-4 md:grid-cols-2">
                {competitions.map((cmp) => {
                  const joined = cmp.participants.some((p) => p.userId === user?.id);
                  const top3 = [...cmp.participants].sort((a, b) => b.score - a.score).slice(0, 3);
                  return (
                    <Card key={cmp.id} className="space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <span className="rounded-lg bg-[#58CC02] px-2.5 py-0.5 text-[11px] font-black text-white">
                          {cmp.seasonalTag || cmp.kind.toUpperCase()}
                        </span>
                        <span className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                          {cmp.participants.length} مشارك
                        </span>
                      </div>
                      <h3 className="text-lg font-black text-[#3C3C3C] dark:text-white">{cmp.titleAr}</h3>
                      <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{cmp.descriptionAr}</p>
                      <p className="text-xs font-extrabold text-[#FF9600]">
                        الجائزة: {cmp.rewardCoins} عملة · {cmp.rewardGems} جوهرة · لقب &quot;{cmp.rewardTitleAr}&quot;
                      </p>

                      {top3.length > 0 && (
                        <div className="space-y-1.5 rounded-2xl bg-[#F7F7F7] p-2.5 dark:bg-[#131F24]">
                          {top3.map((p, idx) => (
                            <div key={p.userId} className="flex items-center justify-between text-xs font-bold">
                              <span className="text-[#3C3C3C] dark:text-white">
                                #{idx + 1} {p.displayName}
                              </span>
                              <span className="font-black text-[#58CC02]">{p.score} نقطة</span>
                            </div>
                          ))}
                        </div>
                      )}

                      <div className="flex gap-2">
                        {!joined ? (
                          <Button3D variant="primary" size="sm" fullWidth onClick={() => void handleJoinCmp(cmp.id)}>
                            انضم للمسابقة
                          </Button3D>
                        ) : (
                          <Button3D variant="accent" size="sm" fullWidth onClick={() => void handleScoreCmp(cmp.id)}>
                            <Sparkles className="h-4 w-4" />
                            سجّل جولة (+35 نقطة)
                          </Button3D>
                        )}
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {tab === 'leagues' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">لوحة الصدارة العالمية والإقليمية</h2>
                <select
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-xs font-extrabold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                >
                  <option value="global">عالمي</option>
                  <option value="مصر">مصر</option>
                  <option value="السعودية">السعودية</option>
                  <option value="الإمارات">الإمارات</option>
                  <option value="الأردن">الأردن</option>
                </select>
              </div>
              <Card className="space-y-2">
                {leaderboard.map((row, idx) => (
                  <div
                    key={row.shareHandle}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 dark:border-[#37464F] dark:bg-[#131F24]"
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-7 text-center text-sm font-black text-[#FF9600]">#{idx + 1}</span>
                      <UserAvatar avatar={row.avatar} name={row.displayName} frame={row.avatarFrame} size="sm" />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-black text-[#3C3C3C] dark:text-white">{row.displayName}</span>
                          {row.title && (
                            <span className="rounded bg-[#FFC800] px-1.5 py-0.5 text-[10px] font-black text-[#3C3C3C]">
                              {row.title}
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">
                          @{row.shareHandle} {row.country ? `· ${row.country}` : ''} · {row.elo} ELO
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs font-black">
                      <span className={`rounded-lg px-2 py-0.5 ${LEAGUE_BADGE[row.league] || 'bg-[#58CC02] text-white'}`}>
                        {row.league}
                      </span>
                      <span className="text-[#FF9600] inline-flex items-center gap-0.5">
                        <Flame className="h-3.5 w-3.5" /> {row.streak}
                      </span>
                      <span className="text-[#58CC02]">{row.xp} XP</span>
                    </div>
                  </div>
                ))}
              </Card>
            </div>
          )}

          {tab === 'shop' && economy && (
            <div className="space-y-4">
              <Card className="flex flex-wrap items-center justify-between gap-3 border-[#CE82FF] bg-[#FAF5FF] dark:bg-[#2F1E3F]">
                <div className="flex items-center gap-3">
                  <Gift className="h-10 w-10 text-[#CE82FF]" />
                  <div>
                    <h3 className="text-lg font-black text-[#3C3C3C] dark:text-white">الصندوق الغامض الأسطوري</h3>
                    <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                      افتحه بـ 100 عملة واربح جواهر، عملات مضاعفة، أو لقبًا نادرًا!
                    </p>
                    {mysteryReward && (
                      <p className="mt-1 text-sm font-black text-[#58CC02]">{mysteryReward}</p>
                    )}
                  </div>
                </div>
                <Button3D variant="premium" size="sm" onClick={() => void handleMystery()}>
                  افتح الصندوق (100 عملة)
                </Button3D>
              </Card>

              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {economy.shopItems.map((item) => (
                  <Card key={item.id} className="flex flex-col justify-between gap-3">
                    <div>
                      <span className="rounded-lg bg-[#DDF4FF] px-2 py-0.5 text-[10px] font-black text-[#1899D6] dark:bg-[#1C3A4A] dark:text-[#9CE0FF]">
                        {item.category}
                      </span>
                      <h4 className="mt-2 text-base font-black text-[#3C3C3C] dark:text-white">{item.nameAr}</h4>
                      <p className="mt-1 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{item.descriptionAr}</p>
                    </div>
                    <Button3D variant="primary" size="sm" fullWidth onClick={() => void handleBuy(item)}>
                      شراء · {item.costCoins} عملة {item.costGems > 0 ? `+ ${item.costGems} جوهرة` : ''}
                    </Button3D>
                  </Card>
                ))}
              </div>
            </div>
          )}

          {tab === 'referrals' && economy && (
            <div className="grid gap-5 md:grid-cols-2">
              <Card className="space-y-3">
                <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">كود الدعوة الخاص بك</h2>
                <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                  شارك كودك مع أصدقائك ليربح كل منكما عملات وجواهر فورًا!
                </p>
                <div className="flex items-center gap-2 rounded-2xl border-2 border-[#58CC02] bg-[#E8F9DA] p-3 dark:bg-[#193514]">
                  <span className="flex-1 text-center text-lg font-black tracking-widest text-[#3B8700] font-en dark:text-[#C4FF94]">
                    {economy.referralCode}
                  </span>
                  <Button3D
                    variant="primary"
                    size="sm"
                    onClick={async () => {
                      await navigator.clipboard.writeText(economy.referralCode);
                      onToast('تم نسخ كود الدعوة!', 'success');
                    }}
                  >
                    <Copy className="h-4 w-4" />
                  </Button3D>
                </div>
                <p className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">
                  عدد الأصدقاء المدعوين بنجاح: <span className="text-[#58CC02]">{economy.referralsCount}</span>
                </p>
              </Card>

              <Card className="space-y-3">
                <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">لديك كود دعوة من صديق؟</h2>
                <form onSubmit={handleApplyReferral} className="space-y-3">
                  <input
                    value={refCodeInput}
                    onChange={(e) => setRefCodeInput(e.target.value.toUpperCase())}
                    placeholder="مثال: DUO-AHME-1234"
                    dir="ltr"
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold font-en dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                  <Button3D type="submit" variant="accent" fullWidth size="sm">
                    <CheckCircle2 className="h-4 w-4" />
                    تفعيل الكود واستلام المكافأة
                  </Button3D>
                </form>
              </Card>
            </div>
          )}

          {tab === 'support' && (
            <div className="grid gap-5 lg:grid-cols-2">
              <Card className="space-y-3">
                <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">فتح تذكرة دعم أو شكوى</h2>
                <form onSubmit={handleCreateTicket} className="space-y-3">
                  <input
                    value={tktForm.subjectAr}
                    onChange={(e) => setTktForm((p) => ({ ...p, subjectAr: e.target.value }))}
                    placeholder="عنوان المشكلة أو الاقتراح"
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                  <select
                    value={tktForm.priority}
                    onChange={(e) => setTktForm((p) => ({ ...p, priority: e.target.value }))}
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  >
                    <option value="low">أولوية عادية</option>
                    <option value="normal">متوسطة</option>
                    <option value="high">عاجلة</option>
                  </select>
                  <textarea
                    rows={4}
                    value={tktForm.messageAr}
                    onChange={(e) => setTktForm((p) => ({ ...p, messageAr: e.target.value }))}
                    placeholder="اشرح تفاصيل المشكلة..."
                    className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#131F24] dark:text-white"
                  />
                  <Button3D type="submit" variant="primary" fullWidth size="sm">
                    <Send className="h-4 w-4" />
                    إرسال التذكرة
                  </Button3D>
                </form>
              </Card>

              <Card className="space-y-3">
                <h2 className="text-lg font-black text-[#3C3C3C] dark:text-white">تذاكري السابقة</h2>
                {tickets.length === 0 ? (
                  <p className="py-8 text-center text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                    لا توجد تذاكر دعم مفتوحة حاليًا.
                  </p>
                ) : (
                  tickets.map((t) => (
                    <div key={t.id} className="space-y-1.5 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-3 dark:border-[#37464F] dark:bg-[#131F24]">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-black text-[#3C3C3C] dark:text-white">{t.subjectAr}</span>
                        <span className="rounded-lg bg-[#1CB0F6] px-2 py-0.5 text-[10px] font-black text-white">{t.status}</span>
                      </div>
                      <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{t.messageAr}</p>
                      {t.replies.map((r) => (
                        <p key={r.id} className="rounded-lg bg-white px-2 py-1 text-xs font-bold dark:bg-[#1A2B32] dark:text-white">
                          <strong>{r.senderName}:</strong> {r.text}
                        </p>
                      ))}
                    </div>
                  ))
                )}
              </Card>
            </div>
          )}
        </>
      )}
    </div>
  );
};
