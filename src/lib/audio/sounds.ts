let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;
  if (!ctx) ctx = new AudioCtor();
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
  return ctx;
}

function playTone(freq: number, duration: number, startOffset = 0, type: OscillatorType = 'sine', peak = 0.22) {
  const ac = getCtx();
  if (!ac) return;
  const now = ac.currentTime + startOffset;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playClick() {
  playTone(640, 0.045, 0, 'triangle', 0.08);
}

export function playPop() {
  playTone(520, 0.06, 0, 'sine', 0.12);
}

export function playCorrect() {
  playTone(523.25, 0.16, 0, 'triangle', 0.24); // C5
  playTone(659.25, 0.26, 0.11, 'triangle', 0.26); // E5
}

export function playWrong() {
  playTone(220.0, 0.19, 0, 'sawtooth', 0.11); // A3
  playTone(185.0, 0.27, 0.13, 'sawtooth', 0.11); // F#3
}

export function playComplete() {
  playTone(523.25, 0.14, 0, 'triangle', 0.22); // C5
  playTone(659.25, 0.14, 0.12, 'triangle', 0.22); // E5
  playTone(783.99, 0.14, 0.24, 'triangle', 0.22); // G5
  playTone(1046.5, 0.36, 0.36, 'triangle', 0.25); // C6
}

export function playStreakMilestone() {
  playTone(440, 0.13, 0, 'triangle', 0.2);
  playTone(554.37, 0.13, 0.11, 'triangle', 0.22);
  playTone(659.25, 0.13, 0.22, 'triangle', 0.24);
  playTone(880, 0.4, 0.33, 'triangle', 0.26);
}
