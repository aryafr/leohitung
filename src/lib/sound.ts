/**
 * Studio-warm Web Audio API wooden marimba & glockenspiel synthesizer
 * + Unpitched full-sentence Indonesian Neural Voice (id-ID-GadisNeural)
 *   with warm studio EQ mastering, zero word-stitching choppiness, and
 *   awaited speech completion so audio never cuts off on transitions.
 */

let audioCtx: AudioContext | null = null;
let voiceBus: AudioNode | null = null;
let sfxEnabled = true;
let ttsEnabled = true;
let cachedIndonesianVoice: SpeechSynthesisVoice | null = null;
const speakingListeners = new Set<(speaking: boolean) => void>();

let activeVoiceToken = 0;
let activeVoiceSources: AudioBufferSourceNode[] = [];
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeSpeakEndTimer: number | null = null;
let activeSpeakResolver: (() => void) | null = null;

interface DecodedClip {
  buffer: AudioBuffer;
  trimStart: number;
  trimDuration: number;
}

const decodedClipCache = new Map<string, Promise<DecodedClip | null>>();

function settleActiveSpeech() {
  if (activeSpeakResolver) {
    const resolve = activeSpeakResolver;
    activeSpeakResolver = null;
    resolve();
  }
}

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

  const idVoices = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith('id')
  );
  const preferred =
    idVoices.find((v) => /gadis|online.*natural|google|damayanti/i.test(v.name)) ||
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
  if (!voice) {
    stopSpeaking();
  }
}

function getCtx(requireSfx = true): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (requireSfx && !sfxEnabled) return null;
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
 * Warm studio vocal EQ bus: adds subtle chest warmth, softens sharp digital
 * sibilance above 5kHz, and smooths loudness so voice sounds gentle and cozy.
 */
function getWarmVoiceBus(ctx: AudioContext): AudioNode {
  if (voiceBus) return voiceBus;
  const warmth = ctx.createBiquadFilter();
  warmth.type = 'lowshelf';
  warmth.frequency.value = 240;
  warmth.gain.value = 2.2;

  const deSibilant = ctx.createBiquadFilter();
  deSibilant.type = 'highshelf';
  deSibilant.frequency.value = 5200;
  deSibilant.gain.value = -2.8;

  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -16;
  compressor.knee.value = 18;
  compressor.ratio.value = 3;
  compressor.attack.value = 0.008;
  compressor.release.value = 0.16;

  warmth.connect(deSibilant);
  deSibilant.connect(compressor);
  compressor.connect(ctx.destination);
  voiceBus = warmth;
  return voiceBus;
}

function playMarimbaNote(
  freq: number,
  durationSec: number,
  startOffsetSec = 0,
  peakGain = 0.14,
  sparkle = false
) {
  const ctx = getCtx(true);
  if (!ctx) return;

  const now = ctx.currentTime + startOffsetSec;

  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(sparkle ? 4200 : 2400, now);
  filter.connect(ctx.destination);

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

  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'triangle';
  osc2.frequency.setValueAtTime(freq * (sparkle ? 3 : 2), now);

  gain2.gain.setValueAtTime(0.0005, now);
  gain2.gain.exponentialRampToValueAtTime(
    peakGain * (sparkle ? 0.28 : 0.22),
    now + 0.008
  );
  gain2.gain.exponentialRampToValueAtTime(
    0.0005,
    now + Math.min(durationSec * 0.55, 0.16)
  );

  osc2.connect(gain2);
  gain2.connect(filter);
  osc2.start(now);
  osc2.stop(now + durationSec + 0.03);
}

export function playPop() {
  const ctx = getCtx(true);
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
  const notes = [
    523.25,
    587.33,
    659.25,
    783.99,
    880.0,
    1046.5,
    1174.66,
    1318.51,
    1567.98,
    1760.0,
    2093.0,
  ];
  const note = notes[Math.min(notes.length - 1, Math.max(0, stepIndex))];
  playMarimbaNote(note, 0.22, 0, 0.13, true);
}

export function playMergeChime() {
  playMarimbaNote(523.25, 0.16, 0, 0.11);
  playMarimbaNote(659.25, 0.16, 0.06, 0.12);
  playMarimbaNote(783.99, 0.22, 0.12, 0.13, true);
}

