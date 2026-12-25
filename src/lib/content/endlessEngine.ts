import type { CefrLevel, Exercise, ExerciseType, MatchPair } from '@/src/types';
import { SEED_EXERCISES } from '@/src/lib/content/seedExercises';
import type { EndlessChallengeMode, EndlessTrack } from '@/src/stores/endlessStore';

export interface EndlessTheme {
  id: string;
  titleAr: string;
  track: EndlessTrack;
  color: string;
  edgeColor: string;
  emoji: string;
  topicKeywords: string[];
}

export interface EndlessStageBlueprint {
  stage: number;
  titleAr: string;
  subtitleAr: string;
  theme: EndlessTheme;
  cefr: CefrLevel;
  tierNameAr: string;
  tierBadge: string;
  prestigeLevel: number;
  isBoss: boolean;
  isMythic: boolean;
  exerciseCount: number;
  xpReward: number;
  gemsReward: number;
  multiplier: number;
  timePerQuestionSec: number | null;
}

export interface GeneratedEndlessStage {
  blueprint: EndlessStageBlueprint;
  exercises: Exercise[];
  source: 'ai' | 'local';
}

export const ENDLESS_THEMES: EndlessTheme[] = [
  { id: 'daily', titleAr: 'الحياة اليومية والمحادثة', track: 'general', color: '#58CC02', edgeColor: '#58A700', emoji: '☀️', topicKeywords: ['التحيات', 'الأسرة', 'المضارع البسيط', 'المنزل والمدينة', 'التسوق', 'الطقس'] },
  { id: 'travel', titleAr: 'المطار والسفر العالمي', track: 'travel', color: '#1CB0F6', edgeColor: '#1899D6', emoji: '✈️', topicKeywords: ['السفر', 'الطعام والمقاهي', 'الأرقام والوقت'] },
  { id: 'business', titleAr: 'الأعمال والقيادة والتفاوض', track: 'business', color: '#FF9600', edgeColor: '#CC7700', emoji: '💼', topicKeywords: ['الأعمال', 'أحرف الجر'] },
  { id: 'phrasal', titleAr: 'الأفعال المركبة الذكية', track: 'phrasal', color: '#CE82FF', edgeColor: '#A55EDB', emoji: '⚡', topicKeywords: ['الأفعال المركبة', 'أحرف الجر'] },
  { id: 'grammar_deep', titleAr: 'إتقان الأزمنة والقواعد', track: 'general', color: '#FFC800', edgeColor: '#D9A700', emoji: '🧩', topicKeywords: ['الماضي البسيط', 'الضمائر والأفعال المساعدة', 'المضارع البسيط', 'أحرف الجر'] },
  { id: 'medical', titleAr: 'الطب والعيادة والطوارئ', track: 'medical', color: '#FF4B4B', edgeColor: '#D33131', emoji: '🩺', topicKeywords: ['الطب', 'النطق والتعارف'] },
  { id: 'engineering', titleAr: 'التقنية والهندسة والذكاء', track: 'engineering', color: '#00B894', edgeColor: '#008F72', emoji: '🛠️', topicKeywords: ['الهندسة', 'التقنية', 'الأعمال'] },
  { id: 'ielts', titleAr: 'الأكاديمي واختبار IELTS', track: 'ielts', color: '#5865F2', edgeColor: '#404AC2', emoji: '🎓', topicKeywords: ['الأكاديمي', 'IELTS', 'الأفعال المركبة'] },
  { id: 'idioms', titleAr: 'التعابير الاصطلاحية والأمثال', track: 'idioms', color: '#E84393', edgeColor: '#BA2D72', emoji: '💎', topicKeywords: ['التعابير', 'الثقافة', 'النطق والتعارف'] },
  { id: 'fluency', titleAr: 'مختبر الطلاقة والنطق الحي', track: 'general', color: '#1899D6', edgeColor: '#0F6F9E', emoji: '🎙️', topicKeywords: ['النطق والتعارف', 'التحيات', 'الماضي البسيط'] },
];

