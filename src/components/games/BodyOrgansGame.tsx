import { useEffect, useMemo, useState } from 'react';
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

interface ResolvedCallout {
  organId: BodyOrganId;
  pinX: number;
  pinY: number;
  badgeX: number;
  badgeY: number;
  accent: string;
  nameId: string;
}

/**
 * Ensures callout bubbles on the same side never collide vertically
 * while keeping every pin dot locked to its exact anatomical spot.
 */
function resolveCallouts(options: BodyOrganId[]): ResolvedCallout[] {
  const items: ResolvedCallout[] = options.map((organId) => {
    const m = BODY_ORGANS_META[organId];
    return {
      organId,
      pinX: m.pinX,
      pinY: m.pinY,
      badgeX: m.badgeX,
      badgeY: m.badgeY,
      accent: m.accent,
      nameId: m.nameId,
    };
  });

  for (const side of ['left', 'right'] as const) {
    const group = items
      .filter((it) => (side === 'left' ? it.badgeX < 50 : it.badgeX >= 50))
      .sort((a, b) => a.badgeY - b.badgeY);

    const minGap = 25; // % of card height (~72px) -> guaranteed zero bubble overlap
    for (let i = 1; i < group.length; i++) {
      if (group[i].badgeY - group[i - 1].badgeY < minGap) {
        group[i].badgeY = Math.min(86, group[i - 1].badgeY + minGap);
      }
    }
    // Pull upward if last item hit bottom edge
    for (let i = group.length - 2; i >= 0; i--) {
      if (group[i + 1].badgeY - group[i].badgeY < minGap) {
        group[i].badgeY = Math.max(15, group[i + 1].badgeY - minGap);
      }
    }
  }

  return items;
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

  const callouts = useMemo(
    () => resolveCallouts(question.options),
    [question.options]
  );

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

  return (
    <div className="relative flex flex-1 flex-col justify-between overflow-hidden px-4 pt-1 pb-5">
      {/* Subtle floating discovery rings in sky backdrop */}
      <div className="pointer-events-none absolute -top-10 -left-10 h-44 w-44 rounded-full bg-white/12" />
      <div className="pointer-events-none absolute right-2 top-20 h-28 w-28 rounded-full bg-white/10" />

      {/* Center Interactive Kid Anatomy Callout Card (100% Unobstructed Face & Body!) */}
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-1">
        <div className="relative flex h-[292px] w-full max-w-[332px] items-center justify-center rounded-[32px] border-2 border-white/90 bg-white/96 shadow-[0_16px_38px_-12px_rgba(25,78,168,0.28)]">
          {/* Illustrated Full-Body Indonesian Kid Anatomy Figure (clean & centered!) */}
          <img
            src="./assets/organs/body-kid.webp"
            alt="Tubuh anak"
            draggable={false}
            decoding="async"
            className="pointer-events-none h-[268px] w-auto object-contain select-none"
          />

          {/* Smooth Curved Anatomy Connector Lines (Pin -> Side Organ Bubble) */}
          <svg
            viewBox="0 0 100 100"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-0 z-10 h-full w-full"
          >
            {callouts.map((c) => {
              const isSolvedTarget = solved && c.organId === question.target;
              const isDimmed = solved && c.organId !== question.target;
              const ctrlX = (c.pinX + c.badgeX) / 2;
              const d = `M ${c.pinX} ${c.pinY} Q ${ctrlX} ${c.pinY} ${c.badgeX} ${c.badgeY}`;
              return (
                <path
                  key={`line-${c.organId}`}
                  d={d}
                  fill="none"
                  stroke={isSolvedTarget ? '#54C236' : c.accent}
                  strokeWidth={isSolvedTarget ? '1.3' : '0.85'}
                  strokeDasharray={isSolvedTarget ? undefined : '2.2 1.8'}
                  strokeLinecap="round"
                  opacity={isDimmed ? 0.25 : 0.85}
                />
              );
            })}
          </svg>

          {/* Exact Anatomical Pin Dots directly on the Kid's Body */}
          {callouts.map((c) => {
            const isSolvedTarget = solved && c.organId === question.target;
            const isDimmed = solved && c.organId !== question.target;
            return (
              <motion.button
                key={`pin-${c.organId}`}
                type="button"
                disabled={disabled}
                onClick={() => {
                  playPop();
                  pickOrgan(c.organId);
                }}
                style={{
                  left: `${c.pinX}%`,
                  top: `${c.pinY}%`,
                  backgroundColor: isSolvedTarget ? '#54C236' : c.accent,
                }}
                animate={
                  isSolvedTarget
                    ? { scale: [1, 1.45, 1] }
                    : isDimmed
                      ? { scale: 0.75, opacity: 0.35 }
                      : { scale: [1, 1.25, 1], opacity: 1 }
                }
                transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
                aria-label={`Titik ${c.nameId}`}
                className="absolute z-20 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 cursor-pointer rounded-full border-2 border-white shadow-sm"
              />
            );
          })}

          {/* Spacious Side Callout Organ Bubbles (Zero Face/Body Occlusion!) */}
          {callouts.map((c) => {
            const isSolvedTarget = solved && c.organId === question.target;
            const isDimmed = solved && c.organId !== question.target;
            return (
              <motion.button
                key={`badge-${c.organId}`}
                type="button"
                disabled={disabled}
                onClick={() => {
                  playPop();
                  pickOrgan(c.organId);
                }}
                style={{
                  left: `${c.badgeX}%`,
                  top: `${c.badgeY}%`,
                  borderColor: isSolvedTarget ? '#54C236' : c.accent,
                  backgroundColor: isSolvedTarget ? '#ECFDF5' : '#FFFFFF',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  isSolvedTarget
                    ? {
                        scale: c.organId === 'heart' ? [1.12, 1.28, 1.12] : [1.1, 1.2, 1.1],
                        opacity: 1,
                      }
                    : wrongOrgan === c.organId
                      ? { x: [-6, 6, -4, 4, 0], scale: 1, opacity: 1 }
                      : isDimmed
                        ? { scale: 0.9, opacity: 0.45 }
                        : { scale: 1, opacity: 1 }
                }
                transition={
                  isSolvedTarget
                    ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' }
                    : { type: 'spring', stiffness: 300, damping: 20 }
                }
                whileTap={{ scale: 0.9 }}
                aria-label={c.nameId}
                className="absolute z-20 flex h-13 w-13 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-2xl border-[2.5px] p-1 shadow-md"
              >
                <OrganIconSvg organ={c.organId} size={38} />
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
                Ikuti garis penunjuk atau pilih kartu di bawah!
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
