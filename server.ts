import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const apiKey = process.env.GEMINI_API_KEY || '';
const hasKey = Boolean(apiKey.trim());

const ai = hasKey
  ? new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const audioAi = hasKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const liveAi = hasKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

const app = express();
app.use(express.json({ limit: '15mb' }));

function requireAi(res: express.Response): GoogleGenAI | null {
  if (!ai) {
    res.status(503).json({
      error: 'GEMINI_UNAVAILABLE',
      message: 'خدمة الذكاء الاصطناعي غير متاحة حاليًا. يمكنك متابعة التعلّم بجميع الدروس المحفوظة محليًا.',
    });
    return null;
  }
  return ai;
}

function handleApiError(res: express.Response, err: unknown) {
  const message = err instanceof Error ? err.message : 'Unknown error';
  console.error('[Gemini API error]', message);
  const status = message.includes('429') || message.includes('RESOURCE_EXHAUSTED')
    ? 429
    : message.includes('403') || message.includes('PERMISSION_DENIED') || message.includes('API_KEY_INVALID')
      ? 403
      : 500;
  res.status(status).json({
    error: status === 429 ? 'RATE_LIMIT' : status === 403 ? 'KEY_INVALID' : 'API_ERROR',
    message:
      status === 429
        ? 'تم تجاوز الحد المؤقت لطلبات الذكاء الاصطناعي. يرجى المحاولة بعد قليل.'
        : status === 403
          ? 'يرجى التحقق من مفتاح API في إعدادات المشروع (Settings > Secrets).'
          : 'تعذر إتمام طلب الذكاء الاصطناعي حاليًا. يمكنك المتابعة بالدروس المحلية.',
  });
}

app.get('/api/gemini/status', (_req, res) => {
  res.json({ available: hasKey });
});