// Rich procedural vocabulary & sentence bank for infinite variety
const PROCEDURAL_VOCAB: Array<{ en: string; ar: string; translit: string; pos: string; cefr: CefrLevel; topic: string; exEn: string; exBlank: string; distractors: string[]; tip: string }> = [
  { en: 'Achieve', ar: 'يُنجز / يحقق', translit: 'أتشييف', pos: 'verb', cefr: 'A2', topic: 'الأعمال', exEn: 'She worked hard to achieve her goals.', exBlank: 'She worked hard to ___ her goals.', distractors: ['borrow', 'forget', 'cancel'], tip: 'فعل شائع جدًا مع goals وsuccess وdreams.' },
  { en: 'Breakthrough', ar: 'اختراق علمي / قفزة نوعية', translit: 'بريك ثرو', pos: 'noun', cefr: 'B2', topic: 'الهندسة', exEn: 'The team celebrated a major breakthrough.', exBlank: 'The team celebrated a major ___.', distractors: ['receipt', 'suitcase', 'blanket'], tip: 'كلمة مركبة من break + through وتعني تقدمًا كبيرًا.' },
  { en: 'Accurate', ar: 'دقيق وصحيح', translit: 'أكيورِت', pos: 'adj', cefr: 'B1', topic: 'الأكاديمي', exEn: 'Please provide an accurate report.', exBlank: 'Please provide an ___ report.', distractors: ['hungry', 'noisy', 'empty'], tip: 'انتبه لحرفي c المتتاليين في الكتابة والنطق.' },
  { en: 'Compromise', ar: 'حل وسط / تسوية', translit: 'كومبرومايز', pos: 'noun', cefr: 'B2', topic: 'الأعمال', exEn: 'Both sides reached a fair compromise.', exBlank: 'Both sides reached a fair ___.', distractors: ['weather', 'kitchen', 'mirror'], tip: 'يُستخدم في التفاوض حين يتنازل الطرفان قليلًا.' },
  { en: 'Resilient', ar: 'مرن وقادر على التكيف', translit: 'ريزيليَنت', pos: 'adj', cefr: 'C1', topic: 'الأكاديمي', exEn: 'Resilient learners never fear mistakes.', exBlank: '___ learners never fear mistakes.', distractors: ['Fragile', 'Sleepy', 'Crowded'], tip: 'تصف من ينهض سريعًا بعد التحديات.' },
  { en: 'Schedule', ar: 'جدول مواعيد', translit: 'سكيدجول', pos: 'noun', cefr: 'A2', topic: 'الأعمال', exEn: 'My schedule is full tomorrow morning.', exBlank: 'My ___ is full tomorrow morning.', distractors: ['pillow', 'flavor', 'bridge'], tip: 'تُنطق سكيدجول أمريكيًا وشيدجول بريطانيًا.' },
  { en: 'Symptom', ar: 'عَرَض مرضي', translit: 'سيمبتوم', pos: 'noun', cefr: 'B1', topic: 'الطب', exEn: 'Fever is a common symptom of infection.', exBlank: 'Fever is a common ___ of infection.', distractors: ['ticket', 'discount', 'garden'], tip: 'حرف p خفيف جدًا عند النطق السريع.' },
  { en: 'Deadline', ar: 'موعد نهائي للتسليم', translit: 'ديدلاين', pos: 'noun', cefr: 'B1', topic: 'الأعمال', exEn: 'We must finish before the deadline.', exBlank: 'We must finish before the ___.', distractors: ['breakfast', 'umbrella', 'balcony'], tip: 'نقول meet the deadline أي الالتزام بالموعد.' },
  { en: 'Efficient', ar: 'فعّال وذو كفاءة', translit: 'إفيشَنت', pos: 'adj', cefr: 'B2', topic: 'الهندسة', exEn: 'This new method saves time and is very efficient.', exBlank: 'This new method is very ___.', distractors: ['muddy', 'lazy', 'bitter'], tip: 'تعني تحقيق أفضل نتيجة بأقل وقت ومجهود.' },
  { en: 'Curiosity', ar: 'الفضول وحب الاستطلاع', translit: 'كيوريوسيتي', pos: 'noun', cefr: 'B2', topic: 'الأكاديمي', exEn: 'Curiosity drives every great discovery.', exBlank: '___ drives every great discovery.', distractors: ['Traffic', 'Receipt', 'Furniture'], tip: 'الصفة منها curious وتعني فضوليًا أو متشوقًا.' },
  { en: 'Prescription', ar: 'وصفة طبية', translit: 'بريسكريبشن', pos: 'noun', cefr: 'B1', topic: 'الطب', exEn: 'The doctor gave me a prescription.', exBlank: 'The doctor gave me a ___.', distractors: ['boarding pass', 'calendar', 'wallet'], tip: 'تؤخذ إلى الصيدلية pharmacy لصرف الدواء.' },
  { en: 'Negotiate', ar: 'يتفاوض', translit: 'نيغوشييت', pos: 'verb', cefr: 'B2', topic: 'الأعمال', exEn: 'We need to negotiate the contract terms.', exBlank: 'We need to ___ the contract terms.', distractors: ['sneeze', 'paint', 'whisper'], tip: 'الاسم منها negotiation أي مفاوضات.' },
  { en: 'Itinerary', ar: 'خطة وجدول الرحلة', translit: 'آيتينيراري', pos: 'noun', cefr: 'C1', topic: 'السفر', exEn: 'Check your travel itinerary before departure.', exBlank: 'Check your travel ___ before departure.', distractors: ['ingredient', 'envelope', 'keyboard'], tip: 'تشمل أوقات الطيران والفنادق والأنشطة.' },
  { en: 'Figure out', ar: 'يكتشف / يفهم الحل', translit: 'فيغر آوت', pos: 'phrasal', cefr: 'B1', topic: 'الأفعال المركبة', exEn: 'We will figure out the problem together.', exBlank: 'We will ___ the problem together.', distractors: ['turn down', 'put on', 'run into'], tip: 'فعل مركب يُستخدم يوميًا بمعنى استيعاب الحل.' },
  { en: 'Look forward to', ar: 'يتطلع بشوق إلى', translit: 'لوك فوروَرد تو', pos: 'phrasal', cefr: 'B2', topic: 'الأفعال المركبة', exEn: 'I look forward to seeing you soon.', exBlank: 'I ___ seeing you soon.', distractors: ['give up', 'break down', 'call off'], tip: 'يأتي بعدها دائمًا فعل ينتهي بـ ing أو اسم.' },
  { en: 'Consistent', ar: 'ثابت ومنتظم', translit: 'كونسيستَنت', pos: 'adj', cefr: 'B2', topic: 'الأكاديمي', exEn: 'Consistent practice builds real fluency.', exBlank: '___ practice builds real fluency.', distractors: ['Broken', 'Sudden', 'Expensive'], tip: 'سر إتقان اللغة هو الاستمرارية اليومية.' },
  { en: 'Perspective', ar: 'منظور / وجهة نظر', translit: 'بيرسبكتيف', pos: 'noun', cefr: 'C1', topic: 'الأكاديمي', exEn: 'Travel gives you a broader perspective.', exBlank: 'Travel gives you a broader ___.', distractors: ['spoon', 'jacket', 'pillow'], tip: 'من الكلمات الذهبية في مقالات IELTS.' },
  { en: 'Break the ice', ar: 'يكسر الجليد ويبدأ الحوار', translit: 'بريك ذا آيس', pos: 'idiom', cefr: 'B2', topic: 'التعابير', exEn: 'A warm smile helps break the ice.', exBlank: 'A warm smile helps ___.', distractors: ['miss the boat', 'hit the wall', 'lose the key'], tip: 'تعبير اصطلاحي لتخفيف التوتر في اللقاء الأول.' },
  { en: 'Once in a blue moon', ar: 'نادرًا جدًا', translit: 'وَنص إن أ بلو مون', pos: 'idiom', cefr: 'C1', topic: 'التعابير', exEn: 'It rains here once in a blue moon.', exBlank: 'It rains here ___.', distractors: ['every single day', 'all the time', 'ten times daily'], tip: 'يُقال عن حدث لا يتكرر إلا نادرًا.' },
  { en: 'Diagnose', ar: 'يشخّص حالة مرضية', translit: 'داياغنوز', pos: 'verb', cefr: 'C1', topic: 'الطب', exEn: 'Early tests help doctors diagnose faster.', exBlank: 'Early tests help doctors ___ faster.', distractors: ['celebrate', 'pack', 'whisper'], tip: 'الاسم منها diagnosis أي التشخيص.' },
  { en: 'Sustainable', ar: 'مستدام وصديق للمستقبل', translit: 'سَستينابُل', pos: 'adj', cefr: 'C1', topic: 'الهندسة', exEn: 'Solar power is a sustainable energy source.', exBlank: 'Solar power is a ___ energy source.', distractors: ['noisy', 'narrow', 'salty'], tip: 'مصطلح أساسي في الهندسة والبيئة والأعمال.' },
  { en: 'Postpone', ar: 'يؤجّل موعدًا', translit: 'بوستبون', pos: 'verb', cefr: 'B1', topic: 'الأعمال', exEn: 'They decided to postpone the conference.', exBlank: 'They decided to ___ the conference.', distractors: ['drink', 'climb', 'fold'], tip: 'تساوي الفعل المركب put off.' },
  { en: 'Call off', ar: 'يُلغي حدثًا أو موعدًا', translit: 'كول أوف', pos: 'phrasal', cefr: 'B2', topic: 'الأفعال المركبة', exEn: 'They had to call off the match due to rain.', exBlank: 'They had to ___ the match due to rain.', distractors: ['carry on', 'grow up', 'wake up'], tip: 'فعل مركب رسمي وعملي بمعنى cancel.' },
  { en: 'Authentic', ar: 'أصيل وحقيقي', translit: 'أوثينتيك', pos: 'adj', cefr: 'C1', topic: 'الثقافة', exEn: 'We enjoyed authentic hospitality in Amman.', exBlank: 'We enjoyed ___ hospitality in Amman.', distractors: ['plastic', 'broken', 'frozen'], tip: 'ثلاثي المعنى: أصيل، موثوق، غير مقلّد.' },
];