export function playSubtractPop() {
  const ctx = getCtx(true);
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

export function playHeartbeat() {
  playMarimbaNote(180, 0.12, 0, 0.14);
  playMarimbaNote(145, 0.14, 0.16, 0.11);
}

export function playCorrect() {
  playMarimbaNote(523.25, 0.18, 0, 0.14);
  playMarimbaNote(659.25, 0.18, 0.085, 0.14);
  playMarimbaNote(783.99, 0.22, 0.17, 0.15);
  playMarimbaNote(1046.5, 0.38, 0.26, 0.16, true);
}

export function playGentleWrong() {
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

// ============================================================================
// SMOOTH FULL-SENTENCE INDONESIAN VOICE PACK (Zero Pitch Shift, Zero Stitching!)
// ============================================================================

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
  'Wah, hebat sekali!',
  'Pintar banget!',
  'Keren, jawabanmu benar!',
  'Luar biasa, jagoan!',
  'Asyik, tepat sekali!',
  'Bagus sekali, kamu pintar!',
];

export const ENCOURAGE_PHRASES = [
  'Yuk coba lagi pelan-pelan ya.',
  'Hampir tepat, coba lihat lagi ya.',
  'Semangat, kamu pasti bisa!',
  'Tidak apa-apa, yuk coba sekali lagi.',
];

const EXACT_PHRASE_TO_CLIP: Record<string, string> = {
  'wah, hebat sekali!': 'praise_0',
  'pintar banget!': 'praise_1',
  'keren, jawabanmu benar!': 'praise_2',
  'luar biasa, jagoan!': 'praise_3',
  'asyik, tepat sekali!': 'praise_4',
  'bagus sekali, kamu pintar!': 'praise_5',
  'yuk coba lagi pelan-pelan ya.': 'encourage_0',
  'hampir tepat, coba lihat lagi ya.': 'encourage_1',
  'semangat, kamu pasti bisa!': 'encourage_2',
  'tidak apa-apa, yuk coba sekali lagi.': 'encourage_3',
  'sisi mana yang lebih banyak?': 'prompt_compare',
  'ulat mana yang paling panjang?': 'prompt_worm_longest',
  'ulat mana yang paling pendek?': 'prompt_worm_shortest',
  'ada berapa telur di kandang?': 'prompt_eggs',
  'bentuk apakah ini?': 'prompt_shape',
  'yuk hitung semuanya bersama-sama ya!': 'prompt_merge',
  'yuk hitung semuanya bersama-sama!': 'prompt_merge',
  // Arithmetic full sentences
  'yuk kita jumlahkan semua buah apelnya, jadi berapa ya?': 'prompt_add_apple',
  'ayo jumlahkan semua buah jeruknya, jadi berapa ya?': 'prompt_add_orange',
  'yuk hitung semua stroberinya bersama-sama, jadi berapa ya?': 'prompt_add_strawberry',
  'ayo kita jumlahkan semua balonnya, jadi berapa ya?': 'prompt_add_balloon',
  'yuk jumlahkan semua kuenya bersama-sama, jadi berapa ya?': 'prompt_add_cupcake',
  'wah, sebagian apelnya dimakan. yuk hitung sisanya berapa ya?': 'prompt_sub_apple',
  'sebagian jeruknya diberikan ke teman. sisa berapa ya?': 'prompt_sub_orange',
  'wah, sebagian stroberinya dimakan. sisa berapa ya?': 'prompt_sub_strawberry',
  'wah, sebagian balonnya terbang. yuk hitung sisanya berapa ya?': 'prompt_sub_balloon',
  'sebagian kuenya sudah dimakan. sisa berapa ya?': 'prompt_sub_cupcake',
  // Body Organs full sentences
  'di mana letak otak? sentuh bagian otak ya!': 'body_loc_brain',
  'di mana letak jantung? sentuh organ jantung ya!': 'body_loc_heart',
  'di mana letak paru-paru? sentuh paru-paru ya!': 'body_loc_lungs',
  'di mana letak lambung? sentuh organ lambung ya!': 'body_loc_stomach',
  'di mana letak hati? sentuh organ hati ya!': 'body_loc_liver',
  'yang mana ya mata kita? yuk sentuh mata!': 'body_loc_eyes',
  'yang mana ya telinga kita? yuk sentuh telinga!': 'body_loc_ears',
  'yang mana ya hidung kita? yuk sentuh hidung!': 'body_loc_nose',
  'yang mana ya mulut kita? yuk sentuh mulut!': 'body_loc_mouth',
  'yang mana ya tangan kita? yuk sentuh tangan!': 'body_loc_hands',
  'yang mana ya kaki kita? yuk sentuh kaki!': 'body_loc_feet',
  'organ mana yang digunakan untuk berpikir dan belajar?': 'body_fn_brain',
  'organ mana yang memompa darah ke seluruh tubuh?': 'body_fn_heart',
  'organ mana yang membantu kita bernapas menghirup udara?': 'body_fn_lungs',
  'organ mana yang mencerna makanan di dalam perut?': 'body_fn_stomach',
  'organ mana yang membantu menyaring racun di tubuh kita?': 'body_fn_liver',
  'bagian tubuh mana yang kita gunakan untuk melihat?': 'body_fn_eyes',
  'bagian tubuh mana yang kita gunakan untuk mendengar suara?': 'body_fn_ears',
  'bagian tubuh mana yang kita gunakan untuk mencium aroma?': 'body_fn_nose',
  'bagian tubuh mana yang kita gunakan untuk berbicara dan makan?': 'body_fn_mouth',
  'bagian tubuh mana yang kita gunakan untuk memegang dan menulis?': 'body_fn_hands',
  'bagian tubuh mana yang kita gunakan untuk berjalan dan melompat?': 'body_fn_feet',
};

function resolveSingleClipKey(rawText: string): string | null {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();

  // 1. Direct full-sentence lookup
  if (EXACT_PHRASE_TO_CLIP[lower]) {
    return EXACT_PHRASE_TO_CLIP[lower];
  }

  // 2. Spoken number 0..20
  const numIdx = INDONESIAN_NUMBERS.findIndex((w) => w.toLowerCase() === lower);
  if (numIdx !== -1) return `num_${numIdx}`;
  if (/^\d+$/.test(clean)) {
    const n = Number(clean);
    if (n >= 0 && n <= 20) return `num_${n}`;
  }

  // 3. Round victory
  const victoryMatch = lower.match(/dapat\s+([123])\s+bintang/);
  if (victoryMatch) return `victory_${victoryMatch[1]}`;

  // 4. Trace Sheep full sentence
  const traceMatch = lower.match(/ada\s+([1-9])\s+domba/);
  if (traceMatch) return `prompt_trace_${traceMatch[1]}`;

  // 5. Clock full sentences (ZERO 2-clip seams!)
  const clockExact = lower.match(/pukul\s+(\d{1,2})\s+tepat/);
  if (clockExact) {
    const h = Number(clockExact[1]);
    if (h >= 1 && h <= 12) return `clock_exact_${h}`;
  }
  const clockMin = lower.match(/pukul\s+(\d{1,2})\s+lewat\s+(15|30|45)\s+menit/);
  if (clockMin) {
    const h = Number(clockMin[1]);
    const m = clockMin[2];
    if (h >= 1 && h <= 12) {
      if (m === '30') return `clock_half_${h}`;
      if (m === '15') return `clock_q15_${h}`;
      if (m === '45') return `clock_q45_${h}`;
    }
  }

  // 6. Greetings
  if (lower.includes('belajar') && lower.includes('leo')) return 'greet_welcome';
  if (lower.includes('pilih permainan') || lower.includes('kamu di level')) return 'greet_home';
  if (lower.startsWith('giliran ')) return 'greet_switch';

  return null;
}

function computeTrimmedClip(buffer: AudioBuffer): DecodedClip {
  const data = buffer.getChannelData(0);
  const len = data.length;
  const threshold = 0.006;

  let startSample = 0;
  for (let i = 0; i < len; i++) {
    if (Math.abs(data[i]) > threshold) {
      startSample = Math.max(0, i - Math.floor(buffer.sampleRate * 0.015));
      break;
    }
  }

  let endSample = len - 1;
  for (let i = len - 1; i > startSample; i--) {
    if (Math.abs(data[i]) > threshold) {
      endSample = Math.min(len - 1, i + Math.floor(buffer.sampleRate * 0.04));
      break;
    }
  }

  const trimStart = startSample / buffer.sampleRate;
  const trimDuration = Math.max(0.08, (endSample - startSample) / buffer.sampleRate);
  return { buffer, trimStart, trimDuration };
}

function loadNeuralClip(key: string): Promise<DecodedClip | null> {
  const cached = decodedClipCache.get(key);
  if (cached) return cached;

  const promise = (async () => {
    try {
      const ctx = getCtx(false);
      if (!ctx) return null;
      const resp = await fetch(`./audio/id/${key}.mp3`);
      if (!resp.ok) return null;
      const arrayBuf = await resp.arrayBuffer();
      const audioBuf = await ctx.decodeAudioData(arrayBuf.slice(0));
      return computeTrimmedClip(audioBuf);
    } catch {
      return null;
    }
  })();

  decodedClipCache.set(key, promise);
  return promise;
}

export function preloadCoreVoicePack() {
  if (typeof window === 'undefined') return;
  const coreKeys = [
    'num_1', 'num_2', 'num_3', 'num_4', 'num_5',
    'num_6', 'num_7', 'num_8', 'num_9', 'num_10',
    'praise_0', 'praise_1', 'praise_2', 'praise_3',
    'encourage_0', 'encourage_1',
    'prompt_compare', 'prompt_eggs', 'prompt_shape',
    'body_loc_heart', 'body_fn_heart',
  ];
  window.setTimeout(() => {
    coreKeys.forEach((k) => {
      void loadNeuralClip(k);
    });
  }, 1100);
}

async function playSingleNeuralClip(key: string, token: number): Promise<boolean> {
  const ctx = getCtx(false);
  if (!ctx) return false;

  const clip = await loadNeuralClip(key);
  if (token !== activeVoiceToken) return true;
  if (!clip) return playSingleHtmlAudio(key, token);

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      return playSingleHtmlAudio(key, token);
    }
  }
  if (token !== activeVoiceToken) return true;

  const startAt = ctx.currentTime + 0.015;
  const dur = clip.trimDuration;
  const src = ctx.createBufferSource();
  const gain = ctx.createGain();
  src.buffer = clip.buffer;

  gain.gain.setValueAtTime(0.001, startAt);
  gain.gain.linearRampToValueAtTime(1.0, startAt + 0.01);
  gain.gain.setValueAtTime(1.0, startAt + Math.max(0.02, dur - 0.015));
  gain.gain.linearRampToValueAtTime(0.001, startAt + dur);

  src.connect(gain);
  gain.connect(getWarmVoiceBus(ctx));
  src.start(startAt, clip.trimStart, dur);

  notifySpeaking(true);
  activeVoiceSources = [src];

  await new Promise<void>((resolve) => {
    activeSpeakResolver = resolve;
    activeSpeakEndTimer = window.setTimeout(() => {
      if (token === activeVoiceToken) {
        activeVoiceSources = [];
        notifySpeaking(false);
        settleActiveSpeech();
      }
    }, Math.ceil(dur * 1000) + 70);
  });

  return true;
}