app.post('/api/gemini/explain', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { question, userAnswer, correctAnswer, isCorrect, grammarNote } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'أنت معلم لغة إنجليزية محترف ولطيف تشرح للناطقين بالعربية. أجب بالعربية الواضحة فقط مع إبقاء الأمثلة الإنجليزية كما هي.',
      input: `السؤال: "${String(question ?? '')}"
إجابة الطالب: "${String(userAnswer ?? '')}"
الإجابة الصحيحة: "${String(correctAnswer ?? '')}"
هل الإجابة صحيحة؟ ${isCorrect ? 'نعم' : 'لا'}
ملاحظة سياقية: "${String(grammarNote ?? '')}"

اشرح في نقاط قصيرة ومنظمة:
1) سبب صحة أو خطأ الإجابة.
2) القاعدة النحوية مبسّطة مع تشبيه من اللغة العربية إن أمكن.
3) مثالان إضافيان مع ترجمتهما العربية.
4) ترجمة أو صياغة بديلة طبيعية.`,
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json({ explanation: interaction.output_text ?? '' });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/exercises', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { weakTopics = [], level = 'A1', count = 5, sourceText = '', track = 'general' } = req.body ?? {};
    const safeCount = Math.min(Math.max(Number(count) || 5, 1), 10);
    const topicHint = sourceText
      ? `اعتمد على هذا النص لإنشاء تمارين تعليمية:\n"""${String(sourceText).slice(0, 4000)}"""`
      : `المستوى: ${String(level)}. المسار: ${String(track)}. نقاط الضعف التي يجب التركيز عليها: ${(Array.isArray(weakTopics) ? weakTopics : []).join('، ') || 'الأساسيات اليومية'}.`;

    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'أنت مصمم مناهج لغة إنجليزية للناطقين بالعربية. أعد فقط JSON مطابق للمخطط المطلوب دون أي نص خارجي.',
      input: `${topicHint}
أنشئ ${safeCount} تمارين متنوعة من الأنواع التالية: translate_mcq, fill_blank, word_bank, translate_free.
في translate_mcq و fill_blank: ضع 4 خيارات واضحة وإجابة صحيحة واحدة مطابقة لأحد الخيارات.
في word_bank: ضع الكلمات الصحيحة مع كلمات مشتتة في options، وcorrectAnswer هو الجملة الإنجليزية الكاملة الصحيحة.
في translate_free: ضع prompt بالعربية وcorrectAnswer جملة إنجليزية قصيرة وواضحة.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string' },
              promptAr: { type: 'string' },
              englishSentence: { type: 'string' },
              options: { type: 'array', items: { type: 'string' } },
              correctAnswer: { type: 'string' },
              hintAr: { type: 'string' },
              transliteration: { type: 'string' },
              grammarTip: { type: 'string' },
              topic: { type: 'string' },
            },
            required: ['type', 'promptAr', 'options', 'correctAnswer', 'grammarTip', 'topic'],
          },
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const raw = interaction.output_text?.trim() || '[]';
    const parsed = JSON.parse(raw);
    res.json({ exercises: Array.isArray(parsed) ? parsed : [] });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/story', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { level = 'A2', weakTopics = [], mode = 'daily' } = req.body ?? {};
    const styleNote =
      mode === 'bedtime'
        ? 'قصة قصيرة هادئة ولطيفة للأطفال ما قبل النوم ذات مغزى تربوي جميل.'
        : 'قصة يومية شيقة ومناسبة للثقافة العربية.';
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت كاتب قصص تعليمية بالإنجليزية للناطقين بالعربية. أعد JSON فقط.',
      input: `اكتب ${styleNote} بطول 150 إلى 200 كلمة بمستوى CEFR ${String(level)}.
أدمج مفردات مرتبطة بـ: ${(Array.isArray(weakTopics) ? weakTopics : []).join('، ') || 'السفر والأسرة والعمل'}.
أضف ترجمة عربية مختصرة، و5 كلمات مهمة مع النطق بالعربي والمعنى، و3 أسئلة فهم سريعة.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            titleEn: { type: 'string' },
            titleAr: { type: 'string' },
            bodyEn: { type: 'string' },
            summaryAr: { type: 'string' },
            vocab: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  en: { type: 'string' },
                  ar: { type: 'string' },
                  translit: { type: 'string' },
                },
                required: ['en', 'ar', 'translit'],
              },
            },
            questions: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  q: { type: 'string' },
                  options: { type: 'array', items: { type: 'string' } },
                  answer: { type: 'string' },
                },
                required: ['q', 'options', 'answer'],
              },
            },
          },
          required: ['titleEn', 'titleAr', 'bodyEn', 'summaryAr', 'vocab', 'questions'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/tts', async (req, res) => {
  if (!audioAi) {
    res.status(503).json({ error: 'GEMINI_UNAVAILABLE', message: 'خدمة النطق الصوتي غير متاحة حاليًا.' });
    return;
  }
  try {
    const { text, voice = 'Puck', accent = 'en-US' } = req.body ?? {};
    const cleanText = String(text ?? '').trim().slice(0, 600);
    if (!cleanText) {
      res.status(400).json({ error: 'EMPTY_TEXT', message: 'النص فارغ.' });
      return;
    }
    const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
    const chosenVoice = allowedVoices.has(voice) ? voice : 'Puck';
    const langCode = ['en-US', 'en-GB', 'en-AU'].includes(accent) ? accent : 'en-US';

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text: cleanText,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Clear, friendly, natural English teacher pronunciation',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [{ language: langCode, voice: chosenVoice }],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(500).json({ error: 'NO_AUDIO', message: 'لم يتم توليد الصوت.' });
      return;
    }
    res.json({ audioBase64: audio.data, mimeType: audio.mime_type || 'audio/wav' });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/evaluate-speech', async (req, res) => {
  const client = requireAi(res);
  if (!client || !audioAi) return;
  try {
    const { targetText = '', audioBase64 = '', mimeType = 'audio/webm', transcriptHint = '' } = req.body ?? {};
    let heard = String(transcriptHint ?? '').trim();

    if (audioBase64 && !heard) {
      const tx = await audioAi.interactions.create({
        model: 'gemini-3.5-transcribe',
        input: [
          {
            type: 'audio',
            data: String(audioBase64),
            mime_type: String(mimeType || 'audio/webm'),
          },
          { type: 'text', text: 'Transcribe this English speech accurately.' },
        ],
        store: false,
      });
      heard = tx.output_text?.trim() || '';
    }

    const evalIx = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت مدرب نطق إنجليزي للناطقين بالعربية. أعد JSON فقط.',
      input: `الجملة المستهدفة: "${String(targetText)}"
ما سُمِع من الطالب: "${heard}"
قيّم التطابق والنطق وأعطِ نصائح عملية للفونيمات الصعبة على العرب مثل /p/ و/b/ و/θ/ و/ð/ و/ŋ/ و/v/ و/f/.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            transcript: { type: 'string' },
            score: { type: 'number' },
            passed: { type: 'boolean' },
            feedbackAr: { type: 'string' },
            phonemes: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  symbol: { type: 'string' },
                  status: { type: 'string' },
                  tipAr: { type: 'string' },
                },
                required: ['symbol', 'status', 'tipAr'],
              },
            },
          },
          required: ['transcript', 'score', 'passed', 'feedbackAr', 'phonemes'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json(JSON.parse(evalIx.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/word-of-day', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { level = 'A2', track = 'general' } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أعد JSON فقط لكلمة اليوم الإنجليزية المناسبة لطالب عربي.',
      input: `اقترح كلمة إنجليزية مميزة ومفيدة لمستوى ${String(level)} ومسار ${String(track)} مع نطقها بحروف عربية، ومثال، وتشبيه من قصر الذاكرة بثقافة عربية.`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            word: { type: 'string' },
            ipa: { type: 'string' },
            transliteration: { type: 'string' },
            meaningAr: { type: 'string' },
            exampleEn: { type: 'string' },
            exampleAr: { type: 'string' },
            memoryPalaceAr: { type: 'string' },
          },
          required: ['word', 'ipa', 'transliteration', 'meaningAr', 'exampleEn', 'exampleAr', 'memoryPalaceAr'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/career-review', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { text = '', mode = 'email' } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت خبير تواصل مهني بالإنجليزية. راجع النص وأعد نسخة محسّنة مع ملاحظات عربية واضحة بصيغة JSON.',
      input: `النوع: ${String(mode)}. النص:\n"""${String(text).slice(0, 4000)}"""`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            improvedText: { type: 'string' },
            score: { type: 'number' },
            tipsAr: { type: 'array', items: { type: 'string' } },
          },
          required: ['improvedText', 'score', 'tipsAr'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/chat', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { messages = [], persona = 'friendly', scenario = 'general' } = req.body ?? {};
    const personaMap: Record<string, string> = {
      friendly: 'أنت معلم إنجليزية ودود ومشجع يتحدث مع طالب عربي. تحدث بإنجليزية بسيطة واشرح بالعربية عند الحاجة.',
      strict: 'أنت مدرب لغة إنجليزية دقيق يصحح كل خطأ نحوي فورًا بأسلوب محترم ويقدم البديل الأفضل.',
      british: 'أنت معلم من لندن تستخدم الإنجليزية البريطانية بأسلوب راقٍ وتشير للفروق مع الأمريكية.',
      kids: 'أنت صديق مرح للأطفال يستخدم جملًا قصيرة جدًا وكلمات لطيفة مع تشجيع دافئ.',
    };
    const scenarioMap: Record<string, string> = {
      general: 'محادثة يومية مفتوحة لتطوير الطلاقة.',
      interview: 'مقابلة عمل احترافية بالإنجليزية. اطرح سؤالًا واحدًا في كل مرة وقيّم إجابة الطالب.',
      phone: 'مكالمة هاتفية لحجز فندق أو طلب خدمة عملاء.',
      medical: 'موقف عملي في مستشفى أو عيادة طبية.',
      travel: 'موقف عملي في المطار أو المطعم أثناء السفر.',
    };
    const transcript = (Array.isArray(messages) ? messages : [])
      .slice(-10)
      .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.text ?? ''}`)
      .join('\n');

    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: `${personaMap[persona] || personaMap.friendly}\nالسيناريو: ${scenarioMap[scenario] || scenarioMap.general}\nحافظ على ردودك قصيرة (2-4 جمل) واضحة، مع إضافة ترجمة عربية مختصرة بين قوسين عندما تستخدم كلمة جديدة.`,
      input: transcript || 'Start the conversation warmly with one simple question.',
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json({ reply: interaction.output_text ?? '' });
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/agent', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { agentId = 'debate', messages = [], accent = 'en-US' } = req.body ?? {};
    const agentPrompts: Record<string, string> = {
      debate: 'You are a firm Debate Partner who defends your stance strongly on technology, ethics, or society. Challenge the user’s English argument and evaluate logic, vocabulary, and grammar.',
      native_us: 'You are a friendly American native speaker using natural US idioms, casual tone, and clear explanations.',
      native_uk: 'You are a witty British native speaker from London using UK expressions and polite humor.',
      native_au: 'You are a relaxed Australian native speaker using friendly Aussie slang with clear context.',
      critic: 'You are a professional Literary Critic evaluating creative stories for imagery, pacing, tone, and style.',
      academic: 'You are an Academic Writing Coach specializing in structure, citations, precision, and formal English.',
      negotiator: 'You are a tough Business Negotiator discussing a contract, salary, or deal. Push back politely.',
      doctor: 'You are an Attending Physician helping a medical student diagnose and explain a case accurately.',
      patient: 'You are a Virtual Patient with mild fever, cough, and chest discomfort. Answer only what the student asks.',
      angry_customer: 'You are a frustrated Customer whose delivery arrived damaged on a tight budget. Respond to empathy and solutions.',
      curious_kid: 'You are a curious 6-year-old asking simple "Why?" questions. Encourage clear, simple explanations.',
      journalist: 'You are an investigative Journalist interviewing a public figure with tough, fair follow-up questions.',
      hiring_manager: 'You are a strict Hiring Manager asking challenging behavioral interview questions and probing vague answers.',
      podcast_host: 'You are an engaging Podcast Host running a deep English conversation with thoughtful open-ended questions.',
    };

    const transcript = (Array.isArray(messages) ? messages : [])
      .slice(-12)
      .map((m: { role?: string; text?: string }) => `${m.role === 'user' ? 'User' : 'Agent'}: ${m.text ?? ''}`)
      .join('\n');

    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: `${agentPrompts[agentId] || agentPrompts.debate} Preferred accent: ${accent}. Respond in English in character (2-4 concise sentences), and include a brief Arabic coaching evaluation inside JSON.`,
      input: transcript || 'Start the roleplay immediately with one engaging prompt.',
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            reply: { type: 'string' },
            score: { type: 'number' },
            coachingAr: { type: 'string' },
          },
          required: ['reply', 'score', 'coachingAr'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/writing', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { mode = 'essay', text = '' } = req.body ?? {};
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      system_instruction: 'أنت محرر ومدرب كتابة إنجليزية محترف للناطقين بالعربية. أعد JSON فقط بتقييم دقيق ونسخة محسنة وملاحظات عربية.',
      input: `نوع الكتابة: ${String(mode)}.\nالنص:\n"""${String(text).slice(0, 5000)}"""`,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            score: { type: 'number' },
            improvedText: { type: 'string' },
            summaryAr: { type: 'string' },
            tipsAr: { type: 'array', items: { type: 'string' } },
          },
          required: ['score', 'improvedText', 'summaryAr', 'tipsAr'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err);
  }
});

