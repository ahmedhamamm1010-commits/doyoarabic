import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Send, PhoneOff, Briefcase, Loader2, Volume2, MessageSquare } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { DuoMascot } from '@/src/components/mascot/DuoMascot';
import { careerReviewApi, playEnglishSpeech, tutorChatApi } from '@/src/lib/gemini/client';
import { useUserStore } from '@/src/stores/userStore';
import type { TutorPersona } from '@/src/types';

function floatTo16BitPcmBase64(input: Float32Array): string {
  const buffer = new ArrayBuffer(input.length * 2);
  const view = new DataView(buffer);
  for (let i = 0; i < input.length; i++) {
    const s = Math.max(-1, Math.min(1, input[i]));
    view.setInt16(i * 2, s < 0 ? s * 0x8000 : s * 0x7fff, true);
  }
  const bytes = new Uint8Array(buffer);
  let bin = '';
  for (let i = 0; i < bytes.byteLength; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin);
}

function decodePcm24ToBuffer(ctx: AudioContext, base64: string): AudioBuffer {
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const int16 = new Int16Array(bytes.buffer);
  const audioBuffer = ctx.createBuffer(1, int16.length, 24000);
  const ch = audioBuffer.getChannelData(0);
  for (let i = 0; i < int16.length; i++) ch[i] = int16[i] / 0x8000;
  return audioBuffer;
}

const SCENARIOS = [
  { id: 'general', label: 'محادثة يومية' },
  { id: 'interview', label: 'مقابلة عمل' },
  { id: 'phone', label: 'مكالمة هاتفية' },
  { id: 'travel', label: 'مطار وفندق' },
  { id: 'medical', label: 'عيادة طبية' },
];

const PERSONAS: Array<{ id: TutorPersona; label: string }> = [
  { id: 'friendly', label: 'ودود' },
  { id: 'strict', label: 'دقيق' },
  { id: 'british', label: 'بريطاني' },
  { id: 'kids', label: 'للأطفال' },
];

