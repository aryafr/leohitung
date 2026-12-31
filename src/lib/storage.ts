import type {
  AppSettings,
  ChildAccountData,
  ChildProfile,
  GameWorldId,
  LearningSession,
  LeoHitungState,
  WorldConfig,
  WorldProgress,
} from '../types/game';

const STORAGE_KEY = 'leohitung_app_state_v1';

export const WORLD_CONFIGS: WorldConfig[] = [
  {
    id: 'length',
    title: 'Besar & Panjang',
    subtitle: 'Bandingkan ulat lucu yang panjang & pendek',
    accentBg: 'linear-gradient(135deg, #1BE3DF 0%, #24BFEA 100%)',
    shadowColor: '#1494B8',
    glowColor: 'rgba(27, 210, 226, 0.28)',
    badgeText: 'Pengukuran',
    wide: true,
  },
  {
    id: 'clock',
    title: 'Jam Singa',
    subtitle: 'Belajar membaca jam analog & digital',
    accentBg: 'linear-gradient(145deg, #F66E58 0%, #EC5545 100%)',
    shadowColor: '#C43B2E',
    glowColor: 'rgba(242, 80, 66, 0.26)',
    badgeText: 'Waktu',
  },
  {
    id: 'trace',
    title: 'Tulis Angka',
    subtitle: 'Hitung domba & lacak garis angka 1–9',
    accentBg: 'linear-gradient(145deg, #86D14F 0%, #68B838 100%)',
    shadowColor: '#4B8E23',
    glowColor: 'rgba(104, 184, 56, 0.26)',
    badgeText: 'Menulis',
  },
  {
    id: 'compare',
    title: 'Lebih Banyak',
    subtitle: 'Katak atau monyet yang lebih banyak?',
    accentBg: 'linear-gradient(145deg, #AE7FFA 0%, #8C63F6 100%)',
    shadowColor: '#6941D1',
    glowColor: 'rgba(140, 99, 246, 0.26)',
    badgeText: 'Perbandingan',
  },
  {
    id: 'eggs',
    title: 'Hitung Telur',
    subtitle: 'Sentuh telur di kandang & hitung bersama',
    accentBg: 'linear-gradient(145deg, #FFB738 0%, #F4931E 100%)',
    shadowColor: '#C8720D',
    glowColor: 'rgba(244, 147, 30, 0.26)',
    badgeText: 'Berhitung',
  },
  {
    id: 'shapes',
    title: 'Kenali Bentuk',
    subtitle: 'Ikuti jerapah mengenal bangun datar seru',
    accentBg: 'linear-gradient(135deg, #56B847 0%, #3E9434 100%)',
    shadowColor: '#2B6E24',
    glowColor: 'rgba(62, 148, 52, 0.26)',
    badgeText: 'Geometri',
    wide: true,
  },
  {
    id: 'arithmetic',
    title: 'Tambah & Kurang',
    subtitle: 'Hitung buah & balon ceria bersama Leo',
    accentBg: 'linear-gradient(135deg, #2ED3B7 0%, #15B79E 100%)',
    shadowColor: '#0E8F7B',
    glowColor: 'rgba(21, 183, 158, 0.28)',
    badgeText: 'Operasi Hitung',
    wide: true,
  },
  {
    id: 'body',
    title: 'Organ Tubuh',
    subtitle: 'Kenali otak, jantung, paru-paru & panca indra',
    accentBg: 'linear-gradient(135deg, #58C7FA 0%, #3D8BF6 100%)',
    shadowColor: '#2364C7',
    glowColor: 'rgba(61, 139, 246, 0.28)',
    badgeText: 'Sains Tubuh',
    wide: true,
  },
];

export const ALL_WORLD_IDS: GameWorldId[] = [
  'length',
  'clock',
  'trace',
  'compare',
  'eggs',
  'shapes',
  'arithmetic',
  'body',
];

export function emptyWorld(): WorldProgress {
  return {
    completedRounds: 0,
    bestStars: 0,
    correctCount: 0,
    attemptCount: 0,
  };
}

export function normalizeWorlds(
  raw?: Partial<Record<GameWorldId, Partial<WorldProgress>>>
): Record<GameWorldId, WorldProgress> {
  const result = {} as Record<GameWorldId, WorldProgress>;
  for (const id of ALL_WORLD_IDS) {
    const w = raw?.[id];
    result[id] = {
      completedRounds: typeof w?.completedRounds === 'number' ? w.completedRounds : 0,
      bestStars: typeof w?.bestStars === 'number' ? w.bestStars : 0,
      correctCount: typeof w?.correctCount === 'number' ? w.correctCount : 0,
      attemptCount: typeof w?.attemptCount === 'number' ? w.attemptCount : 0,
      lastPlayedAt: typeof w?.lastPlayedAt === 'string' ? w.lastPlayedAt : undefined,
    };
  }
  return result;
}

