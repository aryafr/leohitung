import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { GameShell } from './components/GameShell';
import { HomeScreen } from './components/HomeScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ParentModal } from './components/ParentModal';
import { ArithmeticGame } from './components/games/ArithmeticGame';
import { BodyOrgansGame } from './components/games/BodyOrgansGame';
import { ClockLionGame } from './components/games/ClockLionGame';
import { CompareGame } from './components/games/CompareGame';
import { CountEggsGame } from './components/games/CountEggsGame';
import { ShapeGiraffeGame } from './components/games/ShapeGiraffeGame';
import { TraceSheepGame } from './components/games/TraceSheepGame';
import { WormLengthGame } from './components/games/WormLengthGame';
import {
  deleteChildFromCloud,
  pullAndMergeCloudState,
  pushStateToCloud,
  saveSingleSessionToCloud,
  subscribeCloudParentData,
  subscribeParentAuth,
} from './lib/parentCloud';
import { usePwaInstall } from './lib/pwa';
import {
  generateArithmeticQuestion,
  generateBodyOrganQuestion,
  generateClockQuestion,
  generateCompareQuestion,
  generateEggsQuestion,
  generateShapeQuestion,
  generateTraceQuestion,
  generateWormQuestion,
} from './lib/questionGenerator';
import {
  ENCOURAGE_PHRASES,
  PRAISE_PHRASES,
  configureAudio,
  playCorrect,
  playGentleWrong,
  playVictory,
  preloadCoreVoicePack,
  speakAudioKey,
  speakId,
  stopSpeaking,
} from './lib/sound';
import {
  addNewChild,
  loadLeoState,
  mergeCloudIntoLocal,
  recordRoundResult,
  removeChildProfile,
  resetAllProgress,
  saveProfile,
  switchActiveChild,
  updateSettings,
} from './lib/storage';
import type {
  ArithmeticQuestion,
  BodyOrganId,
  BodyOrganQuestion,
  ChildProfile,
  ClockQuestion,
  CloudSyncStatus,
  CompareQuestion,
  EggsQuestion,
  GameWorldId,
  GenderType,
  LeoHitungState,
  ParentUserInfo,
  ShapeQuestion,
  TraceQuestion,
  WormQuestion,
} from './types/game';

const QUESTIONS_PER_ROUND = 5;

type ActiveQuestion =
  | { world: 'arithmetic'; data: ArithmeticQuestion }
  | { world: 'body'; data: BodyOrganQuestion }
  | { world: 'compare'; data: CompareQuestion }
  | { world: 'length'; data: WormQuestion }
  | { world: 'eggs'; data: EggsQuestion }
  | { world: 'shapes'; data: ShapeQuestion }
  | { world: 'clock'; data: ClockQuestion }
  | { world: 'trace'; data: TraceQuestion };

const WORLD_THEMES: Record<
  GameWorldId,
  { bg: string; track: string; pillBg: string; pillText: string }
> = {
  arithmetic: {
    bg: 'linear-gradient(180deg, #4FD1C5 0%, #26B59E 100%)',
    track: 'rgba(255,255,255,0.34)',
    pillBg: 'rgba(255,255,255,0.95)',
    pillText: 'text-[#184E45]',
  },
  body: {
    bg: 'linear-gradient(180deg, #56CCF2 0%, #3B8BEB 100%)',
    track: 'rgba(255,255,255,0.32)',
    pillBg: 'rgba(255,255,255,0.95)',
    pillText: 'text-[#1B498B]',
  },
  compare: {
    bg: '#FFFFFF',
    track: '#FFF1C9',
    pillBg: '#FFFFFF',
    pillText: 'text-[#333B52]',
  },
  length: {
    bg: '#FFFFFF',
    track: '#FFF1C9',
    pillBg: '#FFFFFF',
    pillText: 'text-[#333B52]',
  },
  eggs: {
    bg: 'linear-gradient(180deg, #9BE0FF 0%, #B9EAFF 38%, #79C743 38%)',
    track: 'rgba(255,255,255,0.45)',
    pillBg: 'rgba(255,255,255,0.94)',
    pillText: 'text-[#2D344B]',
  },
  shapes: {
    bg: 'linear-gradient(180deg, #818CF8 0%, #6D7AF2 100%)',
    track: 'rgba(255,255,255,0.28)',
    pillBg: 'rgba(255,255,255,0.22)',
    pillText: 'text-white',
  },
  clock: {
    bg: 'linear-gradient(180deg, #F66552 0%, #EC5545 100%)',
    track: 'rgba(0,0,0,0.16)',
    pillBg: 'rgba(255,255,255,0.22)',
    pillText: 'text-white',
  },
  trace: {
    bg: 'linear-gradient(180deg, #95DCFF 0%, #AEE7FF 30%, #8CD452 30%)',
    track: 'rgba(255,255,255,0.45)',
    pillBg: 'rgba(255,255,255,0.94)',
    pillText: 'text-[#2D344B]',
  },
};

