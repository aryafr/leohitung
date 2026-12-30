import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { INDONESIAN_NUMBERS, playCountTick, speakId } from '../../lib/sound';
import type { EggsQuestion } from '../../types/game';
import { CuteChick, CuteEgg } from '../Mascots';

interface CountEggsGameProps {
  question: EggsQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

const OPTION_COLORS = ['#9C7BFF', '#44A8F8', '#FF6B9D'];

export function CountEggsGame({
  question,
  disabled,
  onAnswer,
}: CountEggsGameProps) {
  const [countedKeys, setCountedKeys] = useState<string[]>([]);
  const [wrongNum, setWrongNum] = useState<number | null>(null);

  useEffect(() => {
    setCountedKeys([]);
    setWrongNum(null);
  }, [question]);

  function handleTapEgg(key: string) {
    if (!countedKeys.includes(key)) {
      const next = [...countedKeys, key];
      setCountedKeys(next);
      playCountTick(next.length - 1);
      speakId(INDONESIAN_NUMBERS[next.length] ?? String(next.length));
    } else {
      playCountTick(countedKeys.indexOf(key));
    }
  }

  function pickOption(num: number) {
    if (disabled) return;
    const correct = num === question.eggCount;
    if (!correct) {
      setWrongNum(num);
      window.setTimeout(() => setWrongNum(null), 550);
    }
    onAnswer(correct);
  }

  return (
    <div className="relative flex flex-1 flex-col justify-between overflow-hidden pt-2 pb-5">
      {/* Lush green hill + seamlessly nestled bushes backdrop */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[76%] rounded-t-[48px] bg-[#79C743]" />
      <div className="pointer-events-none absolute inset-x-0 bottom-[70%] flex items-end justify-center -space-x-6">
        <div className="h-16 w-24 rounded-full bg-[#5DB330]" />
        <div className="h-24 w-32 rounded-full bg-[#52A627]" />
        <div className="h-20 w-28 rounded-full bg-[#64BA35]" />
        <div className="h-16 w-24 rounded-full bg-[#52A627]" />
      </div>

      {/* 3-Shelf Wooden Chicken Coop with Golden Hay */}
      <div className="relative z-10 mx-auto my-auto w-full max-w-[320px] px-4">
        <div className="relative rounded-[20px] border-x-[10px] border-[#FCE9B8] bg-[#B4631E]/85 px-2 py-2 shadow-lg">
          {/* Wooden side posts */}
          <div className="space-y-2.5">
            {question.shelves.map((row, rIdx) => (
              <div key={rIdx} className="relative">
                {/* Golden straw hay wave */}
                <div className="grid grid-cols-3 items-end justify-items-center rounded-t-xl bg-gradient-to-b from-[#FFA726]/20 via-[#FFA726]/70 to-[#F58216] px-2 pt-2 pb-1">
                  {row.map((cell, cIdx) => {
                    const key = `${rIdx}-${cIdx}`;
                    const countIndex = countedKeys.indexOf(key);
                    return (
                      <div
                        key={key}
                        className="flex h-[68px] items-end justify-center"
                      >
                        {cell === 'egg' && (
                          <motion.button
                            type="button"
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{
                              delay: (rIdx * 3 + cIdx) * 0.05,
                              type: 'spring',
                            }}
                            whileTap={{ scale: 1.16, y: -5 }}
                            onClick={() => handleTapEgg(key)}
                            className="cursor-pointer"
                            aria-label="Sentuh telur untuk menghitung"
                          >
                            <CuteEgg
                              size={46}
                              counted={countIndex !== -1}
                              countNum={countIndex !== -1 ? countIndex + 1 : undefined}
                            />
                          </motion.button>
                        )}
                        {cell === 'chick' && (
                          <motion.div
                            animate={{ y: [0, -4, 0] }}
                            transition={{
                              duration: 2.2,
                              repeat: Infinity,
                              delay: cIdx * 0.4,
                            }}
                          >
                            <CuteChick size={54} />
                          </motion.div>
                        )}
                      </div>
                    );
                  })}
                </div>
                {/* Cream wooden shelf plank */}
                <div className="h-3.5 w-full rounded-full bg-[#FFF0C7] shadow-sm" />
              </div>
            ))}
          </div>
        </div>
        <p className="font-playful mt-2 text-center text-[12px] font-semibold text-white/95 drop-shadow-xs">
          Sentuh setiap telur untuk ikut berhitung!
        </p>
      </div>

      {/* Bottom Green Dock with 3 Giant Colorful Numbers */}
      <div className="relative z-10 mx-5 rounded-[28px] bg-[#A2E05E] p-3 shadow-[0_6px_0_#59A628]">
        <div className="grid grid-cols-3 gap-3">
          {question.options.map((num, idx) => (
            <motion.button
              key={num}
              type="button"
              disabled={disabled}
              animate={wrongNum === num ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
              transition={{ duration: 0.35 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => pickOption(num)}
              style={{ color: OPTION_COLORS[idx % OPTION_COLORS.length] }}
              className="kid-btn font-playful flex h-[72px] cursor-pointer items-center justify-center rounded-[20px] bg-white text-[42px] leading-none font-bold shadow-[0_5px_0_#85C742] disabled:opacity-75"
            >
              {num}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