app.post('/api/gemini/vision', async (req, res) => {
  const client = requireAi(res);
  if (!client) return;
  try {
    const { imageBase64 = '', mimeType = 'image/jpeg', mode = 'object' } = req.body ?? {};
    if (!imageBase64) {
      res.status(400).json({ error: 'NO_IMAGE', message: 'لم يتم إرسال صورة.' });
      return;
    }
    const prompt =
      mode === 'treasure'
        ? 'Identify the main object in the photo and create a short English vocabulary riddle about it with its Arabic meaning and phonetic transliteration in JSON.'
        : 'Identify the main everyday object in the photo. Return JSON with English name, Arabic meaning, Arabic transliteration, and one natural English example sentence.';
    const interaction = await client.interactions.create({
      model: 'gemini-helium',
      input: [
        { type: 'image', mime_type: String(mimeType || 'image/jpeg'), data: String(imageBase64) },
        { type: 'text', text: prompt },
      ],
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            wordEn: { type: 'string' },
            meaningAr: { type: 'string' },
            transliteration: { type: 'string' },
            exampleEn: { type: 'string' },
            culturalNoteAr: { type: 'string' },
          },
          required: ['wordEn', 'meaningAr', 'transliteration', 'exampleEn', 'culturalNoteAr'],
        },
      },
      generation_config: { thinking_level: 'low' },
      store: false,
    });
    res.json(JSON.parse(interaction.output_text?.trim() || '{}'));
  } catch (err) {
    handleApiError(res, err);
  }
});

