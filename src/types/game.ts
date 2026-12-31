export type GenderType = 'boy' | 'girl';

export type GameWorldId =
  | 'length'
  | 'clock'
  | 'trace'
  | 'compare'
  | 'eggs'
  | 'shapes'
  | 'arithmetic'
  | 'body';

export interface ChildProfile {
  id: string;
  name: string;
  gender: GenderType;
  age: number; // 3 - 8
  setupComplete: boolean;
}

export interface WorldProgress {
  completedRounds: number;
  bestStars: number;
  correctCount: number;
  attemptCount: number;
  lastPlayedAt?: string;
}

export interface LearningSession {
  id: string;
  childId: string;
  childName: string;
  worldId: GameWorldId;
  starsEarned: number;
  correctCount: number;
  attemptCount: number;
  accuracyPct: number;
  completedAt: string; // ISO string
}

export interface ChildAccountData {
  profile: ChildProfile;
  totalStars: number;
  streakDays: number;
  lastPlayedDate?: string; // YYYY-MM-DD
  worlds: Record<GameWorldId, WorldProgress>;
  updatedAt: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  voiceEnabled: boolean;
}

export interface LeoHitungState {
  activeChildId: string;
  children: ChildAccountData[];
  profile: ChildProfile;
  totalStars: number;
  streakDays: number;
  worlds: Record<GameWorldId, WorldProgress>;
  sessions: LearningSession[];
  settings: AppSettings;
  updatedAt: string;
}

export interface WorldConfig {
  id: GameWorldId;
  title: string;
  subtitle: string;
  accentBg: string;
  shadowColor: string;
  glowColor: string;
  badgeText: string;
  wide?: boolean;
}

export type ShapeKind =
  | 'triangle'
  | 'circle'
  | 'square'
  | 'hexagon'
  | 'diamond'
  | 'star';

export type ArithmeticItemKind =
  | 'apple'
  | 'orange'
  | 'strawberry'
  | 'balloon'
  | 'cupcake';

export interface ArithmeticQuestion {
  operation: 'add' | 'sub';
  leftCount: number;
  rightCount: number;
  answer: number;
  itemKind: ArithmeticItemKind;
  itemNameId: string;
  options: number[];
  prompt: string;
  audioKey: string;
}

export type BodyOrganId =
  | 'brain'
  | 'heart'
  | 'lungs'
  | 'stomach'
  | 'liver'
  | 'eyes'
  | 'ears'
  | 'nose'
  | 'mouth'
  | 'hands'
  | 'feet';

export interface BodyOrganQuestion {
  target: BodyOrganId;
  mode: 'locate' | 'function';
  nameId: string;
  factId: string;
  options: BodyOrganId[];
  prompt: string;
  audioKey: string;
}

export interface CompareQuestion {
  frogs: number;
  monkeys: number;
  answer: 'frog' | 'equal' | 'monkey';
  prompt: string;
}

export interface WormItem {
  id: 'purple' | 'pink' | 'blue' | 'green';
  name: string;
  segments: number;
  widthPct: number;
}

export interface WormQuestion {
  mode: 'longest' | 'shortest';
  worms: WormItem[];
  answerId: WormItem['id'];
  prompt: string;
}

export interface EggsQuestion {
  shelves: ('egg' | 'chick' | 'empty')[][];
  eggCount: number;
  options: number[];
  prompt: string;
}

export interface ShapeQuestion {
  target: ShapeKind;
  targetNameId: string;
  options: ShapeKind[];
  prompt: string;
}

export interface ClockQuestion {
  targetHour: number; // 1..12
  targetMinute: number; // 0, 15, 30, 45
  minuteStep: number; // 30 or 15 or 60
  prompt: string;
}

export interface TraceQuestion {
  digit: number; // 1..9
  sheepCount: number;
  prompt: string;
}

export type CloudSyncStatus = 'local' | 'syncing' | 'synced' | 'offline' | 'error';

export interface ParentUserInfo {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string | null;
}
