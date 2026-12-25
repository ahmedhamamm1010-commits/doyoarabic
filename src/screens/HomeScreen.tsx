import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Check,
  Crown,
  Gift,
  Skull,
  BookOpen,
  Star,
  Zap,
  Sparkles,
  Heart,
  RefreshCw,
  Mic,
  Volume2,
  Infinity as InfinityIcon,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { DuoMascot } from '@/src/components/mascot/DuoMascot';
import { fireDuolingoConfetti } from '@/src/components/ui/Toast';
import { SECTIONS, TRACK_LABELS, UNITS } from '@/src/lib/content/seedUnits';
import { formatDualDate } from '@/src/lib/utils/normalize';
import { getDueCards } from '@/src/lib/srs/scheduler';
import { playEnglishSpeech, wordOfDayApi } from '@/src/lib/gemini/client';
import { useUserStore } from '@/src/stores/userStore';
import { useEndlessStore } from '@/src/stores/endlessStore';
import { Modal } from '@/src/components/ui/Overlay';
import type { SkillTrack, UnitDefinition } from '@/src/types';

export const HomeScreen: React.FC<{ onToast: (msg: string, kind?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const navigate = useNavigate();
  const {
    completedLessons,
    legendaryLessons,
    skillTreePath,
    setTrack,
    todayXp,
    settings,
    xp,
    gems,
    pet,
    feedPet,
    srsCards,
    dailyMysteryClaimedDate,
    claimMysteryBox,
    cefrLevel,
  } = useUserStore();
  const { currentStage, totalStagesCleared } = useEndlessStore();

  const [selectedUnit, setSelectedUnit] = useState<UnitDefinition | null>(null);
  const [boxResult, setBoxResult] = useState<{ gems: number; xp: number; cardUnlocked?: string } | null>(null);
  const [wod, setWod] = useState<{
    word: string;
    ipa: string;
    transliteration: string;
    meaningAr: string;
    exampleEn: string;
    exampleAr: string;
    memoryPalaceAr: string;
  } | null>(null);
  const [wodLoading, setWodLoading] = useState(false);

  const dueCount = useMemo(() => getDueCards(srsCards).length, [srsCards]);
  const dualDate = useMemo(() => formatDualDate(), []);
  const todayIso = new Date().toISOString().slice(0, 10);
  const mysteryClaimed = dailyMysteryClaimedDate === todayIso;

  const filteredSections = useMemo(() => {
    const activeUnits =
      skillTreePath === 'general' ? UNITS : UNITS.filter((u) => u.track === skillTreePath || u.sectionId === 1);
    return SECTIONS.map((sec) => ({
      ...sec,
      units: activeUnits.filter((u) => u.sectionId === sec.id),
    })).filter((s) => s.units.length > 0);
  }, [skillTreePath]);

  const handleOpenMystery = () => {
    const res = claimMysteryBox();
    if (!res) {
      onToast('لقد فتحت صندوق اليوم بالفعل! عُد غدًا لمكافأة جديدة.', 'info');
      return;
    }
    fireDuolingoConfetti(true);
    setBoxResult(res);
  };

  const handleFeedPet = () => {
    const ok = feedPet();
    if (ok) {
      fireDuolingoConfetti(false);
      onToast(`تم إطعام ${pet.name}! ارتفع نشاطه ومستواه 🎉`, 'success');
    } else {
      onToast('تحتاج 20 جوهرة لإطعام رفيقك. أكمل درسًا للحصول على جواهر!', 'info');
    }
  };

  const loadWordOfDay = async () => {
    setWodLoading(true);
    try {
      const data = await wordOfDayApi(cefrLevel, skillTreePath);
      setWod(data);
    } catch {
      // Fallback curated Arabic-friendly word
      setWod({
        word: 'Resilience',
        ipa: '/rɪˈzɪliəns/',
        transliteration: 'ريزيليَنس',
        meaningAr: 'المرونة والقدرة على النهوض بعد الصعاب',
        exampleEn: 'Learning a language builds patience and resilience.',
        exampleAr: 'تعلّم لغة جديدة يبني الصبر والمرونة.',
        memoryPalaceAr: 'تخيّل نخلة عربية تنحني مع الريح ثم تعود شامخةً بثبات.',
      });
    } finally {
      setWodLoading(false);
    }
  };

  // Horizontal serpentine offsets in px
  const offsets = [0, 56, 76, 36, -32, -74, -46, 0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Main Serpentine Learning Path */}
      <div className="lg:col-span-8 space-y-6">
        {/* Track Selector */}
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-2 dark:border-[#37464F] dark:bg-[#1A2B32]">
          {(Object.keys(TRACK_LABELS) as SkillTrack[]).map((tr) => {
            const active = skillTreePath === tr;
            return (
              <button
                key={tr}
                type="button"
                onClick={() => setTrack(tr)}
                className={[
                  'rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all whitespace-nowrap cursor-pointer',
                  active
                    ? 'btn-3d border-[#58A700] bg-[#58CC02] text-white'
                    : 'text-[#777777] hover:bg-white hover:text-[#3C3C3C] dark:text-[#EEF4F8] dark:hover:bg-[#223841] dark:hover:text-white',
                ].join(' ')}
              >
                {TRACK_LABELS[tr].titleAr}
              </button>
            );
          })}
        </div>

        {/* Sections + Serpentine Nodes */}
        <div className="space-y-10 pb-8">
          {filteredSections.map((section) => (
            <section key={section.id} className="space-y-6">
              {/* Section Banner */}
              <div
                className="flex flex-col gap-3 rounded-2xl border-b-4 p-5 text-white sm:flex-row sm:items-center sm:justify-between"
                style={{ backgroundColor: section.color, borderBottomColor: section.edgeColor }}
              >
                <div>
                  <p className="text-xs font-bold opacity-90">المستوى {section.cefrRange} · جميع الوحدات مفتوحة ∞</p>
                  <h2 className="mt-1 text-xl font-black sm:text-2xl">{section.titleAr}</h2>
                </div>
                <div className="flex items-center gap-2">
                  <Button3D
                    variant="banner"
                    size="sm"
                    onClick={() => navigate(`/lesson/${section.units[0].id}?mode=speed`)}
                  >
                    <Zap className="h-4 w-4 text-[#FF9600]" />
                    طور السرعة
                  </Button3D>
                </div>
              </div>

              {/* Winding Path */}
              <div className="relative flex flex-col items-center gap-7 py-3">
                {/* Subtle vertical guide spine */}
                <div className="pointer-events-none absolute top-6 bottom-6 w-1 rounded-full bg-[#E5E5E5] dark:bg-[#37464F]" />

                {section.units.map((unit, idx) => {
                  const isDone = completedLessons.includes(unit.id);
                  const isLegendary = legendaryLessons.includes(unit.id);
                  const isBoss = unit.kind === 'boss';
                  const isStory = unit.kind === 'story';
                  const shiftX = offsets[idx % offsets.length];
                  const isNextAvailable =
                    !isDone &&
                    (idx === 0 || completedLessons.includes(section.units[idx - 1]?.id));

                  const bg = isLegendary
                    ? '#CE82FF'
                    : isDone
                      ? '#FFC800'
                      : isBoss
                        ? '#FF4B4B'
                        : unit.color;
                  const edge = isLegendary
                    ? '#A55EDB'
                    : isDone
                      ? '#D9A700'
                      : isBoss
                        ? '#D33131'
                        : unit.edgeColor;

                  const Icon = isLegendary
                    ? Crown
                    : isDone
                      ? Check
                      : isBoss
                        ? Skull
                        : isStory
                          ? BookOpen
                          : Star;

                  return (
                    <div
                      key={unit.id}
                      className="relative z-10 flex flex-col items-center"
                      style={{ transform: `translateX(${shiftX}px)` }}
                    >
                      {isNextAvailable && (
                        <div className="mb-2 animate-bounce rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-1 text-xs font-black text-[#58CC02] dark:border-[#37464F] dark:bg-[#1A2B32]">
                          ابدأ هنا
                        </div>
                      )}

                      <div className="relative">
                        {isNextAvailable && (
                          <span
                            className="animate-pulse-ring absolute -inset-2 rounded-full border-4"
                            style={{ borderColor: bg }}
                          />
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedUnit(unit)}
                          aria-label={unit.titleAr}
                          className="btn-3d relative flex h-[76px] w-[76px] items-center justify-center rounded-full border-b-[6px] text-white transition-transform hover:scale-105"
                          style={{
                            borderRadius: '9999px',
                            backgroundColor: bg,
                            borderBottomColor: edge,
                          }}
                        >
                          <Icon className="h-9 w-9 stroke-[2.6]" />
                        </button>
                      </div>

                      <div className="mt-2 max-w-[170px] text-center">
                        <p className="text-sm font-extrabold text-[#3C3C3C] leading-snug dark:text-white">{unit.titleAr}</p>
                        <p className="text-[11px] font-bold text-[#777777] dark:text-[#EEF4F8]">{unit.cefr} · +{unit.xpReward} XP</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}

          {/* Infinite Endless Stages Continuation Portal */}
          <div className="rounded-3xl border-b-4 border-[#B86300] bg-gradient-to-l from-[#E66F00] to-[#F59E0B] p-6 text-white">
            <div className="flex flex-col items-center justify-between gap-4 text-center sm:flex-row sm:text-right">
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-black/20 px-3 py-0.5 text-xs font-black">
                  <InfinityIcon className="h-4 w-4" />
                  بعد نهاية المسار… الرحلة لا تتوقف أبدًا!
                </div>
                <h2 className="text-2xl font-black">المراحل اللانهائية — المرحلة #{currentStage}</h2>
                <p className="text-sm font-bold opacity-95">
                  كل مرحلة تنتقل بك تلقائيًا للتالية مع زعماء كل 5 مراحل، تمارين متجددة بالذكاء الاصطناعي، ومضاعفات XP حتى ×3.
                </p>
              </div>
              <Button3D
                variant="banner"
                size="lg"
                onClick={() => navigate('/endless')}
                className="shrink-0"
              >
                <InfinityIcon className="h-5 w-5 text-[#FF9600]" />
                انطلق الآن
              </Button3D>
            </div>
          </div>
        </div>
      </div>

      {/* Right Rail Desktop Widgets (also stacks nicely on mobile) */}
      <aside className="lg:col-span-4 space-y-4">
        <Card className="space-y-3 border-[#FF9600] border-b-[#CC7700] bg-[#FFF8E6] dark:border-[#FF9600]/70 dark:bg-[#3A2A10]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FF9600] text-white">
              <InfinityIcon className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-black text-[#3C3C3C] dark:text-white">مراحل بلا نهاية ∞</h3>
              <p className="text-xs font-bold text-[#7A5000] dark:text-[#FFD591]">
                المرحلة الحالية #{currentStage} · أُنجزت {totalStagesCleared}
              </p>
            </div>
          </div>
          <Button3D variant="streak" fullWidth size="sm" onClick={() => navigate('/endless')}>
            تابع المرحلة #{currentStage}
          </Button3D>
        </Card>
        <Card className="space-y-2.5 bg-[#F7F7F7] dark:bg-[#1A2B32]">
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{dualDate.gregorian}</p>
          {dualDate.hijri && <p className="text-xs font-extrabold text-[#58A700] dark:text-[#7CE02B]">{dualDate.hijri}</p>}
          <div className="flex items-center justify-between pt-1">
            <div>
              <h3 className="text-base font-black text-[#3C3C3C] dark:text-white">هدفك اليومي</h3>
              <p className="tabular-nums text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                {todayXp} / {settings.dailyGoalXp} XP
              </p>
            </div>
            <DuoMascot mood={todayXp >= settings.dailyGoalXp ? 'celebrate' : 'idle'} size={54} />
          </div>
          <ProgressBar value={todayXp} max={settings.dailyGoalXp} height={14} />
        </Card>

        {/* Quick Live Voice Card */}
        <Card className="space-y-3 border-[#1CB0F6] border-b-[#1899D6] bg-[#F2FAFF] dark:border-[#1CB0F6]/60 dark:border-b-[#1899D6] dark:bg-[#123040]">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#1CB0F6] text-white">
              <Mic className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-black text-[#3C3C3C] dark:text-white">المعلم الصوتي المباشر</h3>
              <p className="text-xs font-bold text-[#777777] dark:text-[#E5F4FC]">محادثة فورية مع تصحيح لطيف</p>
            </div>
          </div>
          <Button3D variant="accent" fullWidth size="sm" onClick={() => navigate('/tutor')}>
            ابدأ محادثة الآن
          </Button3D>
        </Card>

        {/* Smart Review Reminder */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[#3C3C3C] dark:text-white">المراجعة الذكية (SM-2)</h3>
            <span className="tabular-nums text-sm font-black text-[#FF9600]">{dueCount} بطاقة</span>
          </div>
          <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
            خوارزمية التكرار المتباعد تحفظ كلماتك قبل أن تنساها.
          </p>
          <Button3D variant="streak" fullWidth size="sm" onClick={() => navigate('/review')}>
            راجع أخطاءك الآن
          </Button3D>
        </Card>

        {/* Daily Mystery Box */}
        <Card className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#FFF5CC] text-[#D9A700] dark:bg-[#3B3010] dark:text-[#FFD966]">
              <Gift className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-black text-[#3C3C3C] dark:text-white">الصندوق الغامض اليومي</h3>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                {mysteryClaimed ? 'تم استلام مكافأة اليوم' : 'افتح هديتك من الجواهر والبطاقات'}
              </p>
            </div>
          </div>
          <Button3D variant="gold" size="sm" disabled={mysteryClaimed} onClick={handleOpenMystery}>
            {mysteryClaimed ? 'تم' : 'افتح'}
          </Button3D>
        </Card>

        {/* Learning Pet Companion */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-black text-[#3C3C3C] dark:text-white">رفيقك: {pet.name}</h3>
              <p className="tabular-nums text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                المستوى {pet.level} · {pet.xp}/{pet.level * 100} XP
              </p>
            </div>
            <DuoMascot mood={pet.level >= 2 ? 'happy' : 'idle'} size={48} />
          </div>
          <ProgressBar value={pet.xp} max={pet.level * 100} gradient={false} color="#CE82FF" height={10} />
          <div className="flex items-center justify-between">
            <span className="tabular-nums text-xs font-extrabold text-[#1899D6] dark:text-[#58C4FF]">رصيدك: {gems} جوهرة</span>
            <Button3D variant="premium" size="sm" onClick={handleFeedPet}>
              <Heart className="h-4 w-4" />
              إطعام (20)
            </Button3D>
          </div>
        </Card>

        {/* Word of the Day */}
        <Card className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-black text-[#3C3C3C] dark:text-white">كلمة اليوم</h3>
            <button
              type="button"
              onClick={loadWordOfDay}
              disabled={wodLoading}
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1899D6] hover:underline cursor-pointer dark:text-[#58C4FF]"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${wodLoading ? 'animate-spin' : ''}`} />
              {wod ? 'كلمة أخرى' : 'توليد'}
            </button>
          </div>
          {wod ? (
            <div className="space-y-2 rounded-xl bg-[#F7F7F7] p-3 dark:bg-[#131F24]">
              <div className="flex items-center justify-between">
                <span className="font-en text-xl font-black text-[#3C3C3C] dark:text-white">{wod.word}</span>
                <button
                  type="button"
                  onClick={() => playEnglishSpeech(wod.word, { accent: settings.accent })}
                  className="text-[#1CB0F6] cursor-pointer"
                  aria-label="نطق كلمة اليوم"
                >
                  <Volume2 className="h-5 w-5" />
                </button>
              </div>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                <span className="font-en">{wod.ipa}</span> · {wod.transliteration}
              </p>
              <p className="text-sm font-extrabold text-[#3C3C3C] dark:text-white">{wod.meaningAr}</p>
              <p className="font-en text-xs font-bold text-[#555555] dark:text-[#EEF4F8]">{wod.exampleEn}</p>
              <p className="text-xs font-bold text-[#58A700] dark:text-[#7CE02B]">قصر الذاكرة: {wod.memoryPalaceAr}</p>
            </div>
          ) : (
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              اضغط "توليد" للحصول على كلمة مخصصة لمستواك مع تشبيه من قصر الذاكرة.
            </p>
          )}
        </Card>

        <Card padding="sm" className="bg-[#F7F7F7] text-center dark:bg-[#1A2B32]">
          <p className="tabular-nums text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
            إجمالي النقاط: <span className="font-black text-[#3C3C3C] dark:text-white">{xp} XP</span> · الوحدات المكتملة:{' '}
            <span className="font-black text-[#58A700] dark:text-[#7CE02B]">{completedLessons.length}/{UNITS.length}</span>
          </p>
        </Card>
      </aside>

      {/* Unit Preview Modal */}
      <Modal
        open={Boolean(selectedUnit)}
        onClose={() => setSelectedUnit(null)}
        title={selectedUnit?.titleAr}
      >
        {selectedUnit && (
          <div className="space-y-4 text-center">
            <DuoMascot mood={completedLessons.includes(selectedUnit.id) ? 'celebrate' : 'happy'} size={84} className="mx-auto" />
            <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">{selectedUnit.descriptionAr}</p>
            <p className="text-xs font-extrabold text-[#1899D6] dark:text-[#58C4FF]">
              المستوى {selectedUnit.cefr} · مكافأة +{selectedUnit.xpReward} XP · {selectedUnit.lessonsCount} تمارين
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              <Button3D
                fullWidth
                variant="primary"
                onClick={() => {
                  const id = selectedUnit.id;
                  setSelectedUnit(null);
                  navigate(`/lesson/${id}`);
                }}
              >
                <Sparkles className="h-4 w-4" />
                ابدأ الدرس
              </Button3D>
              <Button3D
                fullWidth
                variant="premium"
                onClick={() => {
                  const id = selectedUnit.id;
                  setSelectedUnit(null);
                  navigate(`/lesson/${id}?mode=legendary`);
                }}
              >
                <Crown className="h-4 w-4" />
                تحدٍ أسطوري (XP ×2)
              </Button3D>
            </div>
            <Button3D
              fullWidth
              variant="streak"
              size="sm"
              onClick={() => {
                const id = selectedUnit.id;
                setSelectedUnit(null);
                navigate(`/lesson/${id}?mode=speed`);
              }}
            >
              <Zap className="h-4 w-4" />
              طور السرعة (XP مضاعف)
            </Button3D>
          </div>
        )}
      </Modal>

      {/* Mystery Box Modal */}
      <Modal open={Boolean(boxResult)} onClose={() => setBoxResult(null)} title="مبروك! مكافأتك اليومية 🎁">
        {boxResult && (
          <div className="space-y-4 text-center">
            <DuoMascot mood="celebrate" size={96} className="mx-auto" />
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl border-2 border-[#1CB0F6] bg-[#DDF4FF] p-4 dark:bg-[#12384D]">
                <p className="tabular-nums text-2xl font-black text-[#1899D6] dark:text-[#7AD7FF]">+{boxResult.gems}</p>
                <p className="text-xs font-bold text-[#3C3C3C] dark:text-[#E5EFF4]">جوهرة</p>
              </div>
              <div className="rounded-2xl border-2 border-[#FFC800] bg-[#FFF5CC] p-4 dark:bg-[#3B3010]">
                <p className="tabular-nums text-2xl font-black text-[#D9A700] dark:text-[#FFD966]">+{boxResult.xp}</p>
                <p className="text-xs font-bold text-[#3C3C3C] dark:text-[#E5EFF4]">نقطة XP</p>
              </div>
            </div>
            {boxResult.cardUnlocked && (
              <p className="rounded-xl border-2 border-[#CE82FF] bg-[#F7EBFF] p-3 text-sm font-extrabold text-[#A55EDB] dark:bg-[#2F1E3F] dark:text-[#DDA8FF]">
                فتحت بطاقة نحوية جديدة قابلة للتجميع!
              </p>
            )}
            <Button3D fullWidth onClick={() => setBoxResult(null)}>
              رائع!
            </Button3D>
          </div>
        )}
      </Modal>
    </div>
  );
};
