import { get, set } from 'idb-keyval';
import type { AccentType, Exercise, GeneratedStory, SpeechEvaluation, TutorPersona } from '@/src/types';

const TTS_CACHE_PREFIX = 'duo-ar-tts:';
let currentAudio: HTMLAudioElement | null = null;

export async function checkAiAvailable(): Promise<boolean> {
  try {
    const r = await fetch('/api/gemini/status');
    if (!r.ok) return false;
    const d = await r.json();
    return Boolean(d.available);
  } catch {
    return false;
  }
}

export async function explainAnswerApi(payload: {
  question: string;
  userAnswer: string;
  correctAnswer: string;
  isCorrect: boolean;
  grammarNote?: string;
}): Promise<string> {
  const r = await fetch('/api/gemini/explain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر الاتصال بالمساعد الذكي.');
  return d.explanation || '';
}

export async function generateExercisesApi(payload: {
  weakTopics?: string[];
  level?: string;
  count?: number;
  sourceText?: string;
  track?: string;
}): Promise<Exercise[]> {
  const r = await fetch('/api/gemini/exercises', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر توليد التمارين حاليًا.');
  const items = Array.isArray(d.exercises) ? d.exercises : [];
  return items.map((item: Partial<Exercise>, idx: number) => ({
    id: `ai-${Date.now()}-${idx}`,
    unitId: 'smart-review',
    type:
      item.type === 'translate_mcq' ||
      item.type === 'fill_blank' ||
      item.type === 'word_bank' ||
      item.type === 'translate_free'
        ? item.type
        : 'translate_mcq',
    promptAr: item.promptAr || 'اختر الإجابة الصحيحة',
    englishSentence: item.englishSentence,
    options: Array.isArray(item.options) && item.options.length ? item.options : [String(item.correctAnswer || '')],
    correctAnswer: String(item.correctAnswer || ''),
    hintAr: item.hintAr,
    transliteration: item.transliteration,
    grammarTip: item.grammarTip,
    topic: item.topic || 'مراجعة ذكية',
    difficulty: 2,
  }));
}

export async function generateStoryApi(payload: {
  level: string;
  weakTopics: string[];
  mode?: 'daily' | 'bedtime';
}): Promise<GeneratedStory> {
  const r = await fetch('/api/gemini/story', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر توليد القصة حاليًا.');
  return d as GeneratedStory;
}

export async function evaluateSpeechApi(payload: {
  targetText: string;
  audioBase64?: string;
  mimeType?: string;
  transcriptHint?: string;
}): Promise<SpeechEvaluation> {
  const r = await fetch('/api/gemini/evaluate-speech', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر تقييم النطق حاليًا.');
  return d as SpeechEvaluation;
}

export async function wordOfDayApi(level: string, track: string) {
  const r = await fetch('/api/gemini/word-of-day', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ level, track }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر جلب كلمة اليوم.');
  return d as {
    word: string;
    ipa: string;
    transliteration: string;
    meaningAr: string;
    exampleEn: string;
    exampleAr: string;
    memoryPalaceAr: string;
  };
}

export async function careerReviewApi(text: string, mode: 'email' | 'cv' | 'linkedin') {
  const r = await fetch('/api/gemini/career-review', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, mode }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر مراجعة النص حاليًا.');
  return d as { improvedText: string; score: number; tipsAr: string[] };
}

export async function tutorChatApi(
  messages: Array<{ role: 'user' | 'assistant'; text: string }>,
  persona: TutorPersona,
  scenario: string
): Promise<string> {
  const r = await fetch('/api/gemini/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages, persona, scenario }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر إرسال الرسالة حاليًا.');
  return d.reply || '';
}

function speakWithBrowserFallback(text: string, accent: AccentType, rate: number): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = accent;
      u.rate = rate;
      u.onend = () => resolve();
      u.onerror = () => resolve();
      window.speechSynthesis.speak(u);
    } catch {
      resolve();
    }
  });
}

export async function playEnglishSpeech(
  text: string,
  options?: { speed?: 'normal' | 'slow' | 'ultra_slow'; accent?: AccentType; voice?: string }
): Promise<'ai' | 'browser'> {
  const speed = options?.speed ?? 'normal';
  const accent = options?.accent ?? 'en-US';
  const voice = options?.voice ?? 'Puck';
  const rate = speed === 'ultra_slow' ? 0.55 : speed === 'slow' ? 0.75 : 1.0;

  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }

  const cacheKey = `${TTS_CACHE_PREFIX}${accent}:${voice}:${text.toLowerCase().trim()}`;
  try {
    let base64 = (await get<string>(cacheKey)) ?? '';
    if (!base64) {
      const r = await fetch('/api/gemini/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, accent, voice }),
      });
      if (!r.ok) throw new Error('TTS fallback');
      const d = await r.json();
      if (d.audioBase64) {
        base64 = d.audioBase64;
        await set(cacheKey, base64).catch(() => {});
      }
    }
    if (base64) {
      const audio = new Audio(`data:audio/wav;base64,${base64}`);
      audio.playbackRate = rate;
      currentAudio = audio;
      await audio.play();
      return 'ai';
    }
  } catch {
    // Graceful fallback to browser speech synthesis when offline or AI unavailable
  }

  await speakWithBrowserFallback(text, accent, rate);
  return 'browser';
}

