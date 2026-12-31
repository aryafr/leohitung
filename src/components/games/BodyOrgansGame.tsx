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
          {/* Cerebellum tucked beneath */}
          <ellipse cx="32" cy="48" rx="13" ry="6.5" fill="#C988E6" />
          <path d="M23 48 H41 M25 51 H39" stroke="#A665C7" strokeWidth="1.6" strokeLinecap="round" />
          {/* Left & Right cerebral hemispheres */}
          <path
            d="M32 11 C21 9 11 17 12 28 C8 34 11 45 21 46 C24 49 29 48 32 45 C35 48 40 49 43 46 C53 45 56 34 52 28 C53 17 43 9 32 11 Z"
            fill="#F4A9D6"
            stroke="#CE79B0"
            strokeWidth="2"
          />
          {/* Central longitudinal fissure */}
          <path d="M32 12 V45" stroke="#CE79B0" strokeWidth="2.4" strokeLinecap="round" />
          {/* Detailed rounded cerebral gyri folds */}
          <path
            d="M18 22 Q23 18 27 23 M16 31 Q22 27 27 32 M18 40 Q24 37 28 41 M46 22 Q41 18 37 23 M48 31 Q42 27 37 32 M46 40 Q40 37 36 41"
            fill="none"
            stroke="#C76FA8"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <ellipse cx="22" cy="17" rx="3.5" ry="1.8" transform="rotate(-18 22 17)" fill="#FFFFFF" opacity="0.55" />
        </g>
      )}

      {organ === 'heart' && (
        <g>
          {/* Superior vena cava (blue vessel) */}
          <path d="M22 12 V26" stroke="#4CA8FF" strokeWidth="6.5" strokeLinecap="round" />
          {/* Pulmonary artery (blue branch) */}
          <path d="M34 22 Q42 15 48 18" fill="none" stroke="#4CA8FF" strokeWidth="5" strokeLinecap="round" />
          {/* Curved Red Aortic Arch with 3 top arteries */}
          <path d="M29 22 C28 10 42 10 41 24" fill="none" stroke="#E6423A" strokeWidth="6" strokeLinecap="round" />
          <path d="M31 12 V8 M35 11 V7 M39 12 V9" stroke="#E6423A" strokeWidth="2.6" strokeLinecap="round" />
          {/* Anatomical Plump Heart Chambers */}
          <path
            d="M20 24 C14 29 14 41 22 49 C28 55 37 58 42 54 C49 48 51 35 45 26 C40 20 26 19 20 24 Z"
            fill="#F4544C"
            stroke="#C9332B"
            strokeWidth="1.8"
          />
          {/* Subtle coronary vessels & specular highlight */}
          <path d="M33 27 Q35 37 30 46 M34 35 Q39 39 42 43" fill="none" stroke="#FFB8B3" strokeWidth="1.8" strokeLinecap="round" opacity="0.85" />
          <ellipse cx="23" cy="34" rx="3" ry="6.5" transform="rotate(-16 23 34)" fill="#FF9E96" opacity="0.55" />
        </g>
      )}

      {organ === 'lungs' && (
        <g>
          {/* Ringed sky-blue trachea & bronchi */}
          <rect x="29.5" y="8" width="5" height="19" rx="2.5" fill="#5CB4FF" />
          <path d="M29.5 12 H34.5 M29.5 16 H34.5 M29.5 20 H34.5" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.8" />
          <path d="M32 25 L23 33 M32 25 L41 33" stroke="#5CB4FF" strokeWidth="4" strokeLinecap="round" />
          {/* Left & Right Spongy Pink Lung Lobes */}
          <path
            d="M27 21 C17 22 9 32 10 47 C11 54 18 56 24 53 C28 51 28 45 27 38 Z"
            fill="#FF86A6"
            stroke="#DF5F83"
            strokeWidth="1.8"
          />
          <path
            d="M37 21 C47 22 55 32 54 47 C53 54 46 56 40 53 C36 51 36 45 37 38 Z"
            fill="#FF86A6"
            stroke="#DF5F83"
            strokeWidth="1.8"
          />
          {/* Subtle inner bronchial branches */}
          <path d="M23 33 L18 39 M21 36 L23 44 M41 33 L46 39 M43 36 L41 44" stroke="#FFD0DD" strokeWidth="2" strokeLinecap="round" />
          <ellipse cx="16" cy="34" rx="2.2" ry="5.5" transform="rotate(14 16 34)" fill="#FFFFFF" opacity="0.4" />
          <ellipse cx="48" cy="34" rx="2.2" ry="5.5" transform="rotate(-14 48 34)" fill="#FFFFFF" opacity="0.4" />
        </g>
      )}

      {organ === 'stomach' && (
        <g>
          {/* Esophagus top + J-shaped pouch + curved duodenum */}
          <path
            d="M27 9 C27 17 25 22 20 26 C11 33 12 49 25 53 C38 57 52 48 52 34 C52 23 43 18 36 22 C33 24 32 18 33 9"
            fill="#FFA852"
            stroke="#DC7B2B"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Duodenum lower curve */}
          <path d="M18 46 Q11 49 12 56" fill="none" stroke="#F49442" strokeWidth="6" strokeLinecap="round" />
          <path d="M22 39 Q32 46 42 38" fill="none" stroke="#FFF2D6" strokeWidth="2.6" strokeLinecap="round" opacity="0.85" />
          <ellipse cx="42" cy="29" rx="3" ry="5.5" transform="rotate(-24 42 29)" fill="#FFD9A8" opacity="0.6" />
        </g>
      )}

      {organ === 'liver' && (
        <g>
          {/* Cute emerald-green gallbladder tucked underneath */}
          <ellipse cx="36" cy="45" rx="6" ry="4.2" transform="rotate(18 36 45)" fill="#45C466" stroke="#2B9949" strokeWidth="1.6" />
          {/* Two-lobe anatomical wedge liver */}
          <path
            d="M10 34 C10 20 24 14 43 17 C53 19 56 25 52 32 C48 39 39 39 30 43 C19 48 10 44 10 34 Z"
            fill="#D96548"
            stroke="#A8432B"
            strokeWidth="1.8"
          />
          {/* Falciform ligament subtle divider */}
          <path d="M35 17 Q34 28 31 39" fill="none" stroke="#F3B8A6" strokeWidth="2.4" strokeLinecap="round" opacity="0.8" />
          <ellipse cx="23" cy="26" rx="6" ry="2.8" transform="rotate(-14 23 26)" fill="#F3A688" opacity="0.55" />
        </g>
      )}

      {organ === 'eyes' && (
        <g>
          {/* Twin sparkling child eyes with eyebrows */}
          <path d="M10 22 Q19 16 28 21" fill="none" stroke="#6E4427" strokeWidth="3" strokeLinecap="round" />
          <path d="M36 21 Q45 16 54 22" fill="none" stroke="#6E4427" strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="19" cy="35" rx="11.5" ry="9" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2.4" />
          <ellipse cx="45" cy="35" rx="11.5" ry="9" fill="#FFFFFF" stroke="#3B82F6" strokeWidth="2.4" />
          <circle cx="20" cy="35" r="5.8" fill="#5A341C" />
          <circle cx="44" cy="35" r="5.8" fill="#5A341C" />
          <circle cx="20" cy="35" r="3" fill="#1E140D" />
          <circle cx="44" cy="35" r="3" fill="#1E140D" />
          <circle cx="18" cy="32.5" r="1.8" fill="#FFFFFF" />
          <circle cx="42" cy="32.5" r="1.8" fill="#FFFFFF" />
        </g>
      )}

      {organ === 'ears' && (
        <g>
          <path
            d="M25 14 C39 10 50 20 48 34 C47 44 40 53 31 54 C24 55 20 50 22 44"
            fill="#FFCAA6"
            stroke="#DF8E5C"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M30 23 C37 22 41 28 39 36 C38 41 34 44 29 42"
            fill="none"
            stroke="#CE7947"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <path d="M14 25 Q9 32 14 39 M9 28 Q6 32 9 36" fill="none" stroke="#4EA8FF" strokeWidth="2.8" strokeLinecap="round" />
        </g>
      )}

      {organ === 'nose' && (
        <g>
          <path
            d="M31 13 C31 23 44 33 44 41 C44 48 37 51 32 49 C27 51 20 48 20 41 C20 35 25 29 27 23"
            fill="#FFC8A2"
            stroke="#DF8D5B"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="43" r="2.6" fill="#C46E3E" />
          <circle cx="38" cy="43" r="2.6" fill="#C46E3E" />
          <path d="M47 44 Q54 42 53 36" fill="none" stroke="#4FD1C5" strokeWidth="2.6" strokeLinecap="round" />
        </g>
      )}

      {organ === 'mouth' && (
        <g>
          <path
            d="M10 28 Q22 22 32 26 Q42 22 54 28 C51 46 42 52 32 52 C22 52 13 46 10 28 Z"
            fill="#FF5A87"
            stroke="#DB3A67"
            strokeWidth="1.8"
          />
          <path d="M18 29 H46 V35 Q32 37 18 35 Z" fill="#FFFFFF" />
          <ellipse cx="32" cy="45" rx="10" ry="4.5" fill="#FF9CB8" />
        </g>
      )}

      {organ === 'hands' && (
        <g fill="#FFC89E" stroke="#DF8F5D" strokeWidth="2" strokeLinejoin="round">
          <rect x="20" y="30" width="24" height="23" rx="10" />
          <rect x="13" y="26" width="7" height="16" rx="3.5" transform="rotate(-24 16 34)" />
          <rect x="21" y="13" width="6.5" height="20" rx="3.2" />
          <rect x="29" y="10" width="6.5" height="22" rx="3.2" />
          <rect x="37" y="13" width="6.5" height="20" rx="3.2" />
          <rect x="44" y="20" width="6" height="16" rx="3" transform="rotate(14 46 27)" />
          <path d="M25 40 Q32 44 39 40" fill="none" stroke="#DF8F5D" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {organ === 'feet' && (
        <g>
          {/* Cute pair of bare child feet showing 5 toes each! */}
          <g fill="#FFC89E" stroke="#DF8F5D" strokeWidth="1.8">
            {/* Left foot sole + 5 toes */}
            <path d="M14 28 C12 36 14 49 20 51 C26 52 28 45 27 36 C27 30 24 25 19 25 C16 25 15 26 14 28 Z" />
            <circle cx="24" cy="20" r="3.4" />
            <circle cx="19.5" cy="19" r="2.3" />
            <circle cx="15.8" cy="20.5" r="2" />
            <circle cx="12.8" cy="22.8" r="1.8" />
            <circle cx="10.8" cy="25.8" r="1.6" />
            {/* Right foot sole + 5 toes */}
            <path d="M50 28 C52 36 50 49 44 51 C38 52 36 45 37 36 C37 30 40 25 45 25 C48 25 49 26 50 28 Z" />
            <circle cx="40" cy="20" r="3.4" />
            <circle cx="44.5" cy="19" r="2.3" />
            <circle cx="48.2" cy="20.5" r="2" />
            <circle cx="51.2" cy="22.8" r="1.8" />
            <circle cx="53.2" cy="25.8" r="1.6" />
          </g>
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
