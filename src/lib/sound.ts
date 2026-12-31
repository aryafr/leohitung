/**
 * Studio-warm Web Audio API wooden marimba & glockenspiel synthesizer
 * + Pre-rendered Indonesian Neural Voice (id-ID-GadisNeural) with gapless
 *   Web Audio silence-trimmed stitching & 100% offline PWA playback.
 */

let audioCtx: AudioContext | null = null;
let sfxEnabled = true;
let ttsEnabled = true;
let cachedIndonesianVoice: SpeechSynthesisVoice | null = null;
const speakingListeners = new Set<(speaking: boolean) => void>();

// Active neural voice playback tracking so overlapping speech cancels cleanly
let activeVoiceToken = 0;
let activeVoiceSources: AudioBufferSourceNode[] = [];
let activeHtmlAudio: HTMLAudioElement | null = null;
let activeSpeakEndTimer: number | null = null;

interface DecodedClip {
  buffer: AudioBuffer;
  trimStart: number;
  trimDuration: number;
}

const decodedClipCache = new Map<string, Promise<DecodedClip | null>>();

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
 * Warm marimba / wooden xylophone note with harmonic overtone & soft mallet decay.
 */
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
// INDONESIAN NEURAL VOICE ENGINE (id-ID-GadisNeural + Gapless Web Audio Stitch)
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

const EXACT_PHRASE_TO_CLIP: Record<string, string> = {
  'hebat sekali!': 'praise_0',
  'pintar banget!': 'praise_1',
  'keren! benar!': 'praise_2',
  'luar biasa!': 'praise_3',
  'wah, jagoan matematika!': 'praise_4',
  'asyik, tepat sekali!': 'praise_5',
  'yuk coba lagi pelan-pelan!': 'encourage_0',
  'hampir tepat, coba lihat lagi ya!': 'encourage_1',
  'semangat, kamu pasti bisa!': 'encourage_2',
  'tidak apa-apa, yuk hitung bareng leo!': 'encourage_3',
  'sisi mana yang lebih banyak?': 'prompt_compare',
  'ulat mana yang paling panjang?': 'prompt_worm_longest',
  'ulat mana yang paling pendek?': 'prompt_worm_shortest',
  'ada berapa telur di kandang?': 'prompt_eggs',
  'bentuk apakah ini?': 'prompt_shape',
  'yuk hitung semuanya bersama-sama!': 'prompt_merge',
};

const ITEM_NAME_TO_CLIP: Record<string, string> = {
  apel: 'item_apple',
  jeruk: 'item_orange',
  stroberi: 'item_strawberry',
  balon: 'item_balloon',
  kue: 'item_cupcake',
};

