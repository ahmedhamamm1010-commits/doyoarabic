import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Sliders, ListChecks, Search, Download, ShieldCheck, ArrowLeft } from 'lucide-react';
import { jsPDF } from 'jspdf';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { FEATURE_CATALOG_100 } from '@/src/lib/content/advancedContent';
import { useLabStore, type Chronotype, type ContextPlace, type EnergyLevel, type MoodChoice } from '@/src/stores/labStore';
import { useUserStore } from '@/src/stores/userStore';

const CHRONOTYPES: Array<{ id: Chronotype; name: string; bestTime: string; desc: string }> = [
  { id: 'lion', name: 'أسد صباحي', bestTime: '06:00 – 10:00 ص', desc: 'أعلى تركيز لك في الصباح الباكر.' },
  { id: 'bear', name: 'دب متوازن', bestTime: '10:00 ص – 02:00 م', desc: 'إيقاعك يتبع ضوء الشمس بثبات.' },
  { id: 'wolf', name: 'ذئب مسائي', bestTime: '07:00 – 11:00 م', desc: 'إبداعك وطاقتك تبلغ ذروتها ليلًا.' },
  { id: 'dolphin', name: 'دلفين يقظ', bestTime: '04:00 – 06:00 م', desc: 'جلسات قصيرة ومركّزة تناسبك أكثر.' },
];

const COMPLIANCE_TRACKS = [
  { id: 'gdpr', title: 'حماية البيانات (GDPR)', terms: 'Data Consent · Breach · Encryption' },
  { id: 'safety', title: 'السلامة المهنية (HSE)', terms: 'Hazard · Evacuation · PPE' },
  { id: 'anticorruption', title: 'مكافحة الفساد والامتثال', terms: 'Disclosure · Conflict of Interest · Audit' },
];

