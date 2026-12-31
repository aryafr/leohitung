import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cloud,
  CloudOff,
  Download,
  Flame,
  Menu,
  Star,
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
  CuteEgg,
  CuteFrog,
  CuteSheep,
  CuteWhale,
  LionFace,
} from './Mascots';
import { OrganIconSvg } from './games/BodyOrgansGame';

interface HomeScreenProps {
  state: LeoHitungState;
  parentUser: ParentUserInfo | null;
  syncStatus: CloudSyncStatus;
  pwa: PwaState;
  onStartWorld: (worldId: GameWorldId) => void;
  onOpenParentPanel: () => void;
  onOpenRewards: () => void;
  onSwitchChild: (childId: string) => void;
}

function EarnedStarsMini({ count, dark = false }: { count: number; dark?: boolean }) {
  if (count <= 0) return null;
  return (
    <div
      className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 backdrop-blur-2xs ${
        dark ? 'bg-black/22' : 'bg-white/25'
      }`}
    >
      {[1, 2, 3].map((s) => (
        <Star
          key={s}
          className={`h-3 w-3 ${
            s <= count
              ? 'fill-[#FFEA70] text-[#FFCA28]'
              : 'fill-black/20 text-transparent'
          }`}
        />
      ))}
    </div>
  );
}

export function HomeScreen({
  state,
  parentUser,
  syncStatus,
  pwa,
  onStartWorld,
  onOpenParentPanel,
  onOpenRewards,
  onSwitchChild,
}: HomeScreenProps) {
  const [installBannerDismissed, setInstallBannerDismissed] = useState(false);

  const level = getChildLevel(state.totalStars);
  const levelPct = getLevelProgressPct(state.totalStars);
  const ringRadius = 29;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringDashOffset = ringCircumference * (1 - Math.max(0.1, levelPct / 100));

  const showInstallBanner =
    !installBannerDismissed && !pwa.isInstalled && (pwa.canInstall || pwa.isIosSafari);

  return (
    <div className="relative flex h-full w-full flex-col bg-white text-[#2D344B]">
      {/* Reference-Exact Clean Playful Top Header */}
      <div className="pt-safe z-20 flex shrink-0 items-center justify-between px-5 pb-2.5">
        {/* Left Sky-Blue Menu Button (Area Orang Tua + subtle Cloud indicator) */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            playPop();
            onOpenParentPanel();
          }}
          aria-label="Menu Orang Tua dan Pengaturan"
          className="kid-btn relative flex h-11 w-11 cursor-pointer items-center justify-center rounded-2xl bg-[#54B2FF] text-white shadow-[0_4px_0_#2F8CD9]"
        >
          <Menu className="h-5 w-5 stroke-[2.8]" />
          {parentUser && (
            <span
              title={
                !pwa.isOnline
                  ? 'Mode Offline'
                  : syncStatus === 'syncing'
                    ? 'Menyinkronkan...'
                    : 'Tersinkron ke Cloud'
              }
              className={`absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full ring-2 ring-white ${
                !pwa.isOnline ? 'bg-[#F59E0B]' : 'bg-[#15B79E]'
              }`}
            >
              {!pwa.isOnline ? (
                <CloudOff className="h-2.5 w-2.5 text-white" />
              ) : (
                <Cloud className="h-2.5 w-2.5 text-white" />
              )}
            </span>
          )}
        </motion.button>

        {/* Center Leo Avatar inside Green Progress Ring + Purple Level Circle */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={() => {
            playPop();
            void speakId('Halo teman kecil! Ayo pilih permainan seru hari ini!');
          }}
          className="relative flex cursor-pointer flex-col items-center"
        >
          <div className="relative flex h-[64px] w-[64px] items-center justify-center">
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full -rotate-90"
              viewBox="0 0 64 64"
            >
              <circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="#E4F4DC"
                strokeWidth="5"
              />
              <motion.circle
                cx="32"
                cy="32"
                r={ringRadius}
                fill="none"
                stroke="#64C93B"
                strokeWidth="5"
                strokeLinecap="round"
                strokeDasharray={ringCircumference}
                initial={{ strokeDashoffset: ringCircumference }}
                animate={{ strokeDashoffset: ringDashOffset }}
                transition={{ type: 'spring', stiffness: 120, damping: 20 }}
              />
            </svg>
            <div className="rounded-full bg-white p-0.5 shadow-2xs">
              <LionFace size={46} />
            </div>
          </div>
          <span className="font-playful relative z-10 -mt-2.5 flex h-6 min-w-6 items-center justify-center rounded-full bg-[#9C7BFF] px-2 text-[11.5px] font-bold text-white shadow-sm ring-2 ring-white">
            {level}
          </span>
        </motion.button>

        {/* Right Warm Orange Star Rewards Button */}
        <motion.button
          type="button"
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            playPop();
            onOpenRewards();
          }}
          aria-label="Koleksi Bintang dan Lencana"
          className="kid-btn font-playful flex h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-2xl bg-[#FFA53B] px-3 text-[14.5px] font-bold text-white shadow-[0_4px_0_#D87E14]"
        >
          <Star className="h-5 w-5 fill-white text-white" />
          {state.totalStars > 0 && <span>{state.totalStars}</span>}
        </motion.button>
      </div>

      {/* Scrollable Reference-True Full-Bleed Scene Cards */}
      <div className="no-scrollbar flex-1 overflow-y-auto px-5 pt-1 pb-7">
        {/* Compact Multi-Child Switcher or Streak Pill (only shown when relevant) */}
        {(state.children.length > 1 || state.streakDays > 0) && (
          <div className="mb-3 flex items-center justify-between gap-2">
            {state.children.length > 1 ? (
              <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
                {state.children.map((c) => {
                  const active = c.profile.id === state.activeChildId;
                  return (
                    <button
                      key={c.profile.id}
                      type="button"
                      onClick={() => {
                        playPop();
                        onSwitchChild(c.profile.id);
                        void speakId('Ayo mulai petualangan seru bersama Leo!');
                      }}
                      className={`font-playful inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold transition ${
                        active
                          ? 'bg-[#2D344B] text-white shadow-xs'
                          : 'bg-[#F2F6FC] text-[#64748B]'
                      }`}
                    >
                      <span className="flex h-4.5 w-4.5 items-center justify-center overflow-hidden rounded-full bg-white">
                        <ChildGenderAvatar gender={c.profile.gender} size={16} />
                      </span>
                      <span>{c.profile.name || 'Anak'}</span>
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="font-playful text-[13.5px] font-bold text-[#5C6682]">
                {`Hai, ${state.profile.name || 'Juara Cilik'}!`}
              </div>
            )}

            {state.streakDays > 0 && (
              <div className="font-playful inline-flex shrink-0 items-center gap-1 rounded-full bg-[#FFF3DF] px-2.5 py-1 text-[11px] font-bold text-[#EA580C]">
                <Flame className="h-3.5 w-3.5 fill-[#FB923C]" />
                <span>{state.streakDays} hari</span>
              </div>
            )}
          </div>
        )}

        {/* Dismissible Offline PWA Install Banner */}
        {showInstallBanner && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-3.5 flex items-center justify-between gap-2 rounded-[22px] border border-[#D8F3EC] bg-[#EEFCF8] p-2.5"
          >
            <div className="flex min-w-0 items-center gap-2">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#15B79E] text-white">
                <Download className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="font-playful text-[12.5px] font-bold text-[#145C50]">
                  Pasang LeoHitung Offline
                </div>
                <div className="truncate text-[10.5px] font-semibold text-[#4D7F77]">
                  {pwa.isIosSafari
                    ? 'Ketuk Bagikan → Tambah ke Layar Utama'
                    : 'Main lancar di HP tanpa internet'}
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
                  className="kid-btn font-playful cursor-pointer rounded-xl bg-[#15B79E] px-2.5 py-1 text-[11px] font-bold text-white shadow-[0_3px_0_#0E8F7B]"
                >
                  Pasang
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  playTap();
                  setInstallBannerDismissed(true);
                }}
                aria-label="Tutup banner pasang"
                className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full text-[#7A9894]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}

        {/* 8 Reference-True Illustrated Scene Cards Grid */}
        <div className="grid grid-cols-2 gap-3.5">
          {WORLD_CONFIGS.map((world, idx) => {
            const prog = state.worlds[world.id];

            // 1. BIG & SMALL / BESAR & PANJANG (Ocean Whale Stacked Deck Hero Card — persis Gambar 2 & 6!)
            if (world.id === 'length') {
              return (
                <div key={world.id} className="relative col-span-2 pt-1.5 pb-1">
                  {/* Subtle stacked deck card peeking top & bottom */}
                  <div className="pointer-events-none absolute inset-x-3 top-0 h-5 rounded-t-[22px] bg-[#FF93B3]/80" />
                  <div className="pointer-events-none absolute inset-x-3 bottom-0 h-5 rounded-b-[22px] bg-[#FFBA75]/85" />

                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 14, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                    whileHover={{ y: -2 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      playPop();
                      onStartWorld('length');
                    }}
                    className="kid-btn relative flex h-[142px] w-full cursor-pointer items-center justify-between overflow-hidden rounded-[26px] bg-gradient-to-b from-[#2BE4DF] via-[#1AD0E6] to-[#23B8E8] px-5 text-left text-white shadow-[0_8px_22px_-8px_rgba(20,148,184,0.45)]"
                  >
                    {/* Wavy light cyan ocean surface at top */}
                    <svg
                      viewBox="0 0 360 36"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-x-0 top-0 h-8 w-full"
                    >
                      <path
                        d="M0 0 H360 V16 Q315 28 270 16 T180 16 T90 16 T0 18 Z"
                        fill="#AEFAF6"
                        opacity="0.72"
                      />
                    </svg>

                    {/* Swaying purple & teal coral seaweeds bottom corners */}
                    <svg
                      viewBox="0 0 360 64"
                      preserveAspectRatio="none"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full"
                    >
                      <path d="M10 64 Q6 36 18 22 Q24 38 22 64 Z" fill="#A982FF" opacity="0.82" />
                      <path d="M26 64 Q26 42 38 30 Q44 46 38 64 Z" fill="#8C67F5" opacity="0.7" />
                      <path d="M322 64 Q314 34 330 16 Q340 36 336 64 Z" fill="#A982FF" opacity="0.85" />
                      <path d="M340 64 Q338 40 352 28 Q358 46 352 64 Z" fill="#7D5CE6" opacity="0.75" />
                      {/* Tiny playful yellow fish */}
                      <ellipse cx="145" cy="52" rx="8" ry="4.5" fill="#FFE047" />
                      <polygon points="152,52 158,48 158,56" fill="#FFE047" />
                      <circle cx="142" cy="51" r="1.2" fill="#2D344B" />
                      {/* Soft bubbles */}
                      <circle cx="176" cy="24" r="3.5" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.7" />
                      <circle cx="188" cy="15" r="2.2" fill="none" stroke="#FFFFFF" strokeWidth="1.3" opacity="0.65" />
                    </svg>

                    <div className="relative z-10 flex flex-col">
                      <h2 className="font-playful text-[27px] leading-[1.06] font-bold tracking-tight drop-shadow-xs">
                        Besar &amp;
                        <br />
                        Panjang
                      </h2>
                      <div className="mt-1.5">
                        <EarnedStarsMini count={prog.bestStars} />
                      </div>
                    </div>

                    <motion.div
                      animate={{ y: [0, -5, 0], rotate: [-2, 2, -2] }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                      className="relative z-10 -mr-1"
                    >
                      <CuteWhale size={120} />
                    </motion.div>
                  </motion.button>
                </div>
              );
            }

            // 2. CLOCK LION (Full-Bleed Coral Clock Scene Tile — persis Gambar 2 & 6!)
            if (world.id === 'clock') {
              return (
                <motion.button
                  key={world.id}
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playPop();
                    onStartWorld('clock');
                  }}
                  aria-label="Jam Singa"
                  className="kid-btn relative flex h-[138px] cursor-pointer items-center justify-center overflow-hidden rounded-[26px] bg-gradient-to-b from-[#F56C55] to-[#EA5443] shadow-[0_6px_0_#C43A2C,0_12px_22px_-10px_rgba(234,84,67,0.45)]"
                >
                  {/* Giant Lion Wall Clock filling tile */}
                  <div className="relative flex h-[116px] w-[116px] -translate-y-1.5 items-center justify-center">
                    <ClockLionFrame size={114} />
                    <svg
                      viewBox="0 0 120 120"
                      className="pointer-events-none absolute inset-0 h-full w-full"
                    >
                      <text x="60" y="37" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="13" fill="#4696F6">12</text>
                      <text x="90" y="66" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="11" fill="#D5A64E">3</text>
                      <text x="60" y="95" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="11" fill="#D5A64E">6</text>
                      <text x="30" y="66" textAnchor="middle" fontFamily="Fredoka" fontWeight="700" fontSize="13" fill="#F25042">9</text>
                      <line x1="60" y1="62" x2="60" y2="41" stroke="#52A2FA" strokeWidth="5.5" strokeLinecap="round" />
                      <line x1="60" y1="62" x2="43" y2="62" stroke="#F25042" strokeWidth="6" strokeLinecap="round" />
                      <circle cx="60" cy="62" r="4.5" fill="#9E4B18" />
                    </svg>
                  </div>
                  <div className="absolute top-2.5 left-2.5">
                    <EarnedStarsMini count={prog.bestStars} dark />
                  </div>
                  <span className="font-playful absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full bg-black/22 px-2.5 py-0.5 text-[11px] font-bold text-white backdrop-blur-2xs">
                    Jam Singa
                  </span>
                </motion.button>
              );
            }

            // 3. TRACE SHEEP (Full-Bleed Meadow Green + Giant 3 + Golden Arrow + Sheep — persis Gambar 2 & 6!)
            if (world.id === 'trace') {
              return (
                <motion.button
                  key={world.id}
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playPop();
                    onStartWorld('trace');
                  }}
                  aria-label="Tulis Angka"
                  className="kid-btn relative flex h-[138px] cursor-pointer items-center justify-center overflow-hidden rounded-[26px] bg-gradient-to-b from-[#87D24F] to-[#6BB839] shadow-[0_6px_0_#4E9124,0_12px_22px_-10px_rgba(107,184,57,0.45)]"
                >
                  {/* Giant Dark-Green Curved Number 3 + Golden Arrow Puck */}
                  <svg viewBox="0 0 150 138" className="pointer-events-none absolute inset-0 h-full w-full">
                    <path
                      d="M 28 38 C 46 18, 92 22, 88 50 C 84 68, 60 72, 48 74 C 74 76, 94 90, 90 112 C 86 132, 44 134, 24 118"
                      fill="none"
                      stroke="#478B24"
                      strokeWidth="22"
                      strokeLinecap="round"
                    />
                    <circle cx="34" cy="36" r="14" fill="#FFCA28" stroke="#FFF4B8" strokeWidth="3.5" />
                    <path d="M 31 31 L 38 36 L 31 41" fill="none" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  {/* Cute Sheep peeking on right */}
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 mt-4 ml-12"
                  >
                    <CuteSheep size={84} />
                  </motion.div>
                  <div className="absolute top-2.5 right-2.5">
                    <EarnedStarsMini count={prog.bestStars} dark />
                  </div>
                  <span className="font-playful absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/22 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-white backdrop-blur-2xs">
                    Tulis Angka
                  </span>
                </motion.button>
              );
            }

            // 4. COMPARE FROGS (Full-Bleed Violet Frog Tile — persis Gambar 2 & 6!)
            if (world.id === 'compare') {
              return (
                <motion.button
                  key={world.id}
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playPop();
                    onStartWorld('compare');
                  }}
                  aria-label="Lebih Banyak"
                  className="kid-btn relative flex h-[138px] cursor-pointer items-center justify-center overflow-hidden rounded-[26px] bg-gradient-to-b from-[#B285FF] to-[#9164F8] shadow-[0_6px_0_#6B42D1,0_12px_22px_-10px_rgba(145,100,248,0.45)]"
                >
                  {/* Subtle pastel math symbols in violet bg */}
                  <svg viewBox="0 0 150 138" className="pointer-events-none absolute inset-0 h-full w-full opacity-35">
                    <path d="M22 24 L36 30 L22 36" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
                    <path d="M116 102 H134 M125 93 V111" stroke="#FF9FD0" strokeWidth="6" strokeLinecap="round" />
                  </svg>
                  {/* Tiny peeking side frogs */}
                  <div className="pointer-events-none absolute -left-4 bottom-2 opacity-85">
                    <CuteFrog size={48} />
                  </div>
                  <div className="pointer-events-none absolute -right-4 bottom-3 opacity-85">
                    <CuteFrog size={48} />
                  </div>
                  {/* Main smiling center frog */}
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 2.6, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 -mt-2"
                  >
                    <CuteFrog size={82} />
                  </motion.div>
                  <div className="absolute top-2.5 right-2.5">
                    <EarnedStarsMini count={prog.bestStars} dark />
                  </div>
                  <span className="font-playful absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/22 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-white backdrop-blur-2xs">
                    Lebih Banyak
                  </span>
                </motion.button>
              );
            }

            // 5. COUNT EGGS (Full-Bleed Wooden Coop + Hay + Chick & Eggs Tile — persis Gambar 2 & 6!)
            if (world.id === 'eggs') {
              return (
                <motion.button
                  key={world.id}
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playPop();
                    onStartWorld('eggs');
                  }}
                  aria-label="Hitung Telur"
                  className="kid-btn relative flex h-[138px] cursor-pointer items-center justify-center overflow-hidden rounded-[26px] bg-gradient-to-b from-[#985A2C] via-[#985A2C] to-[#FFA726] shadow-[0_6px_0_#C97810,0_12px_22px_-10px_rgba(244,147,30,0.45)]"
                >
                  {/* Golden wavy hay bottom */}
                  <svg viewBox="0 0 150 90" preserveAspectRatio="none" className="pointer-events-none absolute inset-x-0 bottom-0 h-[76px] w-full">
                    <path d="M0 24 Q24 8 48 22 T96 20 T150 24 V90 H0 Z" fill="#FFB332" />
                    <path d="M0 44 Q30 30 60 44 T120 42 T150 48 V90 H0 Z" fill="#F99B1D" />
                  </svg>
                  {/* Eggs flanking smiling Chick */}
                  <div className="pointer-events-none absolute -left-2 bottom-4 -rotate-12">
                    <CuteEgg size={42} />
                  </div>
                  <div className="pointer-events-none absolute -right-2 bottom-4 rotate-12">
                    <CuteEgg size={42} />
                  </div>
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 -mt-1"
                  >
                    <CuteChick size={82} />
                  </motion.div>
                  <div className="absolute top-2.5 right-2.5">
                    <EarnedStarsMini count={prog.bestStars} dark />
                  </div>
                  <span className="font-playful absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-full bg-black/24 px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap text-white backdrop-blur-2xs">
                    Hitung Telur
                  </span>
                </motion.button>
              );
            }

            // 6. SHAPES (Full-Bleed Jungle Shapes Scene — persis Gambar 2 & 6!)
            if (world.id === 'shapes') {
              return (
                <motion.button
                  key={world.id}
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    playPop();
                    onStartWorld('shapes');
                  }}
                  className="kid-btn relative col-span-2 flex h-[132px] cursor-pointer items-end justify-between overflow-hidden rounded-[26px] bg-gradient-to-r from-[#8E6240] via-[#4D9E3F] to-[#3B8A35] px-5 pb-3.5 text-left shadow-[0_6px_0_#296923,0_14px_24px_-10px_rgba(45,120,40,0.42)]"
                >
                  {/* Jungle foliage & playful smiling Pink Triangle + Top-Hat Blue Circle */}
                  <svg viewBox="0 0 360 132" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 h-full w-full">
                    {/* Tree trunk & lush leaves */}
                    <path d="M0 0 H112 Q92 66 118 132 H0 Z" fill="#8C5D3B" />
                    <circle cx="170" cy="18" r="42" fill="#46993B" />
                    <circle cx="235" cy="10" r="48" fill="#3B8B32" />
                    <circle cx="310" cy="24" r="52" fill="#34802B" />
                    <path d="M36 0 Q42 40 28 72" fill="none" stroke="#6AC93E" strokeWidth="5" strokeLinecap="round" />
                    <circle cx="26" cy="40" r="8" fill="#77D44B" />
                    <circle cx="44" cy="54" r="7" fill="#77D44B" />

                    {/* Smiling Pink Triangle Character */}
                    <g transform="translate(110, 12)">
                      <polygon points="36,4 70,66 2,66" fill="#FF92DF" />
                      <circle cx="28" cy="42" r="3" fill="#431E3E" />
                      <circle cx="44" cy="42" r="3" fill="#431E3E" />
                      <path d="M31 50 Q36 56 41 50 Z" fill="#591F4E" />
                    </g>

                    {/* Smiling Blue Circle Wearing Magician Top Hat */}
                    <g transform="translate(248, 8)">
                      <g transform="translate(6, 0) rotate(-14)">
                        <rect x="6" y="0" width="22" height="22" rx="4" fill="#232533" />
                        <rect x="6" y="16" width="22" height="4" fill="#FF5286" />
                        <rect x="0" y="20" width="34" height="5" rx="2.5" fill="#232533" />
                      </g>
                      <circle cx="34" cy="54" r="28" fill="#48D0FF" />
                      <path d="M22 48 Q26 43 30 48 M38 48 Q42 43 46 48" fill="none" stroke="#113A5C" strokeWidth="3" strokeLinecap="round" />
                      <path d="M27 56 Q34 65 41 56 Z" fill="#113A5C" />
                    </g>
                  </svg>

                  <div className="relative z-10 flex w-full items-end justify-between">
                    <h2 className="font-playful text-[28px] leading-none font-bold text-[#FFF16A] drop-shadow-[0_3px_0_rgba(32,74,24,0.45)]">
                      Kenali Bentuk
                    </h2>
                    <EarnedStarsMini count={prog.bestStars} dark />
                  </div>
                </motion.button>
              );
            }

            // 7. TAMBAH & KURANG (Sunny Mint Orchard Full-Bleed Scene Card!)
            if (world.id === 'arithmetic') {
              return (
                <motion.button
                  key={world.id}
                  type="button"
                  initial={{ opacity: 0, y: 14, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => {
                    playPop();
                    onStartWorld('arithmetic');
                  }}
                  className="kid-btn relative col-span-2 flex h-[126px] cursor-pointer items-center justify-between overflow-hidden rounded-[26px] bg-gradient-to-r from-[#2ED5BA] to-[#13B399] px-5 text-left text-white shadow-[0_6px_0_#0D8A76,0_14px_24px_-10px_rgba(19,179,153,0.4)]"
                >
                  <div className="pointer-events-none absolute -top-8 -left-6 h-28 w-28 rounded-full bg-white/15" />
                  <div className="pointer-events-none absolute right-6 -bottom-10 h-28 w-28 rounded-full bg-white/12" />

                  <div className="relative z-10 flex flex-col">
                    <span className="self-start rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                      Berhitung Visual
                    </span>
                    <h2 className="font-playful mt-1 text-[24px] leading-tight font-bold drop-shadow-xs">
                      Tambah &amp; Kurang
                    </h2>
                    <div className="mt-1.5">
                      <EarnedStarsMini count={prog.bestStars} />
                    </div>
                  </div>

                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative z-10 -mr-1"
                  >
                    <ArithmeticHeroBadge size={118} />
                  </motion.div>
                </motion.button>
              );
            }

            // 8. NEW MODUL ORGAN TUBUH (Interactive Body Discovery Full-Bleed Card!)
            return (
              <motion.button
                key={world.id}
                type="button"
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ delay: idx * 0.04, type: 'spring', stiffness: 280, damping: 22 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => {
                  playPop();
                  onStartWorld('body');
                }}
                className="kid-btn relative col-span-2 flex h-[126px] cursor-pointer items-center justify-between overflow-hidden rounded-[26px] bg-gradient-to-r from-[#55C5FA] via-[#45A4F7] to-[#3B82F6] px-5 text-left text-white shadow-[0_6px_0_#2461C7,0_14px_24px_-10px_rgba(59,130,246,0.42)]"
              >
                {/* Discovery rings */}
                <div className="pointer-events-none absolute right-2 top-1/2 h-36 w-36 -translate-y-1/2 rounded-full bg-white/12" />
                <div className="pointer-events-none absolute right-7 top-1/2 h-24 w-24 -translate-y-1/2 rounded-full bg-white/14" />

                <div className="relative z-10 flex flex-col">
                  <span className="self-start rounded-full bg-black/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                    Kenali Tubuhku
                  </span>
                  <h2 className="font-playful mt-1 text-[24px] leading-tight font-bold drop-shadow-xs">
                    Organ Tubuh
                  </h2>
                  <p className="mt-0.5 text-[11px] font-bold text-white/90">
                    Otak, Jantung, Paru-Paru &amp; Panca Indra
                  </p>
                  <div className="mt-1">
                    <EarnedStarsMini count={prog.bestStars} />
                  </div>
                </div>

                {/* Living Organ Trio Cluster (Beating Heart + Breathing Lungs + Brain!) */}
                <div className="relative z-10 flex h-24 w-28 items-center justify-center">
                  <motion.div
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute top-0 left-2 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/92 shadow-sm"
                  >
                    <OrganIconSvg organ="brain" size={32} />
                  </motion.div>
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute right-0 top-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white shadow-md"
                  >
                    <OrganIconSvg organ="heart" size={36} />
                  </motion.div>
                  <motion.div
                    animate={{ scale: [1, 1.07, 1] }}
                    transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
                    className="absolute bottom-0 left-5 flex h-11 w-11 items-center justify-center rounded-2xl bg-white/94 shadow-sm"
                  >
                    <OrganIconSvg organ="lungs" size={32} />
                  </motion.div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