const CONFUSABLE_DRILLS: Array<{ promptAr: string; sentence: string; answer: string; options: string[]; tip: string; analogy: string }> = [
  { promptAr: 'اختر الكلمة الصحيحة (فعل التأثير):', sentence: 'Lack of sleep can ___ your memory.', answer: 'affect', options: ['affect', 'effect', 'effort', 'offer'], tip: 'affect غالبًا فعل (يؤثر)، بينما effect غالبًا اسم (تأثير).', analogy: 'A = Action (فعل)، E = End result (نتيجة).' },
  { promptAr: 'اختر الكلمة الصحيحة (الملكية):', sentence: 'Students should bring ___ notebooks.', answer: 'their', options: ['their', 'there', 'they’re', 'these'], tip: 'their للملكية، there للمكان، they’re اختصار they are.', analogy: 'لاحظ وجود كلمة heir (وارث) داخل their لتذكر الملكية.' },
  { promptAr: 'اختر الفعل الصحيح مع "قرار":', sentence: 'We must ___ a decision today.', answer: 'make', options: ['make', 'do', 'take at', 'have on'], tip: 'في الإنجليزية نقول make a decision وليس do a decision.', analogy: 'الخطأ الشائع يأتي من الترجمة الحرفية من العربية.' },
  { promptAr: 'اختر حرف الجر الصحيح مع يوم الأسبوع:', sentence: 'The interview is ___ Tuesday morning.', answer: 'on', options: ['on', 'in', 'at', 'by'], tip: 'أيام الأسبوع تأخذ on دائمًا حتى لو تبعها morning.', analogy: 'اتبع القاعدة: in للشهور، on للأيام، at للساعات.' },
  { promptAr: 'اختر الكلمة الصحيحة (الفائدة والنتيجة):', sentence: 'The new rule had a positive ___.', answer: 'effect', options: ['effect', 'affect', 'affair', 'afford'], tip: 'بعد الصفة positive نحتاج اسمًا لذا نختار effect.', analogy: 'effect اسم يأتي بعد a/an/the أو صفة.' },
  { promptAr: 'اختر الفعل الصحيح مع "معروف / خدمة":', sentence: 'Could you ___ me a quick favor?', answer: 'do', options: ['do', 'make', 'say', 'lend'], tip: 'نقول do a favor وdo homework وdo business.', analogy: 'do للمهام والخدمات، make للإنتاج والقرارات.' },
  { promptAr: 'اختر الفرق بين say و tell:', sentence: 'Please ___ me the truth right now.', answer: 'tell', options: ['tell', 'say', 'speak', 'talk'], tip: 'نستخدم tell عندما نذكر الشخص المخاطب مباشرة (tell me).', analogy: 'say لا يأخذ مفعولًا شخصيًا مباشرًا بدون to.' },
  { promptAr: 'اختر صيغة المقارنة الصحيحة:', sentence: 'This route is much ___ than the old one.', answer: 'faster', options: ['faster', 'more faster', 'fastest', 'more fast'], tip: 'الصفة القصيرة نضيف لها er فقط ولا نجمع بين more وer.', analogy: 'إضافة more مع faster تكرار غير صحيح.' },
];

