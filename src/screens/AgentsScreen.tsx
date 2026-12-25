import React, { useState } from 'react';
import { Bot, PenTool, Send, Loader2, Volume2, Sparkles } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { Card } from '@/src/components/ui/Card';
import { AI_AGENTS, WRITING_MODES } from '@/src/lib/content/advancedContent';
import { agentChatApi, playEnglishSpeech, writingReviewApi } from '@/src/lib/gemini/client';
import { useLabStore } from '@/src/stores/labStore';
import { useUserStore } from '@/src/stores/userStore';

export const AgentsScreen: React.FC<{ onToast: (m: string, k?: 'success' | 'error' | 'info') => void }> = ({
  onToast,
}) => {
  const { settings, addXp } = useUserStore();
  const { writingHistory, addWritingRecord } = useLabStore();
  const [section, setSection] = useState<'agents' | 'writing'>('agents');

  // Agents state
  const [agentId, setAgentId] = useState(AI_AGENTS[0].id);
  const currentAgent = AI_AGENTS.find((a) => a.id === agentId) ?? AI_AGENTS[0];
  const [messages, setMessages] = useState<Array<{ role: 'user' | 'assistant'; text: string; score?: number; coachingAr?: string }>>([
    { role: 'assistant', text: currentAgent.opener },
  ]);
  const [input, setInput] = useState('');
  const [agentBusy, setAgentBusy] = useState(false);

  // Writing studio state
  const [wMode, setWMode] = useState(WRITING_MODES[0].id);
  const currentWMode = WRITING_MODES.find((m) => m.id === wMode) ?? WRITING_MODES[0];
  const [wText, setWText] = useState('');
  const [wBusy, setWBusy] = useState(false);
  const [wResult, setWResult] = useState<{ score: number; improvedText: string; summaryAr: string; tipsAr: string[] } | null>(null);

  const switchAgent = (id: string) => {
    const found = AI_AGENTS.find((a) => a.id === id) ?? AI_AGENTS[0];
    setAgentId(id);
    setMessages([{ role: 'assistant', text: found.opener }]);
  };

  const sendAgent = async () => {
    if (!input.trim() || agentBusy) return;
    const userMsg = input.trim();
    const next = [...messages, { role: 'user' as const, text: userMsg }];
    setMessages(next);
    setInput('');
    setAgentBusy(true);
    try {
      const res = await agentChatApi(agentId, next, settings.accent);
      setMessages([...next, { role: 'assistant', text: res.reply, score: res.score, coachingAr: res.coachingAr }]);
      addXp(10);
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر الاتصال بالشخصية الذكية.', 'error');
    } finally {
      setAgentBusy(false);
    }
  };

  const submitWriting = async () => {
    if (wText.trim().length < 15 || wBusy) return;
    setWBusy(true);
    try {
      const res = await writingReviewApi(currentWMode.label, wText);
      setWResult(res);
      addWritingRecord({
        id: `wr-${Date.now()}`,
        mode: currentWMode.label,
        text: wText,
        score: res.score,
        improvedText: res.improvedText,
        summaryAr: res.summaryAr,
        createdAt: new Date().toISOString().slice(0, 10),
      });
      addXp(20);
      onToast(`تم تقييم كتابتك: ${res.score}/100 (+20 XP)`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'تعذر مراجعة النص حاليًا.', 'error');
    } finally {
      setWBusy(false);
    }
  };

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black text-[#3C3C3C] dark:text-[#F1F7FB]">
            وكلاء الذكاء الاصطناعي واستوديو الكتابة
          </h1>
          <p className="text-sm font-bold text-[#777777] dark:text-[#98AEB9]">
            الميزات #13–#24 (12 شخصية محاورة) و #51–#60 (10 استوديوهات كتابة مصححة)
          </p>
        </div>
        <div className="flex gap-1.5 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-1 dark:border-[#37464F] dark:bg-[#1A2B32]">
          <button
            type="button"
            onClick={() => setSection('agents')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
              section === 'agents' ? 'bg-white text-[#1899D6] border border-[#E5E5E5] dark:bg-[#131F24] dark:border-[#37464F]' : 'text-[#777777] dark:text-[#98AEB9]'
            }`}
          >
            <Bot className="h-4 w-4" />
            الشخصيات (12+)
          </button>
          <button
            type="button"
            onClick={() => setSection('writing')}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-extrabold cursor-pointer ${
              section === 'writing' ? 'bg-white text-[#A55EDB] border border-[#E5E5E5] dark:bg-[#131F24] dark:border-[#37464F]' : 'text-[#777777] dark:text-[#98AEB9]'
            }`}
          >
            <PenTool className="h-4 w-4" />
            استوديو الكتابة (10)
          </button>
        </div>
      </div>

      {section === 'agents' ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-2 max-h-[560px] overflow-y-auto pl-1">
            {AI_AGENTS.map((ag) => (
              <button
                key={ag.id}
                type="button"
                onClick={() => switchAgent(ag.id)}
                className={`w-full rounded-2xl border-2 p-3 text-right transition-colors cursor-pointer ${
                  agentId === ag.id
                    ? 'border-[#1CB0F6] bg-[#DDF4FF] text-[#0E587D] dark:bg-[#1C3A4A] dark:text-[#9CE0FF]'
                    : 'border-[#E5E5E5] bg-white text-[#3C3C3C] hover:bg-[#F7F7F7] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB]'
                }`}
              >
                <p className="text-sm font-black">{ag.name}</p>
                <p className="text-xs font-bold opacity-80">{ag.roleAr}</p>
              </button>
            ))}
          </div>

          <Card className="lg:col-span-8 flex flex-col gap-4">
            <div className="border-b-2 border-[#E5E5E5] pb-3 dark:border-[#37464F]">
              <h2 className="text-lg font-black">{currentAgent.name}</h2>
              <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">{currentAgent.roleAr}</p>
            </div>

            <div className="flex-1 space-y-3 max-h-[380px] overflow-y-auto px-1">
              {messages.map((m, idx) => (
                <div key={idx} className={`flex ${m.role === 'user' ? 'justify-start' : 'justify-end'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl border-2 p-3.5 text-sm font-bold ${
                      m.role === 'user'
                        ? 'border-[#1899D6] bg-[#DDF4FF] text-[#0E587D] dark:bg-[#163647] dark:text-[#A9E4FF]'
                        : 'border-[#E5E5E5] bg-[#F7F7F7] text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]'
                    }`}
                  >
                    <p className="font-en leading-7">{m.text}</p>
                    {m.role === 'assistant' && (
                      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => playEnglishSpeech(m.text, { accent: settings.accent })}
                          className="inline-flex items-center gap-1 text-xs font-extrabold text-[#1CB0F6] cursor-pointer"
                        >
                          <Volume2 className="h-3.5 w-3.5" />
                          استمع
                        </button>
                        {typeof m.score === 'number' && (
                          <span className="tabular-nums text-xs font-black text-[#58CC02]">تقييم: {m.score}/100</span>
                        )}
                      </div>
                    )}
                    {m.coachingAr && (
                      <p className="mt-2 rounded-xl bg-white/70 p-2 text-xs font-bold text-[#3C3C3C] dark:bg-[#1A2B32] dark:text-[#D5E6EF]">
                        ملاحظة المدرب: {m.coachingAr}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                dir="ltr"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && sendAgent()}
                placeholder="Write your reply in English..."
                className="font-en flex-1 rounded-xl border-2 border-[#E5E5E5] bg-[#F7F7F7] px-4 py-3 text-sm font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]"
              />
              <Button3D variant="accent" onClick={sendAgent} disabled={agentBusy || !input.trim()}>
                {agentBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                إرسال
              </Button3D>
            </div>
          </Card>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2">
            {WRITING_MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setWMode(m.id);
                  setWResult(null);
                }}
                className={`btn-3d px-3.5 py-2 text-xs font-extrabold ${
                  wMode === m.id
                    ? 'border-[#A55EDB] bg-[#CE82FF] text-white'
                    : 'border-2 border-[#E5E5E5] border-b-[#CFCFCF] bg-white text-[#3C3C3C] dark:border-[#37464F] dark:bg-[#1A2B32] dark:text-[#F1F7FB]'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <Card className="space-y-4">
            <h2 className="text-lg font-black">{currentWMode.label}</h2>
            <textarea
              dir="ltr"
              rows={6}
              value={wText}
              onChange={(e) => setWText(e.target.value)}
              placeholder={currentWMode.placeholder}
              className="font-en w-full rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 text-sm font-bold text-[#3C3C3C] focus:border-[#CE82FF] focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]"
            />
            <Button3D variant="premium" onClick={submitWriting} disabled={wBusy || wText.trim().length < 15}>
              {wBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              تحليل وتصحيح الكتابة
            </Button3D>

            {wResult && (
              <div className="space-y-3 rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 dark:border-[#37464F] dark:bg-[#131F24]">
                <div className="flex items-center justify-between">
                  <h3 className="font-black">النتيجة والتقييم</h3>
                  <span className="tabular-nums text-2xl font-black text-[#58CC02]">{wResult.score}/100</span>
                </div>
                <p className="text-sm font-bold text-[#777777] dark:text-[#98AEB9]">{wResult.summaryAr}</p>
                <p className="font-en whitespace-pre-line rounded-xl bg-white p-3 text-sm font-bold text-[#3C3C3C] dark:bg-[#1A2B32] dark:text-[#F1F7FB]">
                  {wResult.improvedText}
                </p>
                <ul className="list-disc space-y-1 pr-5 text-xs font-bold">
                  {wResult.tipsAr.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}
          </Card>

          {writingHistory.length > 0 && (
            <Card className="space-y-2">
              <h3 className="font-black">سجل كتاباتك المحفوظة محليًا ({writingHistory.length})</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {writingHistory.slice(0, 6).map((item) => (
                  <div key={item.id} className="rounded-xl bg-[#F7F7F7] p-3 text-xs font-bold dark:bg-[#131F24]">
                    <div className="flex justify-between">
                      <span>{item.mode}</span>
                      <span className="tabular-nums text-[#58CC02]">{item.score}/100</span>
                    </div>
                    <p className="font-en mt-1 line-clamp-2 opacity-80">{item.text}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};
