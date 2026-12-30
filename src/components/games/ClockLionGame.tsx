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

  const hourAngle = (question.targetHour % 12) * 30 + (question.targetMinute / 60) * 30;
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
    <div className="flex flex-1 flex-col justify-between px-5 pt-1 pb-5">
      {/* Giant Cute Lion Analog Wall Clock */}
      <div className="flex flex-1 items-center justify-center">
        <svg viewBox="0 0 260 250" className="h-[235px] w-[245px] drop-shadow-md">
          {/* Lion Ears */}
          <circle cx="48" cy="54" r="24" fill="#F9B536" />
          <circle cx="48" cy="54" r="13" fill="#F57C3A" />
          <circle cx="212" cy="54" r="24" fill="#F9B536" />
          <circle cx="212" cy="54" r="13" fill="#F57C3A" />

          {/* Fluffy Golden Mane */}
          <circle cx="130" cy="130" r="98" fill="#FFB838" />
          {/* Cute tuft on top */}
          <path d="M118 34 Q125 14 132 30 Q140 16 144 36" fill="#FFB838" />
          {/* White Cream Clock Face */}
          <circle cx="130" cy="130" r="82" fill="#FFFDF5" />

          {/* Subtle cute blushing cheeks on clock face */}
          <circle cx="94" cy="136" r="9" fill="#FF9E8A" opacity="0.28" />
          <circle cx="166" cy="136" r="9" fill="#FF9E8A" opacity="0.28" />

          {/* 1..12 Clock Numbers */}
          {Array.from({ length: 12 }, (_, i) => i + 1).map((n) => {
            const rad = ((n * 30 - 90) * Math.PI) / 180;
            const x = 130 + 64 * Math.cos(rad);
            const y = 130 + 64 * Math.sin(rad) + 6;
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
                fontSize={isTargetHour || isTwelve ? '20' : '15'}
                fill={
                  isTargetHour
                    ? '#F25042'
                    : isTwelve
                      ? '#4E9AF8'
                      : '#DFB256'
                }
              >
                {n}
              </text>
            );
          })}

          {/* Minute Hand (Blue) */}
          <motion.line
            x1="130"
            y1="130"
            x2="130"
            y2="74"
            stroke="#5BA4FA"
            strokeWidth="11"
            strokeLinecap="round"
            animate={{ rotate: minuteAngle }}
            style={{ originX: '130px', originY: '130px' }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          />

          {/* Hour Hand (Red-Coral) */}
          <motion.line
            x1="130"
            y1="130"
            x2="130"
            y2="92"
            stroke="#F25042"
            strokeWidth="12"
            strokeLinecap="round"
            animate={{ rotate: hourAngle }}
            style={{ originX: '130px', originY: '130px' }}
            transition={{ type: 'spring', stiffness: 180, damping: 18 }}
          />

          {/* Center Nose Pin */}
          <circle cx="130" cy="130" r="9.5" fill="#9E4B18" />
        </svg>
      </div>

      {/* Bottom White Digital Time Control Card matching reference */}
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
