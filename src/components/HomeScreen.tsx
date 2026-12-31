import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Cloud,
  CloudOff,
  Download,
  Flame,
  Gamepad2,
  ShieldCheck,
  Star,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import type { PwaState } from '../lib/pwa';
import { playPop, playTap, speakId } from '../lib/sound';
import {
  WORLD_CONFIGS,
  getChildLevel,
  getLevelProgressPct,
} from '../lib/storage';
import type {
  CloudSyncStatus,
  GameWorldId,
  LeoHitungState,
  ParentUserInfo,
} from '../types/game';
import {
  ArithmeticHeroBadge,
  ChildGenderAvatar,
  ClockLionFrame,
  CuteChick,
  CuteFrog,
  CuteGiraffeHead,
  CuteSheep,
  CuteWhale,
  LionFace,
} from './Mascots';

interface HomeScreenProps {
  state: LeoHitungState;
  parentUser: ParentUserInfo | null;
  syncStatus: CloudSyncStatus;
  pwa: PwaState;
  onStartWorld: (worldId: GameWorldId) => void;
  onOpenParentPanel: () => void;
  onOpenRewards: () => void;
  onToggleSound: () => void;
  onSwitchChild: (childId: string) => void;
}

export function HomeScreen({
  state,
  parentUser,
  syncStatus,
  pwa,
  onStartWorld,
  onOpenParentPanel,
  onOpenRewards,
  onToggleSound,
  onSwitchChild,
}: HomeScreenProps) {
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);

  const level = getChildLevel(state.totalStars);
  const levelPct = getLevelProgressPct(state.totalStars);
  // SVG level progress ring math
  const ringRadius = 29;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - Math.max(0.08, levelPct / 100));

  const showInstallBanner =
    !installBannerDismissed && !pwa.isInstalled && (pwa.canInstall || pwa.isIosSafari);

  return (
    <div className="relative flex h-full w-full flex-col bg-gradient-to-b from-[#FFFDF7] via-[#FFFFFF] to-[#F7FAFF] text-[#2D344B]">
      {/* Sticky Frosted Glass Header */}
      <div className="leo-glass-header pt-safe z-20 flex shrink-0 items-center justify-between px-5 pb-3">
        {/* Left Quick Sound Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            playTap();
            onToggleSound();
          }}
          aria-label="Aktifkan atau matikan efek suara"
          className={`kid-btn flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl text-white ${
            state.settings.soundEnabled
              ? 'bg-[#5BB7FF] shadow-[0_4px_0_#2F8CD9]'
              : 'bg-[#CBD5E1] shadow-[0_4px_0_#94A3B8]'
          }`}
        >
          {state.settings.soundEnabled ? (
            <Volume2 className="h-5 w-5 stroke-[2.6]" />
          ) : (
            <VolumeX className="h-5 w-5 stroke-[2.6]" />
          )}
        </motion.button>

        {/* Center Leo Avatar with VitaPulse-inspired Animated Level Progress Ring */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            playPop();
            speakId(
              `Halo ${state.profile.name || 'teman kecil'}! Kamu di level ${level} dengan ${state.totalStars} bintang. Ayo pilih permainan!`
            );
          }}
          className="relative flex cursor-pointer flex-col items-center"
        >
          <div className="relative flex h-[66px] w-[66px] items-center justify-center">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 66 66"
            >
              <circle
                cx="33"
                cy="33"
                r={ringRadius}
                fill="none"
                stroke="#E8F5E3"
                strokeWidth="5"
              />
              <motion.circle
                cx="33"
                cy="33"
                r={ringRadius}
                fill="none"
                stroke="#58C43B"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                initial={{ strokeDashoffset: ringCircumference }}
                animate={{ strokeDashoffset: ringDashOffset }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </svg>
            <div className="rounded-full bg-white p-0.5 shadow-xs">
              <LionFace size={48} />
            </div>
          </div>
          <span className="font-playful relative z-10 -mt-2 rounded-full bg-gradient-to-r from-[#8B6AF6] to-[#6E56F5] px-2.5 py-0.5 text-[11px] font-bold text-white shadow-sm ring-2 ring-white">
            Lv.{level}
          </span>
        </motion.button>

        {/* Right Star Collection Counter */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            playPop();
            onOpenRewards();
          }}
          aria-label="Koleksi Bintang"
          className="kid-btn font-playful flex h-11 cursor-pointer items-center gap-1.5 rounded-2xl bg-gradient-to-b from-[#FFB347] to-[#FFA028] px-3.5 text-[15px] font-bold text-white shadow-[0_4px_0_#D87E14]"
        >
          <Star className="h-4.5 w-4.5 fill-white text-white" />
          <span>{state.totalStars}</span>
        </motion.button>
      </div>

      {/* Scrollable Main Learning Map */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-3 pb-24">
        {/* Warm Greeting & Daily Streak Pill */}
        <div className="mb-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#FFF6D6] p-1 shadow-2xs ring-1 ring-[#FFE394]">
              <ChildGenderAvatar gender={state.profile.gender} size={32} />
            </div>
            <div className="min-w-0">
              <h1 className="font-playful truncate text-[18.5px] leading-tight font-bold text-[#2D344B]">
                {`Hai, ${state.profile.name || 'Juara Cilik'}!`}
              </h1>
              <p className="text-[11.5px] font-bold text-[#7F8AA4]">
                Pilih petualangan matematika seru hari ini
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            {state.streakDays > 0 && (
              <div className="font-playful inline-flex items-center gap-1 rounded-full bg-[#FFF3DF] px-2.5 py-1 text-[11.5px] font-bold text-[#EA580C] ring-1 ring-[#FED7AA]">
                <Flame className="h-3.5 w-3.5 fill-[#FB923C]" />
                <span>{state.streakDays}h</span>
              </div>
            )}
            {!pwa.isOnline ? (
              <div
                title="Mode Offline Aktif"
                className="inline-flex items-center gap-1 rounded-full bg-[#FEF3C7] px-2 py-1 text-[10.5px] font-bold text-[#B45309]"
              >
                <CloudOff className="h-3 w-3" />
                <span>Offline</span>
              </div>
            ) : parentUser ? (
              <button
                type="button"
                onClick={() => {
                  playTap();
                  onOpenParentPanel();
                }}
                title="Tersinkron ke Akun Orang Tua"
                className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#E8FBF5] px-2 py-1 text-[10.5px] font-bold text-[#0E8F7B]"
              >
                <Cloud className="h-3 w-3" />
                <span>{syncStatus === 'syncing' ? 'Sync...' : 'Cloud'}</span>
              </button>
            ) : null}
          </div>
        </div>

        {/* Multi-Child Quick Switcher Strip (shows smoothly when parent adds > 1 child) */}
        {state.children.length > 1 && (
          <div className="no-scrollbar mb-3 flex gap-2 overflow-x-auto pb-1">
            {state.children.map((c) => {
              const active = c.profile.id === state.activeChildId;
              return (
                <button
                  key={c.profile.id}
                  type="button"
                  onClick={() => {
                    playPop();
                    onSwitchChild(c.profile.id);
                    speakId(`Giliran ${c.profile.name || 'teman kecil'} bermain!`);
                  }}
                  className={`font-playful inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
                    active
                      ? 'bg-[#2D344B] text-white shadow-sm'
                      : 'bg-[#F1F5FC] text-[#64748B] hover:bg-[#E7EEF9]'
                  }`}
                >
                  <span className="flex h-5 w-5 items-center justify-center overflow-hidden rounded-full bg-white/90">
                    <ChildGenderAvatar gender={c.profile.gender} size={18} />
                  </span>
                  <span>{c.profile.name || 'Anak'}</span>
                  <span className="opacity-75">({c.profile.age}t)</span>
                </button>
              );
            })}
          </div>
        )}

        {/* Friendly Offline PWA Install Banner */}
        {showInstallBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="clay-card mb-3.5 flex items-center justify-between gap-2 rounded-[22px] border border-[#D8F3EC] bg-gradient-to-r from-[#EDFCF8] to-[#F2F8FF] p-3"
          >
            <div className="flex min-w-0 items-center gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#15B79E] text-white shadow-xs">
                <Download className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <div className="font-playful text-[13px] font-bold text-[#145C50]">
                  Pasang LeoHitung di HP
                </div>
                <div className="truncate text-[11px] font-semibold text-[#4D7F77]">
                  {pwa.isIosSafari
                    ? 'Ketuk Bagikan → Tambah ke Layar Utama'
                    : 'Main lancar kapan saja, bisa 100% offline!'}
                </div>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              {pwa.canInstall && (
                <button
                  type="button"
                  onClick={() => {
                    playPop();
                    void pwa.installPrompt();
                  }}
                  className="kid-btn font-playful cursor-pointer rounded-xl bg-[#15B79E] px-3 py-1.5 text-[11.5px] font-bold text-white shadow-[0_3px_0_#0E8F7B]"
                >
                  Pasang
                </button>
              )}
              <button
                type="button"
                onClick={() => setInstallBannerDismissed(true)}
                aria-label="Tutup banner pasang"
                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full text-[#7A9894] hover:bg-white/70"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}

        {/* 7 Colorful Learning Worlds Grid (3 wide + 4 compact = balanced 2-col symmetry) */}
        <div className="grid grid-cols-2 gap-3.5">
          {WORLD_CONFIGS.map((world, idx) => {
            const prog = state.worlds[world.id];
            const isWide = Boolean(world.wide);

            return (
              <motion.button
                key={world.id}
                type="button"
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  delay: idx * 0.045,
                  type: 'spring',
                  stiffness: 290,
                  damping: 22,
                }}
                whileHover={{ y: -3, scale: 1.01 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  playPop();
                  onStartWorld(world.id);
                }}
                style={{
                  background: world.accentBg,
                  boxShadow: `0 6px 0 ${world.shadowColor}, 0 14px 26px -10px ${world.glowColor}`,
                }}
                className={`kid-btn relative flex cursor-pointer overflow-hidden rounded-[26px] border border-white/25 p-4 text-left text-white ${
                  isWide
                    ? 'col-span-2 h-[126px] flex-row items-center justify-between'
                    : 'h-[150px] flex-col justify-between'
                }`}
              >
                {/* Specular top clay sheen + decorative circles */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/18 to-transparent" />
                <div className="pointer-events-none absolute -top-6 -right-6 h-24 w-24 rounded-full bg-white/15" />
                <div className="pointer-events-none absolute -bottom-8 -left-4 h-20 w-20 rounded-full bg-white/12" />

                {/* Text & Stars */}
                <div className="relative z-10 flex flex-col">
                  <span className="self-start rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-white/95 backdrop-blur-2xs">
                    {world.badgeText}
                  </span>
                  <h2
                    className={`font-playful mt-1.5 leading-tight font-bold drop-shadow-xs ${
                      isWide ? 'text-[22px]' : 'text-[17px]'
                    }`}
                  >
                    {world.title}
                  </h2>
                  {isWide && (
                    <p className="mt-0.5 max-w-[196px] text-[11.5px] leading-snug font-semibold text-white/92">
                      {world.subtitle}
                    </p>
                  )}

                  {/* Earned Stars Row */}
                  <div className="mt-2 flex items-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= prog.bestStars
                            ? 'fill-[#FFEA70] text-[#FFCA28] drop-shadow-2xs'
                            : 'fill-black/15 text-transparent'
                        }`}
                      />
                    ))}
                    {prog.completedRounds > 0 && (
                      <span className="ml-1 text-[10px] font-extrabold text-white/85">
                        {prog.completedRounds}x
                      </span>
                    )}
                  </div>
                </div>

                {/* Animated Cute Illustration per World */}
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{
                    duration: 3 + (idx % 3) * 0.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                  className={`relative z-10 shrink-0 drop-shadow-sm ${
                    isWide ? '' : 'self-end -mr-1 -mb-1'
                  }`}
                >
                  {world.id === 'arithmetic' && <ArithmeticHeroBadge size={106} />}
                  {world.id === 'length' && <CuteWhale size={96} />}
                  {world.id === 'clock' && (
                    <div className="relative flex h-16 w-16 items-center justify-center">
                      <ClockLionFrame size={64} />
                      <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-0.5">
                        <div className="relative h-8 w-8">
                          <div className="absolute bottom-1/2 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full bg-[#4696F6]" />
                          <div className="absolute top-1/2 left-1/2 h-1 w-2.5 rounded-full bg-[#F25042]" />
                          <div className="absolute top-1/2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9E4B18]" />
                        </div>
                      </div>
                    </div>
                  )}
                  {world.id === 'trace' && <CuteSheep size={66} />}
                  {world.id === 'compare' && <CuteFrog size={62} />}
                  {world.id === 'eggs' && <CuteChick size={62} />}
                  {world.id === 'shapes' && <CuteGiraffeHead size={76} />}
                </motion.div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Signature Floating Tactile Bottom Dock (LokaRasa / VitaPulse inspired, kid-safe!) */}
      <div className="pb-safe pointer-events-none absolute inset-x-0 bottom-0 z-20 flex justify-center px-5">
        <div className="leo-floating-dock pointer-events-auto flex items-center gap-1.5 rounded-full p-1.5">
          <button
            type="button"
            onClick={() => playTap()}
            className="font-playful relative flex cursor-pointer items-center gap-1.5 rounded-full bg-[#4EA8FF] px-4 py-2 text-[12.5px] font-bold text-white shadow-xs"
          >
            <Gamepad2 className="h-4 w-4" />
            <span>Bermain</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playPop();
              onOpenRewards();
            }}
            className="font-playful flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-bold text-[#64708C] transition hover:bg-[#FFF6DB] hover:text-[#D97706]"
          >
            <Award className="h-4 w-4 text-[#FFA73B]" />
            <span>Lencana</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playPop();
              onOpenParentPanel();
            }}
            className="font-playful relative flex cursor-pointer items-center gap-1.5 rounded-full px-3.5 py-2 text-[12.5px] font-bold text-[#64708C] transition hover:bg-[#EDF5FF] hover:text-[#2563EB]"
          >
            <ShieldCheck className="h-4 w-4 text-[#4EA8FF]" />
            <span>Orang Tua</span>
            {parentUser && (
              <span className="h-2 w-2 rounded-full bg-[#15B79E] ring-2 ring-white" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
