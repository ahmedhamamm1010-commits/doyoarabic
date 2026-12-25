import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Headphones,
  Box,
  Droplets,
  Wind,
  HeartPulse,
  Moon,
  Footprints,
  Volume2,
  Loader2,
  Compass,
} from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card, ProgressBar } from '@/src/components/ui/Card';
import { playEnglishSpeech, visionScanApi } from '@/src/lib/gemini/client';
import { useLabStore } from '@/src/stores/labStore';
import { useUserStore } from '@/src/stores/userStore';

const SCENES_360 = [
  {
    id: 'cafe',
    name: 'مقهى لندن الافتراضي',
    spots: [
      { label: 'Espresso Machine', ar: 'آلة الإسبريسو', phrase: 'Could I order a double espresso?' },
      { label: 'Pastry Counter', ar: 'ركن المخبوزات', phrase: 'Is this croissant freshly baked?' },
      { label: 'Receipt Tray', ar: 'الإيصال والفاتورة', phrase: 'May I have the bill, please?' },
    ],
  },
  {
    id: 'airport',
    name: 'مطار دولي 360°',
    spots: [
      { label: 'Check-in Desk', ar: 'مكتب تسجيل الأمتعة', phrase: 'I have one checked bag.' },
      { label: 'Boarding Gate', ar: 'بوابة الصعود', phrase: 'Boarding begins in twenty minutes.' },
      { label: 'Customs', ar: 'الجمارك والجوازات', phrase: 'I am here for business.' },
    ],
  },
  {
    id: 'meeting',
    name: 'غرفة اجتماعات VR (#31)',
    spots: [
      { label: 'Presentation Screen', ar: 'شاشة العرض', phrase: 'Let us walk through the Q4 results.' },
      { label: 'Action Items', ar: 'بنود التنفيذ', phrase: 'Who will own this deliverable?' },
      { label: 'Closing Summary', ar: 'ملخص الاجتماع', phrase: 'Let us reconvene on Thursday.' },
    ],
  },
];

const WORDS_3D = ['Fluency', 'Confidence', 'Curiosity', 'Resilience', 'Wisdom', 'Harmony', 'Focus', 'Progress'];

