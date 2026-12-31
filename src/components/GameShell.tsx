import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Heart,
  Home,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  playPop,
  playStarReveal,
  speakId,
  subscribeSpeakingState,
} from '../lib/sound';
import { LionCheer, LionFace, LionHappy } from './Mascots';

interface GameShellProps {
  themeBg: string;
  progressBarTrack?: string;
  promptPillBg?: string;
  promptTextClass?: string;
  currentStep: number; // 0..totalSteps
  totalSteps: number;
  promptText: string;
  feedback: { kind: 'correct' | 'wrong'; message: string } | null;
  victory: { stars: number; correctFirstTry: number } | null;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  onExitHome: () => void;
  onRestart: () => void;
  children: React.ReactNode;
}

const CONFETTI_PIECES = [
  { color: '#FFD449', x: -120, y: -56, rot: -140, shape: 'rounded-sm' },
  { color: '#FF6B8B', x: -86, y: -84, rot: 120, shape: 'rounded-full' },
  { color: '#54CFFF', x: -46, y: -62, rot: -90, shape: 'rounded-sm' },
  { color: '#7CD948', x: -14, y: -92, rot: 180, shape: 'rounded-full' },
  { color: '#A88BFF', x: 24, y: -88, rot: -160, shape: 'rounded-sm' },
  { color: '#FF9F43', x: 64, y: -74, rot: 110, shape: 'rounded-full' },
  { color: '#2ED3B7', x: 102, y: -52, rot: -110, shape: 'rounded-sm' },
  { color: '#FFEA70', x: 132, y: -34, rot: 150, shape: 'rounded-full' },
  { color: '#FF85B3', x: -134, y: -24, rot: 95, shape: 'rounded-full' },
  { color: '#4EA8FF', x: 0, y: -104, rot: 210, shape: 'rounded-sm' },
];

