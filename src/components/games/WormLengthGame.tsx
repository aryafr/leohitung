import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { WormItem, WormQuestion } from '../../types/game';
import { CuteWorm, WormHeadAvatar } from '../Mascots';

interface WormLengthGameProps {
  question: WormQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

export function WormLengthGame({
  question,
  disabled,
  onAnswer,
}: WormLengthGameProps) {
  const [wrongId, setWrongId] = useState<WormItem['id'] | null>(null);

  useEffect(() => {
    setWrongId(null);
  }, [question]);

  function pick(id: WormItem['id']) {
    if (disabled) return;
    const correct = id === question.answerId;
    if (!correct) {
      setWrongId(id);
      window.setTimeout(() => setWrongId(null), 550);
    }
    onAnswer(correct);
  }

  return (
    <div className="flex flex-1 flex-col justify-between px-5 pt-2 pb-5">
      {/* 4 Cute Segmented Worms on Measurement Lines */}
      <div className="flex flex-1 flex-col justify-center gap-4 py-2">
        {question.worms.map((worm, idx) => (
          <motion.button
            key={worm.id}
            type="button"
            disabled={disabled}
            initial={{ x: -30, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: idx * 0.08, type: 'spring', stiffness: 220, damping: 20 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => pick(worm.id)}
            className="group relative flex w-full cursor-pointer flex-col items-start text-left"
          >
            <CuteWorm
              color={worm.id}
              segments={worm.segments}
              widthPct={worm.widthPct}
            />
            <div className="mt-1 w-full border-b-2 border-dashed border-[#E6EAF2]" />
          </motion.button>
        ))}
      </div>

      {/* Bottom 4 Worm Head Choice Buttons */}
      <div className="rounded-[28px] bg-[#FFE066] p-2.5 shadow-[0_6px_0_#E6BE36]">
        <div className="grid grid-cols-4 gap-2">
          {question.worms.map((worm) => (
            <motion.button
              key={worm.id}
              type="button"
              disabled={disabled}
              animate={
                wrongId === worm.id ? { x: [-7, 7, -5, 5, 0] } : { x: 0 }
              }
              transition={{ duration: 0.35 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => pick(worm.id)}
              aria-label={worm.name}
              className="kid-btn flex h-[68px] cursor-pointer items-center justify-center rounded-[18px] bg-white shadow-[0_5px_0_#E5D28E] disabled:opacity-75"
            >
              <WormHeadAvatar color={worm.id} size={42} />
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
