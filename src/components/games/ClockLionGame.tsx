import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, ChevronDown, ChevronUp } from 'lucide-react';
import { playPop } from '../../lib/sound';
import type { ClockQuestion } from '../../types/game';

interface ClockLionGameProps {
  question: ClockQuestion;
  disabled: boolean;
  onAnswer: (isCorrect: boolean) => void;
}

export function ClockLionGame({
  question,
  disabled,
  onAnswer,
}: ClockLionGameProps) {
  const [hourInput, setHourInput] = useState(0);
  const [minuteInput, setMinuteInput] = useState(0);
  const [shake, setShake] = useState(false);

  useEffect(() => {
    setHourInput(0);
    setMinuteInput(0);
    setShake(false);
  }, [question]);

  const hourAngle =
    (question.targetHour % 12) * 30 + (question.targetMinute / 60) * 30;
  const minuteAngle = question.targetMinute * 6;

  function adjustHour(delta: number) {
    if (disabled) return;
    playPop();
    setHourInput((prev) => {
      if (prev === 0 && delta > 0) return 1;
      if (prev === 0 && delta < 0) return 12;
      const next = prev + delta;
      if (next > 12) return 1;
      if (next < 1) return 12;
      return next;
    });
  }

  function adjustMinute(delta: number) {
    if (disabled) return;
    playPop();
    const step = question.minuteStep === 60 ? 30 : question.minuteStep;
    setMinuteInput((prev) => (prev + delta * step + 60) % 60);
  }

  function checkAnswer() {
    if (disabled) return;
    const isCorrect =
      hourInput === question.targetHour && minuteInput === question.targetMinute;
    if (!isCorrect) {
      setShake(true);
      window.setTimeout(() => setShake(false), 450);
    }
    onAnswer(isCorrect);
  }

  return (
    <div className="relative flex flex-1 flex-col justify-between overflow-hidden px-5 pt-1 pb-5">
      {/* Giant Illustrated Lion Analog Wall Clock with Subtle Concentric Coral Glow Rings */}
      <div className="relative flex flex-1 items-center justify-center">
        <div className="pointer-events-none absolute h-[320px] w-[320px] rounded-full bg-white/8" />
        <div className="pointer-events-none absolute h-[265px] w-[265px] rounded-full bg-white/10" />
        <div className="relative h-[244px] w-[244px] drop-shadow-md">
          <img
            src="./assets/characters/clock-lion-frame.webp"
            alt="Jam Dinding Singa Leo"
            draggable={false}
            className="pointer-events-none h-full w-full object-contain select-none"
          />

          {/* Crisp Dynamic Clock Dial Overlay (1..12 Numbers) */}
          <svg
            viewBox="0 0 260 260"
            className="pointer-events-none absolute inset-0 h-full w-full"
          >
            {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
              const rad = ((n * 30 - 90) * Math.PI) / 180;
              const cx = 130;
              const cy = 134;
              const x = cx + 61 * Math.cos(rad);
              const y = cy + 61 * Math.sin(rad) + 6;
              const isTargetHour = n === question.targetHour;
              const isTwelve = n === 12;
              return (
                <text
                  key={n}
                  x={x}
                  y={y}
                  textAnchor="middle"
                  fontFamily="Fredoka, Nunito, sans-serif"
                  fontWeight="700"
                  fontSize={isTargetHour || isTwelve ? '19' : '14.5'}
                  fill={
                    isTargetHour
                      ? '#F25042'
                      : isTwelve
                        ? '#4696F6'
                        : '#C89844'
                  }
                >
                  {n}
                </text>
              );
            })}
          </svg>

          {/* GPU-Accelerated HTML Clock Hands anchored cleanly at dial center (50%, 51.54%) */}
          <motion.div
            animate={{ rotate: minuteAngle }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            style={{ transformOrigin: '50% 100%' }}
            className="pointer-events-none absolute top-[51.54%] left-1/2 -mt-[49px] -ml-[4.5px] h-[49px] w-[9px] rounded-full bg-[#52A2FA] shadow-xs"
          />

          <motion.div
            animate={{ rotate: hourAngle }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
            style={{ transformOrigin: '50% 100%' }}
            className="pointer-events-none absolute top-[51.54%] left-1/2 -mt-[35px] -ml-[5.5px] h-[35px] w-[11px] rounded-full bg-[#F25042] shadow-xs"
          />

          {/* Center Pin */}
          <div className="pointer-events-none absolute top-[51.54%] left-1/2 h-[18px] w-[18px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9E4B18] shadow-xs ring-2 ring-[#FFFDF5]">
            <span className="absolute top-[3px] left-[3px] h-[4px] w-[4px] rounded-full bg-[#FFD8A8]/75" />
          </div>
        </div>
      </div>

      {/* Bottom White Digital Time Control Card */}
      <motion.div
        animate={shake ? { x: [-9, 9, -7, 7, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="rounded-[30px] bg-white p-4 shadow-[0_8px_0_rgba(165,38,28,0.28)]"
      >
        <div className="flex items-center justify-center gap-2">
          {/* Hour Digital Box (Red) */}
          <div className="flex flex-1 flex-col items-center">
            <div className="font-playful flex h-16 w-full items-center justify-center rounded-2xl bg-[#FFE2DF] text-[36px] font-bold text-[#F25042]">
              {String(hourInput).padStart(2, '0')}
            </div>
            <div className="mt-2.5 flex w-full gap-2">
              <button
                type="button"
                onClick={() => adjustHour(1)}
                aria-label="Tambah jam"
                className="kid-btn flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#F45B4D] text-white shadow-[0_4px_0_#C93B2F]"
              >
                <ChevronUp className="h-6 w-6 stroke-[3]" />
              </button>
              <button
                type="button"
                onClick={() => adjustHour(-1)}
                aria-label="Kurangi jam"
                className="kid-btn flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#F45B4D] text-white shadow-[0_4px_0_#C93B2F]"
              >
                <ChevronDown className="h-6 w-6 stroke-[3]" />
              </button>
            </div>
          </div>

          <span className="font-playful -mt-12 text-[32px] font-bold text-[#D9A79E]">
            :
          </span>

          {/* Minute Digital Box (Blue) */}
          <div className="flex flex-1 flex-col items-center">
            <div className="font-playful flex h-16 w-full items-center justify-center rounded-2xl bg-[#E1F0FF] text-[36px] font-bold text-[#4696F6]">
              {String(minuteInput).padStart(2, '0')}
            </div>
            <div className="mt-2.5 flex w-full gap-2">
              <button
                type="button"
                onClick={() => adjustMinute(1)}
                aria-label="Tambah menit"
                className="kid-btn flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#52A2FA] text-white shadow-[0_4px_0_#2F7DD4]"
              >
                <ChevronUp className="h-6 w-6 stroke-[3]" />
              </button>
              <button
                type="button"
                onClick={() => adjustMinute(-1)}
                aria-label="Kurangi menit"
                className="kid-btn flex h-11 flex-1 cursor-pointer items-center justify-center rounded-xl bg-[#52A2FA] text-white shadow-[0_4px_0_#2F7DD4]"
              >
                <ChevronDown className="h-6 w-6 stroke-[3]" />
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          disabled={disabled}
          onClick={checkAnswer}
          className="kid-btn font-playful mt-3.5 flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#54C236] py-3 text-[16px] font-bold text-white shadow-[0_4px_0_#3A9422] disabled:opacity-70"
        >
          <Check className="h-5 w-5 stroke-[3]" />
          Cocokkan Jamnya!
        </button>
      </motion.div>
    </div>
  );
}