export function GameShell({
  themeBg,
  progressBarTrack = 'rgba(255, 212, 73, 0.25)',
  promptPillBg = 'rgba(255, 255, 255, 0.92)',
  promptTextClass = 'text-[#333B52]',
  currentStep,
  totalSteps,
  promptText,
  feedback,
  victory,
  voiceEnabled,
  onToggleVoice,
  onExitHome,
  onRestart,
  children,
}: GameShellProps) {
  const [paused, setPaused] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const progressPct = Math.min(
    100,
    Math.round((currentStep / Math.max(1, totalSteps)) * 100)
  );

  useEffect(() => {
    return subscribeSpeakingState(setIsSpeaking);
  }, []);

  // Play crisp ascending star chimes sequentially on Victory screen
  useEffect(() => {
    if (!victory) return;
    const timers: number[] = [];
    for (let i = 0; i < victory.stars; i++) {
      timers.push(
        window.setTimeout(() => {
          playStarReveal(i);
        }, 280 + i * 210)
      );
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [victory]);

  return (
    <div
      style={{ background: themeBg }}
      className="relative flex h-full w-full flex-col overflow-hidden"
    >
      {/* Top Progress Header */}
      <div className="pt-safe relative z-20 flex shrink-0 items-center gap-3 px-5 pb-2">
        {/* Mascot Leo Avatar with Reactive Emotion Motion */}
        <motion.div
          animate={
            feedback?.kind === 'correct'
              ? { scale: [1, 1.22, 1], rotate: [0, -10, 10, 0] }
              : feedback?.kind === 'wrong'
                ? { rotate: [0, -8, 6, 0] }
                : { y: [0, -2, 0] }
          }
          transition={
            feedback
              ? { duration: 0.45 }
              : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
          }
          className="shrink-0 drop-shadow-sm"
        >
          <LionFace size={46} />
        </motion.div>

        {/* Golden Progress Bar with Step Pill */}
        <div className="flex flex-1 flex-col gap-1">
          <div
            style={{ backgroundColor: progressBarTrack }}
            className="relative h-5 w-full overflow-hidden rounded-full p-0.5 shadow-inner"
          >
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(12, progressPct)}%` }}
              transition={{ type: 'spring', stiffness: 180, damping: 22 }}
              className="relative h-full rounded-full bg-gradient-to-r from-[#FFD54F] via-[#FFCA28] to-[#FF9F2E] shadow-xs"
            >
              <span className="absolute inset-x-1 top-0.5 h-1.5 rounded-full bg-white/40" />
            </motion.div>
          </div>
          <div className="flex items-center justify-between px-1">
            <div className="flex gap-1">
              {Array.from({ length: totalSteps }).map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i < currentStep
                      ? 'w-3.5 bg-[#FFCA28]'
                      : i === currentStep
                        ? 'w-2.5 bg-[#FFA73B]/80'
                        : 'w-1.5 bg-black/12'
                  }`}
                />
              ))}
            </div>
            <span className="font-playful rounded-full bg-black/12 px-2 py-0.5 text-[10px] font-bold text-white/95 backdrop-blur-2xs">
              {Math.min(currentStep + 1, totalSteps)}/{totalSteps}
            </span>
          </div>
        </div>

        {/* Orange Pause Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            playPop();
            setPaused(true);
          }}
          aria-label="Jeda permainan"
          className="kid-btn flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#FFA73B] text-white shadow-[0_4px_0_#D88116]"
        >
          <Pause className="h-4.5 w-4.5 fill-current" />
        </motion.button>
      </div>

      {/* Audio Prompt Pill (Tap to hear Leo read aloud in Bahasa Indonesia!) */}
      {!victory && (
        <div className="relative z-20 flex shrink-0 justify-center px-4 pt-0.5 pb-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.96 }}
            onClick={() => {
              playPop();
              speakId(promptText);
            }}
            style={{ backgroundColor: promptPillBg }}
            className={`inline-flex max-w-full cursor-pointer items-center gap-2.5 rounded-full py-1.5 pr-4 pl-2 shadow-md ring-1 ring-white/40 backdrop-blur-md ${promptTextClass}`}
          >
            <motion.span
              animate={isSpeaking ? { scale: [1, 1.16, 1] } : { scale: 1 }}
              transition={
                isSpeaking
                  ? { duration: 0.65, repeat: Infinity, ease: 'easeInOut' }
                  : undefined
              }
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#4EA8FF] text-white shadow-xs"
            >
              <Volume2 className="h-4 w-4" />
            </motion.span>
            <span className="font-playful text-left text-[13.5px] leading-snug font-semibold sm:text-[14.5px]">
              {promptText}
            </span>
          </motion.button>
        </div>
      )}

      {/* Main Playable Game Stage */}
      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        {children}
      </div>

      {/* Joyful Feedback Banner & Multi-Color Confetti Burst */}
      <AnimatePresence>
        {feedback && !victory && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.9 }}
            transition={{ type: 'spring', stiffness: 360, damping: 22 }}
            className="pointer-events-none absolute inset-x-0 top-24 z-30 flex justify-center px-4"
          >
            <div
              className={`font-playful flex items-center gap-2 rounded-full px-5 py-2 text-[15px] font-bold text-white shadow-xl ring-2 ring-white/60 ${
                feedback.kind === 'correct'
                  ? 'bg-gradient-to-r from-[#52C43A] to-[#39A825]'
                  : 'bg-gradient-to-r from-[#FF9F43] to-[#F77F2E]'
              }`}
            >
              {feedback.kind === 'correct' ? (
                <Sparkles className="h-4.5 w-4.5 fill-[#FFF59D] text-[#FFF59D]" />
              ) : (
                <Heart className="h-4.5 w-4.5 fill-[#FFF59D] text-[#FFF59D]" />
              )}
              <span>{feedback.message}</span>
            </div>

            {feedback.kind === 'correct' && (
              <div className="pointer-events-none absolute inset-0 overflow-visible">
                {CONFETTI_PIECES.map((piece, i) => (
                  <motion.span
                    key={i}
                    initial={{ x: 0, y: 0, scale: 0, opacity: 1 }}
                    animate={{
                      x: piece.x,
                      y: piece.y,
                      scale: [0, 1.35, 0.75],
                      opacity: [1, 1, 0],
                      rotate: piece.rot,
                    }}
                    transition={{ duration: 0.82, ease: 'easeOut' }}
                    style={{ backgroundColor: piece.color }}
                    className={`absolute top-2 left-1/2 h-3.5 w-3.5 ${piece.shape}`}
                  />
                ))}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Pause Modal */}
      <AnimatePresence>
        {paused && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-[#18213D]/50 p-6 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.88, opacity: 0, y: 16 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              className="w-full max-w-[310px] rounded-[32px] border border-white/80 bg-white p-6 text-center text-[#2D344B] shadow-2xl"
            >
              <div className="flex justify-center">
                <LionCheer size={96} />
              </div>
              <h3 className="font-playful mt-2 text-[22px] font-bold">
                Istirahat Sebentar
              </h3>
              <p className="mt-1 text-[13px] font-semibold text-[#7A839E]">
                Ayo lanjutkan petualangan bersama Leo!
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    setPaused(false);
                  }}
                  className="kid-btn font-playful flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#54C236] py-3 text-[16px] font-bold text-white shadow-[0_5px_0_#3A9422]"
                >
                  <Play className="h-5 w-5 fill-current" />
                  Lanjut Bermain
                </button>

                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    onToggleVoice();
                  }}
                  className="kid-btn font-playful flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#EEF4FF] py-3 text-[14.5px] font-bold text-[#3B6EE8]"
                >
                  {voiceEnabled ? (
                    <Volume2 className="h-4.5 w-4.5" />
                  ) : (
                    <VolumeX className="h-4.5 w-4.5" />
                  )}
                  Suara Baca: {voiceEnabled ? 'Aktif' : 'Mati'}
                </button>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setPaused(false);
                      onRestart();
                    }}
                    className="kid-btn font-playful flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#FFF3D6] py-2.5 text-[14px] font-bold text-[#D97706]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Ulangi
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      playPop();
                      setPaused(false);
                      onExitHome();
                    }}
                    className="kid-btn font-playful flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#FFE9EC] py-2.5 text-[14px] font-bold text-[#E1495E]"
                  >
                    <Home className="h-4 w-4" />
                    Peta
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5-Question Round Victory Overlay with Holographic Sheen */}
      <AnimatePresence>
        {victory && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-40 flex items-center justify-center bg-[#18213D]/55 p-5 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.82, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              className="leo-sheen relative w-full max-w-[334px] rounded-[36px] border-2 border-white bg-white p-6 text-center text-[#2D344B] shadow-2xl"
            >
              <motion.div
                animate={{ y: [0, -10, 0], rotate: [-3, 3, -3] }}
                transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                className="flex justify-center"
              >
                <LionHappy size={114} />
              </motion.div>

              {/* Animated 3 Golden Stars */}
              <div className="mt-3 flex items-center justify-center gap-2.5">
                {[1, 2, 3].map((n) => {
                  const earned = n <= victory.stars;
                  return (
                    <motion.div
                      key={n}
                      initial={{ scale: 0, rotate: -45 }}
                      animate={{ scale: 1, rotate: 0 }}
                      transition={{
                        delay: n * 0.2,
                        type: 'spring',
                        stiffness: 280,
                        damping: 14,
                      }}
                    >
                      <Star
                        className={`h-12 w-12 ${
                          earned
                            ? 'fill-[#FFCA28] text-[#F59E0B] drop-shadow-sm'
                            : 'fill-[#E8ECF5] text-[#CBD5E1]'
                        }`}
                      />
                    </motion.div>
                  );
                })}
              </div>

              <h3 className="font-playful mt-3 text-[26px] font-bold text-[#2D344B]">
                Hore! Hebat Sekali!
              </h3>
              <p className="mt-1 text-[13.5px] font-semibold text-[#6F7A94]">
                Kamu mendapat{' '}
                <strong className="text-[#F59E0B]">+{victory.stars} bintang</strong> baru!
              </p>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    onRestart();
                  }}
                  className="kid-btn font-playful flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#54C236] py-3.5 text-[16px] font-bold text-white shadow-[0_5px_0_#3A9422]"
                >
                  <RotateCcw className="h-5 w-5" />
                  Main Lagi!
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    onExitHome();
                  }}
                  className="kid-btn font-playful flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#4EA8FF] py-3.5 text-[16px] font-bold text-white shadow-[0_5px_0_#297ED6]"
                >
                  <Home className="h-5 w-5" />
                  Pilih Permainan Lain
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
