/**
 * Studio-warm Web Audio API wooden marimba & glockenspiel synthesizer
 * + reliable Bahasa Indonesia Web Speech TTS with speaking-state hooks.
 * 100% offline-capable with zero external audio assets.
 */

let audioCtx: AudioContext | null = null;
let sfxEnabled = true;
let ttsEnabled = true;
let cachedIndonesianVoice: SpeechSynthesisVoice | null = null;
const speakingListeners = new Set<(speaking: boolean) => void>();

function notifySpeaking(active: boolean) {
  speakingListeners.forEach((fn) => fn(active));
}

export function subscribeSpeakingState(
  listener: (speaking: boolean) => void
): () => void {
  speakingListeners.add(listener);
  return () => {
    speakingListeners.delete(listener);
  };
}

function resolveIndonesianVoice(): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return null;
  }
  const voices = window.speechSynthesis.getVoices();
  if (!voices.length) return cachedIndonesianVoice;

  // Prefer natural Indonesian voices (Google Bahasa Indonesia / Damayanti / Gadis / Ardi)
  const idVoices = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith('id')
  );
  const preferred =
    idVoices.find((v) => /google|natural|gadis|damayanti/i.test(v.name)) ||
    idVoices[0] ||
    null;

  cachedIndonesianVoice = preferred;
  return preferred;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  resolveIndonesianVoice();
  window.speechSynthesis.addEventListener?.('voiceschanged', () => {
    resolveIndonesianVoice();
  });
}

export function configureAudio(sound: boolean, voice: boolean) {
  sfxEnabled = sound;
  ttsEnabled = voice;
  if (!voice && typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    notifySpeaking(false);
  }
}

function getCtx(): AudioContext | null {
  if (!sfxEnabled || typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (AudioCtor) audioCtx = new AudioCtor();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Warm marimba / wooden xylophone note with harmonic overtone & soft mallet decay.
 */
function playMarimbaNote(
  freq: number,
  durationSec: number,
  startOffsetSec = 0,
  peakGain = 0.14,
  sparkle = false
) {
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime + startOffsetSec;

  // Warm lowpass master filter for soft kid-friendly timbre
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(sparkle ? 4200 : 2400, now);
  filter.connect(ctx.destination);

  // Fundamental tone
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(freq, now);

  gain1.gain.setValueAtTime(0.0008, now);
  gain1.gain.exponentialRampToValueAtTime(peakGain, now + 0.012);
  gain1.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);

  osc1.connect(gain1);
  gain1.connect(filter);
  osc1.start(now);
  osc1.stop(now + durationSec + 0.03);

  // Soft wooden marimba overtone (2x or 3x partial, decays faster)
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * (sparkle ? 3 : 2), now);

  gain2.gain.setValueAtTime(0.0005, now);
  gain2.gain.exponentialRampToValueAtTime(peakGain * (sparkle ? 0.28 : 0.22), now + 0.008);
  gain2.gain.exponentialRampToValueAtTime(0.0005, now + Math.min(durationSec * 0.55, 0.16));

  osc2.connect(gain2);
  gain2.connect(filter);
  osc2.start(now);
  osc2.stop(now + durationSec + 0.03);
}

export function playPop() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(420, now);
  osc.frequency.exponentialRampToValueAtTime(760, now + 0.065);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.01);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.1);
}

export function playTap() {
  playMarimbaNote(660, 0.075, 0, 0.08);
}

export function playCountTick(stepIndex: number) {
  // Extended C-major pentatonic scale across 2.5 octaves (supports counting up to 16+)
  const notes = [
    523.25, // C5
    587.33, // D5
    659.25, // E5
    783.99, // G5
    880.0,  // A5
    1046.5, // C6
    1174.66,// D6
    1318.51,// E6
    1567.98,// G6
    1760.0, // A6
    2093.0, // C7
  ];
  const note = notes[Math.min(notes.length - 1, Math.max(0, stepIndex))];
  playMarimbaNote(note, 0.22, 0, 0.14, true);
}

export function playMergeChime() {
  playMarimbaNote(523.25, 0.16, 0, 0.11);
  playMarimbaNote(659.25, 0.16, 0.06, 0.12);
  playMarimbaNote(783.99, 0.22, 0.12, 0.13, true);
}

export function playSubtractPop() {
  const ctx = getCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(640, now);
  osc.frequency.exponentialRampToValueAtTime(290, now + 0.14);
  gain.gain.setValueAtTime(0.001, now);
  gain.gain.exponentialRampToValueAtTime(0.11, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);
}

export function playCorrect() {
  playMarimbaNote(523.25, 0.18, 0, 0.14);       // C5
  playMarimbaNote(659.25, 0.18, 0.085, 0.14);   // E5
  playMarimbaNote(783.99, 0.22, 0.17, 0.15);    // G5
  playMarimbaNote(1046.5, 0.38, 0.26, 0.16, true); // C6 sparkle
}

export function playGentleWrong() {
  // Cushioned warm wooden wobble — encouraging, never harsh
  playMarimbaNote(349.23, 0.16, 0, 0.1);
  playMarimbaNote(293.66, 0.24, 0.11, 0.095);
}

export function playStarReveal(starIndex: number) {
  const pitches = [783.99, 987.77, 1174.66];
  const f = pitches[Math.min(2, Math.max(0, starIndex))];
  playMarimbaNote(f, 0.32, 0, 0.14, true);
}

export function playVictory() {
  const melody = [
    { f: 523.25, t: 0, d: 0.16, sp: false },
    { f: 659.25, t: 0.11, d: 0.16, sp: false },
    { f: 783.99, t: 0.22, d: 0.16, sp: false },
    { f: 1046.5, t: 0.34, d: 0.26, sp: true },
    { f: 880.0, t: 0.56, d: 0.16, sp: false },
    { f: 1046.5, t: 0.72, d: 0.48, sp: true },
    { f: 1318.51, t: 0.76, d: 0.44, sp: true },
  ];
  melody.forEach((n) => playMarimbaNote(n.f, n.d, n.t, 0.13, n.sp));
}

export function speakId(text: string) {
  if (!ttsEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = 0.92;
    utter.pitch = 1.1;
    const idVoice = resolveIndonesianVoice();
    if (idVoice) utter.voice = idVoice;

    utter.onstart = () => notifySpeaking(true);
    utter.onend = () => notifySpeaking(false);
    utter.onerror = () => notifySpeaking(false);

    window.speechSynthesis.speak(utter);
  } catch {
    notifySpeaking(false);
  }
}

export function stopSpeaking() {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  notifySpeaking(false);
}

export const INDONESIAN_NUMBERS = [
  'Nol',
  'Satu',
  'Dua',
  'Tiga',
  'Empat',
  'Lima',
  'Enam',
  'Tujuh',
  'Delapan',
  'Sembilan',
  'Sepuluh',
  'Sebelas',
  'Dua belas',
  'Tiga belas',
  'Empat belas',
  'Lima belas',
  'Enam belas',
  'Tujuh belas',
  'Delapan belas',
  'Sembilan belas',
  'Dua puluh',
];

export const PRAISE_PHRASES = [
  'Hebat sekali!',
  'Pintar banget!',
  'Keren! Benar!',
  'Luar biasa!',
  'Wah, jagoan matematika!',
  'Asyik, tepat sekali!',
];

export const ENCOURAGE_PHRASES = [
  'Yuk coba lagi pelan-pelan!',
  'Hampir tepat, coba lihat lagi ya!',
  'Semangat, kamu pasti bisa!',
  'Tidak apa-apa, yuk hitung bareng Leo!',
];
