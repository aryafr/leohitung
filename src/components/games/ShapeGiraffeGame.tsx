import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { SHAPE_LABELS_ID } from '../../lib/questionGenerator';
import type { ShapeKind, ShapeQuestion } from '../../types/game';
import { CuteGiraffeHead } from '../Mascots';

interface ShapeGiraffeGameProps {
  question: ShapeQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

const SHAPE_COLORS: Record<ShapeKind, string> = {
  triangle: '#FFA726',
  circle: '#38BDF8',
  square: '#9C7BFF',
  hexagon: '#FF6B8B',
  diamond: '#65C93A',
  star: '#FFCA28',
};

function ShapeOutlineSvg({
  kind,
  size = 44,
  strokeWidth = 5.5,
  color,
}: {
  kind: ShapeKind;
  size?: number;
  strokeWidth?: number;
  color: string;
}) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64">
      {kind === 'triangle' && (
        <polygon
          points="32,10 55,52 9,52"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {kind === 'circle' && (
        <circle
          cx="32"
          cy="32"
          r="21"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
        />
      )}
      {kind === 'square' && (
        <rect
          x="13"
          y="13"
          width="38"
          height="38"
          rx="6"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
        />
      )}
      {kind === 'hexagon' && (
        <polygon
          points="32,9 52,20 52,44 32,55 12,44 12,20"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {kind === 'diamond' && (
        <polygon
          points="32,8 56,32 32,56 8,32"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinejoin="round"
        />
      )}
      {kind === 'star' && (
        <polygon
          points="32,8 39,23 55,25 43,36 46,53 32,45 18,53 21,36 9,25 25,23"
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth - 0.8}
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

const BIG_SHAPE_PATHS: Record<ShapeKind, string> = {
  triangle: 'M 140 38 L 242 222 L 38 222 Z',
  circle: 'M 140 38 A 96 96 0 1 1 139.9 38 Z',
  square: 'M 48 48 L 232 48 L 232 232 L 48 232 Z',
  hexagon: 'M 140 34 L 232 86 L 232 190 L 140 242 L 48 190 L 48 86 Z',
  diamond: 'M 140 28 L 244 138 L 140 248 L 36 138 Z',
  star: 'M 140 28 L 172 96 L 246 106 L 192 158 L 206 232 L 140 196 L 74 232 L 88 158 L 34 106 L 108 96 Z',
};

export function ShapeGiraffeGame({
  question,
  disabled,
  onAnswer,
}: ShapeGiraffeGameProps) {
  const [wrongKind, setWrongKind] = useState<ShapeKind | null>(null);

  useEffect(() => {
    setWrongKind(null);
  }, [question]);

  function pick(kind: ShapeKind) {
    if (disabled) return;
    const correct = kind === question.target;
    if (!correct) {
      setWrongKind(kind);
      window.setTimeout(() => setWrongKind(null), 550);
    }
    onAnswer(correct);
  }

  return (
    <div className="flex flex-1 flex-col justify-between px-5 pt-2 pb-5">
      {/* Giant Animated Giraffe-Patterned Shape Stage */}
      <div className="relative flex flex-1 items-center justify-center">
        <div className="relative h-[280px] w-[280px]">
          <svg viewBox="0 0 280 280" className="h-full w-full overflow-visible">
            {/* Soft blue-indigo dashed track */}
            <path
              d={BIG_SHAPE_PATHS[question.target]}
              fill="none"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="30"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            {/* Giraffe golden yellow animated progressive trace */}
            <motion.path
              key={question.target}
              d={BIG_SHAPE_PATHS[question.target]}
              fill="none"
              stroke="#FFD449"
              strokeWidth="26"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={{ pathLength: 0.15 }}
              animate={{ pathLength: [0.15, 1, 0.72] }}
              transition={{
                duration: 3.4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            {/* Cute giraffe spots accent */}
            <path
              d={BIG_SHAPE_PATHS[question.target]}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="10"
              strokeDasharray="2 28"
              strokeLinecap="round"
              opacity="0.7"
            />
          </svg>

          {/* Animated Bouncing Cute Giraffe Head inside/near shape */}
          <motion.div
            animate={{ y: [-6, 6, -6], rotate: [-5, 5, -5] }}
            transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 drop-shadow-md"
          >
            <CuteGiraffeHead size={76} />
          </motion.div>
        </div>
      </div>

      {/* Bottom Choice Dock */}
      <div className="rounded-[28px] bg-[#9EA9FF]/55 p-3 shadow-[0_6px_0_rgba(52,63,168,0.35)] backdrop-blur-xs">
        <div className="grid grid-cols-3 gap-3">
          {question.options.map((kind) => (
            <motion.button
              key={kind}
              type="button"
              disabled={disabled}
              animate={wrongKind === kind ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => pick(kind)}
              aria-label={SHAPE_LABELS_ID[kind]}
              className="kid-btn flex h-[80px] cursor-pointer flex-col items-center justify-center gap-1 rounded-[20px] bg-white px-1 shadow-[0_5px_0_#D2D8FA] disabled:opacity-75"
            >
              <ShapeOutlineSvg kind={kind} color={SHAPE_COLORS[kind]} size={40} />
              <span className="font-playful text-[11px] font-bold text-[#4B5570]">
                {SHAPE_LABELS_ID[kind]}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