// Simple deterministic PRNG so every stage number gives a fresh, stable mix
function seededRng(seed: number) {
  let x = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    x = (x * 1664525 + 1013904223) >>> 0;
    return x / 4294967296;
  };
}

function deterministicShuffle<T>(arr: T[], rand: () => number): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

export function getTierForStage(stage: number): { nameAr: string; badge: string; cefr: CefrLevel; prestigeLevel: number } {
  const prestigeLevel = Math.floor((stage - 1) / 50) + 1;
  if (stage < 5) return { nameAr: 'مبتدئ طموح', badge: '🌱', cefr: 'A1', prestigeLevel };
  if (stage < 12) return { nameAr: 'مستكشف واثق', badge: '🧭', cefr: 'A2', prestigeLevel };
  if (stage < 25) return { nameAr: 'متحدي المحادثة', badge: '🚀', cefr: 'B1', prestigeLevel };
  if (stage < 50) return { nameAr: 'محترف اللغة', badge: '⚡', cefr: 'B2', prestigeLevel };
  if (stage < 100) return { nameAr: 'أستاذ الطلاقة', badge: '👑', cefr: 'C1', prestigeLevel };
  if (stage < 250) return { nameAr: 'خبير بلا حدود', badge: '🔥', cefr: 'C2', prestigeLevel };
  return { nameAr: `أسطورة لانهائية ×${prestigeLevel}`, badge: '🌌', cefr: 'C2', prestigeLevel };
}

