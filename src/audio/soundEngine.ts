let audioCtx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    audioCtx = new AudioCtor();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  endFreq: number,
  duration: number,
  type: OscillatorType,
  gainPeak: number,
  delay = 0
) {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== freq) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playGameSound(
  event: 'horn' | 'clash' | 'thud' | 'card' | 'ragnarok' | 'quest' | 'victory'
) {
  try {
    switch (event) {
      case 'horn':
        playTone(110, 108, 0.85, 'sawtooth', 0.055);
        playTone(165, 162, 0.9, 'triangle', 0.04, 0.05);
        break;
      case 'clash':
        playTone(620, 180, 0.22, 'square', 0.05);
        playTone(980, 290, 0.28, 'sawtooth', 0.035, 0.02);
        playTone(130, 55, 0.35, 'triangle', 0.08);
        break;
      case 'thud':
        playTone(145, 52, 0.14, 'triangle', 0.09);
        break;
      case 'card':
        playTone(420, 680, 0.09, 'sine', 0.035);
        break;
      case 'ragnarok':
        playTone(82, 34, 1.15, 'sawtooth', 0.08);
        playTone(58, 28, 1.3, 'triangle', 0.09, 0.08);
        break;
      case 'quest':
        playTone(293.66, 293.66, 0.22, 'triangle', 0.055);
        playTone(440, 440, 0.32, 'triangle', 0.05, 0.11);
        playTone(587.33, 587.33, 0.48, 'triangle', 0.045, 0.22);
        break;
      case 'victory':
        playTone(220, 220, 0.45, 'sawtooth', 0.04);
        playTone(277.18, 277.18, 0.5, 'triangle', 0.05, 0.12);
        playTone(329.63, 329.63, 0.6, 'triangle', 0.05, 0.24);
        playTone(440, 440, 0.9, 'triangle', 0.055, 0.36);
        break;
    }
  } catch {
    // Ignore Web Audio autoplay blocks
  }
}