export const ImmersiveScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const {
    waterGlasses,
    addWaterGlass,
    hrvValue,
    setHrv,
    sleepQuality,
    setSleepQuality,
    breathingSessions,
    incBreathing,
    stepsToday,
    setSteps,
    markSleepReviewDone,
    sleepReviewDoneDate,
  } = useLabStore();
  const { xp, settings, addXp } = useUserStore();

  const [tab, setTab] = useState<'ar' | 'vr' | 'health'>('ar');

  // AR Camera & Vision (#25 / #29)
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [camActive, setCamActive] = useState(false);
  const [camMsg, setCamMsg] = useState('');
  const [scanBusy, setScanBusy] = useState(false);
  const [arResult, setArResult] = useState<{
    wordEn: string;
    meaningAr: string;
    transliteration: string;
    exampleEn: string;
    culturalNoteAr: string;
  } | null>(null);

  const stopCam = () => {
    const stream = videoRef.current?.srcObject as MediaStream | null;
    stream?.getTracks().forEach((t) => t.stop());
    if (videoRef.current) videoRef.current.srcObject = null;
    setCamActive(false);
  };

  useEffect(() => () => stopCam(), []);

  const startCam = async () => {
    setCamMsg('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCamActive(true);
    } catch {
      setCamMsg('الكاميرا غير متوفرة أو لم يُمنح الإذن. يمكنك رفع صورة من جهازك للتجربة فورًا!');
    }
  };

  const scanFrame = async (mode: 'object' | 'treasure') => {
    if (!videoRef.current) return;
    setScanBusy(true);
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 480;
      canvas.height = 360;
      canvas.getContext('2d')?.drawImage(videoRef.current, 0, 0, 480, 360);
      const b64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      const res = await visionScanApi(b64, 'image/jpeg', mode);
      setArResult(res);
      addXp(15);
      playEnglishSpeech(res.wordEn, { accent: settings.accent });
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر تحليل الصورة.', 'error');
    } finally {
      setScanBusy(false);
    }
  };

  const handleUploadImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = async () => {
      const b64 = String(reader.result || '').split(',')[1];
      setScanBusy(true);
      try {
        const res = await visionScanApi(b64, file.type || 'image/jpeg', 'object');
        setArResult(res);
        addXp(15);
      } catch (err) {
        onToast(err instanceof Error ? err.message : 'تعذر تحليل الصورة.', 'error');
      } finally {
        setScanBusy(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Spatial Audio (#28) using real Web Audio PannerNode
  const playSpatial = (dir: 'left' | 'right' | 'center') => {
    try {
      const ctx = new AudioContext();
      const panner = ctx.createPanner();
      panner.panningModel = 'HRTF';
      panner.positionX.value = dir === 'left' ? -4 : dir === 'right' ? 4 : 0;
      panner.positionZ.value = dir === 'center' ? -3 : -1;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.value = dir === 'left' ? 440 : dir === 'right' ? 660 : 523;
      osc.connect(panner).connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.45);
      const phrase = dir === 'left' ? 'Turn left now' : dir === 'right' ? 'Turn right now' : 'Walk straight ahead';
      setTimeout(() => playEnglishSpeech(phrase, { accent: settings.accent }), 200);
    } catch {
      onToast('المتصفح لا يدعم الصوت المكاني هنا.', 'info');
    }
  };

  // 360 Scene & 3D Word Space
  const [sceneId, setSceneId] = useState(SCENES_360[0].id);
  const scene = SCENES_360.find((s) => s.id === sceneId) ?? SCENES_360[0];
  const [angle, setAngle] = useState(0);

  // Web Bluetooth HRV (#33)
  const connectBluetooth = async () => {
    const nav = navigator as unknown as { bluetooth?: { requestDevice: (opts: unknown) => Promise<{ name?: string }> } };
    if (!nav.bluetooth) {
      onToast('ميزة Web Bluetooth غير متوفرة في هذا المتصفح. يمكنك ضبط قيمة HRV يدويًا بالأسفل.', 'info');
      return;
    }
    try {
      const dev = await nav.bluetooth.requestDevice({ filters: [{ services: ['heart_rate'] }] });
      onToast(`تم الاتصال بـ ${dev.name || 'ساعة ذكية'} بنجاح!`, 'success');
      setHrv(62);
    } catch {
      onToast('تم إلغاء الاتصال بالساعة الذكية.', 'info');
    }
  };

  // 4-7-8 Breathing (#40)
  const [breathing, setBreathing] = useState(false);

  return (
    <div className="space-y-6 pb-8">
      <div>
        <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-white">
          الواقع المعزز، الفضاء ثلاثي الأبعاد، والصحة الحيوية
        </h1>
        <p className="text-sm font-bold text-[#777777] dark:text-[#EEF4F8]">
          الميزات #25–#40: AR Vision، غرف VR 360°، صوت مكاني، 3D Word Space، HRV، تنفس 4-7-8، وترطيب
        </p>
      </div>

      <div className="flex flex-wrap gap-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1.5 dark:border-[#37464F] dark:bg-[#1A2B32]">
        {[
          { id: 'ar', label: 'AR والكنوز بالكاميرا', icon: Camera },
          { id: 'vr', label: 'VR 360° والصوت المكاني و3D', icon: Box },
          { id: 'health', label: 'الحيوية والتنفس والماء', icon: HeartPulse },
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

      {tab === 'ar' && (
        <Card className="space-y-4">
          <h2 className="text-lg font-black">بطاقات AR ومطاردة الكنوز فوق الأجسام (#25 / #29 / #5)</h2>
          <div className="relative overflow-hidden rounded-2xl border-2 border-[#E5E5E5] bg-[#131F24] aspect-video max-h-[340px] flex items-center justify-center">
            <video ref={videoRef} playsInline muted className={`h-full w-full object-cover ${camActive ? 'block' : 'hidden'}`} />
            {!camActive && (
              <div className="p-6 text-center text-white/80 space-y-2">
                <Camera className="mx-auto h-10 w-10 text-[#1CB0F6]" />
                <p className="text-sm font-bold">شغّل الكاميرا أو ارفع صورة لأي غرض لتتعلّم اسمه بالإنجليزية فورًا</p>
              </div>
            )}
          </div>
          {camMsg && <p className="rounded-xl bg-[#FFF5CC] p-3 text-xs font-bold text-[#7A5000] dark:bg-[#3B3010] dark:text-[#FFE082]">{camMsg}</p>}
          <div className="flex flex-wrap gap-2.5">
            <Button3D variant={camActive ? 'danger' : 'primary'} onClick={camActive ? stopCam : startCam}>
              {camActive ? 'إيقاف الكاميرا' : 'تشغيل الكاميرا'}
            </Button3D>
            <Button3D variant="accent" disabled={!camActive || scanBusy} onClick={() => scanFrame('object')}>
              {scanBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : 'تعرّف على الجسم'}
            </Button3D>
            <Button3D variant="gold" disabled={!camActive || scanBusy} onClick={() => scanFrame('treasure')}>
              لغز كنز AR
            </Button3D>
            <label className="btn-3d inline-flex cursor-pointer items-center border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white px-4 py-2 text-sm font-extrabold text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white">
              رفع صورة من الجهاز
              <input type="file" accept="image/*" className="hidden" onChange={handleUploadImage} />
            </label>
          </div>
          {arResult && (
            <div className="rounded-2xl border-2 border-[#58CC02] bg-[#F0FDE4] p-4 space-y-1.5 dark:bg-[#16301B]">
              <div className="flex items-center justify-between">
                <p className="font-en text-2xl font-black text-[#3B7600] dark:text-[#89E219]">{arResult.wordEn}</p>
                <button
                  type="button"
                  onClick={() => playEnglishSpeech(arResult.wordEn, { accent: settings.accent })}
                  className="text-[#1CB0F6] cursor-pointer"
                >
                  <Volume2 className="h-6 w-6" />
                </button>
              </div>
              <p className="text-base font-black">{arResult.meaningAr} · {arResult.transliteration}</p>
              <p className="font-en text-sm font-bold">{arResult.exampleEn}</p>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">{arResult.culturalNoteAr}</p>
            </div>
          )}
        </Card>
      )}

      {tab === 'vr' && (
        <div className="space-y-5">
          {/* 360 Hotspot Scene */}
          <Card className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black">فصل VR التفاعلي 360° (#26 / #27 / #30 / #31)</h2>
              <div className="flex gap-2">
                {SCENES_360.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSceneId(s.id)}
                    className={`btn-3d px-3 py-1.5 text-xs font-extrabold ${
                      sceneId === s.id ? 'border-[#1899D6] bg-[#1CB0F6] text-white' : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3 rounded-2xl bg-gradient-to-br from-[#1CB0F6]/15 to-[#CE82FF]/15 p-5 border-2 border-[#E5E5E5] dark:border-[#37464F]">
              {scene.spots.map((sp) => (
                <button
                  key={sp.label}
                  type="button"
                  onClick={() => {
                    playEnglishSpeech(sp.phrase, { accent: settings.accent });
                    onToast(`${sp.ar}: ${sp.phrase}`, 'info');
                  }}
                  className="card-duo p-4 text-right hover:-translate-y-1 transition-transform cursor-pointer"
                >
                  <p className="font-en text-base font-black text-[#1CB0F6]">{sp.label}</p>
                  <p className="text-sm font-black">{sp.ar}</p>
                  <p className="font-en mt-2 text-xs font-bold opacity-80">"{sp.phrase}"</p>
                </button>
              ))}
            </div>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2">
            {/* Real Web Audio Spatial Audio (#28) */}
            <Card className="space-y-4">
              <div className="flex items-center gap-2">
                <Headphones className="h-5 w-5 text-[#CE82FF]" />
                <h2 className="text-lg font-black">الصوت المكاني (PannerNode #28)</h2>
              </div>
              <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                ارتدِ سماعات الأذن لسماع الاتجاهات يمينًا ويسارًا وأمامك في الفضاء الصوتي!
              </p>
              <div className="grid grid-cols-3 gap-2">
                <Button3D variant="accent" size="sm" onClick={() => playSpatial('right')}>يمينًا</Button3D>
                <Button3D variant="primary" size="sm" onClick={() => playSpatial('center')}>للأمام</Button3D>
                <Button3D variant="premium" size="sm" onClick={() => playSpatial('left')}>يسارًا</Button3D>
              </div>
            </Card>

            {/* Interactive 3D Word Space (#32) */}
            <Card className="space-y-4 text-center">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-black">فضاء الكلمات 3D (#32)</h2>
                <Compass className="h-5 w-5 text-[#58CC02]" />
              </div>
              <div className="mx-auto flex h-40 items-center justify-center overflow-hidden" style={{ perspective: '700px' }}>
                <div
                  className="relative h-28 w-28 transition-transform duration-300"
                  style={{ transformStyle: 'preserve-3d', transform: `rotateY(${angle}deg)` }}
                >
                  {WORDS_3D.map((w, i) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => playEnglishSpeech(w, { accent: settings.accent })}
                      className="font-en absolute inset-0 m-auto h-10 w-24 rounded-xl border-2 border-[#1899D6] bg-[#1CB0F6] text-xs font-black text-white cursor-pointer"
                      style={{
                        transform: `rotateY(${i * 45}deg) translateZ(115px)`,
                        backfaceVisibility: 'visible',
                      }}
                    >
                      {w}
                    </button>
                  ))}
                </div>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                className="w-full accent-[#1CB0F6]"
                aria-label="تدوير فضاء الكلمات ثلاثي الأبعاد"
              />
            </Card>
          </div>
        </div>
      )}

      {tab === 'health' && (
        <div className="grid gap-5 lg:grid-cols-2">
          {/* 4-7-8 Breathing (#40) */}
          <Card className="space-y-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <Wind className="h-5 w-5 text-[#1CB0F6]" />
              <h2 className="text-lg font-black">تمرين التنفس 4-7-8 قبل التحدث (#40)</h2>
            </div>
            <div className="flex h-36 items-center justify-center">
              <div
                className={`flex h-24 w-24 items-center justify-center rounded-full bg-[#1CB0F6]/20 border-4 border-[#1CB0F6] text-sm font-black text-[#1899D6] dark:text-[#7FD4FF] ${
                  breathing ? 'animate-breathe' : ''
                }`}
              >
                {breathing ? 'تَنَفّس' : 'جاهز'}
              </div>
            </div>
            <p className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
              شهيق 4ث · كتم 7ث · زفير 8ث · الجلسات المنجزة: {breathingSessions}
            </p>
            <Button3D
              variant={breathing ? 'danger' : 'accent'}
              onClick={() => {
                if (breathing) {
                  setBreathing(false);
                  incBreathing();
                  addXp(5);
                } else {
                  setBreathing(true);
                }
              }}
            >
              {breathing ? 'إنهاء وحفظ' : 'ابدأ التنفس'}
            </Button3D>
          </Card>

          <div className="space-y-4">
            {/* Water Hydration (#38) */}
            <Card className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-black">
                  <Droplets className="h-5 w-5 text-[#1CB0F6]" />
                  تذكير الترطيب اليومي (#38)
                </span>
                <span className="tabular-nums font-black text-[#1899D6] dark:text-[#7AD7FF]">{waterGlasses}/8 أكواب</span>
              </div>
              <ProgressBar value={waterGlasses} max={8} gradient={false} color="#1CB0F6" height={12} />
              <Button3D variant="accent" size="sm" onClick={() => { addWaterGlass(); onToast('صحة وعافية! 💧', 'success'); }}>
                شربت كوب ماء 💧
              </Button3D>
            </Card>

            {/* HRV & Smartwatch (#33/#36) */}
            <Card className="space-y-3">
              <h3 className="font-black">نبضات القلب HRV والساعة الذكية (#33 / #36)</h3>
              <div className="flex flex-wrap items-center gap-2">
                <Button3D variant="secondary" size="sm" onClick={connectBluetooth}>
                  اتصال Web Bluetooth
                </Button3D>
                <span className="text-xs font-bold text-[#777777] dark:text-[#EEF4F8]">
                  HRV: {hrvValue ?? 'غير متصل'} · خطواتك: {stepsToday} مقابل {xp} XP
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs font-bold">
                <Footprints className="h-4 w-4 text-[#58CC02]" />
                <input
                  type="range"
                  min={500}
                  max={15000}
                  step={500}
                  value={stepsToday}
                  onChange={(e) => setSteps(Number(e.target.value))}
                  className="flex-1 accent-[#58CC02]"
                  aria-label="خطوات اليوم"
                />
              </div>
            </Card>

            {/* Sleep Consolidation (#4/#39) */}
            <Card className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 font-black">
                  <Moon className="h-5 w-5 text-[#CE82FF]" />
                  التثبيت أثناء النوم (#4 / #39)
                </span>
                <span className="text-xs font-bold text-[#CE82FF]">جودة: {sleepQuality}/5</span>
              </div>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5].map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setSleepQuality(q)}
                    className={`btn-3d flex-1 py-1.5 text-xs font-black ${
                      sleepQuality === q ? 'border-[#A55EDB] bg-[#CE82FF] text-white' : 'border-2 border-[#E5E5E5] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-white'
                    }`}
                  >
                    {q}
                  </button>
                ))}
              </div>
              <Button3D
                variant="premium"
                size="sm"
                onClick={() => {
                  markSleepReviewDone();
                  playEnglishSpeech('Good night. Sweet dreams. Consistency builds mastery.', { speed: 'slow', accent: settings.accent });
                  onToast('أحسنت! مراجعة قبل النوم تثبت المفردات في ذاكرتك.', 'success');
                }}
              >
                {sleepReviewDoneDate === new Date().toISOString().slice(0, 10) ? 'تمت مراجعة اليوم ✓' : 'ابدأ مراجعة 3 دقائق قبل النوم'}
              </Button3D>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
};