function resolveNeuralClipKeys(rawText: string): string[] | null {
  const clean = rawText.trim();
  const lower = clean.toLowerCase();

  // 1. Exact static prompt, praise, or encouragement
  if (EXACT_PHRASE_TO_CLIP[lower]) {
    return [EXACT_PHRASE_TO_CLIP[lower]];
  }

  // 2. Spoken number 0..20 (word or digits)
  const numIdx = INDONESIAN_NUMBERS.findIndex(
    (w) => w.toLowerCase() === lower
  );
  if (numIdx !== -1) {
    return [`num_${numIdx}`];
  }
  if (/^\d+$/.test(clean)) {
    const n = Number(clean);
    if (n >= 0 && n <= 20) return [`num_${n}`];
  }

  // 3. Round victory celebration
  const victoryMatch = lower.match(/dapat\s+([123])\s+bintang/);
  if (victoryMatch) {
    return [`victory_${victoryMatch[1]}`];
  }

  // 4. Trace Sheep prompt ("Ada 4 domba! Yuk tulis angka 4")
  const traceMatch = lower.match(/ada\s+([1-9])\s+domba/);
  if (traceMatch) {
    return [`prompt_trace_${traceMatch[1]}`];
  }

  // 5. Clock Lion prompt ("Samakan jamnya ke pukul 4 tepat!" / "... lewat 30 menit!")
  const clockExact = lower.match(/pukul\s+(\d{1,2})\s+tepat/);
  if (clockExact) {
    const h = Number(clockExact[1]);
    if (h >= 1 && h <= 12) return [`clock_h_${h}`, 'clock_m_0'];
  }
  const clockMin = lower.match(/pukul\s+(\d{1,2})\s+lewat\s+(15|30|45)\s+menit/);
  if (clockMin) {
    const h = Number(clockMin[1]);
    const m = clockMin[2];
    if (h >= 1 && h <= 12) return [`clock_h_${h}`, `clock_m_${m}`];
  }

  // 6. Arithmetic Addition ("3 apel ditambah 2 apel, jadi berapa semua?")
  const addMatch = lower.match(
    /^(\d{1,2})\s+(apel|jeruk|stroberi|balon|kue)\s+ditambah\s+(\d{1,2})/
  );
  if (addMatch) {
    const a = Number(addMatch[1]);
    const itemKey = ITEM_NAME_TO_CLIP[addMatch[2]];
    const b = Number(addMatch[3]);
    if (itemKey && a <= 20 && b <= 20) {
      return [`num_${a}`, itemKey, 'arith_plus', `num_${b}`, itemKey, 'arith_add_end'];
    }
  }

  // 7. Arithmetic Subtraction ("Ada 6 apel, lalu 2 dimakan. Sisa berapa ya?")
  const subMatch = lower.match(
    /^ada\s+(\d{1,2})\s+(apel|jeruk|stroberi|balon|kue),?\s+lalu\s+(\d{1,2})\s+(dimakan|diberikan ke teman|terbang)/
  );
  if (subMatch) {
    const a = Number(subMatch[1]);
    const itemKey = ITEM_NAME_TO_CLIP[subMatch[2]];
    const b = Number(subMatch[3]);
    const verbKey =
      subMatch[4] === 'dimakan'
        ? 'arith_dimakan'
        : subMatch[4] === 'terbang'
          ? 'arith_terbang'
          : 'arith_diberikan';
    if (itemKey && a <= 20 && b <= 20) {
      return ['arith_ada', `num_${a}`, itemKey, 'arith_lalu', `num_${b}`, verbKey, 'arith_sub_end'];
    }
  }

  // 8. Friendly greetings (smooth human neural voice instead of robotic OS speech)
  if (lower.includes('belajar matematika bersama leo')) {
    return ['greet_welcome'];
  }
  if (lower.includes('ayo pilih permainan') || lower.includes('kamu di level')) {
    return ['greet_home'];
  }
  if (lower.startsWith('giliran ')) {
    return ['greet_switch'];
  }

  return null;
}

/**
 * Compute silence-trimmed active boundaries of a decoded AudioBuffer
 * so stitched phrases connect seamlessly like natural continuous speech.
 */
