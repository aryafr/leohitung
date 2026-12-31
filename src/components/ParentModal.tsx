import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BarChart3,
  Check,
  Cloud,
  CloudOff,
  Download,
  Flame,
  History,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Star,
  Trash2,
  UserCog,
  UserPlus,
  Users,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { isFirebaseConfigured } from '../lib/firebase';
import {
  mapFirebaseAuthError,
  sendParentPasswordReset,
  signInParent,
  signInParentWithGoogle,
  signOutParent,
  signUpParent,
} from '../lib/parentCloud';
import type { PwaState } from '../lib/pwa';
import { playPop, playTap } from '../lib/sound';
import {
  WORLD_CONFIGS,
  getChildLevel,
  getLevelProgressPct,
} from '../lib/storage';
import type {
  CloudSyncStatus,
  GenderType,
  LeoHitungState,
  ParentUserInfo,
} from '../types/game';
import { ChildGenderAvatar, LionCheer } from './Mascots';

interface ParentModalProps {
  mode: 'closed' | 'parent' | 'rewards' | 'auth-direct';
  state: LeoHitungState;
  parentUser: ParentUserInfo | null;
  syncStatus: CloudSyncStatus;
  pwa: PwaState;
  onClose: () => void;
  onToggleSound: () => void;
  onToggleVoice: () => void;
  onEditProfile: () => void;
  onSwitchChild: (childId: string) => void;
  onAddChild: (input: { name: string; gender: GenderType; age: number }) => void;
  onRemoveChild: (childId: string) => void;
  onResetProgress: () => void;
  onAuthSuccess: (user: ParentUserInfo, mergedState: LeoHitungState) => void;
  onSignedOut: () => void;
  onManualSync: () => Promise<void>;
}

const STICKER_MILESTONES = [
  { stars: 3, img: './assets/leo/leo-avatar.webp', title: 'Sahabat Leo' },
  { stars: 6, img: './assets/items/item-apple.webp', title: 'Jagoan Tambah' },
  { stars: 10, img: './assets/characters/char-frog.webp', title: 'Jagoan Katak' },
  { stars: 15, img: './assets/characters/char-sheep.webp', title: 'Penulis Hebat' },
  { stars: 22, img: './assets/characters/char-giraffe.webp', title: 'Ahli Bentuk' },
  { stars: 30, img: './assets/characters/clock-lion-frame.webp', title: 'Penjaga Waktu' },
  { stars: 42, img: './assets/leo/leo-cheer.webp', title: 'Bintang Ceria' },
  { stars: 55, img: './assets/leo/leo-happy.webp', title: 'Juara Matematika' },
];

type ParentTab = 'report' | 'children' | 'cloud';

function createGatePair(): { a: number; b: number } {
  const pairs = [
    { a: 6, b: 5 },
    { a: 7, b: 4 },
    { a: 8, b: 5 },
    { a: 9, b: 4 },
    { a: 7, b: 6 },
    { a: 8, b: 6 },
  ];
  return pairs[Math.floor(Math.random() * pairs.length)];
}

