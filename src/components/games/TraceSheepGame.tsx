import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { INDONESIAN_NUMBERS, playCountTick, speakId } from '../../lib/sound';
import type { TraceQuestion } from '../../types/game';
import { CuteSheep } from '../Mascots';

interface TraceSheepGameProps {
  question: TraceQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

/**
 * Interactive guided SVG waypoints & smooth paths for digits 1..9 in 200x210 space.
 * Children can drag smoothly along the glowing golden arrow cursor (or tap checkpoints!)
 * so it feels effortless on both touchscreens and mouse!
 */
const DIGIT_TRACES: Record<
  number,
  { path: string; points: [number, number][] }
> = {
  1: {
    path: 'M 86 58 L 110 34 L 110 176',
    points: [
      [86, 58],
      [110, 36],
      [110, 82],
      [110, 128],
      [110, 174],
    ],
  },
  2: {
    path: 'M 62 66 C 68 30, 142 28, 144 68 C 146 104, 68 136, 58 174 L 148 174',
    points: [
      [62, 66],
      [104, 34],
      [142, 68],
      [104, 124],
      [60, 172],
      [146, 174],
    ],
  },
  3: {
    path: 'M 64 56 C 84 28, 144 32, 142 68 C 140 96, 108 102, 92 104 C 122 106, 148 122, 144 152 C 140 184, 82 186, 62 162',
    points: [
      [64, 56],
      [118, 38],
      [138, 76],
      [96, 104],
      [142, 138],
      [112, 176],
      [64, 162],
    ],
  },
  4: {
    path: 'M 126 36 L 58 128 L 154 128 M 126 36 L 126 176',
    points: [
      [126, 36],
      [92, 82],
      [60, 128],
      [112, 128],
      [152, 128],
      [126, 174],
    ],
  },
  5: {
    path: 'M 142 38 L 72 38 L 66 98 C 96 84, 146 98, 144 138 C 142 178, 86 184, 62 164',
    points: [
      [142, 38],
      [74, 38],
      [68, 96],
      [122, 104],
      [140, 144],
      [96, 176],
      [64, 164],
    ],
  },
  6: {
    path: 'M 136 42 C 92 36, 56 84, 58 134 C 60 176, 142 180, 144 138 C 146 102, 86 96, 62 126',
    points: [
      [134, 42],
      [82, 68],
      [58, 128],
      [100, 174],
      [142, 140],
      [106, 106],
    ],
  },
  7: {
    path: 'M 56 42 L 146 42 L 86 176',
    points: [
      [56, 42],
      [102, 42],
      [144, 42],
      [116, 108],
      [86, 174],
    ],
  },
  8: {
    path: 'M 100 102 C 62 88, 66 36, 102 36 C 138 36, 142 88, 100 102 C 56 118, 56 176, 102 176 C 148 176, 146 118, 100 102',
    points: [
      [100, 36],
      [134, 68],
      [100, 102],
      [64, 142],
      [102, 176],
      [138, 140],
      [70, 68],
    ],
  },
  9: {
    path: 'M 138 84 C 136 42, 62 40, 60 82 C 58 122, 134 122, 138 84 L 132 140 C 128 174, 88 182, 66 168',
    points: [
      [136, 84],
      [100, 44],
      [62, 82],
      [102, 114],
      [136, 106],
      [126, 154],
      [70, 168],
    ],
  },
};

export function TraceSheepGame({
  question,
  disabled,
  onAnswer,
}: TraceSheepGameProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [stepIdx, setStepIdx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [countedSheep, setCountedSheep] = useState<number[]>([]);
  const [completed, setCompleted] = useState(false);

  const trace = DIGIT_TRACES[question.digit] ?? DIGIT_TRACES[3];
  const progressRatio = stepIdx / Math.max(1, trace.points.length - 1);
  const cursorPt = trace.points[Math.min(stepIdx, trace.points.length - 1)];

  useEffect(() => {
    setStepIdx(0);
    setDragging(false);
    setCountedSheep([]);
    setCompleted(false);
  }, [question]);

  function handleTapSheep(idx: number) {
    if (!countedSheep.includes(idx)) {
      const next = [...countedSheep, idx];
      setCountedSheep(next);
      playCountTick(next.length - 1);
      speakId(INDONESIAN_NUMBERS[next.length] ?? String(next.length));
    } else {
      playCountTick(idx);
    }
  }

  function advanceTraceAtPoint(clientX: number, clientY: number) {
    if (disabled || completed || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((clientX - rect.left) / rect.width) * 200;
    const y = ((clientY - rect.top) / rect.height) * 210;

    // Check proximity to current or next target checkpoint (generous kid-friendly 38px radius!)
    const targetIdx = Math.min(stepIdx + 1, trace.points.length - 1);
    const [tx, ty] = trace.points[targetIdx];
    const dist = Math.hypot(x - tx, y - ty);

    if (dist < 42) {
      playCountTick(targetIdx);
      setStepIdx(targetIdx);
      if (targetIdx >= trace.points.length - 1) {
        setCompleted(true);
        setDragging(false);
        onAnswer(true);
      }
    }
  }

  function handlePointerDown(e: React.PointerEvent<SVGSVGElement>) {
    if (disabled || completed) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    advanceTraceAtPoint(e.clientX, e.clientY);
  }

  function handlePointerMove(e: React.PointerEvent<SVGSVGElement>) {
    if (!dragging || disabled || completed) return;
    advanceTraceAtPoint(e.clientX, e.clientY);
  }

  function handlePointerUp() {
    setDragging(false);
  }

  // Also allow tapping directly on the pulsing next checkpoint for youngest kids (age 3-4)
  function handleTapNextDot() {
    if (disabled || completed) return;
    const next = Math.min(stepIdx + 1, trace.points.length - 1);
    playCountTick(next);
    setStepIdx(next);
    if (next >= trace.points.length - 1) {
      setCompleted(true);
      onAnswer(true);
    }
  }

  return (
    <div className="relative flex flex-1 flex-col justify-between overflow-hidden">
      {/* Farm Sky, Red Barn, Apple Tree & White Picket Fence Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[126px] overflow-hidden">
        {/* Soft clouds */}
        <div className="absolute top-3 left-20 h-6 w-16 rounded-full bg-white/75" />
        <div className="absolute top-5 right-24 h-5 w-14 rounded-full bg-white/70" />

        {/* Cute Apple Tree Left */}
        <div className="absolute bottom-2 left-2">
          <div className="h-14 w-14 rounded-full bg-[#68BA38]" />
          <div className="mx-auto -mt-2 h-9 w-3.5 rounded bg-[#8C4A22]" />
          <span className="absolute top-3 left-3 h-2.5 w-2.5 rounded-full bg-[#FF6B6B]" />
          <span className="absolute top-7 left-8 h-2.5 w-2.5 rounded-full bg-[#FF6B6B]" />
        </div>

        {/* Classic Red Barn Right */}
        <svg viewBox="0 0 110 90" className="absolute right-0 bottom-0 h-[86px] w-[108px]">
          <polygon points="55,6 104,42 104,90 6,90 6,42" fill="#B53827" />
          <polyline
            points="4,44 55,6 106,44"
            fill="none"
            stroke="#731F14"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle cx="55" cy="34" r="9" fill="#FFF7D6" stroke="#731F14" strokeWidth="3" />
          <rect x="34" y="54" width="42" height="36" fill="#992A1B" stroke="#FFE7C2" strokeWidth="3" />
          <line x1="34" y1="54" x2="76" y2="90" stroke="#FFE7C2" strokeWidth="2.5" />
          <line x1="76" y1="54" x2="34" y2="90" stroke="#FFE7C2" strokeWidth="2.5" />
        </svg>

        {/* White Picket Fence */}
        <div className="absolute inset-x-0 bottom-0 flex justify-around px-1">
          {Array.from({ length: 16 }).map((_, i) => (
            <div key={i} className="h-7 w-2.5 rounded-t-full bg-white/95 shadow-2xs" />
          ))}
        </div>
        <div className="absolute inset-x-0 bottom-2.5 h-1.5 bg-white/90" />
      </div>

      {/* Lush Green Pasture */}
      <div className="relative z-10 mt-[112px] flex flex-1 flex-col justify-between bg-gradient-to-b from-[#8CD452] to-[#74BF3B] px-4 pt-3 pb-4">
        {/* Counting Sheep Flock */}
        <div className="flex min-h-[118px] flex-wrap items-center justify-center gap-2">
          {Array.from({ length: question.sheepCount }).map((_, idx) => {
            const countPos = countedSheep.indexOf(idx);
            return (
              <motion.button
                key={idx}
                type="button"
                initial={{ scale: 0, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ delay: idx * 0.06, type: 'spring' }}
                whileTap={{ y: -12, scale: 1.12 }}
                onClick={() => handleTapSheep(idx)}
                className="relative cursor-pointer"
              >
                <CuteSheep size={question.sheepCount > 5 ? 58 : 74} />
                {countPos !== -1 && (
                  <span className="font-playful absolute -top-1 right-0 flex h-5 w-5 items-center justify-center rounded-full bg-[#FFCA28] text-[12px] font-bold text-[#4A2511] shadow">
                    {countPos + 1}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Interactive Giant Number Tracing Canvas */}
        <div className="relative mx-auto flex flex-col items-center">
          <svg
            ref={svgRef}
            viewBox="0 0 200 210"
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={handlePointerUp}
            className="h-[220px] w-[210px] touch-none select-none cursor-pointer"
          >
            {/* Dark Grass Base Digit Outline */}
            <path
              d={trace.path}
              fill="none"
              stroke="#4A8E27"
              strokeWidth="36"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Soft dotted inner guide */}
            <path
              d={trace.path}
              fill="none"
              stroke="rgba(255,255,255,0.38)"
              strokeWidth="6"
              strokeDasharray="6 14"
              strokeLinecap="round"
            />
            {/* Glowing Golden Traced Fill */}
            <motion.path
              d={trace.path}
              fill="none"
              stroke="#FFDA47"
              strokeWidth="32"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: Math.max(0.02, progressRatio) }}
              transition={{ type: 'spring', stiffness: 220, damping: 24 }}
            />

            {/* Next Checkpoint Target Ring (tappable or draggable!) */}
            {!completed && stepIdx < trace.points.length - 1 && (
              <g onClick={handleTapNextDot}>
                <circle
                  cx={trace.points[stepIdx + 1][0]}
                  cy={trace.points[stepIdx + 1][1]}
                  r="18"
                  fill="rgba(255, 218, 71, 0.35)"
                />
                <circle
                  cx={trace.points[stepIdx + 1][0]}
                  cy={trace.points[stepIdx + 1][1]}
                  r="8"
                  fill="#FFF8D6"
                />
              </g>
            )}

            {/* Golden Arrow Cursor Bead matching reference! */}
            <motion.g
              animate={{ x: cursorPt[0], y: cursorPt[1] }}
              transition={{ type: 'spring', stiffness: 260, damping: 22 }}
              onClick={handleTapNextDot}
            >
              <circle r="19" fill="#FFCA28" stroke="#FFFFFF" strokeWidth="4" />
              <path
                d="M -4 -5 L 5 0 L -4 5"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </motion.g>
          </svg>

          <p className="font-playful -mt-1 rounded-full bg-black/15 px-3.5 py-1 text-[12px] font-semibold text-white">
            Seret lingkaran kuning mengikuti angka {question.digit}!
          </p>
        </div>
      </div>
    </div>
  );
}
