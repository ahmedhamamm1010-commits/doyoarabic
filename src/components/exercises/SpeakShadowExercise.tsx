import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Volume2, Turtle, Waves, Loader2 } from 'lucide-react';
import { Button3D } from '@/src/components/ui/Button3D';
import { evaluateSpeechApi, playEnglishSpeech } from '@/src/lib/gemini/client';
import { similarityPercent } from '@/src/lib/utils/normalize';
import { useUserStore } from '@/src/stores/userStore';
import type { SpeechEvaluation } from '@/src/types';

interface SpeakShadowProps {
  targetText: string;
  transliteration?: string;
  isShadowing?: boolean;
  disabled: boolean;
  onResult: (value: string, evalData?: SpeechEvaluation) => void;
}

export const SpeakShadowExercise: React.FC<SpeakShadowProps> = ({
  targetText,
  transliteration,
  isShadowing,
  disabled,
  onResult,
}) => {
  const accent = useUserStore((s) => s.settings.accent);
  const showTranslit = useUserStore((s) => s.settings.showTransliteration);
  const whisperMode = useUserStore((s) => s.settings.whisperMode);

  const [listening, setListening] = useState(false);
  const [evaluating, setEvaluating] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [evalRes, setEvalRes] = useState<SpeechEvaluation | null>(null);
  const [waveBars, setWaveBars] = useState<number[]>(Array(16).fill(12));
  const [playing, setPlaying] = useState(false);
  const [micError, setMicError] = useState('');
  const [manualText, setManualText] = useState('');

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      cancelAnimationFrame(rafRef.current);
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
      }
    };
  }, []);

  const handlePlay = async (speed: 'normal' | 'slow' | 'ultra_slow') => {
    setPlaying(true);
    await playEnglishSpeech(targetText, { speed, accent });
    setPlaying(false);
  };

  const evaluateWithFallback = async (heard: string, audioBase64?: string, mimeType?: string) => {
    setEvaluating(true);
    setMicError('');
    try {
      const result = await evaluateSpeechApi({
        targetText,
        audioBase64,
        mimeType,
        transcriptHint: heard,
      });
      setEvalRes(result);
      setTranscript(result.transcript || heard);
      onResult(result.passed ? targetText : (result.transcript || heard || '—'), result);
    } catch {
      // Offline / no AI fallback using local Levenshtein similarity
      const pct = similarityPercent(heard, targetText);
      const passed = pct >= (whisperMode ? 55 : 68);
      const localEval: SpeechEvaluation = {
        transcript: heard,
        score: pct,
        passed,
        feedbackAr: passed
          ? `نطق رائع! نسبة التطابق ${pct}% (تقييم محلي).`
          : `نسبة التطابق ${pct}%. حاول الاستماع مرة أخرى ببطء وإعادة النطق.`,
        phonemes: [],
      };
      setEvalRes(localEval);
      onResult(passed ? targetText : heard || '—', localEval);
    } finally {
      setEvaluating(false);
    }
  };

  const startRecording = async () => {
    setMicError('');
    setTranscript('');
    setEvalRes(null);

    // Try Web Speech API simultaneously for instant transcript
    const SpeechRec =
      (window as unknown as { SpeechRecognition?: new () => any; webkitSpeechRecognition?: new () => any })
        .SpeechRecognition ||
      (window as unknown as { webkitSpeechRecognition?: new () => any }).webkitSpeechRecognition;

    let capturedSpeech = '';
    let recInstance: any = null;
    if (SpeechRec) {
      try {
        recInstance = new SpeechRec();
        recInstance.lang = accent;
        recInstance.interimResults = false;
        recInstance.maxAlternatives = 1;
        recInstance.onresult = (e: any) => {
          capturedSpeech = e.results?.[0]?.[0]?.transcript || '';
          setTranscript(capturedSpeech);
        };
        recInstance.start();
      } catch {
        // Ignore if unavailable
      }
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      mediaRecorderRef.current = mr;
      chunksRef.current = [];
      setListening(true);

      // Animated audio level bars
      const actx = new AudioContext();
      const src = actx.createMediaStreamSource(stream);
      const analyser = actx.createAnalyser();
      analyser.fftSize = 32;
      src.connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);

      const draw = () => {
        analyser.getByteFrequencyData(data);
        setWaveBars(Array.from(data.slice(0, 16)).map((v) => Math.max(10, Math.round((v / 255) * 44))));
        rafRef.current = requestAnimationFrame(draw);
      };
      draw();

      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mr.onstop = async () => {
        cancelAnimationFrame(rafRef.current);
        stream.getTracks().forEach((t) => t.stop());
        actx.close().catch(() => {});
        setListening(false);
        setWaveBars(Array(16).fill(10));
        if (recInstance) {
          try {
            recInstance.stop();
          } catch {
            // ignore
          }
        }
        const blob = new Blob(chunksRef.current, { type: mr.mimeType || 'audio/webm' });
        const reader = new FileReader();
        reader.onloadend = () => {
          const base64 = String(reader.result || '').split(',')[1] || '';
          setTimeout(() => {
            evaluateWithFallback(capturedSpeech, base64, blob.type);
          }, 250);
        };
        reader.readAsDataURL(blob);
      };

      mr.start();
    } catch {
      setListening(false);
      setMicError('لم يتم منح إذن الميكروفون أو غير متاح هنا. يمكنك كتابة الجملة كتمرين بديل.');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
  };

  return (
    <div className="space-y-5">
      <div className="card-duo flex flex-col items-center gap-4 bg-[#F7F7F7] p-6 text-center dark:bg-[#1F3139]">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button3D variant="accent" size="sm" onClick={() => handlePlay('normal')} disabled={playing}>
            <Volume2 className="h-4 w-4" />
            استمع
          </Button3D>
          <Button3D variant="secondary" size="sm" onClick={() => handlePlay('slow')} disabled={playing}>
            <Turtle className="h-4 w-4" />
            بطيء 0.75x
          </Button3D>
          {isShadowing && (
            <Button3D variant="secondary" size="sm" onClick={() => handlePlay('ultra_slow')} disabled={playing}>
              <Waves className="h-4 w-4" />
              0.5x
            </Button3D>
          )}
        </div>

        <p className="font-en text-2xl font-black text-[#3C3C3C] sm:text-3xl dark:text-[#F1F7FB]">{targetText}</p>
        {showTranslit && transliteration && (
          <p className="text-sm font-bold text-[#1899D6] dark:text-[#58C4FF]">النطق التقريبي: {transliteration}</p>
        )}
        {whisperMode && (
          <p className="text-xs font-bold text-[#777777] dark:text-[#98AEB9]">وضع الهمس مفعّل — تسامح أكبر مع الصوت الهادئ</p>
        )}
      </div>

      {/* Waveform */}
      <div className="flex h-14 items-end justify-center gap-1.5 rounded-2xl border-2 border-[#E5E5E5] bg-white px-4 py-2 dark:border-[#37464F] dark:bg-[#1A2B32]">
        {waveBars.map((h, i) => (
          <div
            key={i}
            className="w-2 rounded-full transition-all duration-75"
            style={{
              height: listening ? `${h}px` : '10px',
              backgroundColor: listening ? '#1CB0F6' : '#E5E5E5',
            }}
          />
        ))}
      </div>

      <div className="flex flex-col items-center gap-3">
        <Button3D
          variant={listening ? 'danger' : 'accent'}
          size="lg"
          disabled={disabled || evaluating}
          onClick={listening ? stopRecording : startRecording}
          className="min-w-[220px]"
        >
          {evaluating ? (
            <>
              <Loader2 className="h-5 w-5 animate-spin" />
              جاري تقييم نطقك...
            </>
          ) : listening ? (
            <>
              <MicOff className="h-5 w-5" />
              إيقاف والتقييم
            </>
          ) : (
            <>
              <Mic className="h-5 w-5" />
              {isShadowing ? 'اضغط وكرر الجملة' : 'اضغط للتحدث'}
            </>
          )}
        </Button3D>

        {micError && (
          <div className="w-full space-y-2 rounded-xl border-2 border-[#FFC800] bg-[#FFF8D6] p-3 text-center dark:bg-[#3A3012]">
            <p className="text-xs font-bold text-[#8A6800] dark:text-[#FFD966]">{micError}</p>
            <input
              type="text"
              dir="ltr"
              value={manualText}
              disabled={disabled}
              onChange={(e) => {
                setManualText(e.target.value);
                onResult(e.target.value);
              }}
              placeholder="اكتب الجملة بالإنجليزية هنا..."
              className="font-en w-full rounded-xl border-2 border-[#E5E5E5] bg-white px-3 py-2 text-base font-bold text-[#3C3C3C] focus:border-[#1CB0F6] focus:outline-none dark:border-[#37464F] dark:bg-[#131F24] dark:text-[#F1F7FB]"
            />
          </div>
        )}
      </div>

      {(transcript || evalRes) && (
        <div className="rounded-2xl border-2 border-[#E5E5E5] bg-[#F7F7F7] p-4 space-y-3 dark:border-[#37464F] dark:bg-[#1A2B32]">
          {transcript && (
            <div className="text-sm">
              <span className="font-bold text-[#777777] dark:text-[#98AEB9]">ما تم سماعه: </span>
              <span className="font-en font-extrabold text-[#3C3C3C] dark:text-[#F1F7FB]">{transcript}</span>
            </div>
          )}
          {evalRes && (
            <>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold text-[#3C3C3C] dark:text-[#F1F7FB]">{evalRes.feedbackAr}</span>
                <span className="tabular-nums text-lg font-black text-[#1899D6] dark:text-[#58C4FF]">{evalRes.score}%</span>
              </div>
              {evalRes.phonemes && evalRes.phonemes.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {evalRes.phonemes.map((ph, idx) => (
                    <div
                      key={idx}
                      className={`rounded-xl border-2 px-3 py-1.5 text-xs font-bold ${
                        ph.status === 'good'
                          ? 'border-[#58A700] bg-[#D7FFB8] text-[#3B7600] dark:bg-[#1E3B16] dark:text-[#9CFF57]'
                          : ph.status === 'warn'
                            ? 'border-[#D9A700] bg-[#FFF5CC] text-[#7D5E00] dark:bg-[#3A3012] dark:text-[#FFD966]'
                            : 'border-[#D33131] bg-[#FFDFE0] text-[#A81E1E] dark:bg-[#3F1A1D] dark:text-[#FF9E9E]'
                      }`}
                    >
                      <span className="font-en font-black">{ph.symbol}</span> — {ph.tipAr}
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
};
