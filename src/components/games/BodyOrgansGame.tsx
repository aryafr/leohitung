import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { BODY_ORGANS_META } from '../../lib/questionGenerator';
import { playHeartbeat, playPop } from '../../lib/sound';
import type { BodyOrganId, BodyOrganQuestion } from '../../types/game';

interface BodyOrgansGameProps {
  question: BodyOrganQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

const ORGAN_IMG_SRC: Record<BodyOrganId, string> = {
  brain: './assets/organs/organ-brain.webp',
  heart: './assets/organs/organ-heart.webp',
  lungs: './assets/organs/organ-lungs.webp',
  stomach: './assets/organs/organ-stomach.webp',
  liver: './assets/organs/organ-liver.webp',
  eyes: './assets/organs/organ-eyes.webp',
  ears: './assets/organs/organ-ears.webp',
  nose: './assets/organs/organ-nose.webp',
  mouth: './assets/organs/organ-mouth.webp',
  hands: './assets/organs/organ-hands.webp',
  feet: './assets/organs/organ-feet.webp',
};

/**
 * Detailed child-friendly anatomical organ illustration (ultra-lightweight transparent WebP).
 */
export function OrganIconSvg({
  organ,
  size = 44,
}: {
  organ: BodyOrganId;
  size?: number;
}) {
  return (
    <img
      src={ORGAN_IMG_SRC[organ]}
      alt={BODY_ORGANS_META[organ]?.nameId ?? organ}
      width={size}
      height={size}
      draggable={false}
      decoding="async"
      style={{ width: size, height: size }}
      className="pointer-events-none shrink-0 object-contain drop-shadow-xs select-none"
    />
  );
}

export function BodyOrgansGame({
  question,
  disabled,
  onAnswer,
}: BodyOrgansGameProps) {
  const [wrongOrgan, setWrongOrgan] = useState<BodyOrganId | null>(null);
  const [solvedQuestion, setSolvedQuestion] = useState<BodyOrganQuestion | null>(null);
  const solved = solvedQuestion === question;

  useEffect(() => {
    setWrongOrgan(null);
  }, [question]);

  function pickOrgan(organ: BodyOrganId) {
    if (disabled || solved) return;
    const isCorrect = organ === question.target;
    if (isCorrect) {
      setSolvedQuestion(question);
      if (organ === 'heart') playHeartbeat();
    } else {
      setWrongOrgan(organ);
      window.setTimeout(() => setWrongOrgan(null), 500);
    }
    onAnswer(isCorrect);
  }

  const targetMeta = BODY_ORGANS_META[question.target];
  const showInternalXray = question.options.some(
    (o) => BODY_ORGANS_META[o].category === 'internal'
  );

  return (
    <div className="relative flex flex-1 flex-col justify-between overflow-hidden px-4 pt-1 pb-5">
      {/* Subtle floating discovery rings in sky backdrop */}
      <div className="pointer-events-none absolute -top-10 -left-10 h-44 w-44 rounded-full bg-white/12" />
      <div className="pointer-events-none absolute right-2 top-20 h-28 w-28 rounded-full bg-white/10" />

      {/* Center Interactive Kid Anatomy Discovery Card */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-1">
        <div className="relative flex h-[288px] w-[264px] items-center justify-center rounded-[32px] border-2 border-white/90 bg-white/95 shadow-[0_16px_38px_-12px_rgba(25,78,168,0.28)]">
          {/* Illustrated Full-Body Indonesian Kid Anatomy Figure */}
          <img
            src="./assets/organs/body-kid.webp"
            alt="Tubuh anak"
            draggable={false}
            decoding="async"
            className="pointer-events-none h-[266px] w-auto object-contain select-none"
          />

          {/* Soft translucent chest discovery frame when internal organs are active */}
          {showInternalXray && (
            <div className="pointer-events-none absolute top-[43%] left-1/2 h-[82px] w-[72px] -translate-x-1/2 rounded-[22px] border-2 border-dashed border-[#60B4FA]/75 bg-white/55 backdrop-blur-[1px]" />
          )}

          {/* Interactive Clickable Organ Hotspots positioned accurately on the kid's body */}
          {question.options.map((organId) => {
            const meta = BODY_ORGANS_META[organId];
            const isTarget = organId === question.target;
            const isSolvedTarget = solved && isTarget;

            return (
              <motion.button
                key={organId}
                type="button"
                disabled={disabled}
                onClick={() => {
                  playPop();
                  pickOrgan(organId);
                }}
                style={{
                  left: `${meta.xPct}%`,
                  top: `${meta.yPct}%`,
                  borderColor: isSolvedTarget ? '#54C236' : meta.accent,
                  backgroundColor: isSolvedTarget ? '#ECFDF5' : 'rgba(255,255,255,0.96)',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  isSolvedTarget
                    ? {
                        scale: organId === 'heart' ? [1.16, 1.34, 1.16] : [1.16, 1.26, 1.16],
                        opacity: 1,
                      }
                    : wrongOrgan === organId
                      ? { x: [-6, 6, -4, 4, 0], scale: 1, opacity: 1 }
                      : { scale: [1, 1.06, 1], opacity: 1 }
                }
                transition={
                  isSolvedTarget
                    ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' }
                    : { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                }
                whileTap={{ scale: 0.9 }}
                aria-label={meta.nameId}
                className="absolute z-20 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[2.5px] p-1 shadow-md"
              >
                <OrganIconSvg organ={organId} size={30} />
              </motion.button>
            );
          })}
        </div>

        {/* Fun Fact Celebration Pill when Solved! */}
        <div className="mt-2.5 flex min-h-[38px] items-center justify-center px-2">
          <AnimatePresence mode="wait">
            {solved ? (
              <motion.div
                key="fact"
                initial={{ opacity: 0, y: 8, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0 }}
                className="font-playful inline-flex items-center gap-1.5 rounded-2xl bg-white/95 px-3.5 py-1.5 text-center text-[12px] font-bold text-[#1B498B] shadow-md"
              >
                <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#FFCA28]" />
                <span>{targetMeta.factId}</span>
              </motion.div>
            ) : (
              <motion.span
                key="hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="font-playful rounded-full bg-black/14 px-3.5 py-1 text-[11.5px] font-semibold text-white"
              >
                Sentuh langsung di tubuh atau pilih kartu di bawah!
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Bottom Sky-Frosted Choice Dock (3 Big Illustrated Organ Cards) */}
      <div className="relative z-10 rounded-[28px] bg-white/30 p-3 shadow-[0_6px_0_rgba(24,78,166,0.28)] backdrop-blur-xs">
        <div className="grid grid-cols-3 gap-2.5">
          {question.options.map((organId) => {
            const meta = BODY_ORGANS_META[organId];
            const isCorrectPick = solved && organId === question.target;
            return (
              <motion.button
                key={organId}
                type="button"
                disabled={disabled}
                animate={
                  wrongOrgan === organId ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }
                }
                transition={{ duration: 0.32 }}
                whileTap={{ scale: 0.93 }}
                onClick={() => pickOrgan(organId)}
                aria-label={meta.nameId}
                className={`kid-btn flex h-[90px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[20px] px-1 transition disabled:opacity-80 ${
                  isCorrectPick
                    ? 'bg-[#ECFDF5] shadow-[0_5px_0_#54C236] ring-2 ring-[#54C236]'
                    : 'bg-white shadow-[0_5px_0_#C7DCF8]'
                }`}
              >
                <OrganIconSvg organ={organId} size={46} />
                <span className="font-playful text-[12px] leading-tight font-bold text-[#2D344B]">
                  {meta.nameId}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