function playSingleHtmlAudio(key: string, token: number): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const audio = new Audio(`./audio/id/${key}.mp3`);
      activeHtmlAudio = audio;
      notifySpeaking(true);
      let settled = false;
      const done = (ok: boolean) => {
        if (settled) return;
        settled = true;
        if (token === activeVoiceToken) {
          notifySpeaking(false);
          settleActiveSpeech();
        }
        resolve(ok);
      };
      activeSpeakResolver = () => done(true);
      audio.onended = () => done(true);
      audio.onerror = () => done(false);
      audio.play().catch(() => done(false));
    } catch {
      resolve(false);
    }
  });
}

function speakFallbackWebSpeech(text: string, token: number): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve();
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'id-ID';
      utter.rate = 0.96;
      utter.pitch = 1.0;
      const idVoice = resolveIndonesianVoice();
      if (idVoice) utter.voice = idVoice;

      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        if (token === activeVoiceToken) notifySpeaking(false);
        activeSpeakResolver = null;
        resolve();
      };
      activeSpeakResolver = finish;

      utter.onstart = () => {
        if (token === activeVoiceToken) notifySpeaking(true);
      };
      utter.onend = finish;
      utter.onerror = finish;

      window.speechSynthesis.speak(utter);
      activeSpeakEndTimer = window.setTimeout(finish, 4500);
    } catch {
      notifySpeaking(false);
      resolve();
    }
  });
}