export function buildStageBlueprint(
  stage: number,
  selectedTrack: EndlessTrack = 'auto',
  challengeMode: EndlessChallengeMode = 'standard'
): EndlessStageBlueprint {
  const safeStage = Math.max(1, Math.floor(stage));
  const tier = getTierForStage(safeStage);
  const isMythic = safeStage % 10 === 0;
  const isBoss = challengeMode === 'boss_rush' || safeStage % 5 === 0;

  let theme: EndlessTheme;
  if (selectedTrack === 'auto') {
    theme = ENDLESS_THEMES[(safeStage - 1) % ENDLESS_THEMES.length];
  } else {
    const matches = ENDLESS_THEMES.filter((t) => t.track === selectedTrack);
    theme = matches.length ? matches[(safeStage - 1) % matches.length] : ENDLESS_THEMES[0];
  }

  const baseCount = isMythic ? 8 : isBoss ? 7 : challengeMode === 'blitz' ? 5 : 6;
  const multiplier = isMythic ? 3 : isBoss ? 2 : challengeMode === 'hardcore' ? 2.5 : challengeMode === 'blitz' ? 1.75 : 1;
  const xpReward = Math.round((45 + Math.min(safeStage * 3, 180)) * multiplier);
  const gemsReward = (isMythic ? 60 : isBoss ? 35 : 18) + Math.min(Math.floor(safeStage / 5) * 4, 60);
  const timePerQuestionSec = challengeMode === 'blitz' ? 12 : challengeMode === 'hardcore' ? 18 : isMythic ? 25 : null;

  const titleAr = isMythic
    ? `المرحلة الأسطورية #${safeStage}`
    : isBoss
      ? `تحدي الزعيم #${safeStage}`
      : `المرحلة #${safeStage}: ${theme.titleAr}`;

  const subtitleAr = isMythic
    ? `اختبار أسطوري شامل · مكافأة ×3 · المستوى ${tier.cefr}`
    : isBoss
      ? `مواجهة متقدمة في ${theme.titleAr} · مكافأة ×2`
      : `تدرّج ذكي في ${theme.titleAr} · ${tier.nameAr}`;

  return {
    stage: safeStage,
    titleAr,
    subtitleAr,
    theme,
    cefr: tier.cefr,
    tierNameAr: tier.nameAr,
    tierBadge: tier.badge,
    prestigeLevel: tier.prestigeLevel,
    isBoss,
    isMythic,
    exerciseCount: baseCount,
    xpReward,
    gemsReward,
    multiplier,
    timePerQuestionSec,
  };
}