function computeTrimmedClip(buffer: AudioBuffer): DecodedClip {
  const data = buffer.getChannelData(0);
  const len = data.length;
  const threshold = 0.008;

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
      endSample = Math.min(len - 1, i + Math.floor(buffer.sampleRate * 0.03));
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

/**
 * Preload core counting & praise neural clips quietly after app start
 * so tapping eggs/animals/answers plays with instant zero latency.
 */
export function preloadCoreVoicePack() {
  if (typeof window === 'undefined') return;
  const coreKeys = [
    'num_1', 'num_2', 'num_3', 'num_4', 'num_5',
    'num_6', 'num_7', 'num_8', 'num_9', 'num_10',
    'praise_0', 'praise_1', 'praise_2',
    'encourage_0', 'encourage_1',
    'prompt_compare', 'prompt_eggs', 'prompt_shape',
  ];
  window.setTimeout(() => {
    coreKeys.forEach((k) => {
      void loadNeuralClip(k);
    });
  }, 1200);
}

async function playNeuralSequence(keys: string[], token: number): Promise<boolean> {
  const ctx = getCtx(false);
  if (!ctx) return false;

  const clips = await Promise.all(keys.map((k) => loadNeuralClip(k)));
  if (token !== activeVoiceToken) return true; // Cancelled by newer speech

  if (clips.some((c) => c === null)) {
    // Fallback to single HTML5 Audio if only 1 clip and Web Audio decoding failed
    if (keys.length === 1) {
      return playSingleHtmlAudio(keys[0], token);
    }
    return false;
  }

  if (ctx.state === 'suspended') {
    try {
      await ctx.resume();
    } catch {
      if (keys.length === 1) return playSingleHtmlAudio(keys[0], token);
      return false;
    }
  }
  if (token !== activeVoiceToken) return true;

  const validClips = clips as DecodedClip[];
  const baseTime = ctx.currentTime + 0.02;
  let offset = 0;

  notifySpeaking(true);
  const newSources: AudioBufferSourceNode[] = [];

  for (let i = 0; i < validClips.length; i++) {
    const clip = validClips[i];
    const src = ctx.createBufferSource();
    const gain = ctx.createGain();
    src.buffer = clip.buffer;

    const startAt = baseTime + offset;
    const dur = clip.trimDuration;

    // Micro 6ms fade-in/out removes any digital boundary click
    gain.gain.setValueAtTime(0.001, startAt);
    gain.gain.linearRampToValueAtTime(1.0, startAt + 0.008);
    gain.gain.setValueAtTime(1.0, startAt + Math.max(0.01, dur - 0.01));
    gain.gain.linearRampToValueAtTime(0.001, startAt + dur);

    src.connect(gain);
    gain.connect(ctx.destination);
    src.start(startAt, clip.trimStart, dur);
    newSources.push(src);

    // Subtle natural 38ms breathing spacing between stitched words
    offset += dur + 0.038;
  }

  activeVoiceSources = newSources;
  activeSpeakEndTimer = window.setTimeout(() => {
    if (token === activeVoiceToken) {
      activeVoiceSources = [];
      notifySpeaking(false);
    }
  }, Math.ceil(offset * 1000) + 60);

  return true;
}

function playSingleHtmlAudio(key: string, token: number): Promise<boolean> {
  return new Promise((resolve) => {
    try {
      const audio = new Audio(`./audio/id/${key}.mp3`);
      activeHtmlAudio = audio;
      notifySpeaking(true);
      audio.onended = () => {
        if (token === activeVoiceToken) notifySpeaking(false);
      };
      audio.onerror = () => {
        if (token === activeVoiceToken) notifySpeaking(false);
        resolve(false);
      };
      audio
        .play()
        .then(() => resolve(true))
        .catch(() => {
          if (token === activeVoiceToken) notifySpeaking(false);
          resolve(false);
        });
    } catch {
      resolve(false);
    }
  });
}

function speakFallbackWebSpeech(text: string, token: number) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    // Natural calibration (pitch 1.0 avoids metallic distortion)
    utter.rate = 0.96;
    utter.pitch = 1.0;
    const idVoice = resolveIndonesianVoice();
    if (idVoice) utter.voice = idVoice;

    utter.onstart = () => {
      if (token === activeVoiceToken) notifySpeaking(true);
    };
    utter.onend = () => {
      if (token === activeVoiceToken) notifySpeaking(false);
    };
    utter.onerror = () => {
      if (token === activeVoiceToken) notifySpeaking(false);
    };

    window.speechSynthesis.speak(utter);
  } catch {
    notifySpeaking(false);
  }
}

export function speakId(text: string) {
  if (!ttsEnabled || typeof window === 'undefined') return;

  stopSpeaking();
  const token = ++activeVoiceToken;
  const clipKeys = resolveNeuralClipKeys(text);

  if (clipKeys && clipKeys.length > 0) {
    void playNeuralSequence(clipKeys, token).then((ok) => {
      if (!ok && token === activeVoiceToken) {
        speakFallbackWebSpeech(text, token);
      }
    });
    return;
  }

  speakFallbackWebSpeech(text, token);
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
}