export async function speakAudioKey(
  audioKey: string,
  fallbackText: string
): Promise<void> {
  if (!ttsEnabled || typeof window === 'undefined') return;
  stopSpeaking();
  const token = ++activeVoiceToken;
  const ok = await playSingleNeuralClip(audioKey, token);
  if (ok || token !== activeVoiceToken) return;
  await speakFallbackWebSpeech(fallbackText, token);
}

export async function speakId(text: string): Promise<void> {
  if (!ttsEnabled || typeof window === 'undefined') return;

  stopSpeaking();
  const token = ++activeVoiceToken;
  const clipKey = resolveSingleClipKey(text);

  if (clipKey) {
    const ok = await playSingleNeuralClip(clipKey, token);
    if (ok || token !== activeVoiceToken) return;
  }

  await speakFallbackWebSpeech(text, token);
}

export function stopSpeaking() {
  activeVoiceToken++;

  if (activeSpeakEndTimer !== null) {
    window.clearTimeout(activeSpeakEndTimer);
    activeSpeakEndTimer = null;
  }

  for (const src of activeVoiceSources) {
    try {
      src.stop();
      src.disconnect();
    } catch {
      // Ignore already-stopped source
    }
  }
  activeVoiceSources = [];

  if (activeHtmlAudio) {
    try {
      activeHtmlAudio.pause();
      activeHtmlAudio.currentTime = 0;
    } catch {
      // Ignore
    }
    activeHtmlAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  notifySpeaking(false);
  settleActiveSpeech();
}
