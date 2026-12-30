import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { INDONESIAN_NUMBERS, playCountTick, speakId } from '../../lib/sound';
import type { CompareQuestion } from '../../types/game';
import { CuteFrog, CuteMonkey } from '../Mascots';

interface CompareGameProps {
  question: CompareQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

export function CompareGame({ question, disabled, onAnswer }: CompareGameProps) {
  const [wrongChoice, setWrongChoice] = useState<string | null>(null);
  const [tappedFrogs, setTappedFrogs] = useState<number[]>([]);
  const [tappedMonkeys, setTappedMonkeys] = useState<number[]>([]);

  useEffect(() => {
    setWrongChoice(null);
    setTappedFrogs([]);
    setTappedMonkeys([]);
  }, [question]);

  function handleTapFrog(idx: number) {
    if (!tappedFrogs.includes(idx)) {
      const next = [...tappedFrogs, idx];
      setTappedFrogs(next);
      playCountTick(next.length - 1);
      speakId(INDONESIAN_NUMBERS[next.length] ?? String(next.length));
    } else {
      playCountTick(idx);
    }
  }

  function handleTapMonkey(idx: number) {
    if (!tappedMonkeys.includes(idx)) {
      const next = [...tappedMonkeys, idx];
      setTappedMonkeys(next);
      playCountTick(next.length - 1);
      speakId(INDONESIAN_NUMBERS[next.length] ?? String(next.length));
    } else {
      playCountTick(idx);
    }
  }

  function choose(choice: 'frog' | 'equal' | 'monkey') {
    if (disabled) return;
    const correct = choice === question.answer;
    if (!correct) {
      setWrongChoice(choice);
      window.setTimeout(() => setWrongChoice(null), 550);
    }
    onAnswer(correct);
  }

  return (
    <div className="flex flex-1 flex-col justify-between px-5 pt-2 pb-5">
      {/* Animals Playground */}
      <div className="flex flex-1 flex-col items-center justify-center gap-5">
        {/* Top Group: Frogs */}
        <div className="flex min-h-[115px] max-w-[290px] flex-wrap items-center justify-center gap-3">
          {Array.from({ length: question.frogs }).map((_, idx) => {
            const countPos = tappedFrogs.indexOf(idx);
            return (
              <motion.button
                key={`f-${idx}`}
                type="button"
                initial={{ scale: 0, y: -12 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ delay: idx * 0.07, type: 'spring', stiffness: 280, damping: 18 }}
                whileTap={{ scale: 1.18 }}
                onClick={() => handleTapFrog(idx)}
                className="relative cursor-pointer"
              >
                <CuteFrog size={question.frogs >= 5 ? 60 : 72} />
                {countPos !== -1 && (
                  <span className="font-playful absolute -top-1.5 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#54C236] text-[13px] font-bold text-white shadow">
                    {countPos + 1}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        {/* Dashed Divider */}
        <div className="w-3/4 border-t-[3px] border-dashed border-[#E2E7F0]" />

        {/* Bottom Group: Monkeys */}
        <div className="flex min-h-[115px] max-w-[290px] flex-wrap items-center justify-center gap-3">
          {Array.from({ length: question.monkeys }).map((_, idx) => {
            const countPos = tappedMonkeys.indexOf(idx);
            return (
              <motion.button
                key={`m-${idx}`}
                type="button"
                initial={{ scale: 0, y: 12 }}
                animate={{ scale: 1, y: 0 }}
                transition={{ delay: idx * 0.07, type: 'spring', stiffness: 280, damping: 18 }}
                whileTap={{ scale: 1.18 }}
                onClick={() => handleTapMonkey(idx)}
                className="relative cursor-pointer"
              >
                <CuteMonkey size={question.monkeys >= 5 ? 60 : 72} />
                {countPos !== -1 && (
                  <span className="font-playful absolute -top-1.5 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-[#EA8C2A] text-[13px] font-bold text-white shadow">
                    {countPos + 1}
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Bottom Yellow Rounded Choice Dock */}
      <div className="rounded-[28px] bg-[#FFE066] p-3 shadow-[0_6px_0_#E6BE36]">
        <div className="grid grid-cols-3 gap-3">
          {(
            [
              { id: 'frog' as const, label: 'Katak lebih banyak' },
              { id: 'equal' as const, label: 'Sama banyak' },
              { id: 'monkey' as const, label: 'Monyet lebih banyak' },
            ]
          ).map((btn) => (
            <motion.button
              key={btn.id}
              type="button"
              disabled={disabled}
              animate={
                wrongChoice === btn.id ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }
              }
              transition={{ duration: 0.35 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => choose(btn.id)}
              aria-label={btn.label}
              className="kid-btn flex h-[74px] cursor-pointer items-center justify-center rounded-[20px] bg-white shadow-[0_5px_0_#E5D28E] disabled:opacity-75"
            >
              {btn.id === 'frog' && <CuteFrog size={50} />}
              {btn.id === 'equal' && (
                <span className="font-playful text-[42px] leading-none font-bold text-[#4EA8FF]">
                  =
                </span>
              )}
              {btn.id === 'monkey' && <CuteMonkey size={50} />}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
