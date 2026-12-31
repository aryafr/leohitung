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

/**
 * Clean flat-rounded LeoMath-style illustrations for all 11 organs & body parts.
 * Designed for crystal-clear toddler recognition with zero text emojis.
 */
export function OrganIconSvg({
  organ,
  size = 44,
}: {
  organ: BodyOrganId;
  size?: number;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" className="shrink-0">
      {organ === 'brain' && (
        <g>
          {/* Cute fluffy two-hemisphere lavender-pink brain */}
          <path
            d="M32 14 C22 12 13 19 14 29 C10 34 12 45 20 47 C23 51 29 51 32 48 C35 51 41 51 44 47 C52 45 54 34 50 29 C51 19 42 12 32 14 Z"
            fill="#C09BFF"
          />
          <path
            d="M32 16 V48"
            stroke="#9B72F2"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path
            d="M20 26 Q25 22 28 27 M19 36 Q24 33 27 38 M44 26 Q39 22 36 27 M45 36 Q40 33 37 38"
            fill="none"
            stroke="#9B72F2"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="24" cy="20" r="2.2" fill="#FFFFFF" opacity="0.6" />
        </g>
      )}

      {organ === 'heart' && (
        <g>
          {/* Friendly glossy anatomical-cute heart */}
          <path
            d="M32 54 C28 50 11 39 11 25 C11 16 18 11 25 13 C29 14 31 17 32 20 C33 17 35 14 39 13 C46 11 53 16 53 25 C53 39 36 50 32 54 Z"
            fill="#F45145"
          />
          <ellipse
            cx="22"
            cy="23"
            rx="4"
            ry="7"
            transform="rotate(24 22 23)"
            fill="#FF9E96"
            opacity="0.65"
          />
          <path
            d="M22 33 L27 33 L30 27 L34 38 L37 33 L42 33"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {organ === 'lungs' && (
        <g>
          {/* Trachea */}
          <path
            d="M32 10 V27 M32 24 L24 30 M32 24 L40 30"
            fill="none"
            stroke="#60A5FA"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Left & Right Lungs */}
          <path
            d="M28 21 C18 22 11 32 11 45 C11 52 17 54 23 52 C27 50 28 45 28 38 Z"
            fill="#FF7D9F"
          />
          <path
            d="M36 21 C46 22 53 32 53 45 C53 52 47 54 41 52 C37 50 36 45 36 38 Z"
            fill="#FF7D9F"
          />
          <ellipse cx="18" cy="34" rx="2.5" ry="6" transform="rotate(14 18 34)" fill="#FFC2D2" opacity="0.65" />
          <ellipse cx="46" cy="34" rx="2.5" ry="6" transform="rotate(-14 46 34)" fill="#FFC2D2" opacity="0.65" />
        </g>
      )}

      {organ === 'stomach' && (
        <g>
          {/* Friendly J-shaped golden-coral stomach */}
          <path
            d="M25 11 C25 19 23 23 19 27 C12 34 13 48 24 52 C35 56 49 48 50 35 C51 24 42 18 34 22 C31 24 30 18 31 11"
            fill="#FFA726"
            stroke="#E67E22"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22 39 Q30 45 39 39"
            fill="none"
            stroke="#FFF2CC"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.85"
          />
        </g>
      )}

      {organ === 'liver' && (
        <g>
          {/* Smooth warm terracotta liver */}
          <path
            d="M12 34 C12 21 24 16 40 18 C50 19 54 24 52 31 C49 39 38 41 30 45 C20 50 12 45 12 34 Z"
            fill="#D96B43"
          />
          <ellipse cx="26" cy="27" rx="6" ry="3" transform="rotate(-14 26 27)" fill="#F3A688" opacity="0.6" />
        </g>
      )}

      {organ === 'eyes' && (
        <g>
          <ellipse cx="32" cy="32" rx="23" ry="15" fill="#FFFFFF" stroke="#3B93FF" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="10" fill="#3B93FF" />
          <circle cx="32" cy="32" r="5.5" fill="#1E293B" />
          <circle cx="29" cy="29" r="2.6" fill="#FFFFFF" />
        </g>
      )}

      {organ === 'ears' && (
        <g>
          <path
            d="M24 15 C38 11 49 21 47 34 C46 43 40 52 31 53 C24 54 20 49 22 43"
            fill="#FFCAA6"
            stroke="#E89A67"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M29 24 C36 23 40 29 38 36 C37 40 33 43 29 42"
            fill="none"
            stroke="#D9834F"
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M13 26 Q9 32 13 38" fill="none" stroke="#4EA8FF" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}

      {organ === 'nose' && (
        <g>
          <path
            d="M32 14 C32 24 44 33 44 41 C44 48 37 51 32 49 C27 51 20 48 20 41 C20 35 26 29 28 24"
            fill="#FFC8A2"
            stroke="#E59562"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="43" r="2.6" fill="#C97343" />
          <circle cx="38" cy="43" r="2.6" fill="#C97343" />
        </g>
      )}

      {organ === 'mouth' && (
        <g>
          <path
            d="M12 29 Q32 24 52 29 C50 45 41 51 32 51 C23 51 14 45 12 29 Z"
            fill="#FF5C8A"
          />
          <path d="M19 30 H45 V35 Q32 37 19 35 Z" fill="#FFFFFF" />
          <ellipse cx="32" cy="45" rx="9" ry="4" fill="#FF9BB8" />
        </g>
      )}

      {organ === 'hands' && (
        <g fill="#FFC89E" stroke="#E59866" strokeWidth="2.2" strokeLinejoin="round">
          <rect x="20" y="30" width="24" height="23" rx="10" />
          <rect x="15" y="25" width="7" height="16" rx="3.5" transform="rotate(-18 18 32)" />
          <rect x="21" y="13" width="6.5" height="20" rx="3.2" />
          <rect x="29" y="10" width="6.5" height="22" rx="3.2" />
          <rect x="37" y="13" width="6.5" height="20" rx="3.2" />
          <rect x="44" y="20" width="6" height="16" rx="3" transform="rotate(14 46 27)" />
        </g>
      )}

      {organ === 'feet' && (
        <g>
          {/* Cute colorful kids sneaker/foot */}
          <path
            d="M15 22 L28 22 L33 34 C41 34 51 37 52 45 C52 49 48 51 43 51 L17 51 C13 51 11 48 11 44 L15 22 Z"
            fill="#6366F1"
          />
          <rect x="11" y="46" width="41" height="6" rx="3" fill="#FFFFFF" />
          <line x1="30" y1="30" x2="36" y2="30" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="32" y1="35" x2="39" y2="35" stroke="#FFFFFF" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}
    </svg>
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
        <div className="relative flex h-[284px] w-[256px] items-center justify-center rounded-[32px] border-2 border-white/85 bg-white/94 shadow-[0_16px_38px_-12px_rgba(25,78,168,0.28)]">
          {/* Cute Friendly Flat-Vector Kid Body Diagram */}
          <svg
            viewBox="0 0 220 270"
            className="pointer-events-none h-[264px] w-[216px] select-none"
          >
            {/* Soft ground oval */}
            <ellipse cx="110" cy="252" rx="64" ry="9" fill="#E6F3FF" />

            {/* Legs & Shorts */}
            <rect x="82" y="176" width="21" height="58" rx="10" fill="#FFCAA0" />
            <rect x="117" y="176" width="21" height="58" rx="10" fill="#FFCAA0" />
            {/* Cute Sneakers */}
            <rect x="74" y="226" width="32" height="16" rx="8" fill="#6366F1" />
            <rect x="114" y="226" width="32" height="16" rx="8" fill="#6366F1" />
            <rect x="74" y="238" width="32" height="4.5" rx="2" fill="#FFFFFF" />
            <rect x="114" y="238" width="32" height="4.5" rx="2" fill="#FFFFFF" />

            {/* Arms */}
            <path
              d="M72 114 Q42 126 42 150"
              fill="none"
              stroke="#FFCAA0"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <path
              d="M148 114 Q178 126 178 150"
              fill="none"
              stroke="#FFCAA0"
              strokeWidth="18"
              strokeLinecap="round"
            />
            <circle cx="42" cy="152" r="10.5" fill="#FFCAA0" />
            <circle cx="178" cy="152" r="10.5" fill="#FFCAA0" />

            {/* Torso Shirt */}
            <rect x="69" y="100" width="82" height="88" rx="28" fill="#E8F5FF" stroke="#BAE0FF" strokeWidth="3" />
            {/* Cute Shorts */}
            <path d="M74 172 H146 V192 Q146 198 138 198 H116 V188 H104 V198 H82 Q74 198 74 192 Z" fill="#4EA8FF" />

            {/* Neck */}
            <rect x="98" y="84" width="24" height="22" rx="10" fill="#FFCAA0" />

            {/* Ears */}
            <circle cx="65" cy="59" r="11" fill="#FFCAA0" />
            <circle cx="155" cy="59" r="11" fill="#FFCAA0" />

            {/* Head */}
            <circle cx="110" cy="56" r="42" fill="#FFD6B3" />
            {/* Hair crown */}
            <path
              d="M68 50 C70 18 150 18 152 50 C142 36 126 32 110 34 C94 32 78 36 68 50 Z"
              fill="#6E4427"
            />

            {/* Friendly Face Features (dim gently when internal brain X-ray is active) */}
            <g opacity={showInternalXray ? 0.5 : 1}>
              <circle cx="94" cy="59" r="4" fill="#3B2314" />
              <circle cx="126" cy="59" r="4" fill="#3B2314" />
              <circle cx="92.8" cy="57.6" r="1.4" fill="#FFFFFF" />
              <circle cx="124.8" cy="57.6" r="1.4" fill="#FFFFFF" />
              <circle cx="85" cy="67" r="5" fill="#FF92A5" opacity="0.45" />
              <circle cx="135" cy="67" r="5" fill="#FF92A5" opacity="0.45" />
              <path d="M101 73 Q110 81 119 73" fill="none" stroke="#8C4A22" strokeWidth="3" strokeLinecap="round" />
            </g>

            {/* Translucent X-Ray Chest Window when internal organs appear */}
            {showInternalXray && (
              <rect
                x="78"
                y="108"
                width="64"
                height="66"
                rx="22"
                fill="#FFFFFF"
                fillOpacity="0.82"
                stroke="#7CC4FA"
                strokeWidth="2.5"
                strokeDasharray="5 5"
              />
            )}
          </svg>

          {/* Interactive Clickable Organ Hotspots directly on the Kid's Body! */}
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
                  backgroundColor: isSolvedTarget ? '#ECFDF5' : '#FFFFFF',
                }}
                initial={{ scale: 0, opacity: 0 }}
                animate={
                  isSolvedTarget
                    ? {
                        scale: organId === 'heart' ? [1.15, 1.32, 1.15] : [1.15, 1.24, 1.15],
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
                className="absolute z-20 flex h-10 w-10 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border-[2.5px] shadow-md"
              >
                <OrganIconSvg organ={organId} size={27} />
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
                className={`kid-btn flex h-[86px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[20px] px-1 transition disabled:opacity-80 ${
                  isCorrectPick
                    ? 'bg-[#ECFDF5] shadow-[0_5px_0_#54C236] ring-2 ring-[#54C236]'
                    : 'bg-white shadow-[0_5px_0_#C7DCF8]'
                }`}
              >
                <OrganIconSvg organ={organId} size={42} />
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
