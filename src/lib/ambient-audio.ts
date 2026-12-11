/**
 * Optional generative ambience for The Everdream — no audio files, no
 * copyrighted music. A slow pad of detuned oscillators drifting
 * through pastel chords, filtered noise like distant wind through
 * marble, and a soft chime when a discovery opens. Created only on a
 * user gesture (Enter / sound toggle), respecting autoplay rules.
 */

let context: AudioContext | null = null;
let master: GainNode | null = null;
let padNodes: OscillatorNode[] = [];

// Slow dream chords (Hz): Cmaj9 → Am9 → Fmaj9 → Gadd9
const CHORDS: readonly (readonly number[])[] = [
  [130.81, 196.0, 246.94, 293.66, 329.63],
  [110.0, 164.81, 220.0, 246.94, 329.63],
  [87.31, 130.81, 174.61, 220.0, 329.63],
  [98.0, 146.83, 196.0, 293.66, 392.0],
];
let chordIndex = 0;

function playChord() {
  if (!context || !master) return;
  const now = context.currentTime;
  // Fade the previous pad out as the next fades in.
  for (const node of padNodes) {
    try {
      node.stop(now + 6);
    } catch {
      // already stopped
    }
  }
  padNodes = [];
  const chord = CHORDS[chordIndex % CHORDS.length];
  chordIndex += 1;
  for (const frequency of chord) {
    for (const detune of [-4, 4]) {
      const oscillator = context.createOscillator();
      oscillator.type = "sine";
      oscillator.frequency.value = frequency;
      oscillator.detune.value = detune;
      const gain = context.createGain();
      gain.gain.setValueAtTime(0, now);
      gain.gain.linearRampToValueAtTime(0.016, now + 5);
      gain.gain.linearRampToValueAtTime(0.012, now + 11);
      gain.gain.linearRampToValueAtTime(0, now + 16);
      oscillator.connect(gain).connect(master);
      oscillator.start(now);
      oscillator.stop(now + 16.5);
      padNodes.push(oscillator);
    }
  }
}

function startWind() {
  if (!context || !master) return;
  const length = context.sampleRate * 4;
  const buffer = context.createBuffer(1, length, context.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < length; i += 1) {
    // Pinkish noise: integrate white noise gently.
    const white = Math.random() * 2 - 1;
    last = last * 0.98 + white * 0.02;
    data[i] = last * 3.2;
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = 420;
  filter.Q.value = 0.6;
  const gain = context.createGain();
  gain.gain.value = 0.05;
  const lfo = context.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = context.createGain();
  lfoGain.gain.value = 160;
  lfo.connect(lfoGain).connect(filter.frequency);
  source.connect(filter).connect(gain).connect(master);
  source.start();
  lfo.start();
}

export async function startAmbience(): Promise<void> {
  if (!context) {
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtor) return;
    context = new AudioCtor();
    master = context.createGain();
    master.gain.value = 0;
    const compressor = context.createDynamicsCompressor();
    master.connect(compressor).connect(context.destination);
    startWind();
    playChord();
    window.setInterval(playChord, 12000);
  }
  await context.resume();
  if (master) {
    master.gain.cancelScheduledValues(context.currentTime);
    master.gain.linearRampToValueAtTime(0.9, context.currentTime + 2.5);
  }
}

export function stopAmbience(): void {
  if (!context || !master) return;
  master.gain.cancelScheduledValues(context.currentTime);
  master.gain.linearRampToValueAtTime(0, context.currentTime + 1.2);
  window.setTimeout(() => void context?.suspend(), 1400);
}

/** Soft glass chime when a discovery opens. */
export function playDiscoveryChime(): void {
  if (!context || !master || context.state !== "running") return;
  const now = context.currentTime;
  for (const [frequency, delay, level] of [
    [880, 0, 0.05],
    [1318.5, 0.12, 0.035],
    [1760, 0.24, 0.02],
  ] as const) {
    const oscillator = context.createOscillator();
    oscillator.type = "sine";
    oscillator.frequency.value = frequency;
    const gain = context.createGain();
    gain.gain.setValueAtTime(0, now + delay);
    gain.gain.linearRampToValueAtTime(level, now + delay + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 1.6);
    oscillator.connect(gain).connect(master);
    oscillator.start(now + delay);
    oscillator.stop(now + delay + 1.7);
  }
}