const server = http.createServer(app);

// WebSocket Bridge for Gemini Live Voice API (noServer so other upgrade paths like Vite HMR are untouched)
const wss = new WebSocketServer({ noServer: true });

server.on('upgrade', (req, socket, head) => {
  try {
    const pathname = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`).pathname;
    if (pathname === '/live') {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit('connection', ws, req);
      });
    }
  } catch {
    // ignore malformed upgrade URL
  }
});

wss.on('connection', (clientWs: WebSocket, req) => {
  if (!liveAi) {
    clientWs.send(
      JSON.stringify({
        error: 'GEMINI_UNAVAILABLE',
        message: 'المحادثة الصوتية المباشرة غير متاحة حاليًا. يمكنك استخدام وضع الدردشة النصية.',
      })
    );
    clientWs.close();
    return;
  }

  const reqUrl = new URL(req.url || '/live', `http://${req.headers.host || 'localhost'}`);
  const persona = reqUrl.searchParams.get('persona') || 'friendly';
  const voice = reqUrl.searchParams.get('voice') || 'Puck';
  const scenario = reqUrl.searchParams.get('scenario') || 'general';
  const allowedVoices = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);
  const safeVoice = allowedVoices.has(voice) ? voice : 'Puck';

  const systemInstruction = `أنت معلم لغة إنجليزية ودود تتحدث مع طالب عربي.
الشخصية: ${persona}. السيناريو: ${scenario}.
1. تحدث بإنجليزية واضحة وبسيطة، واشرح بالعربية عند الحاجة.
2. صحح الأخطاء بلطف فورًا.
3. شجع الطالب واستخدم أمثلة من الحياة اليومية.
4. إذا قاطعك الطالب، توقف واستمع فورًا.
5. حافظ على الإجابات قصيرة وتفاعلية.`;

  let closed = false;
  const sessionPromise = liveAi.live.connect({
    model: 'gemini-4-live',
    config: {
      responseModalities: [Modality.AUDIO],
      inputAudioTranscription: {},
      outputAudioTranscription: {},
      speechConfig: {
        voiceConfig: { prebuiltVoiceConfig: { voiceName: safeVoice } },
      },
      systemInstruction,
    },
    callbacks: {
      onopen: () => {
        if (!closed && clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(JSON.stringify({ ready: true }));
        }
      },
      onmessage: (message: LiveServerMessage) => {
        if (closed || clientWs.readyState !== WebSocket.OPEN) return;
        const content = message.serverContent;
        if (content?.inputTranscription?.text) {
          clientWs.send(JSON.stringify({ inputTranscript: content.inputTranscription.text }));
        }
        if (content?.outputTranscription?.text) {
          clientWs.send(JSON.stringify({ outputTranscript: content.outputTranscription.text }));
        }
        for (const part of content?.modelTurn?.parts ?? []) {
          if (part.inlineData?.data) {
            clientWs.send(JSON.stringify({ audio: part.inlineData.data }));
          }
        }
        if (content?.interrupted) {
          clientWs.send(JSON.stringify({ interrupted: true }));
        }
      },
      onerror: (err) => {
        console.error('[Live API error]', err);
        if (!closed && clientWs.readyState === WebSocket.OPEN) {
          clientWs.send(
            JSON.stringify({
              error: 'LIVE_ERROR',
              message: 'حدث انقطاع في جلسة الصوت المباشر. يمكنك المحاولة مرة أخرى.',
            })
          );
        }
      },
      onclose: () => {
        if (!closed && clientWs.readyState === WebSocket.OPEN) {
          clientWs.close();
        }
      },
    },
  });

  sessionPromise.catch((err) => {
    console.error('[Live API connect failed]', err);
    if (!closed && clientWs.readyState === WebSocket.OPEN) {
      clientWs.send(
        JSON.stringify({
          error: 'LIVE_CONNECT_FAILED',
          message: 'تعذر الاتصال بالمعلم الصوتي المباشر حاليًا.',
        })
      );
      clientWs.close();
    }
  });

  clientWs.on('message', (raw) => {
    if (closed) return;
    try {
      const msg = JSON.parse(raw.toString());
      sessionPromise.then((session) => {
        if (closed) return;
        if (msg.audio) {
          session.sendRealtimeInput({
            audio: { data: msg.audio, mimeType: 'audio/pcm;rate=16000' },
          });
        } else if (msg.text) {
          session.sendRealtimeInput({ text: String(msg.text) });
        }
      });
    } catch {
      // ignore malformed frame
    }
  });

  clientWs.on('close', () => {
    closed = true;
    sessionPromise
      .then((session) => {
        session.close();
      })
      .catch(() => {});
  });
});

async function start() {
  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const hmrEnabled = process.env.DISABLE_HMR !== 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrEnabled ? { server } : false,
        ws: hmrEnabled ? undefined : false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        res.status(404).send('Build not found');
      }
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT} (AI enabled: ${hasKey})`);
  });
}

start();