export const TutorScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { settings, setPersona } = useUserStore();
  const [tab, setTab] = useState<'voice' | 'chat' | 'career'>('voice');
  const [scenario, setScenario] = useState('general');

  // Live Voice state
  const [liveState, setLiveState] = useState<'idle' | 'connecting' | 'connected'>('idle');
  const [liveError, setLiveError] = useState('');
  const [transcript, setTranscript] = useState<Array<{ role: 'user' | 'tutor'; text: string }>>([]);
  const [levelBars, setLevelBars] = useState<number[]>(Array(18).fill(8));

  const wsRef = useRef<WebSocket | null>(null);
  const inCtxRef = useRef<AudioContext | null>(null);
  const outCtxRef = useRef<AudioContext | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const nextStartTimeRef = useRef(0);
  const playingSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  // Text Chat state
  const [chatMsgs, setChatMsgs] = useState<Array<{ role: 'user' | 'assistant'; text: string }>>([
    { role: 'assistant', text: 'Hello! I am your English tutor. Tell me briefly about your day! (مرحبًا! أخبرني باختصار عن يومك)' },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatBusy, setChatBusy] = useState(false);

  // Career Review state
  const [careerMode, setCareerMode] = useState<'email' | 'cv' | 'linkedin'>('email');
  const [careerText, setCareerText] = useState('');
  const [careerBusy, setCareerBusy] = useState(false);
  const [careerRes, setCareerRes] = useState<{ improvedText: string; score: number; tipsAr: string[] } | null>(null);

  const stopPlayback = () => {
    for (const s of playingSourcesRef.current) {
      try {
        s.stop();
      } catch {
        // ignore
      }
    }
    playingSourcesRef.current = [];
    nextStartTimeRef.current = outCtxRef.current?.currentTime ?? 0;
  };

  const disconnectLive = () => {
    wsRef.current?.close();
    wsRef.current = null;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    inCtxRef.current?.close().catch(() => {});
    inCtxRef.current = null;
    stopPlayback();
    outCtxRef.current?.close().catch(() => {});
    outCtxRef.current = null;
    setLiveState('idle');
    setLevelBars(Array(18).fill(8));
  };

  useEffect(() => () => disconnectLive(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const connectLive = async () => {
    setLiveError('');
    setLiveState('connecting');
    try {
      const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
      const ws = new WebSocket(
        `${proto}://${window.location.host}/live?persona=${settings.tutorPersona}&scenario=${scenario}&voice=Zephyr`
      );
      wsRef.current = ws;

      const outCtx = new AudioContext({ sampleRate: 24000 });
      outCtxRef.current = outCtx;
      nextStartTimeRef.current = outCtx.currentTime;

      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const inCtx = new AudioContext({ sampleRate: 16000 });
      inCtxRef.current = inCtx;
      const source = inCtx.createMediaStreamSource(stream);
      const processor = inCtx.createScriptProcessor(4096, 1, 1);
      source.connect(processor);
      processor.connect(inCtx.destination);

      processor.onaudioprocess = (e) => {
        const data = e.inputBuffer.getChannelData(0);
        // visual bar feedback
        let sum = 0;
        for (let i = 0; i < data.length; i += 8) sum += Math.abs(data[i]);
        const amp = Math.min(1, (sum / (data.length / 8)) * 8);
        setLevelBars((prev) => [...prev.slice(1), Math.max(8, Math.round(amp * 48))]);
        if (ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ audio: floatTo16BitPcmBase64(data) }));
        }
      };

      ws.onmessage = (evt) => {
        try {
          const msg = JSON.parse(evt.data);
          if (msg.ready) {
            setLiveState('connected');
          }
          if (msg.error) {
            setLiveError(msg.message || 'تعذر تشغيل الجلسة الصوتية. يمكنك استخدام الدردشة النصية.');
            disconnectLive();
          }
          if (msg.interrupted) {
            stopPlayback();
          }
          if (msg.inputTranscript) {
            setTranscript((t) => [...t.slice(-14), { role: 'user', text: msg.inputTranscript }]);
          }
          if (msg.outputTranscript) {
            setTranscript((t) => [...t.slice(-14), { role: 'tutor', text: msg.outputTranscript }]);
          }
          if (msg.audio && outCtxRef.current) {
            const buf = decodePcm24ToBuffer(outCtxRef.current, msg.audio);
            const node = outCtxRef.current.createBufferSource();
            node.buffer = buf;
            node.connect(outCtxRef.current.destination);
            const start = Math.max(outCtxRef.current.currentTime, nextStartTimeRef.current);
            node.start(start);
            nextStartTimeRef.current = start + buf.duration;
            playingSourcesRef.current.push(node);
            node.onended = () => {
              playingSourcesRef.current = playingSourcesRef.current.filter((n) => n !== node);
            };
          }
        } catch {
          // ignore
        }
      };

      ws.onerror = () => {
        setLiveError('انقطع اتصال الصوت المباشر. يمكنك التبديل فورًا للدردشة النصية.');
        disconnectLive();
      };
      ws.onclose = () => {
        setLiveState((s) => (s === 'connecting' ? 'idle' : s));
      };
    } catch {
      setLiveError('يرجى السماح بالوصول إلى الميكروفون أو التبديل لوضع الدردشة النصية.');
      disconnectLive();
    }
  };

  const sendChat = async () => {
    if (!chatInput.trim() || chatBusy) return;
    const userText = chatInput.trim();
    const next = [...chatMsgs, { role: 'user' as const, text: userText }];
    setChatMsgs(next);
    setChatInput('');
    setChatBusy(true);
    try {
      const reply = await tutorChatApi(next, settings.tutorPersona, scenario);
      setChatMsgs([...next, { role: 'assistant', text: reply }]);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر الاتصال بالمعلم.', 'error');
    } finally {
      setChatBusy(false);
    }
  };

  const submitCareer = async () => {
    if (careerText.trim().length < 15) return;
    setCareerBusy(true);
    try {
      const res = await careerReviewApi(careerText, careerMode);
      setCareerRes(res);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر مراجعة النص.', 'error');
    } finally {
      setCareerBusy(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">المعلم الذكي والمحادثة الحرة</h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#98AEB9]">اختر السيناريو والشخصية وتدرّب على التحدث أو كتابة البريد المهني</p>
        </div>
        <div className="flex gap-1.5 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1 dark:border-[#37464F] dark:bg-[#1A2B32]">
          {[
            { id: 'voice', label: 'صوت مباشر', icon: Mic },
            { id: 'chat', label: 'دردشة نصية', icon: MessageSquare },
            { id: 'career', label: 'مهارات العمل', icon: Briefcase },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id as 'voice' | 'chat' | 'career')}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer whitespace-nowrap ${
                  tab === item.id
                    ? 'bg-white text-[#1899D6] border border-[#E5E5E5] dark:bg-[#131F24] dark:text-[#58C4FF] dark:border-[#37464F]'
                    : 'text-[#777777] dark:text-[#98AEB9]'
                }`}
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Persona & Scenario */}
      <div className="grid gap-3 sm:grid-cols-2">
        <Card padding="sm" className="space-y-2">
          <p className="text-xs font-extrabold text-[#777777] dark:text-[#98AEB9]">شخصية المعلم</p>
          <div className="flex flex-wrap gap-2">
            {PERSONAS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setPersona(p.id)}
                className={`btn-3d px-3 py-1.5 text-xs font-extrabold ${
                  settings.tutorPersona === p.id
                    ? 'border-[#1899D6] bg-[#1CB0F6] text-white'
                    : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#131F24] dark:text-[#F1F7FB]'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </Card>
        <Card padding="sm" className="space-y-2">
          <p className="text-xs font-extrabold text-[#777777] dark:text-[#98AEB9]">سيناريو التدريب</p>
          <div className="flex flex-wrap gap-2">
            {SCENARIOS.map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => setScenario(sc.id)}
                className={`btn-3d px-3 py-1.5 text-xs font-extrabold ${
                  scenario === sc.id
                    ? 'border-[#58A700] bg-[#58CC02] text-white'
                    : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#131F24] dark:text-[#F1F7FB]'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </Card>
      </div>

      {tab === 'voice' && (
        <Card className="flex flex-col items-center gap-5 py-8 text-center">
          <DuoMascot mood={liveState === 'connected' ? 'happy' : 'idle'} size={108} />
          <div className="flex h-16 items-end justify-center gap-1.5">
            {levelBars.map((h, i) => (
              <div
                key={i}
                className="w-2 rounded-full transition-all duration-75"
                style={{
                  height: `${h}px`,
                  backgroundColor: liveState === 'connected' ? '#58CC02' : '#E5E5E5',
                }}
              />
            ))}
          </div>

          <p className="max-w-md text-sm font-bold text-[#777777] dark:text-[#98AEB9]">
            {liveState === 'connected'
              ? 'أنت الآن في مكالمة مباشرة! تحدث بالإنجليزية، ويمكنك مقاطعة المعلم في أي لحظة.'
              : liveState === 'connecting'
                ? 'جاري تجهيز الاتصال الصوتي المباشر...'
                : 'ابدأ جلسة صوتية تفاعلية مع معلم يتحدث الإنجليزية ويشرح بالعربية عند الحاجة.'}
          </p>

          {liveError && (
            <div className="max-w-md rounded-xl border-2 border-[#FFC800] bg-[#FFF8D6] px-4 py-3 text-xs font-bold text-[#7D5E00] dark:bg-[#3A3012] dark:text-[#FFD966]">
              {liveError}
            </div>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            {liveState === 'connected' ? (
              <Button3D variant="danger" size="lg" onClick={disconnectLive}>
                <PhoneOff className="h-5 w-5" />
                إنهاء المكالمة
              </Button3D>
            ) : (
              <Button3D variant="primary" size="lg" onClick={connectLive} disabled={liveState === 'connecting'}>
                {liveState === 'connecting' ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mic className="h-5 w-5" />}
                ابدأ المحادثة الصوتية
              </Button3D>
            )}
            <Button3D variant="secondary" size="lg" onClick={() => setTab('chat')}>
              <MicOff className="h-5 w-5" />
              الوضع النصي
            </Button3D>
          </div>

          {transcript.length > 0 && (
            <div className="w-full max-w-xl space-y-2 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 text-right dark:border-[#37464F] dark:bg-[#131F24]">
              <p className="text-xs font-black text-[#777777] dark:text-[#98AEB9]">النص المباشر</p>
              {transcript.map((item, idx) => (
                <div key={idx} className={`text-sm font-bold ${item.role === 'user' ? 'text-[#1899D6] dark:text-[#58C4FF]' : 'text-[#3C3C3C] dark:text-[#F1F7FB]'}`}>
                  <span>{item.role === 'user' ? 'أنت: ' : 'المعلم: '}</span>
                  <span>{item.text}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}

      {tab === 'chat' && (
        <Card className="space-y-4">
          <div className="max-h-[420px] space-y-3 overflow-y-auto px-1">
            {chatMsgs.map((m, i) => (
              <div
                key={i}
                className={`flex items-start gap-2.5 ${m.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`max-w-[82%] rounded-2xl border-2 px-4 py-3 text-sm font-bold leading-7 ${
                    m.role === 'user'
                      ? 'border-[#1899D6] bg-[#DDF4FF] text-[#0E587D] dark:bg-[#12384D] dark:text-[#9BE2FF]'
                      : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]'
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                  {m.role === 'assistant' && (
                    <button
                      type="button"
                      onClick={() => playEnglishSpeech(m.text.replace(/\(.*?\)/g, ''), { accent: settings.accent })}
                      className="mt-1.5 inline-flex items-center gap-1 text-xs font-extrabold text-[#1CB0F6] cursor-pointer"
                    >
                      <Volume2 className="h-3.5 w-3.5" />
                      استمع
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && sendChat()}
              placeholder="اكتب ردك بالإنجليزية أو بالعربية..."
              className="flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89] dark:focus:bg-[#1A2B32]"
            />
            <Button3D variant="accent" onClick={sendChat} disabled={chatBusy || !chatInput.trim()}>
              {chatBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              إرسال
            </Button3D>
          </div>
        </Card>
      )}

      {tab === 'career' && (
        <Card className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {[
              { id: 'email', label: 'محاكي الإيميل المهني' },
              { id: 'cv', label: 'مراجعة السيرة الذاتية' },
              { id: 'linkedin', label: 'تحسين ملف LinkedIn' },
            ].map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCareerMode(m.id as 'email' | 'cv' | 'linkedin')}
                className={`btn-3d px-4 py-2 text-xs font-extrabold ${
                  careerMode === m.id
                    ? 'border-[#A55EDB] bg-[#CE82FF] text-white'
                    : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:border-b-[#24323A] dark:bg-[#131F24] dark:text-[#F1F7FB]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <textarea
            dir="ltr"
            rows={5}
            value={careerText}
            onChange={(e) => setCareerText(e.target.value)}
            placeholder="Write your email, CV summary, or LinkedIn bio in English..."
            className="font-en w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 text-sm font-bold text-[#3C3C3C] focus:border-[#CE82FF] focus:bg-white focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB] dark:placeholder:text-[#667D89] dark:focus:bg-[#1A2B32]"
          />

          <Button3D variant="premium" onClick={submitCareer} disabled={careerBusy || careerText.trim().length < 15}>
            {careerBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Briefcase className="h-4 w-4" />}
            مراجعة وتحسين النص
          </Button3D>

          {careerRes && (
            <div className="space-y-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#37464F] dark:bg-[#131F24]">
              <div className="flex items-center justify-between">
                <h3 className="font-black text-[#3C3C3C] dark:text-[#F1F7FB]">النسخة الاحترافية المقترحة</h3>
                <span className="tabular-nums text-lg font-black text-[#58A700] dark:text-[#7CE02B]">{careerRes.score}/100</span>
              </div>
              <p className="font-en whitespace-pre-line rounded-xl bg-white p-3 text-sm font-bold text-[#3C3C3C] dark:bg-[#1A2B32] dark:text-[#F1F7FB]">
                {careerRes.improvedText}
              </p>
              <ul className="list-disc space-y-1 pr-5 text-xs font-bold text-[#555555] dark:text-[#BFD1DA]">
                {careerRes.tipsAr.map((t, i) => (
                  <li key={i}>{t}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}
    </div>
  );
};