export function generateId(prefix = 'child'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random()
    .toString(36)
    .slice(2, 7)}`;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayIsoDate(): string {
  const prev = new Date(Date.now() - 86_400_000);
  const y = prev.getFullYear();
  const m = String(prev.getMonth() + 1).padStart(2, '0');
  const d = String(prev.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function createChildAccount(
  partial?: Partial<ChildProfile>
): ChildAccountData {
  const id = partial?.id || generateId('child');
  return {
    profile: {
      id,
      name: partial?.name ?? '',
      gender: partial?.gender ?? 'boy',
      age: partial?.age ?? 5,
      setupComplete: partial?.setupComplete ?? false,
    },
    totalStars: 0,
    streakDays: 0,
    worlds: normalizeWorlds(),
    updatedAt: new Date().toISOString(),
  };
}

function syncActiveMirrors(
  children: ChildAccountData[],
  activeChildId: string,
  settings: AppSettings,
  sessions: LearningSession[]
): LeoHitungState {
  const safeChildren = children.length > 0 ? children : [createChildAccount()];
  const active =
    safeChildren.find((c) => c.profile.id === activeChildId) ?? safeChildren[0];

  return {
    activeChildId: active.profile.id,
    children: safeChildren,
    profile: active.profile,
    totalStars: active.totalStars,
    streakDays: active.streakDays,
    worlds: active.worlds,
    sessions: sessions.slice(0, 40),
    settings,
    updatedAt: new Date().toISOString(),
  };
}

export function createInitialState(): LeoHitungState {
  const firstChild = createChildAccount({ id: 'child_primary' });
  return syncActiveMirrors(
    [firstChild],
    firstChild.profile.id,
    { soundEnabled: true, voiceEnabled: true },
    []
  );
}

export function loadLeoState(): LeoHitungState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LeoHitungState> & {
        profile?: Partial<ChildProfile>;
        worlds?: Partial<Record<GameWorldId, Partial<WorldProgress>>>;
      };

      const settings: AppSettings = {
        soundEnabled: parsed.settings?.soundEnabled ?? true,
        voiceEnabled: parsed.settings?.voiceEnabled ?? true,
      };
      const sessions = Array.isArray(parsed.sessions) ? parsed.sessions : [];

      // Modern multi-child format
      if (Array.isArray(parsed.children) && parsed.children.length > 0) {
        const normalizedChildren: ChildAccountData[] = parsed.children.map((c, idx) => ({
          profile: {
            id: c.profile?.id || `child_${idx + 1}`,
            name: c.profile?.name ?? '',
            gender: c.profile?.gender === 'girl' ? 'girl' : 'boy',
            age: Math.min(8, Math.max(3, Math.round(c.profile?.age ?? 5))),
            setupComplete: Boolean(c.profile?.setupComplete),
          },
          totalStars: typeof c.totalStars === 'number' ? c.totalStars : 0,
          streakDays: typeof c.streakDays === 'number' ? c.streakDays : 0,
          lastPlayedDate: c.lastPlayedDate,
          worlds: normalizeWorlds(c.worlds),
          updatedAt: c.updatedAt || new Date().toISOString(),
        }));

        const activeId =
          parsed.activeChildId &&
          normalizedChildren.some((c) => c.profile.id === parsed.activeChildId)
            ? parsed.activeChildId
            : normalizedChildren[0].profile.id;

        return syncActiveMirrors(normalizedChildren, activeId, settings, sessions);
      }

      // Legacy v1 single-child migration (preserves existing data seamlessly!)
      if (parsed?.profile && parsed?.worlds) {
        const migratedChild: ChildAccountData = {
          profile: {
            id: parsed.profile.id || 'child_primary',
            name: parsed.profile.name ?? '',
            gender: parsed.profile.gender === 'girl' ? 'girl' : 'boy',
            age: Math.min(8, Math.max(3, Math.round(parsed.profile.age ?? 5))),
            setupComplete: Boolean(parsed.profile.setupComplete),
          },
          totalStars: typeof parsed.totalStars === 'number' ? parsed.totalStars : 0,
          streakDays: typeof parsed.streakDays === 'number' ? parsed.streakDays : 0,
          worlds: normalizeWorlds(parsed.worlds),
          updatedAt: new Date().toISOString(),
        };
        const migrated = syncActiveMirrors(
          [migratedChild],
          migratedChild.profile.id,
          settings,
          sessions
        );
        saveLeoState(migrated);
        return migrated;
      }
    }
  } catch {
    // Ignore storage parse error
  }
  const fresh = createInitialState();
  saveLeoState(fresh);
  return fresh;
}

export function saveLeoState(state: LeoHitungState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function getChildLevel(totalStars: number): number {
  return 1 + Math.floor(totalStars / 9);
}

export function getLevelProgressPct(totalStars: number): number {
  return Math.round(((totalStars % 9) / 9) * 100);
}

export function saveProfile(
  state: LeoHitungState,
  profile: Omit<ChildProfile, 'id'> & { id?: string }
): LeoHitungState {
  const targetId = profile.id || state.activeChildId;
  const exists = state.children.some((c) => c.profile.id === targetId);
  const updatedChildren = exists
    ? state.children.map((c) =>
        c.profile.id === targetId
          ? {
              ...c,
              profile: {
                id: targetId,
                name: profile.name,
                gender: profile.gender,
                age: profile.age,
                setupComplete: true,
              },
              updatedAt: new Date().toISOString(),
            }
          : c
      )
    : [
        ...state.children,
        createChildAccount({
          id: targetId,
          name: profile.name,
          gender: profile.gender,
          age: profile.age,
          setupComplete: true,
        }),
      ];

  const next = syncActiveMirrors(
    updatedChildren,
    targetId,
    state.settings,
    state.sessions
  );
  saveLeoState(next);
  return next;
}

export function addNewChild(
  state: LeoHitungState,
  input: { name: string; gender: 'boy' | 'girl'; age: number }
): LeoHitungState {
  const child = createChildAccount({
    name: input.name.trim() || 'Adik Cilik',
    gender: input.gender,
    age: input.age,
    setupComplete: true,
  });
  const next = syncActiveMirrors(
    [...state.children, child],
    child.profile.id,
    state.settings,
    state.sessions
  );
  saveLeoState(next);
  return next;
}

export function switchActiveChild(
  state: LeoHitungState,
  childId: string
): LeoHitungState {
  if (!state.children.some((c) => c.profile.id === childId)) return state;
  const next = syncActiveMirrors(
    state.children,
    childId,
    state.settings,
    state.sessions
  );
  saveLeoState(next);
  return next;
}

export function removeChildProfile(
  state: LeoHitungState,
  childId: string
): LeoHitungState {
  if (state.children.length <= 1) return state;
  const remaining = state.children.filter((c) => c.profile.id !== childId);
  const nextActiveId =
    state.activeChildId === childId
      ? remaining[0].profile.id
      : state.activeChildId;
  const next = syncActiveMirrors(
    remaining,
    nextActiveId,
    state.settings,
    state.sessions.filter((s) => s.childId !== childId)
  );
  saveLeoState(next);
  return next;
}

export function updateSettings(
  state: LeoHitungState,
  patch: Partial<AppSettings>
): LeoHitungState {
  const next = syncActiveMirrors(
    state.children,
    state.activeChildId,
    { ...state.settings, ...patch },
    state.sessions
  );
  saveLeoState(next);
  return next;
}

export function recordRoundResult(
  state: LeoHitungState,
  worldId: GameWorldId,
  starsEarned: number,
  correctCount: number,
  attemptCount: number
): { nextState: LeoHitungState; session: LearningSession } {
  const now = new Date();
  const nowIso = now.toISOString();
  const nowStr = now.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
  const today = getTodayIsoDate();
  const yesterday = getYesterdayIsoDate();

  const updatedChildren = state.children.map((c) => {
    if (c.profile.id !== state.activeChildId) return c;
    const prevWorld = c.worlds[worldId] ?? emptyWorld();
    let nextStreak = c.streakDays || 0;
    if (c.lastPlayedDate === today) {
      nextStreak = Math.max(1, nextStreak);
    } else if (c.lastPlayedDate === yesterday) {
      nextStreak = nextStreak + 1;
    } else {
      nextStreak = 1;
    }

    return {
      ...c,
      totalStars: c.totalStars + starsEarned,
      streakDays: nextStreak,
      lastPlayedDate: today,
      updatedAt: nowIso,
      worlds: {
        ...c.worlds,
        [worldId]: {
          completedRounds: prevWorld.completedRounds + 1,
          bestStars: Math.max(prevWorld.bestStars, starsEarned),
          correctCount: prevWorld.correctCount + correctCount,
          attemptCount: prevWorld.attemptCount + attemptCount,
          lastPlayedAt: nowStr,
        },
      },
    };
  });

  const accuracyPct =
    attemptCount > 0 ? Math.min(100, Math.round((correctCount / attemptCount) * 100)) : 100;

  const session: LearningSession = {
    id: generateId('ses'),
    childId: state.activeChildId,
    childName: state.profile.name || 'Juara Cilik',
    worldId,
    starsEarned,
    correctCount,
    attemptCount,
    accuracyPct,
    completedAt: nowIso,
  };

  const nextState = syncActiveMirrors(
    updatedChildren,
    state.activeChildId,
    state.settings,
    [session, ...state.sessions]
  );
  saveLeoState(nextState);
  return { nextState, session };
}

/**
 * Intelligently merge Cloud Firestore parent data with local device state
 * so progress played offline on any device is never lost.
 */
export function mergeCloudIntoLocal(
  local: LeoHitungState,
  cloud: {
    activeChildId?: string;
    settings?: AppSettings;
    children?: ChildAccountData[];
    sessions?: LearningSession[];
  }
): LeoHitungState {
  const childMap = new Map<string, ChildAccountData>();

  // Seed with meaningful local children (skip empty unconfigured default if cloud already has children)
  const cloudHasChildren = Boolean(cloud.children && cloud.children.length > 0);
  for (const lc of local.children) {
    const isBlankDefault =
      cloudHasChildren &&
      !lc.profile.setupComplete &&
      lc.totalStars === 0 &&
      lc.profile.name.trim() === '';
    if (!isBlankDefault) {
      childMap.set(lc.profile.id, lc);
    }
  }

  for (const cc of cloud.children ?? []) {
    const existing = childMap.get(cc.profile.id);
    if (!existing) {
      childMap.set(cc.profile.id, cc);
    } else {
      const mergedWorlds = {} as Record<GameWorldId, WorldProgress>;
      for (const wid of ALL_WORLD_IDS) {
        const lw = existing.worlds[wid] ?? emptyWorld();
        const cw = cc.worlds[wid] ?? emptyWorld();
        mergedWorlds[wid] = {
          completedRounds: Math.max(lw.completedRounds, cw.completedRounds),
          bestStars: Math.max(lw.bestStars, cw.bestStars),
          correctCount: Math.max(lw.correctCount, cw.correctCount),
          attemptCount: Math.max(lw.attemptCount, cw.attemptCount),
          lastPlayedAt: cw.lastPlayedAt || lw.lastPlayedAt,
        };
      }
      const cloudNewer = cc.updatedAt >= existing.updatedAt;
      childMap.set(cc.profile.id, {
        profile: cloudNewer ? cc.profile : existing.profile,
        totalStars: Math.max(existing.totalStars, cc.totalStars),
        streakDays: Math.max(existing.streakDays, cc.streakDays),
        lastPlayedDate:
          (cc.lastPlayedDate ?? '') >= (existing.lastPlayedDate ?? '')
            ? cc.lastPlayedDate
            : existing.lastPlayedDate,
        worlds: mergedWorlds,
        updatedAt: cloudNewer ? cc.updatedAt : existing.updatedAt,
      });
    }
  }

  const mergedChildren = Array.from(childMap.values());
  const sessionMap = new Map<string, LearningSession>();
  for (const s of [...(cloud.sessions ?? []), ...local.sessions]) {
    if (s?.id) sessionMap.set(s.id, s);
  }
  const mergedSessions = Array.from(sessionMap.values())
    .sort((a, b) => (b.completedAt > a.completedAt ? 1 : -1))
    .slice(0, 40);

  const preferredActive =
    (cloud.activeChildId && childMap.has(cloud.activeChildId)
      ? cloud.activeChildId
      : childMap.has(local.activeChildId)
        ? local.activeChildId
        : mergedChildren[0]?.profile.id) ?? local.activeChildId;

  const next = syncActiveMirrors(
    mergedChildren,
    preferredActive,
    cloud.settings ?? local.settings,
    mergedSessions
  );
  saveLeoState(next);
  return next;
}

export function resetAllProgress(): LeoHitungState {
  const fresh = createInitialState();
  saveLeoState(fresh);
  return fresh;
}