export async function agentChatApi(
  agentId: string,
  messages: Array<{ role: 'user' | 'assistant'; text: string }>,
  accent: AccentType
): Promise<{ reply: string; score: number; coachingAr: string }> {
  const r = await fetch('/api/gemini/agent', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ agentId, messages, accent }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر الاتصال بالشخصية الذكية.');
  return d;
}

export async function writingReviewApi(
  mode: string,
  text: string
): Promise<{ score: number; improvedText: string; summaryAr: string; tipsAr: string[] }> {
  const r = await fetch('/api/gemini/writing', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ mode, text }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر تقييم النص حاليًا.');
  return d;
}

export async function visionScanApi(
  imageBase64: string,
  mimeType: string,
  mode: 'object' | 'treasure' = 'object'
): Promise<{
  wordEn: string;
  meaningAr: string;
  transliteration: string;
  exampleEn: string;
  culturalNoteAr: string;
}> {
  const r = await fetch('/api/gemini/vision', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ imageBase64, mimeType, mode }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر تحليل الصورة حاليًا.');
  return d;
}

export async function fetchEndlessStageApi(payload: {
  stage: number;
  cefr: string;
  themeAr: string;
  track: string;
  weakTopics: string[];
  count: number;
  isBoss: boolean;
  challengeMode: string;
}): Promise<{ titleAr: string; subtitleAr?: string; exercises: Exercise[] }> {
  const r = await fetch('/api/gemini/endless-stage', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const d = await r.json();
  if (!r.ok) throw new Error(d.message || 'تعذر توليد المرحلة الذكية.');
  const allowedTypes = new Set([
    'translate_mcq',
    'translate_free',
    'word_bank',
    'listen_type',
    'speak',
    'fill_blank',
    'word_order',
  ]);
  const raw = Array.isArray(d.exercises) ? d.exercises : [];
  const exercises: Exercise[] = raw
    .filter((item: Partial<Exercise>) => item && item.promptAr && item.correctAnswer)
    .map((item: Partial<Exercise>, idx: number) => {
      const safeType = allowedTypes.has(String(item.type)) ? (item.type as Exercise['type']) : 'translate_mcq';
      const correct = String(item.correctAnswer || '').trim();
      let opts = Array.isArray(item.options) ? item.options.map((o) => String(o).trim()).filter(Boolean) : [];
      if ((safeType === 'translate_mcq' || safeType === 'fill_blank') && !opts.includes(correct)) {
        opts = [correct, ...opts].slice(0, 4);
      }
      if ((safeType === 'word_bank' || safeType === 'word_order') && opts.length === 0) {
        opts = correct.split(/\s+/);
      }
      return {
        id: `endless-ai-s${payload.stage}-${Date.now()}-${idx}`,
        unitId: `endless-${payload.stage}`,
        type: safeType,
        promptAr: String(item.promptAr),
        englishSentence: item.englishSentence ? String(item.englishSentence) : safeType === 'listen_type' || safeType === 'speak' ? correct : undefined,
        options: opts.length ? opts : undefined,
        correctAnswer: correct,
        transliteration: item.transliteration ? String(item.transliteration) : undefined,
        grammarTip: item.grammarTip ? String(item.grammarTip) : undefined,
        arabicAnalogy: item.arabicAnalogy ? String(item.arabicAnalogy) : undefined,
        topic: item.topic ? String(item.topic) : payload.themeAr,
        difficulty: payload.isBoss || payload.stage >= 25 ? 3 : payload.stage >= 8 ? 2 : 1,
        dialectUs: item.dialectUs ? String(item.dialectUs) : undefined,
        dialectUk: item.dialectUk ? String(item.dialectUk) : undefined,
      };
    });
  return {
    titleAr: String(d.titleAr || `المرحلة ${payload.stage}: ${payload.themeAr}`),
    subtitleAr: d.subtitleAr ? String(d.subtitleAr) : undefined,
    exercises,
  };
}

export function stopAllSpeech() {
  if (currentAudio) {
    currentAudio.pause();
    currentAudio = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}