export function generateProceduralStage(
  stage: number,
  selectedTrack: EndlessTrack,
  challengeMode: EndlessChallengeMode,
  weakTopics: string[],
  hiddenTypes: ExerciseType[] = []
): GeneratedEndlessStage {
  const blueprint = buildStageBlueprint(stage, selectedTrack, challengeMode);
  const rand = seededRng(stage * 97 + blueprint.prestigeLevel * 13);
  const diff: 1 | 2 | 3 = blueprint.cefr === 'A1' || blueprint.cefr === 'A2' ? 1 : blueprint.cefr === 'B1' ? 2 : 3;

  const pool: Exercise[] = [];

  // 1) Procedural Vocabulary MCQ & Fill-blank (never runs out when combined with stage-seeded selection)
  const vocabSlice = deterministicShuffle(PROCEDURAL_VOCAB, rand).slice(0, 4);
  vocabSlice.forEach((v, idx) => {
    if (idx % 2 === 0) {
      pool.push({
        id: `end-v-${stage}-${idx}`,
        unitId: `endless-${stage}`,
        type: 'translate_mcq',
        promptAr: `ما المعنى الأدق للكلمة "${v.en}"؟`,
        englishSentence: v.exEn,
        options: deterministicShuffle([v.ar, ...VOCAB_AR_DISTRACTORS(v.ar, rand)], rand),
        correctAnswer: v.ar,
        transliteration: v.translit,
        grammarTip: v.tip,
        topic: v.topic,
        difficulty: diff,
      });
    } else {
      pool.push({
        id: `end-fb-${stage}-${idx}`,
        unitId: `endless-${stage}`,
        type: 'fill_blank',
        promptAr: `أكمل الجملة بالكلمة المناسبة (معناها: ${v.ar}):`,
        englishSentence: v.exBlank,
        options: deterministicShuffle([v.en, ...v.distractors], rand),
        correctAnswer: v.en,
        transliteration: v.translit,
        grammarTip: v.tip,
        topic: v.topic,
        difficulty: diff,
      });
    }
  });

  // 2) Match Pairs built freshly from 4 procedural words
  const pairWords = deterministicShuffle(PROCEDURAL_VOCAB, rand).slice(0, 4);
  const pairs: MatchPair[] = pairWords.map((w, i) => ({
    id: `ep-${stage}-${i}`,
    en: w.en,
    ar: w.ar,
  }));
  pool.push({
    id: `end-mp-${stage}`,
    unitId: `endless-${stage}`,
    type: 'match_pairs',
    promptAr: `طابق مفردات المرحلة #${stage} بمعانيها العربية:`,
    pairs,
    correctAnswer: 'matched',
    topic: blueprint.theme.titleAr,
    difficulty: diff,
  });

  // 3) Confusable / Common Arabic-speaker error discrimination drill
  const conf = CONFUSABLE_DRILLS[Math.floor(rand() * CONFUSABLE_DRILLS.length)];
  pool.push({
    id: `end-cf-${stage}`,
    unitId: `endless-${stage}`,
    type: 'fill_blank',
    promptAr: conf.promptAr,
    englishSentence: conf.sentence,
    options: deterministicShuffle(conf.options, rand),
    correctAnswer: conf.answer,
    grammarTip: conf.tip,
    arabicAnalogy: conf.analogy,
    topic: 'تصحيح الأخطاء الشائعة',
    difficulty: diff,
  });

  // 4) Draw targeted exercises from SEED_EXERCISES (prioritizing weak topics & theme)
  const matchingSeed = SEED_EXERCISES.filter(
    (ex) =>
      weakTopics.includes(ex.topic) ||
      blueprint.theme.topicKeywords.some((kw) => ex.topic.includes(kw))
  );
  const seedPool = deterministicShuffle(matchingSeed.length >= 4 ? matchingSeed : SEED_EXERCISES, rand);
  seedPool.slice(0, 5).forEach((ex, idx) => {
    pool.push({
      ...ex,
      id: `end-sd-${stage}-${idx}-${ex.id}`,
      unitId: `endless-${stage}`,
    });
  });

  // Filter hidden types safely (never leave list empty)
  const filtered = pool.filter((ex) => !hiddenTypes.includes(ex.type));
  const usable = filtered.length >= blueprint.exerciseCount ? filtered : pool;
  const finalExercises = deterministicShuffle(usable, rand).slice(0, blueprint.exerciseCount);

  return {
    blueprint,
    exercises: finalExercises,
    source: 'local',
  };
}

function VOCAB_AR_DISTRACTORS(correctAr: string, rand: () => number): string[] {
  const candidates = PROCEDURAL_VOCAB.map((v) => v.ar).filter((ar) => ar !== correctAr);
  return deterministicShuffle(candidates, rand).slice(0, 3);
}
