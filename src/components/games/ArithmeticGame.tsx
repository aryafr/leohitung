import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { RotateCcw, Sparkles } from 'lucide-react';
import {
  INDONESIAN_NUMBERS,
  playCountTick,
  playMergeChime,
  playPop,
  playSubtractPop,
  speakId,
} from '../../lib/sound';
import type { ArithmeticQuestion } from '../../types/game';
import { ArithmeticItemSvg } from '../Mascots';

interface ArithmeticGameProps {
  question: ArithmeticQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

const OPTION_COLORS = ['#0FA892', '#44A8F8', '#FF6B9D'];

export function ArithmeticGame({
  question,
  disabled,
  onAnswer,
}: ArithmeticGameProps) {
  const [countedKeys, setCountedKeys] = useState<string[]>([]);
  const [wrongNum, setWrongNum] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  // For addition: kids can tap "Gabungkan!" to visually slide both trays into one happy basket
  const [merged, setMerged] = useState(false);
  // For subtraction: plays a playful take-away animation right after the question loads
  const [takenAway, setTakenAway] = useState(false);

  useEffect(() => {
    setCountedKeys([]);
    setWrongNum(null);
    setSolved(false);
    setMerged(false);
    setTakenAway(false);

    if (question.operation === 'sub') {
      const timer = window.setTimeout(() => {
        setTakenAway(true);
        playSubtractPop();
      }, 650);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [question]);

  const itemSize =
    question.operation === 'add'
      ? question.answer >= 10
        ? 38
        : question.answer >= 7
          ? 44
          : 52
      : question.leftCount >= 10
        ? 40
        : question.leftCount >= 7
          ? 46
          : 54;

  function handleTapItem(key: string) {
    if (disabled) return;
    if (!countedKeys.includes(key)) {
      const next = [...countedKeys, key];
      setCountedKeys(next);
      playCountTick(next.length - 1);
      speakId(INDONESIAN_NUMBERS[next.length] ?? String(next.length));
    } else {
      playCountTick(countedKeys.indexOf(key));
    }
  }

  function handleToggleMerge() {
    if (disabled) return;
    const next = !merged;
    setMerged(next);
    setCountedKeys([]);
    if (next) {
      playMergeChime();
      speakId('Yuk hitung semuanya bersama-sama!');
    } else {
      playPop();
    }
  }

  function handleReplaySub() {
    if (disabled) return;
    setTakenAway(false);
    setCountedKeys([]);
    playPop();
    window.setTimeout(() => {
      setTakenAway(true);
      playSubtractPop();
    }, 360);
  }

  function pickOption(num: number) {
    if (disabled) return;
    const correct = num === question.answer;
    if (correct) {
      setSolved(true);
      if (question.operation === 'add') setMerged(true);
    } else {
      setWrongNum(num);
      window.setTimeout(() => setWrongNum(null), 520);
    }
    onAnswer(correct);
  }

  const symbol = question.operation === 'add' ? '+' : '−';

  return (
    <div className="relative flex flex-1 flex-col justify-between overflow-hidden px-4 pt-1 pb-5">
      {/* Soft Sunny Orchard Clouds & Hills Backdrop */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] rounded-t-[48px] bg-gradient-to-b from-[#6ED8B8]/55 to-[#3BBFA0]/45" />
      <div className="pointer-events-none absolute top-4 left-6 h-7 w-20 rounded-full bg-white/55 blur-[1px]" />
      <div className="pointer-events-none absolute top-10 right-8 h-6 w-16 rounded-full bg-white/45 blur-[1px]" />

      {/* Big Visual Equation Pill */}
      <div className="relative z-10 flex flex-col items-center">
        <motion.div
          key={`${question.operation}-${question.leftCount}-${question.rightCount}`}
          initial={{ scale: 0.9, opacity: 0, y: -8 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="inline-flex items-center gap-2.5 rounded-[24px] border-2 border-white/85 bg-white/92 px-5 py-2 shadow-[0_10px_24px_-8px_rgba(14,116,100,0.22)] backdrop-blur-md"
        >
          <span className="font-playful flex h-10 min-w-10 items-center justify-center rounded-xl bg-[#E6FBF6] px-2.5 text-[28px] font-bold text-[#0E8F7B]">
            {question.leftCount}
          </span>
          <span
            className={`font-playful flex h-9 w-9 items-center justify-center rounded-full text-[24px] font-bold text-white shadow-xs ${
              question.operation === 'add' ? 'bg-[#FF9F43]' : 'bg-[#FF6B8B]'
            }`}
          >
            {symbol}
          </span>
          <span className="font-playful flex h-10 min-w-10 items-center justify-center rounded-xl bg-[#FFF3DF] px-2.5 text-[28px] font-bold text-[#E67E22]">
            {question.rightCount}
          </span>
          <span className="font-playful text-[26px] font-bold text-[#94A3B8]">=</span>
          <motion.span
            animate={
              solved
                ? { scale: [1, 1.24, 1], backgroundColor: '#54C236', color: '#FFFFFF' }
                : {}
            }
            className={`font-playful flex h-11 min-w-11 items-center justify-center rounded-xl px-2.5 text-[28px] font-bold transition-colors ${
              solved
                ? 'bg-[#54C236] text-white shadow-md'
                : 'border-2 border-dashed border-[#4FD1C5] bg-[#F0FDFA] text-[#0E8F7B]'
            }`}
          >
            {solved ? question.answer : '?'}
          </motion.span>
        </motion.div>
      </div>

      {/* Interactive Concrete Visual Manipulative Stage */}
      <div className="relative z-10 my-auto flex flex-col items-center justify-center py-2">
        {question.operation === 'add' ? (
          <div className="w-full max-w-[348px]">
            <AnimatePresence mode="wait">
              {!merged ? (
                <motion.div
                  key="split-trays"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.94 }}
                  className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2"
                >
                  {/* Left Basket Tray */}
                  <div className="flex min-h-[146px] flex-wrap content-center items-center justify-center gap-1.5 rounded-[26px] border-2 border-white/85 bg-white/88 p-3 shadow-[0_10px_24px_-8px_rgba(14,116,100,0.18)] backdrop-blur-sm">
                    {Array.from({ length: question.leftCount }).map((_, idx) => {
                      const key = `L-${idx}`;
                      const countPos = countedKeys.indexOf(key);
                      return (
                        <motion.button
                          key={key}
                          type="button"
                          initial={{ scale: 0, y: -10 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{
                            delay: idx * 0.055,
                            type: 'spring',
                            stiffness: 320,
                            damping: 18,
                          }}
                          whileTap={{ scale: 1.2, y: -4 }}
                          onClick={() => handleTapItem(key)}
                          className="relative cursor-pointer"
                          aria-label={`Hitung ${question.itemNameId}`}
                        >
                          <ArithmeticItemSvg kind={question.itemKind} size={itemSize} />
                          {countPos !== -1 && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="font-playful absolute -top-1.5 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0FA892] text-[11px] font-bold text-white shadow ring-2 ring-white"
                            >
                              {countPos + 1}
                            </motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>

                  {/* Glowing Plus Connector */}
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                    className="font-playful flex h-10 w-10 self-center items-center justify-center rounded-full bg-[#FF9F43] text-[26px] font-bold text-white shadow-[0_4px_0_#D6791E] ring-3 ring-white"
                  >
                    +
                  </motion.div>

                  {/* Right Basket Tray */}
                  <div className="flex min-h-[146px] flex-wrap content-center items-center justify-center gap-1.5 rounded-[26px] border-2 border-white/85 bg-[#FFFDF4]/92 p-3 shadow-[0_10px_24px_-8px_rgba(217,119,6,0.16)] backdrop-blur-sm">
                    {Array.from({ length: question.rightCount }).map((_, idx) => {
                      const key = `R-${idx}`;
                      const countPos = countedKeys.indexOf(key);
                      return (
                        <motion.button
                          key={key}
                          type="button"
                          initial={{ scale: 0, y: 10 }}
                          animate={{ scale: 1, y: 0 }}
                          transition={{
                            delay: (question.leftCount + idx) * 0.055,
                            type: 'spring',
                            stiffness: 320,
                            damping: 18,
                          }}
                          whileTap={{ scale: 1.2, y: -4 }}
                          onClick={() => handleTapItem(key)}
                          className="relative cursor-pointer"
                          aria-label={`Hitung ${question.itemNameId}`}
                        >
                          <ArithmeticItemSvg kind={question.itemKind} size={itemSize} />
                          {countPos !== -1 && (
                            <motion.span
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              className="font-playful absolute -top-1.5 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#FF9F43] text-[11px] font-bold text-white shadow ring-2 ring-white"
                            >
                              {countPos + 1}
                            </motion.span>
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                </motion.div>
              ) : (
                /* Merged Picnic Basket View */
                <motion.div
                  key="merged-tray"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.92 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                  className="flex min-h-[146px] flex-wrap content-center items-center justify-center gap-2 rounded-[28px] border-2 border-white bg-white/94 p-4 shadow-[0_14px_30px_-10px_rgba(14,116,100,0.25)]"
                >
                  {Array.from({ length: question.answer }).map((_, idx) => {
                    const key = `M-${idx}`;
                    const countPos = countedKeys.indexOf(key);
                    return (
                      <motion.button
                        key={key}
                        type="button"
                        initial={{ scale: 0.6, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        transition={{ delay: idx * 0.035, type: 'spring', stiffness: 320 }}
                        whileTap={{ scale: 1.2, y: -5 }}
                        onClick={() => handleTapItem(key)}
                        className="relative cursor-pointer"
                      >
                        <ArithmeticItemSvg kind={question.itemKind} size={itemSize} />
                        {countPos !== -1 && (
                          <motion.span
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            className="font-playful absolute -top-1.5 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#54C236] text-[11px] font-bold text-white shadow ring-2 ring-white"
                          >
                            {countPos + 1}
                          </motion.span>
                        )}
                      </motion.button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Helpful Interactive Helper Pill */}
            <div className="mt-2.5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleToggleMerge}
                className="kid-btn font-playful inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-[12px] font-bold text-[#0E8F7B] shadow-sm ring-1 ring-[#0FA892]/20"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#FF9F43]" />
                {merged ? 'Pisahkan Keranjang' : 'Gabungkan Semua!'}
              </button>
              <span className="font-playful rounded-full bg-black/10 px-3 py-1 text-[11.5px] font-semibold text-white">
                Ketuk untuk hitung
              </span>
            </div>
          </div>
        ) : (
          /* Visual Subtraction Stage: remaining items stay bright, taken-away items float up & dim! */
          <div className="w-full max-w-[344px]">
            <div className="flex min-h-[156px] flex-wrap content-center items-center justify-center gap-2 rounded-[28px] border-2 border-white/90 bg-white/92 p-4 shadow-[0_12px_28px_-10px_rgba(14,116,100,0.22)] backdrop-blur-sm">
              {Array.from({ length: question.leftCount }).map((_, idx) => {
                const isRemoved = idx >= question.answer;
                const key = `S-${idx}`;
                const countPos = countedKeys.indexOf(key);

                return (
                  <motion.button
                    key={key}
                    type="button"
                    disabled={isRemoved && takenAway}
                    initial={{ scale: 0, y: -8 }}
                    animate={
                      isRemoved && takenAway
                        ? {
                            scale: 0.78,
                            opacity: 0.28,
                            y: -10,
                            rotate: -12,
                          }
                        : { scale: 1, opacity: 1, y: 0, rotate: 0 }
                    }
                    transition={{
                      delay: isRemoved && takenAway ? (idx - question.answer) * 0.09 : idx * 0.04,
                      type: 'spring',
                      stiffness: 260,
                      damping: 18,
                    }}
                    whileTap={!isRemoved ? { scale: 1.2, y: -4 } : undefined}
                    onClick={() => {
                      if (!isRemoved) handleTapItem(key);
                    }}
                    className={`relative ${isRemoved ? 'pointer-events-none' : 'cursor-pointer'}`}
                    aria-label={
                      isRemoved
                        ? `${question.itemNameId} berkurang`
                        : `Hitung sisa ${question.itemNameId}`
                    }
                  >
                    <ArithmeticItemSvg kind={question.itemKind} size={itemSize} />
                    {isRemoved && takenAway && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <div className="h-1 w-9 -rotate-45 rounded-full bg-[#FF5A79]/85 shadow-xs" />
                      </motion.div>
                    )}
                    {!isRemoved && countPos !== -1 && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className="font-playful absolute -top-1.5 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-[#0FA892] text-[11px] font-bold text-white shadow ring-2 ring-white"
                      >
                        {countPos + 1}
                      </motion.span>
                    )}
                  </motion.button>
                );
              })}
            </div>

            <div className="mt-2.5 flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={handleReplaySub}
                className="kid-btn font-playful inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/92 px-3.5 py-1.5 text-[12px] font-bold text-[#E1495E] shadow-sm ring-1 ring-[#FF6B8B]/20"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Ulangi Animasi
              </button>
              <span className="font-playful rounded-full bg-black/10 px-3 py-1 text-[11.5px] font-semibold text-white">
                Sentuh yang masih ada!
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Mint-Gold Tactile Choice Dock */}
      <div className="relative z-10 rounded-[28px] bg-[#FFE066] p-3 shadow-[0_6px_0_#DFB62A]">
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
              className="kid-btn font-playful flex h-[74px] cursor-pointer items-center justify-center rounded-[20px] bg-white text-[42px] leading-none font-bold shadow-[0_5px_0_#E2CB76] disabled:opacity-75"
            >
              {num}
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
