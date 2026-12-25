import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import { WebSocketServer, WebSocket } from 'ws';
import { GoogleGenAI, Modality, type LiveServerMessage } from '@google/genai';
import { app, getGeminiApiKey } from './api/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const apiKey = getGeminiApiKey();
const hasKey = Boolean(apiKey);

const liveAi = hasKey
  ? new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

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
    const hmrEnabled = process.env.ENABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: hmrEnabled ? { server } : false,
        ws: hmrEnabled ? undefined : false,
      },
      appType: 'spa',
    });
    if (!hmrEnabled) {
      // Vite 8 client unconditionally opens a WebSocket to port 24678 even with
      // hmr:false / ws:false. Disable the socket connect here while preserving
      // all style/context exports so dev mode runs cleanly with zero WS errors.
      app.get('/@vite/client', async (_req, res, next) => {
        try {
          const result = await vite.transformRequest('/@vite/client');
          if (!result) return next();
          const patched = result.code
            .replace(
              'transport.connect(createHMRHandler(handleMessage));',
              '/* HMR WebSocket disabled */'
            )
            .replace(
              'else throw new SendBeforeConnectError("send was called before connect");',
              'else return;'
            )
            .replace(
              'else throw new SendBeforeConnectError("invoke was called before connect");',
              'else return;'
            )
            .replace('ws.send(JSON.stringify(data));', 'ws?.send(JSON.stringify(data));');
          res
            .setHeader('Cache-Control', 'no-cache')
            .type('application/javascript')
            .send(patched);
        } catch (err) {
          next(err);
        }
      });
    }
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