export const EnterprisePersonalizeScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const navigate = useNavigate();
  const { streak } = useUserStore();
  const {
    teamMembers,
    complianceCompleted,
    toggleCompliance,
    industryTrack,
    setIndustryTrack,
    ssoProvider,
    setSsoProvider,
    chronotype,
    setChronotype,
    energyLevel,
    setEnergyLevel,
    currentMood,
    setCurrentMood,
    contextPlace,
    setContextPlace,
    weatherHint,
    setWeatherHint,
    habitLoopDays,
  } = useLabStore();

  const [tab, setTab] = useState<'catalog' | 'personalize' | 'b2b'>('catalog');
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('الكل');

  const categories = useMemo(
    () => ['الكل', ...Array.from(new Set(FEATURE_CATALOG_100.map((f) => f.category)))],
    []
  );

  const filteredCatalog = useMemo(() => {
    return FEATURE_CATALOG_100.filter((f) => {
      const catOk = selectedCategory === 'الكل' || f.category === selectedCategory;
      const q = query.trim();
      const textOk =
        !q || f.name.includes(q) || f.howItWorks.includes(q) || f.explanation.includes(q) || String(f.id) === q;
      return catOk && textOk;
    });
  }, [selectedCategory, query]);

  const activeChrono = CHRONOTYPES.find((c) => c.id === chronotype) ?? CHRONOTYPES[1];
  const avgTeamAcc = Math.round(teamMembers.reduce((s, m) => s + m.accuracy, 0) / Math.max(1, teamMembers.length));

  const exportTeamPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('Duo-Arabi Team & HR Report', 20, 22);
    doc.setFontSize(12);
    doc.text(`Average Team Accuracy: ${avgTeamAcc}%  |  Industry Benchmark: 82%`, 20, 36);
    teamMembers.forEach((m, i) => {
      doc.text(`${i + 1}. ${m.department} — ${m.xp} XP — Accuracy: ${m.accuracy}%`, 20, 52 + i * 10);
    });
    doc.save('duo-arabi-team-report.pdf');
    onToast('تم تصدير تقرير الفريق PDF!', 'success');
  };

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">
          دليل الـ 100 ميزة، التخصيص المتقدم، ولوحة الفرق
        </h1>
        <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
          كل ميزة مسجّلة بالاسم وطريقة العمل والشرح مع إمكانية التشغيل المباشر وحفظ محلي كامل
        </p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1.5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        {[
          { id: 'catalog', label: 'دليل الـ 100 ميزة كاملة', icon: ListChecks },
          { id: 'personalize', label: 'التخصيص والكرونوتايب (#89–#100)', icon: Sliders },
          { id: 'b2b', label: 'المؤسسات والفرق (#79–#88)', icon: Building2 },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
                tab === t.id ? 'bg-white text-[#1899D6] border border-[#E5E5E5] dark:bg-[#131F24] dark:border-[#37464F]' : 'text-[#777777] dark:text-[#EEF4F8]'
              }`}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'catalog' && (
        <div className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#AFAFAF] dark:text-[#E5EFF4]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ابحث برقم أو اسم أي ميزة من 1 إلى 100..."
                className="w-full rounded-xl border-2 border-[#E5E5E5] bg-white py-2.5 pr-10 pl-3 text-sm font-bold focus:border-[#1CB0F6] focus:outline-none dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white"
              />
            </div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2.5 text-sm font-bold dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-white"
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
            عرض {filteredCatalog.length} من 100 ميزة احترافية
          </p>

          <div className="grid gap-3 md:grid-cols-2">
            {filteredCatalog.map((f) => (
              <Card key={f.id} padding="sm" className="flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                    <span>{f.category}</span>
                    <span className="tabular-nums font-black text-[#1CB0F6]">#{f.id}</span>
                  </div>
                  <h3 className="text-base font-black">{f.name}</h3>
                  <p className="text-xs font-bold text-[#3C3C3C] dark:text-[#FFFFFF]">
                    <strong>طريقة العمل:</strong> {f.howItWorks}
                  </p>
                  <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                    <strong>الشرح:</strong> {f.explanation}
                  </p>
                </div>
                <div className="flex justify-end">
                  <Button3D variant="secondary" size="sm" onClick={() => navigate(f.route)}>
                    جرّبها الآن
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </Button3D>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {tab === 'personalize' && (
        <div className="grid gap-5 lg:grid-cols-2">
          <Card className="space-y-3">
            <h2 className="text-lg font-black">كشف الكرونوتايب ووقت الذروة (#89 / #90)</h2>
            <div className="grid grid-cols-2 gap-2">
              {CHRONOTYPES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setChronotype(c.id)}
                  className={`btn-3d p-3 text-right ${
                    chronotype === c.id
                      ? 'border-[#58A700] bg-[#58CC02] text-white'
                      : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white'
                  }`}
                >
                  <p className="text-sm font-black">{c.name}</p>
                  <p className="text-[11px] font-bold opacity-90">{c.bestTime}</p>
                </button>
              ))}
            </div>
            <p className="rounded-xl bg-[#F7F7F7] p-3 text-xs font-bold dark:bg-[#131F24]">
              وقتك الأمثل للدراسة هو <strong>{activeChrono.bestTime}</strong> — {activeChrono.desc}
            </p>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-black">التعلّم السياقي، الطاقة، المزاج، والطقس (#91–#94)</h2>
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">مكانك الحالي:</p>
              <div className="flex flex-wrap gap-2">
                {(['home', 'work', 'commute', 'cafe'] as ContextPlace[]).map((p) => (
                  <Button3D key={p} size="sm" variant={contextPlace === p ? 'accent' : 'secondary'} onClick={() => setContextPlace(p)}>
                    {p === 'home' ? 'المنزل' : p === 'work' ? 'العمل' : p === 'commute' ? 'المواصلات' : 'المقهى'}
                  </Button3D>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">مستوى الطاقة:</p>
              <div className="flex flex-wrap gap-2">
                {(['high', 'medium', 'low'] as EnergyLevel[]).map((e) => (
                  <Button3D key={e} size="sm" variant={energyLevel === e ? 'primary' : 'secondary'} onClick={() => setEnergyLevel(e)}>
                    {e === 'high' ? 'عالية (تحدي)' : e === 'medium' ? 'متوسطة' : 'منخفضة (مراجعة خفيفة)'}
                  </Button3D>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-[#777777] dark:text-[#EEF4F8]">المزاج (#93) والطقس (#92):</p>
              <div className="flex flex-wrap gap-2">
                {(['playful', 'calm', 'anxious', 'focused', 'tired'] as MoodChoice[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setCurrentMood(m)}
                    className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold cursor-pointer ${
                      currentMood === m ? 'border-[#CE82FF] bg-[#F7EBFF] text-[#A55EDB] dark:bg-[#2F1E3F] dark:text-[#DDA8FF]' : 'border-[#E5E5E5] dark:border-[#37464F] dark:text-white'
                    }`}
                  >
                    {m === 'playful' ? 'مرح' : m === 'calm' ? 'هادئ' : m === 'anxious' ? 'قلق' : m === 'focused' ? 'مركز' : 'متعب'}
                  </button>
                ))}
                <select
                  value={weatherHint}
                  onChange={(e) => setWeatherHint(e.target.value as typeof weatherHint)}
                  className="rounded-xl border-2 border-[#E5E5E5] bg-white px-2.5 py-1 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24]"
                >
                  <option value="sunny">مشمس ☀️</option>
                  <option value="rainy">ممطر 🌧️</option>
                  <option value="cloudy">غائم ☁️</option>
                  <option value="windy">عاصف 💨</option>
                </select>
              </div>
            </div>
          </Card>

          <Card className="lg:col-span-2 space-y-2.5">
            <h2 className="text-lg font-black">بناء الحلقة العادية Habit Loop وإعادة الالتزام (#98 / #99)</h2>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              الإشارة (وقتك الأمثل: {activeChrono.bestTime}) ← الروتين (درس 5 دقائق) ← المكافأة (XP + كونفيتي) ← التكرار ({Math.max(habitLoopDays, streak)} أيام).
            </p>
            <ProgressBar value={Math.min(21, Math.max(habitLoopDays, streak))} max={21} height={14} />
          </Card>
        </div>
      )}

      {tab === 'b2b' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
              محاكاة محلية كاملة لإدارة تعلّم الفرق والموارد البشرية دون خادم أو تسجيل فعلي.
            </p>
            <Button3D variant="accent" size="sm" onClick={exportTeamPdf}>
              <Download className="h-4 w-4" />
              تقرير المدير PDF (#83)
            </Button3D>
          </div>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">أعضاء الفريق</p>
              <p className="tabular-nums text-2xl font-black text-[#1CB0F6]">{teamMembers.length}</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">متوسط الدقة (#80)</p>
              <p className="tabular-nums text-2xl font-black text-[#58CC02]">{avgTeamAcc}%</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">معيار الصناعة (#85)</p>
              <p className="tabular-nums text-2xl font-black text-[#FF9600]">82%</p>
            </Card>
            <Card padding="sm">
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">حالة SSO (#81)</p>
              <p className="text-lg font-black text-[#CE82FF]">{ssoProvider === 'none' ? 'محاكاة جاهزة' : ssoProvider.toUpperCase()}</p>
            </Card>
          </div>

          <div className="grid gap-5 lg:grid-cols-2">
            <Card className="space-y-3">
              <h2 className="text-lg font-black">لوحة الفريق (#79)</h2>
              <div className="space-y-2">
                {teamMembers.map((m) => (
                  <div key={m.id} className="flex items-center justify-between rounded-xl bg-[#F7F7F7] px-3 py-2.5 text-sm font-bold dark:bg-[#131F24]">
                    <div>
                      <p className="font-black">{m.name}</p>
                      <p className="text-xs text-[#777777] dark:text-[#EEF4F8]">{m.role} · {m.department}</p>
                    </div>
                    <div className="tabular-nums text-xs font-black">
                      <span className="text-[#58CC02] dark:text-[#9CFF57]">{m.accuracy}%</span> · <span className="text-[#D9A700] dark:text-[#FFD966]">{m.xp} XP</span>
                    </div>
                  </div>
                ))}
              </div>
            </Card>

            <div className="space-y-4">
              <Card className="space-y-3">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#58CC02]" />
                  <h2 className="text-lg font-black">تدريب الامتثال (#87)</h2>
                </div>
                {COMPLIANCE_TRACKS.map((c) => {
                  const done = complianceCompleted.includes(c.id);
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => toggleCompliance(c.id)}
                      className={`flex w-full items-center justify-between rounded-xl border-2 px-3 py-2.5 text-right cursor-pointer ${
                        done ? 'border-[#58CC02] bg-[#F0FDE4] dark:bg-[#16301B]' : 'border-[#E5E5E5] dark:border-[#37464F]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-black">{c.title}</p>
                        <p className="font-en text-[11px] font-bold opacity-75">{c.terms}</p>
                      </div>
                      <span className="text-xs font-black text-[#58CC02]">{done ? 'مكتمل ✓' : 'تفعيل'}</span>
                    </button>
                  );
                })}
              </Card>

              <Card className="space-y-3">
                <h3 className="font-black">SSO محاكي (#81) وقطاع الصناعة (#88)</h3>
                <div className="flex flex-wrap gap-2">
                  <Button3D size="sm" variant={ssoProvider === 'azure' ? 'accent' : 'secondary'} onClick={() => setSsoProvider('azure')}>Azure AD</Button3D>
                  <Button3D size="sm" variant={ssoProvider === 'okta' ? 'accent' : 'secondary'} onClick={() => setSsoProvider('okta')}>Okta</Button3D>
                  <select
                    value={industryTrack}
                    onChange={(e) => setIndustryTrack(e.target.value as typeof industryTrack)}
                    className="rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1.5 text-xs font-bold dark:border-[#37464F] dark:bg-[#131F24]"
                  >
                    <option value="banking">قطاع البنوك</option>
                    <option value="hospitals">المستشفيات</option>
                    <option value="aviation">الطيران</option>
                    <option value="retail">التجارة والتجزئة</option>
                  </select>
                </div>
              </Card>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
