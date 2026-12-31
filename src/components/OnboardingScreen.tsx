import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Cloud } from 'lucide-react';
import { playPop, speakId } from '../lib/sound';
import type { ChildProfile, GenderType } from '../types/game';
import { ChildGenderAvatar, LionOnBike } from './Mascots';

interface OnboardingScreenProps {
  initialProfile: ChildProfile;
  onComplete: (profile: Omit<ChildProfile, 'id'> & { id?: string }) => void;
  onOpenParentSignIn: () => void;
}

const AGES = [3, 4, 5, 6, 7, 8];

export function OnboardingScreen({
  initialProfile,
  onComplete,
  onOpenParentSignIn,
}: OnboardingScreenProps) {
  const [gender, setGender] = useState<GenderType>(initialProfile.gender);
  const [age, setAge] = useState<number>(initialProfile.age);
  const [name, setName] = useState<string>(initialProfile.name);

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    playPop();
    const cleanName = name.trim() || 'Juara Cilik';
    speakId(`Halo ${cleanName}! Ayo kita belajar matematika bersama Leo!`);
    onComplete({
      id: initialProfile.id,
      name: cleanName,
      gender,
      age,
      setupComplete: true,
    });
  }

  return (
    <form
      onSubmit={handleSave}
      className="pt-safe pb-safe flex h-full w-full flex-col justify-between bg-gradient-to-b from-[#FFFDF8] via-white to-[#F5FAFF] px-6 text-[#2D344B]"
    >
      {/* Top Gender Pill Switcher */}
      <div>
        <div className="grid grid-cols-2 gap-3 pt-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playPop();
              setGender('boy');
            }}
            className={`kid-btn font-playful relative flex cursor-pointer items-center justify-center gap-2 rounded-full py-2 text-[15px] font-bold text-white transition ${
              gender === 'boy'
                ? 'bg-[#6AC93E] shadow-[0_5px_0_#4A9E24]'
                : 'bg-[#6AC93E]/40'
            }`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 p-0.5 shadow-2xs">
              <ChildGenderAvatar gender="boy" size={24} />
            </span>
            <span>Laki-laki</span>
            {gender === 'boy' && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#54B825]"
              >
                <Check className="h-3.5 w-3.5 stroke-[3.5]" />
              </motion.span>
            )}
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              playPop();
              setGender('girl');
            }}
            className={`kid-btn font-playful relative flex cursor-pointer items-center justify-center gap-2 rounded-full py-2 text-[15px] font-bold text-white transition ${
              gender === 'girl'
                ? 'bg-[#FF68A8] shadow-[0_5px_0_#D84282]'
                : 'bg-[#FF68A8]/40'
            }`}
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 p-0.5 shadow-2xs">
              <ChildGenderAvatar gender="girl" size={24} />
            </span>
            <span>Perempuan</span>
            {gender === 'girl' && (
              <motion.span
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#E6498B]"
              >
                <Check className="h-3.5 w-3.5 stroke-[3.5]" />
              </motion.span>
            )}
          </motion.button>
        </div>

        {/* Mascot Leo Riding Bicycle */}
        <motion.div
          animate={{ y: [0, -7, 0], rotate: [-1, 1, -1] }}
          transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
          className="mt-3 flex justify-center"
        >
          <LionOnBike size={202} />
        </motion.div>

        {/* Optional Child Name Input */}
        <div className="mt-1">
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            maxLength={18}
            placeholder="Nama panggilan anak (opsional)..."
            className="font-playful w-full rounded-2xl border-2 border-[#E9EFF8] bg-[#F7FAFF] px-4 py-2.5 text-center text-[15px] font-semibold text-[#2D344B] placeholder-[#9DA8BF] transition focus:border-[#4EA8FF] focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {/* Playful Age Wheel Selector (Adapts Difficulty Automatically!) */}
      <div className="mt-3 text-center">
        <div className="font-playful text-[16px] font-bold text-[#3E4761]">
          Usia Anak
        </div>
        <p className="text-[11.5px] font-semibold text-[#8E98B0]">
          Tingkat soal otomatis menyesuaikan usia anak
        </p>

        <div className="mt-2.5 flex items-center justify-between gap-1 px-1">
          {AGES.map((a) => {
            const active = a === age;
            return (
              <motion.button
                key={a}
                type="button"
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  playPop();
                  setAge(a);
                }}
                className={`font-playful relative flex cursor-pointer items-center justify-center rounded-2xl transition-all ${
                  active
                    ? 'h-14 w-14 text-[30px] font-bold text-[#2D344B]'
                    : 'h-11 w-10 text-[20px] font-bold text-[#BCC5D8] hover:text-[#6B7692]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="onboarding-age-pill"
                    transition={{ type: 'spring', stiffness: 360, damping: 24 }}
                    className="absolute inset-0 rounded-2xl bg-[#FFF3C4] shadow-sm ring-2 ring-[#FFCA28]"
                  />
                )}
                <span className="relative z-10">{a}</span>
              </motion.button>
            );
          })}
        </div>

        <div className="mt-2 rounded-xl bg-[#F2F8FF] px-3 py-1.5 text-[11.5px] font-bold text-[#3B82F6]">
          {age <= 4
            ? 'Level PAUD • Hitung & tambah 1–5, bentuk dasar & panjang'
            : age <= 6
              ? 'Level TK • Tambah & kurang 1–9, tulis angka & jam tepat'
              : 'Level SD Awal • Tambah kurang s/d 14, jam menit & geometri'}
        </div>
      </div>

      {/* Chunky Sky Blue Save CTA + Returning Parent Account Link */}
      <div className="mt-3 space-y-2.5 pb-2">
        <button
          type="submit"
          className="kid-btn font-playful w-full cursor-pointer rounded-full bg-gradient-to-b from-[#55B2FF] to-[#3B97F5] py-3.5 text-[18px] font-bold text-white shadow-[0_6px_0_#2272C9] transition hover:brightness-105"
        >
          Simpan &amp; Mulai Bermain!
        </button>

        <button
          type="button"
          onClick={() => {
            playPop();
            onOpenParentSignIn();
          }}
          className="flex w-full cursor-pointer items-center justify-center gap-1.5 py-1 text-[12px] font-bold text-[#6F7E9C] transition hover:text-[#3B82F6]"
        >
          <Cloud className="h-3.5 w-3.5 text-[#15B79E]" />
          <span>Sudah punya akun orang tua? Masuk &amp; sinkronkan</span>
        </button>
      </div>
    </form>
  );
}