export function ParentModal({
  mode,
  state,
  parentUser,
  syncStatus,
  pwa,
  onClose,
  onToggleSound,
  onToggleVoice,
  onEditProfile,
  onSwitchChild,
  onAddChild,
  onRemoveChild,
  onResetProgress,
  onAuthSuccess,
  onSignedOut,
  onManualSync,
}: ParentModalProps) {
  const [gatePair, setGatePair] = useState(createGatePair);
  const [gateAnswer, setGateAnswer] = useState('');
  const [gateWrong, setGateWrong] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [activeTab, setActiveTab] = useState<ParentTab>('report');

  // Add new child form state
  const [showAddChild, setShowAddChild] = useState(false);
  const [newChildName, setNewChildName] = useState('');
  const [newChildGender, setNewChildGender] = useState<GenderType>('boy');
  const [newChildAge, setNewChildAge] = useState(5);

  // Two-step reset safety
  const [confirmReset, setConfirmReset] = useState(false);

  // Parent Cloud Auth state
  const [authMode, setAuthMode] = useState<'login' | 'register' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [parentName, setParentName] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authInfo, setAuthInfo] = useState<string | null>(null);

  useEffect(() => {
    if (mode === 'auth-direct') {
      setUnlocked(true);
      setActiveTab('cloud');
    } else if (mode === 'parent') {
      setGatePair(createGatePair());
      setGateAnswer('');
      setGateWrong(false);
      setUnlocked(false);
      setActiveTab('report');
    }
    setConfirmReset(false);
    setAuthError(null);
    setAuthInfo(null);
  }, [mode]);

  const worldTitleMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const w of WORLD_CONFIGS) map.set(w.id, w.title);
    return map;
  }, []);

  if (mode === 'closed') return null;

  const level = getChildLevel(state.totalStars);
  const levelPct = getLevelProgressPct(state.totalStars);
  const totalAttempts = Object.values(state.worlds).reduce(
    (s, w) => s + w.attemptCount,
    0
  );
  const totalCorrect = Object.values(state.worlds).reduce(
    (s, w) => s + w.correctCount,
    0
  );
  const overallAcc =
    totalAttempts > 0 ? Math.min(100, Math.round((totalCorrect / totalAttempts) * 100)) : 0;

  const activeChildSessions = state.sessions
    .filter((s) => s.childId === state.activeChildId)
    .slice(0, 6);

  function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    const expected = gatePair.a + gatePair.b;
    if (Number(gateAnswer.trim()) === expected) {
      playPop();
      setUnlocked(true);
      setGateWrong(false);
    } else {
      setGateWrong(true);
      window.setTimeout(() => setGateWrong(false), 500);
    }
  }

  function handleClose() {
    setUnlocked(false);
    setGateAnswer('');
    setShowAddChild(false);
    setConfirmReset(false);
    onClose();
  }

  function handleCreateChild(e: React.FormEvent) {
    e.preventDefault();
    playPop();
    onAddChild({
      name: newChildName.trim() || `Anak ${state.children.length + 1}`,
      gender: newChildGender,
      age: newChildAge,
    });
    setNewChildName('');
    setShowAddChild(false);
  }

  async function handleEmailAuth(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setAuthInfo(null);

    if (!email.trim()) {
      setAuthError('Silakan masukkan alamat email orang tua.');
      return;
    }

    if (authMode === 'reset') {
      setAuthBusy(true);
      try {
        await sendParentPasswordReset(email);
        setAuthInfo('Tautan atur ulang kata sandi telah dikirim ke email Anda.');
      } catch (err) {
        setAuthError(mapFirebaseAuthError(err));
      } finally {
        setAuthBusy(false);
      }
      return;
    }

    if (password.length < 6) {
      setAuthError('Kata sandi minimal 6 karakter ya.');
      return;
    }

    setAuthBusy(true);
    try {
      if (authMode === 'register') {
        const res = await signUpParent(email, password, parentName, state);
        playPop();
        onAuthSuccess(res.user, res.mergedState);
        setAuthInfo('Akun orang tua berhasil dibuat & progres tersinkron!');
        setPassword('');
      } else {
        const res = await signInParent(email, password, state);
        playPop();
        onAuthSuccess(res.user, res.mergedState);
        setAuthInfo('Berhasil masuk! Progres anak telah disinkronkan.');
        setPassword('');
      }
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleGoogleSignIn() {
    setAuthError(null);
    setAuthInfo(null);
    setAuthBusy(true);
    try {
      const res = await signInParentWithGoogle(state);
      playPop();
      onAuthSuccess(res.user, res.mergedState);
      setAuthInfo('Berhasil masuk dengan Google & progres tersinkron!');
    } catch (err) {
      setAuthError(mapFirebaseAuthError(err));
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    setAuthBusy(true);
    try {
      await signOutParent();
      playTap();
      onSignedOut();
      setAuthInfo('Anda telah keluar. Progres tetap aman tersimpan di perangkat ini.');
    } finally {
      setAuthBusy(false);
    }
  }

  const isParentView = mode === 'parent' || mode === 'auth-direct';

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={handleClose}
        className="absolute inset-0 z-50 flex items-end justify-center bg-[#18213D]/50 p-3 backdrop-blur-xs sm:items-center sm:p-5"
      >
        <motion.div
          initial={{ scale: 0.94, y: 28, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          exit={{ scale: 0.94, y: 20, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 26 }}
          onClick={(e) => e.stopPropagation()}
          className="no-scrollbar max-h-[88dvh] w-full max-w-[376px] overflow-y-auto rounded-[32px] border border-white/80 bg-white/98 p-5 text-[#2D344B] shadow-[0_28px_64px_-14px_rgba(16,24,48,0.36)]"
        >
          {/* Modal Header */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-2xl ${
                  mode === 'rewards'
                    ? 'bg-[#FFF3D1] text-[#F59E0B]'
                    : 'bg-[#E8F3FF] text-[#3B82F6]'
                }`}
              >
                {mode === 'rewards' ? (
                  <Award className="h-5 w-5" />
                ) : (
                  <ShieldCheck className="h-5 w-5" />
                )}
              </div>
              <div>
                <h3 className="font-playful text-[18px] leading-tight font-bold">
                  {mode === 'rewards' ? 'Koleksi Bintang' : 'Area Orang Tua'}
                </h3>
                <p className="text-[11px] font-semibold text-[#8A94AC]">
                  {mode === 'rewards'
                    ? 'Kumpulkan bintang & buka semua stiker!'
                    : parentUser
                      ? `Akun: ${parentUser.email}`
                      : 'Laporan belajar, profil & sinkronisasi cloud'}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full bg-[#F1F4FA] text-[#5B647F] transition hover:bg-[#E5EAF5]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* ================= REWARDS VIEW (KID FRIENDLY) ================= */}
          {mode === 'rewards' && (
            <div className="mt-4 space-y-4">
              <div className="leo-sheen clay-card rounded-[24px] bg-gradient-to-br from-[#FFF6D6] to-[#FFE7A3] p-4">
                <div className="flex items-center gap-3.5">
                  <LionCheer size={64} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-playful text-[16px] font-bold text-[#2D344B]">
                        {state.profile.name || 'Juara Cilik'}
                      </span>
                      <span className="font-playful rounded-full bg-[#8B6AF6] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        Level {level}
                      </span>
                    </div>
                    <div className="mt-1 flex items-center gap-3 text-[12.5px] font-extrabold text-[#B45309]">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-4 w-4 fill-[#FFCA28] text-[#D97706]" />
                        {state.totalStars} Bintang
                      </span>
                      {state.streakDays > 0 && (
                        <span className="inline-flex items-center gap-1 text-[#EA580C]">
                          <Flame className="h-3.5 w-3.5 fill-[#FB923C]" />
                          {state.streakDays} hari beruntun
                        </span>
                      )}
                    </div>
                    {/* Progress bar to next level */}
                    <div className="mt-2">
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-white/75">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.max(8, levelPct)}%` }}
                          transition={{ type: 'spring', stiffness: 180, damping: 22 }}
                          className="h-full rounded-full bg-gradient-to-r from-[#FFA726] to-[#F59E0B]"
                        />
                      </div>
                      <div className="mt-1 text-[10px] font-bold text-[#9A6512]">
                        {9 - (state.totalStars % 9)} bintang lagi menuju Level {level + 1}!
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-4 gap-2">
                {STICKER_MILESTONES.map((st, idx) => {
                  const earned = state.totalStars >= st.stars;
                  return (
                    <motion.div
                      key={st.title}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: idx * 0.04 }}
                      className={`flex flex-col items-center rounded-2xl border p-2.5 text-center transition ${
                        earned
                          ? 'leo-sheen border-[#FFE066] bg-[#FFFDF0] shadow-xs'
                          : 'border-[#EEF1F7] bg-[#F7F9FC] opacity-55 grayscale'
                      }`}
                    >
                      <div className="relative flex h-9 w-9 items-center justify-center">
                        <img
                          src={st.img}
                          alt={st.title}
                          width={36}
                          height={36}
                          draggable={false}
                          className="h-9 w-9 object-contain select-none"
                        />
                        {st.title === 'Penjaga Waktu' && (
                          <div className="pointer-events-none absolute inset-0 flex items-center justify-center pt-0.5">
                            <div className="relative h-4 w-4">
                              <div className="absolute bottom-1/2 left-1/2 h-2 w-0.5 -translate-x-1/2 rounded-full bg-[#4696F6]" />
                              <div className="absolute top-1/2 left-1/2 h-0.5 w-1.5 rounded-full bg-[#F25042]" />
                              <div className="absolute top-1/2 left-1/2 h-1 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#9E4B18]" />
                            </div>
                          </div>
                        )}
                      </div>
                      <span className="font-playful mt-1 text-[10px] leading-tight font-bold">
                        {st.title}
                      </span>
                      <span className="mt-0.5 inline-flex items-center gap-0.5 text-[9.5px] font-bold text-[#F59E0B]">
                        {st.stars}
                        <Star className="h-2.5 w-2.5 fill-[#FFCA28] text-[#F59E0B]" />
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ================= PARENTAL GATE ================= */}
          {isParentView && !unlocked && (
            <form onSubmit={handleUnlock} className="mt-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF4FF] text-[#4EA8FF] shadow-inner">
                <Lock className="h-7 w-7" />
              </div>
              <p className="font-playful mt-3 text-[16px] font-bold text-[#2D344B]">
                Gerbang Khusus Orang Tua
              </p>
              <p className="mt-1 text-[12px] font-semibold text-[#838DA6]">
                Jawab soal berikut agar pengaturan tetap aman dari sentuhan anak:
              </p>
              <div className="font-playful mt-3 inline-flex items-center gap-2 rounded-2xl bg-[#F5F8FF] px-6 py-2.5 text-[28px] font-bold text-[#2D344B]">
                <span>{gatePair.a}</span>
                <span className="text-[#4EA8FF]">+</span>
                <span>{gatePair.b}</span>
                <span className="text-[#94A3B8]">=</span>
                <span className="text-[#FF9F43]">?</span>
              </div>

              <motion.div
                animate={gateWrong ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
                transition={{ duration: 0.32 }}
                className="mt-3"
              >
                <input
                  type="number"
                  inputMode="numeric"
                  value={gateAnswer}
                  onChange={(e) => setGateAnswer(e.target.value)}
                  placeholder="Ketik angka..."
                  autoFocus
                  className="font-playful w-40 rounded-2xl border-2 border-[#E2E8F4] bg-[#FAFCFF] py-2.5 text-center text-[22px] font-bold focus:border-[#4EA8FF] focus:outline-none"
                />
              </motion.div>

              {gateWrong && (
                <p className="mt-1.5 text-[11.5px] font-bold text-[#E1495E]">
                  Belum tepat, coba hitung lagi ya!
                </p>
              )}

              <button
                type="submit"
                className="kid-btn font-playful mt-4 w-full cursor-pointer rounded-2xl bg-[#4EA8FF] py-3 text-[15px] font-bold text-white shadow-[0_5px_0_#267CD4]"
              >
                Buka Area Orang Tua
              </button>
            </form>
          )}

          {/* ================= UNLOCKED PARENT DASHBOARD ================= */}
          {isParentView && unlocked && (
            <div className="mt-4 space-y-4">
              {/* Segmented Spring Tabs (VitaPulse/NusaPadel polish) */}
              <div className="grid grid-cols-3 gap-1 rounded-2xl bg-[#F2F5FB] p-1">
                {(
                  [
                    { id: 'report' as const, label: 'Laporan', Icon: BarChart3 },
                    { id: 'children' as const, label: 'Profil & App', Icon: Users },
                    { id: 'cloud' as const, label: 'Akun Cloud', Icon: Cloud },
                  ]
                ).map(({ id, label, Icon }) => {
                  const active = activeTab === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        playTap();
                        setActiveTab(id);
                      }}
                      className={`relative flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-2 text-[11.5px] font-extrabold transition ${
                        active ? 'text-[#2D344B]' : 'text-[#7A849E]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="parent-tab-pill"
                          transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                          className="absolute inset-0 rounded-xl bg-white shadow-xs"
                        />
                      )}
                      <Icon className="relative z-10 h-3.5 w-3.5" />
                      <span className="relative z-10">{label}</span>
                    </button>
                  );
                })}
              </div>

              {/* ---------- TAB 1: LAPORAN BELAJAR ---------- */}
              {activeTab === 'report' && (
                <div className="space-y-3.5">
                  {/* Quick Child Switcher if > 1 child */}
                  {state.children.length > 1 && (
                    <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
                      {state.children.map((c) => {
                        const isActive = c.profile.id === state.activeChildId;
                        return (
                          <button
                            key={c.profile.id}
                            type="button"
                            onClick={() => {
                              playTap();
                              onSwitchChild(c.profile.id);
                            }}
                            className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full px-3 py-1 text-[11.5px] font-bold transition ${
                              isActive
                                ? 'bg-[#4EA8FF] text-white shadow-xs'
                                : 'bg-[#F1F5FC] text-[#5B647F]'
                            }`}
                          >
                            <span className="flex h-4.5 w-4.5 items-center justify-center rounded-full bg-white/90">
                              <ChildGenderAvatar gender={c.profile.gender} size={16} />
                            </span>
                            <span>
                              {c.profile.name || 'Anak'} ({c.profile.age} thn)
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {/* Summary KPI Cards */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="rounded-2xl bg-[#F2F7FF] p-2.5 text-center">
                      <div className="text-[10px] font-bold text-[#6F7E9C]">
                        Level &amp; Usia
                      </div>
                      <div className="font-playful mt-0.5 text-[16px] font-bold text-[#2D344B]">
                        Lv.{level}
                      </div>
                      <div className="text-[10px] font-bold text-[#4EA8FF]">
                        {state.profile.age} tahun
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#F0FDF4] p-2.5 text-center">
                      <div className="text-[10px] font-bold text-[#558460]">
                        Akurasi
                      </div>
                      <div className="font-playful mt-0.5 text-[16px] font-bold text-[#2E8B3C]">
                        {totalAttempts > 0 ? `${overallAcc}%` : '—'}
                      </div>
                      <div className="text-[10px] font-bold text-[#558460]">
                        {totalCorrect} benar
                      </div>
                    </div>
                    <div className="rounded-2xl bg-[#FFF7ED] p-2.5 text-center">
                      <div className="text-[10px] font-bold text-[#B4691E]">
                        Streak
                      </div>
                      <div className="font-playful mt-0.5 text-[16px] font-bold text-[#EA580C]">
                        {state.streakDays || 0} hari
                      </div>
                      <div className="inline-flex items-center gap-0.5 text-[10px] font-bold text-[#D97706]">
                        <span>{state.totalStars}</span>
                        <Star className="h-2.5 w-2.5 fill-[#FFCA28] text-[#D97706]" />
                      </div>
                    </div>
                  </div>

                  {/* Per-Topic Mastery Bars */}
                  <div className="space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C95AD]">
                      Progres 7 Topik Matematika
                    </div>
                    {WORLD_CONFIGS.map((w) => {
                      const p = state.worlds[w.id];
                      const acc =
                        p.attemptCount > 0
                          ? Math.min(100, Math.round((p.correctCount / p.attemptCount) * 100))
                          : 0;
                      return (
                        <div
                          key={w.id}
                          className="rounded-2xl bg-[#F8FAFD] px-3 py-2.5"
                        >
                          <div className="flex items-center justify-between text-[12px]">
                            <span className="font-bold text-[#2D344B]">
                              {w.title}
                            </span>
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#4EA8FF]">
                                {p.attemptCount > 0 ? `${acc}%` : 'Belum main'}
                              </span>
                              <span className="inline-flex items-center gap-0.5 text-[10.5px] font-bold text-[#F59E0B]">
                                <span>{p.bestStars}/3</span>
                                <Star className="h-3 w-3 fill-[#FFCA28] text-[#F59E0B]" />
                              </span>
                            </div>
                          </div>
                          <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#E5EBF5]">
                            <div
                              style={{
                                width: `${p.attemptCount > 0 ? Math.max(8, acc) : 0}%`,
                                background: w.accentBg,
                              }}
                              className="h-full rounded-full transition-all duration-500"
                            />
                          </div>
                          <div className="mt-1 flex justify-between text-[10px] font-semibold text-[#8A94AC]">
                            <span>{p.completedRounds} ronde selesai</span>
                            {p.lastPlayedAt && <span>Terakhir: {p.lastPlayedAt}</span>}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Recent Sessions Log */}
                  {activeChildSessions.length > 0 && (
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#8C95AD]">
                        <History className="h-3.5 w-3.5" />
                        Aktivitas Terbaru
                      </div>
                      {activeChildSessions.map((ses) => (
                        <div
                          key={ses.id}
                          className="flex items-center justify-between rounded-xl border border-[#EEF2F9] px-3 py-2 text-[11.5px]"
                        >
                          <div>
                            <div className="font-bold text-[#2D344B]">
                              {worldTitleMap.get(ses.worldId) ?? ses.worldId}
                            </div>
                            <div className="text-[10px] text-[#8A94AC]">
                              {new Date(ses.completedAt).toLocaleDateString('id-ID', {
                                day: 'numeric',
                                month: 'short',
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="flex items-center justify-end gap-0.5">
                              {[1, 2, 3].map((s) => (
                                <Star
                                  key={s}
                                  className={`h-3 w-3 ${
                                    s <= ses.starsEarned
                                      ? 'fill-[#FFCA28] text-[#F59E0B]'
                                      : 'fill-[#E2E8F0] text-[#CBD5E1]'
                                  }`}
                                />
                              ))}
                            </div>
                            <div className="text-[10px] font-bold text-[#3E9424]">
                              Akurasi {ses.accuracyPct}%
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ---------- TAB 2: PROFIL ANAK & PENGATURAN APP ---------- */}
              {activeTab === 'children' && (
                <div className="space-y-3.5">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#8C95AD]">
                        Daftar Profil Anak ({state.children.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          setShowAddChild((v) => !v);
                        }}
                        className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-[#EAF4FF] px-2.5 py-1 text-[11px] font-bold text-[#2574D8]"
                      >
                        <UserPlus className="h-3 w-3" />
                        Tambah Anak
                      </button>
                    </div>

                    {state.children.map((c) => {
                      const active = c.profile.id === state.activeChildId;
                      return (
                        <div
                          key={c.profile.id}
                          className={`flex items-center justify-between rounded-2xl border p-3 transition ${
                            active
                              ? 'border-[#4EA8FF] bg-[#F2F8FF]'
                              : 'border-[#EDF1F8] bg-[#F9FBFE]'
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => {
                              playPop();
                              onSwitchChild(c.profile.id);
                            }}
                            className="flex flex-1 cursor-pointer items-center gap-2.5 text-left"
                          >
                            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white p-1 shadow-xs">
                              <ChildGenderAvatar gender={c.profile.gender} size={32} />
                            </span>
                            <div>
                              <div className="font-playful flex items-center gap-1.5 text-[14.5px] font-bold text-[#2D344B]">
                                {c.profile.name || 'Juara Cilik'}
                                {active && (
                                  <span className="rounded-full bg-[#4EA8FF] px-2 py-0.5 text-[9.5px] font-bold text-white">
                                    Aktif
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-[11px] font-semibold text-[#7A849E]">
                                <span>Usia {c.profile.age} thn •</span>
                                <span className="inline-flex items-center gap-0.5 font-bold text-[#D97706]">
                                  {c.totalStars}
                                  <Star className="h-3 w-3 fill-[#FFCA28] text-[#D97706]" />
                                </span>
                                <span>• Lv.{getChildLevel(c.totalStars)}</span>
                              </div>
                            </div>
                          </button>

                          {state.children.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                playTap();
                                onRemoveChild(c.profile.id);
                              }}
                              aria-label="Hapus profil anak"
                              className="ml-2 flex h-8 w-8 cursor-pointer items-center justify-center rounded-xl text-[#D6455D] hover:bg-[#FFE9EC]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      );
                    })}

                    {/* Inline Add Child Form */}
                    <AnimatePresence>
                      {showAddChild && (
                        <motion.form
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          onSubmit={handleCreateChild}
                          className="overflow-hidden rounded-2xl border border-[#D8E9FF] bg-[#F5FAFF] p-3.5"
                        >
                          <div className="font-playful text-[13.5px] font-bold text-[#2D344B]">
                            Tambah Profil Anak Baru
                          </div>
                          <input
                            type="text"
                            value={newChildName}
                            onChange={(e) => setNewChildName(e.target.value)}
                            maxLength={18}
                            placeholder="Nama panggilan anak..."
                            className="mt-2 w-full rounded-xl border border-[#D7E3F4] bg-white px-3 py-2 text-[13px] font-bold focus:border-[#4EA8FF] focus:outline-none"
                          />
                          <div className="mt-2 grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              onClick={() => setNewChildGender('boy')}
                              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-1.5 text-[12px] font-bold ${
                                newChildGender === 'boy'
                                  ? 'bg-[#6AC93E] text-white'
                                  : 'bg-white text-[#64748B]'
                              }`}
                            >
                              <ChildGenderAvatar gender="boy" size={18} />
                              <span>Laki-laki</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setNewChildGender('girl')}
                              className={`flex cursor-pointer items-center justify-center gap-1.5 rounded-xl py-1.5 text-[12px] font-bold ${
                                newChildGender === 'girl'
                                  ? 'bg-[#FF68A8] text-white'
                                  : 'bg-white text-[#64748B]'
                              }`}
                            >
                              <ChildGenderAvatar gender="girl" size={18} />
                              <span>Perempuan</span>
                            </button>
                          </div>
                          <div className="mt-2 flex items-center justify-between gap-1">
                            {[3, 4, 5, 6, 7, 8].map((a) => (
                              <button
                                key={a}
                                type="button"
                                onClick={() => setNewChildAge(a)}
                                className={`font-playful flex h-9 flex-1 cursor-pointer items-center justify-center rounded-xl text-[14px] font-bold ${
                                  newChildAge === a
                                    ? 'bg-[#FFCA28] text-[#2D344B]'
                                    : 'bg-white text-[#8B95AC]'
                                }`}
                              >
                                {a}
                              </button>
                            ))}
                          </div>
                          <button
                            type="submit"
                            className="kid-btn font-playful mt-3 flex w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#4EA8FF] py-2.5 text-[13px] font-bold text-white shadow-[0_3px_0_#267CD4]"
                          >
                            <Plus className="h-4 w-4" />
                            Simpan Anak Baru
                          </button>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Audio Toggles */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        playPop();
                        onToggleSound();
                      }}
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#F1F5FF] py-2.5 text-[12px] font-bold text-[#396CE0]"
                    >
                      {state.settings.soundEnabled ? (
                        <Volume2 className="h-4 w-4" />
                      ) : (
                        <VolumeX className="h-4 w-4" />
                      )}
                      Musik: {state.settings.soundEnabled ? 'Aktif' : 'Mati'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playPop();
                        onToggleVoice();
                      }}
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#FFF4E0] py-2.5 text-[12px] font-bold text-[#D97706]"
                    >
                      {state.settings.voiceEnabled ? (
                        <Volume2 className="h-4 w-4" />
                      ) : (
                        <VolumeX className="h-4 w-4" />
                      )}
                      Suara: {state.settings.voiceEnabled ? 'Aktif' : 'Mati'}
                    </button>
                  </div>

                  {/* PWA Offline & Install Card */}
                  <div className="rounded-2xl border border-[#E6F4EE] bg-[#F3FBF8] p-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-playful text-[13px] font-bold text-[#146C5B]">
                          Aplikasi Offline (PWA)
                        </div>
                        <p className="text-[11px] font-semibold text-[#4B8579]">
                          {pwa.isInstalled
                            ? 'Terpasang di perangkat • Siap dimainkan tanpa internet'
                            : pwa.isIosSafari
                              ? 'Di iPhone/iPad: Ketuk ikon Bagikan lalu "Tambah ke Layar Utama"'
                              : 'Pasang di layar utama HP agar lancar tanpa internet'}
                        </p>
                      </div>
                      {pwa.canInstall && (
                        <button
                          type="button"
                          onClick={() => {
                            playPop();
                            void pwa.installPrompt();
                          }}
                          className="kid-btn ml-2 inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl bg-[#15B79E] px-3 py-2 text-[11.5px] font-bold text-white shadow-[0_3px_0_#0E8F7B]"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Pasang
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Edit Active Child & Safe 2-Step Reset */}
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        handleClose();
                        onEditProfile();
                      }}
                      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#54C236] py-2.5 text-[12px] font-bold text-white shadow-[0_3px_0_#3A9422]"
                    >
                      <UserCog className="h-4 w-4" />
                      Ubah Usia/Nama
                    </button>

                    {!confirmReset ? (
                      <button
                        type="button"
                        onClick={() => {
                          playTap();
                          setConfirmReset(true);
                        }}
                        className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#FFE9EC] py-2.5 text-[12px] font-bold text-[#E1495E]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        Reset Lokal
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          handleClose();
                          onResetProgress();
                        }}
                        className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#E1495E] py-2.5 text-[12px] font-bold text-white"
                      >
                        <Check className="h-4 w-4" />
                        Yakin Reset?
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* ---------- TAB 3: AKUN ORANG TUA (FIREBASE CLOUD) ---------- */}
              {activeTab === 'cloud' && (
                <div className="space-y-3.5">
                  {!isFirebaseConfigured ? (
                    <div className="rounded-2xl bg-[#FFF6E5] p-4 text-center text-[12.5px] font-semibold text-[#9A5B13]">
                      Konfigurasi server cloud belum tersedia. Semua data belajar tetap aman tersimpan secara lokal di perangkat ini.
                    </div>
                  ) : parentUser ? (
                    /* Signed-In Cloud Dashboard */
                    <div className="space-y-3">
                      <div className="rounded-[24px] bg-gradient-to-br from-[#EDF6FF] to-[#E6FBF6] p-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#4EA8FF] font-playful text-[20px] font-bold text-white shadow-sm">
                            {parentUser.displayName.charAt(0).toUpperCase()}
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="font-playful truncate text-[16px] font-bold text-[#2D344B]">
                              {parentUser.displayName}
                            </div>
                            <div className="truncate text-[11.5px] font-semibold text-[#64748B]">
                              {parentUser.email}
                            </div>
                          </div>
                        </div>

                        <div className="mt-3 flex items-center justify-between rounded-xl bg-white/80 px-3 py-2 text-[11.5px] font-bold">
                          <span className="flex items-center gap-1.5 text-[#15803D]">
                            {!pwa.isOnline || syncStatus === 'offline' ? (
                              <>
                                <CloudOff className="h-4 w-4 text-[#D97706]" />
                                <span className="text-[#B45309]">
                                  Offline — otomatis sinkron saat online
                                </span>
                              </>
                            ) : syncStatus === 'syncing' ? (
                              <>
                                <Loader2 className="h-4 w-4 animate-spin text-[#3B82F6]" />
                                <span className="text-[#2563EB]">Menyinkronkan ke Cloud...</span>
                              </>
                            ) : (
                              <>
                                <Cloud className="h-4 w-4 text-[#15B79E]" />
                                <span className="text-[#0E8F7B]">
                                  Tersinkronisasi otomatis ke Cloud
                                </span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      {authInfo && (
                        <div className="rounded-xl bg-[#ECFDF5] px-3 py-2 text-[12px] font-bold text-[#047857]">
                          {authInfo}
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={authBusy || !pwa.isOnline}
                          onClick={async () => {
                            playTap();
                            setAuthBusy(true);
                            try {
                              await onManualSync();
                              setAuthInfo('Sinkronisasi berhasil diperbarui!');
                            } finally {
                              setAuthBusy(false);
                            }
                          }}
                          className="kid-btn flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#4EA8FF] py-2.5 text-[12.5px] font-bold text-white shadow-[0_4px_0_#267CD4] disabled:opacity-60"
                        >
                          <RefreshCw className={`h-4 w-4 ${authBusy ? 'animate-spin' : ''}`} />
                          Sinkron Sekarang
                        </button>
                        <button
                          type="button"
                          disabled={authBusy}
                          onClick={handleSignOut}
                          className="flex cursor-pointer items-center justify-center gap-1.5 rounded-2xl bg-[#FFE9EC] py-2.5 text-[12.5px] font-bold text-[#E1495E]"
                        >
                          <LogOut className="h-4 w-4" />
                          Keluar Akun
                        </button>
                      </div>
                    </div>
                  ) : (
                    /* Sign-In / Sign-Up Form */
                    <div className="space-y-3">
                      <div className="rounded-2xl bg-[#F4F8FF] p-3 text-[11.5px] font-semibold text-[#4C5C7A]">
                        Masuk atau buat akun orang tua untuk menyimpan bintang, progres multi-anak, dan riwayat belajar ke cloud agar aman saat ganti HP.
                      </div>

                      {/* Login / Register Toggle */}
                      <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-[#F1F4FA] p-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('login');
                            setAuthError(null);
                            setAuthInfo(null);
                          }}
                          className={`cursor-pointer rounded-lg py-1.5 text-[12px] font-extrabold transition ${
                            authMode === 'login'
                              ? 'bg-white text-[#2D344B] shadow-2xs'
                              : 'text-[#7A849E]'
                          }`}
                        >
                          Masuk
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('register');
                            setAuthError(null);
                            setAuthInfo(null);
                          }}
                          className={`cursor-pointer rounded-lg py-1.5 text-[12px] font-extrabold transition ${
                            authMode === 'register'
                              ? 'bg-white text-[#2D344B] shadow-2xs'
                              : 'text-[#7A849E]'
                          }`}
                        >
                          Daftar Baru
                        </button>
                      </div>

                      <form onSubmit={handleEmailAuth} className="space-y-2.5">
                        {authMode === 'register' && (
                          <input
                            type="text"
                            value={parentName}
                            onChange={(e) => setParentName(e.target.value)}
                            placeholder="Nama Ayah / Bunda"
                            className="w-full rounded-2xl border-2 border-[#E7ECF5] bg-[#FAFCFF] px-3.5 py-2.5 text-[13px] font-bold focus:border-[#4EA8FF] focus:outline-none"
                          />
                        )}
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="Email orang tua (contoh: bunda@email.com)"
                          required
                          className="w-full rounded-2xl border-2 border-[#E7ECF5] bg-[#FAFCFF] px-3.5 py-2.5 text-[13px] font-bold focus:border-[#4EA8FF] focus:outline-none"
                        />
                        {authMode !== 'reset' && (
                          <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Kata sandi (minimal 6 karakter)"
                            required
                            minLength={6}
                            className="w-full rounded-2xl border-2 border-[#E7ECF5] bg-[#FAFCFF] px-3.5 py-2.5 text-[13px] font-bold focus:border-[#4EA8FF] focus:outline-none"
                          />
                        )}

                        {authError && (
                          <div className="rounded-xl bg-[#FFF0F2] px-3 py-2 text-[11.5px] font-bold text-[#D6364E]">
                            {authError}
                          </div>
                        )}
                        {authInfo && (
                          <div className="rounded-xl bg-[#ECFDF5] px-3 py-2 text-[11.5px] font-bold text-[#047857]">
                            {authInfo}
                          </div>
                        )}

                        <button
                          type="submit"
                          disabled={authBusy}
                          className="kid-btn font-playful flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-[#4EA8FF] py-3 text-[14.5px] font-bold text-white shadow-[0_4px_0_#267CD4] disabled:opacity-70"
                        >
                          {authBusy ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          ) : (
                            <LogIn className="h-4 w-4" />
                          )}
                          {authMode === 'register'
                            ? 'Buat Akun & Sinkronkan'
                            : authMode === 'reset'
                              ? 'Kirim Tautan Atur Ulang'
                              : 'Masuk Akun Orang Tua'}
                        </button>
                      </form>

                      {authMode !== 'reset' ? (
                        <>
                          <div className="flex items-center gap-2 text-[11px] font-bold text-[#9AA4BA]">
                            <div className="h-px flex-1 bg-[#E7ECF5]" />
                            <span>atau</span>
                            <div className="h-px flex-1 bg-[#E7ECF5]" />
                          </div>

                          <button
                            type="button"
                            disabled={authBusy}
                            onClick={handleGoogleSignIn}
                            className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-[#E7ECF5] bg-white py-2.5 text-[13px] font-extrabold text-[#2D344B] transition hover:bg-[#F8FAFD] disabled:opacity-60"
                          >
                            <svg className="h-4 w-4" viewBox="0 0 24 24">
                              <path
                                fill="#4285F4"
                                d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.44a5.5 5.5 0 0 1-2.39 3.61v3h3.87c2.26-2.08 3.57-5.15 3.57-8.64z"
                              />
                              <path
                                fill="#34A853"
                                d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.87-3c-1.07.72-2.45 1.14-4.06 1.14-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
                              />
                              <path
                                fill="#FBBC05"
                                d="M5.29 14.28A7.2 7.2 0 0 1 4.91 12c0-.79.14-1.56.38-2.28v-3.1H1.29A12 12 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l4-3.1z"
                              />
                              <path
                                fill="#EA4335"
                                d="M12 4.77c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.94 1.19 15.23 0 12 0 7.31 0 3.26 2.69 1.29 6.62l4 3.1c.94-2.84 3.59-4.95 6.71-4.95z"
                              />
                            </svg>
                            Masuk dengan Google
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setAuthMode('reset');
                              setAuthError(null);
                              setAuthInfo(null);
                            }}
                            className="w-full cursor-pointer text-center text-[11.5px] font-bold text-[#4EA8FF]"
                          >
                            Lupa kata sandi?
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('login');
                            setAuthError(null);
                            setAuthInfo(null);
                          }}
                          className="w-full cursor-pointer text-center text-[12px] font-bold text-[#4EA8FF]"
                        >
                          ← Kembali ke halaman Masuk
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