function createQuestionForWorld(
  world: GameWorldId,
  age: number,
  usedDigits: number[],
  usedOrgans: BodyOrganId[]
): ActiveQuestion {
  switch (world) {
    case 'arithmetic':
      return { world, data: generateArithmeticQuestion(age) };
    case 'body':
      return { world, data: generateBodyOrganQuestion(age, usedOrgans) };
    case 'compare':
      return { world, data: generateCompareQuestion(age) };
    case 'length':
      return { world, data: generateWormQuestion(age) };
    case 'eggs':
      return { world, data: generateEggsQuestion(age) };
    case 'shapes':
      return { world, data: generateShapeQuestion(age) };
    case 'clock':
      return { world, data: generateClockQuestion(age) };
    case 'trace':
      return { world, data: generateTraceQuestion(age, usedDigits) };
  }
}

function speakQuestionPrompt(q: ActiveQuestion): Promise<void> {
  if (q.world === 'arithmetic' || q.world === 'body') {
    return speakAudioKey(q.data.audioKey, q.data.prompt);
  }
  return speakId(q.data.prompt);
}

export function App() {
  const [state, setState] = useState<LeoHitungState>(() => loadLeoState());
  const [screen, setScreen] = useState<'onboarding' | 'home' | 'game'>(() =>
    loadLeoState().profile.setupComplete ? 'home' : 'onboarding'
  );
  const [modalMode, setModalMode] = useState<
    'closed' | 'parent' | 'rewards' | 'auth-direct'
  >('closed');

  // Parent Cloud Backend State
  const [parentUser, setParentUser] = useState<ParentUserInfo | null>(null);
  const [syncStatus, setSyncStatus] = useState<CloudSyncStatus>('local');
  const [toast, setToast] = useState<string | null>(null);
  const pwa = usePwaInstall();

  const latestStateRef = useRef<LeoHitungState>(state);
  latestStateRef.current = state;
  const sessionTokenRef = useRef(0);
  const pendingTimersRef = useRef<number[]>([]);

  const clearPendingTimers = useCallback(() => {
    for (const id of pendingTimersRef.current) {
      window.clearTimeout(id);
    }
    pendingTimersRef.current = [];
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      pendingTimersRef.current = pendingTimersRef.current.filter((t) => t !== id);
      fn();
    }, ms);
    pendingTimersRef.current.push(id);
    return id;
  }, []);

  // Active Game Session State
  const [activeWorld, setActiveWorld] = useState<GameWorldId>('length');
  const [step, setStep] = useState(0);
  const [question, setQuestion] = useState<ActiveQuestion | null>(null);
  const [usedTraceDigits, setUsedTraceDigits] = useState<number[]>([]);
  const [usedOrgans, setUsedOrgans] = useState<BodyOrganId[]>([]);
  const [attempts, setAttempts] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [hadWrongThisStep, setHadWrongThisStep] = useState(false);
  const [locked, setLocked] = useState(false);
  const [feedback, setFeedback] = useState<{
    kind: 'correct' | 'wrong';
    message: string;
  } | null>(null);
  const [victory, setVictory] = useState<{
    stars: number;
    correctFirstTry: number;
  } | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((cur) => (cur === msg ? null : cur));
    }, 2800);
  }, []);

  useEffect(() => {
    configureAudio(state.settings.soundEnabled, state.settings.voiceEnabled);
  }, [state.settings.soundEnabled, state.settings.voiceEnabled]);

  useEffect(() => {
    preloadCoreVoicePack();
  }, []);

  // Listen to Firebase Auth state (restores parent session automatically on reload)
  useEffect(() => {
    const unsub = subscribeParentAuth((user) => {
      setParentUser(user);
      if (!user) {
        setSyncStatus('local');
        return;
      }
      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      setSyncStatus('syncing');
      void pullAndMergeCloudState(user, latestStateRef.current)
        .then((merged) => {
          setState(merged);
          if (merged.profile.setupComplete) {
            setScreen((cur) => (cur === 'onboarding' ? 'home' : cur));
          }
          setSyncStatus('synced');
        })
        .catch(() => {
          setSyncStatus(navigator.onLine ? 'error' : 'offline');
        });
    });
    return unsub;
  }, []);

  // Real-time Firestore listener while parent is signed in
  useEffect(() => {
    if (!parentUser) return;
    const unsub = subscribeCloudParentData(parentUser.uid, (payload) => {
      setState((prev) => mergeCloudIntoLocal(prev, payload));
    });
    return unsub;
  }, [parentUser]);

  // Track online/offline status for Cloud Sync pill
  useEffect(() => {
    if (!parentUser) return;
    if (!pwa.isOnline) {
      setSyncStatus('offline');
    } else {
      setSyncStatus('syncing');
      void pushStateToCloud(parentUser, latestStateRef.current)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus('offline'));
    }
  }, [pwa.isOnline, parentUser]);

  const syncToCloudIfSignedIn = useCallback(
    (nextState: LeoHitungState) => {
      if (!parentUser) return;
      if (!navigator.onLine) {
        setSyncStatus('offline');
        return;
      }
      setSyncStatus('syncing');
      void pushStateToCloud(parentUser, nextState)
        .then(() => setSyncStatus('synced'))
        .catch(() => setSyncStatus(navigator.onLine ? 'error' : 'offline'));
    },
    [parentUser]
  );

  function startWorld(world: GameWorldId) {
    sessionTokenRef.current += 1;
    const token = sessionTokenRef.current;
    clearPendingTimers();
    stopSpeaking();
    const firstQ = createQuestionForWorld(world, state.profile.age, [], []);
    setActiveWorld(world);
    setStep(0);
    setUsedTraceDigits(firstQ.world === 'trace' ? [firstQ.data.digit] : []);
    setUsedOrgans(firstQ.world === 'body' ? [firstQ.data.target] : []);
    setQuestion(firstQ);
    setAttempts(0);
    setCorrectCount(0);
    setHadWrongThisStep(false);
    setLocked(false);
    setFeedback(null);
    setVictory(null);
    setScreen('game');
    scheduleTimer(() => {
      if (sessionTokenRef.current === token) {
        void speakQuestionPrompt(firstQ);
      }
    }, 320);
  }

  function handleAnswer(isCorrect: boolean) {
    if (locked || !question) return;
    const token = sessionTokenRef.current;
    const nextAttempts = attempts + 1;
    setAttempts(nextAttempts);

    if (!isCorrect) {
      playGentleWrong();
      setHadWrongThisStep(true);
      const msg =
        ENCOURAGE_PHRASES[Math.floor(Math.random() * ENCOURAGE_PHRASES.length)];
      setFeedback({ kind: 'wrong', message: msg });
      void speakId(msg).then(() => {
        scheduleTimer(() => {
          if (sessionTokenRef.current === token) {
            setFeedback((cur) => (cur?.kind === 'wrong' ? null : cur));
          }
        }, 420);
      });
      return;
    }

    // Correct answer! Wait cleanly until praise audio finishes so voice NEVER cuts off mid-sentence
    setLocked(true);
    playCorrect();
    const nextCorrect = correctCount + (hadWrongThisStep ? 0 : 1);
    setCorrectCount(nextCorrect);

    const praise =
      PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
    setFeedback({ kind: 'correct', message: praise });

    const minCelebrateMs = new Promise<void>((res) =>
      scheduleTimer(res, 1050)
    );
    const voiceFinished = Promise.race([
      speakId(praise),
      new Promise<void>((res) => scheduleTimer(res, 3800)),
    ]);

    const nextStep = step + 1;
    void Promise.all([minCelebrateMs, voiceFinished]).then(() => {
      if (sessionTokenRef.current !== token) return;
      scheduleTimer(() => {
        if (sessionTokenRef.current !== token) return;
        setFeedback(null);
        if (nextStep >= QUESTIONS_PER_ROUND) {
          const earnedStars = nextCorrect >= 5 ? 3 : nextCorrect >= 3 ? 2 : 1;
          setStep(QUESTIONS_PER_ROUND);
          setVictory({ stars: earnedStars, correctFirstTry: nextCorrect });
          playVictory();
          scheduleTimer(() => {
            if (sessionTokenRef.current === token) {
              void speakId(
                `Hore! Hebat sekali! Kamu dapat ${earnedStars} bintang!`
              );
            }
          }, 360);

          const { nextState, session } = recordRoundResult(
            latestStateRef.current,
            activeWorld,
            earnedStars,
            QUESTIONS_PER_ROUND,
            nextAttempts
          );
          setState(nextState);
          syncToCloudIfSignedIn(nextState);
          if (parentUser && navigator.onLine) {
            void saveSingleSessionToCloud(parentUser.uid, session).catch(
              () => {}
            );
          }
        } else {
          const nextQ = createQuestionForWorld(
            activeWorld,
            state.profile.age,
            usedTraceDigits,
            usedOrgans
          );
          if (nextQ.world === 'trace') {
            setUsedTraceDigits((prev) => [...prev, nextQ.data.digit]);
          }
          if (nextQ.world === 'body') {
            setUsedOrgans((prev) => [...prev, nextQ.data.target]);
          }
          setStep(nextStep);
          setQuestion(nextQ);
          setHadWrongThisStep(false);
          setLocked(false);
          scheduleTimer(() => {
            if (sessionTokenRef.current === token) {
              void speakQuestionPrompt(nextQ);
            }
          }, 240);
        }
      }, 260);
    });
  }

  function handleSaveProfile(profile: Omit<ChildProfile, 'id'> & { id?: string }) {
    const next = saveProfile(state, profile);
    setState(next);
    syncToCloudIfSignedIn(next);
    setScreen('home');
  }

  function handleSwitchChild(childId: string) {
    const next = switchActiveChild(state, childId);
    setState(next);
    syncToCloudIfSignedIn(next);
    showToast(`Profil aktif: ${next.profile.name || 'Juara Cilik'}`);
  }

  function handleAddChild(input: { name: string; gender: GenderType; age: number }) {
    const next = addNewChild(state, input);
    setState(next);
    syncToCloudIfSignedIn(next);
    showToast(`Profil ${next.profile.name} berhasil ditambahkan!`);
  }

  function handleRemoveChild(childId: string) {
    const next = removeChildProfile(state, childId);
    setState(next);
    syncToCloudIfSignedIn(next);
    if (parentUser && navigator.onLine) {
      void deleteChildFromCloud(parentUser.uid, childId).catch(() => {});
    }
    showToast('Profil anak dihapus');
  }

  function handleToggleSound() {
    const next = updateSettings(state, {
      soundEnabled: !state.settings.soundEnabled,
    });
    setState(next);
    syncToCloudIfSignedIn(next);
  }

  function handleToggleVoice() {
    const next = updateSettings(state, {
      voiceEnabled: !state.settings.voiceEnabled,
    });
    setState(next);
    syncToCloudIfSignedIn(next);
  }

  function handleExitHome() {
    sessionTokenRef.current += 1;
    clearPendingTimers();
    stopSpeaking();
    setScreen('home');
  }

  const theme = WORLD_THEMES[activeWorld];

  return (
    <div className="leo-studio-bg relative flex h-[100dvh] w-full items-center justify-center overflow-hidden sm:p-5">
      {/* Subtle Ambient Floating Pastel Shapes on Desktop Studio Backdrop */}
      <div className="pointer-events-none hidden sm:block">
        <motion.div
          animate={{ y: [-8, 10, -8], rotate: [0, 8, 0] }}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute top-[12%] left-[8%] h-24 w-24 rounded-[32px] bg-[#FFE066]/45 blur-[1px]"
        />
        <motion.div
          animate={{ y: [10, -10, 10], rotate: [0, -10, 0] }}
          transition={{ duration: 8.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[9%] bottom-[14%] h-28 w-28 rounded-full bg-[#4FD1C5]/32 blur-[1px]"
        />
        <motion.div
          animate={{ y: [-6, 8, -6] }}
          transition={{ duration: 6.5, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute right-[13%] top-[16%] h-16 w-16 rounded-2xl bg-[#FF8FA3]/32"
        />
      </div>

      {/* Main Responsive Child-Friendly Frosted Glass App Canvas */}
      <div className="leo-glass-canvas relative flex h-full w-full flex-col overflow-hidden sm:h-[min(836px,94dvh)] sm:max-w-[412px] sm:rounded-[44px]">
        <AnimatePresence mode="wait">
          {screen === 'onboarding' && (
            <motion.div
              key="onboarding"
              initial={{ opacity: 0, scale: 0.97 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.97 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full"
            >
              <OnboardingScreen
                initialProfile={state.profile}
                onComplete={handleSaveProfile}
                onOpenParentSignIn={() => setModalMode('auth-direct')}
              />
            </motion.div>
          )}

          {screen === 'home' && (
            <motion.div
              key="home"
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full"
            >
              <HomeScreen
                state={state}
                parentUser={parentUser}
                syncStatus={syncStatus}
                pwa={pwa}
                onStartWorld={startWorld}
                onOpenParentPanel={() => setModalMode('parent')}
                onOpenRewards={() => setModalMode('rewards')}
                onSwitchChild={handleSwitchChild}
              />
            </motion.div>
          )}

          {screen === 'game' && question && (
            <motion.div
              key={`game-${activeWorld}`}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="h-full w-full"
            >
              <GameShell
                themeBg={theme.bg}
                progressBarTrack={theme.track}
                promptPillBg={theme.pillBg}
                promptTextClass={theme.pillText}
                currentStep={step}
                totalSteps={QUESTIONS_PER_ROUND}
                promptText={question.data.prompt}
                feedback={feedback}
                victory={victory}
                voiceEnabled={state.settings.voiceEnabled}
                onToggleVoice={handleToggleVoice}
                onExitHome={handleExitHome}
                onRestart={() => startWorld(activeWorld)}
              >
                {question.world === 'arithmetic' && (
                  <ArithmeticGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
                {question.world === 'body' && (
                  <BodyOrgansGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
                {question.world === 'compare' && (
                  <CompareGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
                {question.world === 'length' && (
                  <WormLengthGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
                {question.world === 'eggs' && (
                  <CountEggsGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
                {question.world === 'shapes' && (
                  <ShapeGiraffeGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
                {question.world === 'clock' && (
                  <ClockLionGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
                {question.world === 'trace' && (
                  <TraceSheepGame
                    question={question.data}
                    disabled={locked}
                    onAnswer={handleAnswer}
                  />
                )}
              </GameShell>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle Floating Toast Pill */}
        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: -16, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -12, scale: 0.95 }}
              className="pointer-events-none absolute top-4 inset-x-0 z-50 flex justify-center px-5"
            >
              <div className="font-playful rounded-full bg-[#2D344B]/92 px-4 py-2 text-[12.5px] font-bold text-white shadow-lg backdrop-blur-md">
                {toast}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Parent Gate Report, Multi-Child, Cloud Account & Rewards Modal */}
        <ParentModal
          mode={modalMode}
          state={state}
          parentUser={parentUser}
          syncStatus={syncStatus}
          pwa={pwa}
          onClose={() => setModalMode('closed')}
          onToggleSound={handleToggleSound}
          onToggleVoice={handleToggleVoice}
          onEditProfile={() => setScreen('onboarding')}
          onSwitchChild={handleSwitchChild}
          onAddChild={handleAddChild}
          onRemoveChild={handleRemoveChild}
          onResetProgress={() => {
            const fresh = resetAllProgress();
            setState(fresh);
            syncToCloudIfSignedIn(fresh);
            setScreen('onboarding');
          }}
          onAuthSuccess={(user, mergedState) => {
            setParentUser(user);
            setState(mergedState);
            setSyncStatus('synced');
            if (mergedState.profile.setupComplete) {
              setScreen('home');
            }
            showToast(`Halo ${user.displayName}! Progres tersinkron ke cloud.`);
          }}
          onSignedOut={() => {
            setParentUser(null);
            setSyncStatus('local');
            showToast('Keluar dari akun orang tua');
          }}
          onManualSync={async () => {
            if (!parentUser) return;
            setSyncStatus('syncing');
            const merged = await pullAndMergeCloudState(parentUser, latestStateRef.current);
            setState(merged);
            setSyncStatus('synced');
          }}
        />
      </div>
    </div>
  );
}

export default App;
