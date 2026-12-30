import type {
  ArithmeticItemKind,
  ArithmeticQuestion,
  ClockQuestion,
  CompareQuestion,
  EggsQuestion,
  ShapeKind,
  ShapeQuestion,
  TraceQuestion,
  WormItem,
  WormQuestion,
} from '../types/game';

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

const ARITHMETIC_ITEMS: { kind: ArithmeticItemKind; nameId: string; verbSub: string }[] = [
  { kind: 'apple', nameId: 'apel', verbSub: 'dimakan' },
  { kind: 'orange', nameId: 'jeruk', verbSub: 'diberikan ke teman' },
  { kind: 'strawberry', nameId: 'stroberi', verbSub: 'dimakan' },
  { kind: 'balloon', nameId: 'balon', verbSub: 'terbang' },
  { kind: 'cupcake', nameId: 'kue', verbSub: 'dimakan' },
];

export function generateArithmeticQuestion(age: number): ArithmeticQuestion {
  const item = ARITHMETIC_ITEMS[randInt(0, ARITHMETIC_ITEMS.length - 1)];

  // PAUD (3-4): mostly addition up to 5, gentle subtraction (e.g. 3-1, 4-1, 4-2)
  // TK (5-6): addition & subtraction up to 9
  // SD Awal (7-8): addition & subtraction up to 14
  const isAdd = age <= 4 ? Math.random() < 0.72 : Math.random() < 0.52;

  let leftCount: number;
  let rightCount: number;
  let answer: number;
  let prompt: string;

  if (isAdd) {
    if (age <= 4) {
      leftCount = randInt(1, 3);
      rightCount = randInt(1, Math.min(3, 5 - leftCount));
    } else if (age <= 6) {
      leftCount = randInt(1, 5);
      rightCount = randInt(1, Math.min(5, 9 - leftCount));
    } else {
      leftCount = randInt(3, 8);
      rightCount = randInt(2, Math.min(7, 14 - leftCount));
    }
    answer = leftCount + rightCount;
    prompt = `${leftCount} ${item.nameId} ditambah ${rightCount} ${item.nameId}, jadi berapa semua?`;
  } else {
    if (age <= 4) {
      leftCount = randInt(3, 5);
      rightCount = randInt(1, Math.min(2, leftCount - 1));
    } else if (age <= 6) {
      leftCount = randInt(4, 8);
      rightCount = randInt(1, Math.min(4, leftCount - 1));
    } else {
      leftCount = randInt(6, 12);
      rightCount = randInt(2, Math.min(6, leftCount - 1));
    }
    answer = leftCount - rightCount;
    prompt = `Ada ${leftCount} ${item.nameId}, lalu ${rightCount} ${item.verbSub}. Sisa berapa ya?`;
  }

  // Generate 3 distinct smart answer options
  const maxChoice = age <= 4 ? 6 : age <= 6 ? 10 : 15;
  const optionSet = new Set<number>([answer]);
  const deltas = shuffle([-2, -1, 1, 2, 3, -3]);
  for (const d of deltas) {
    if (optionSet.size >= 3) break;
    const cand = answer + d;
    if (cand >= 1 && cand <= maxChoice) optionSet.add(cand);
  }
  let fallback = 1;
  while (optionSet.size < 3) {
    if (!optionSet.has(fallback)) optionSet.add(fallback);
    fallback++;
  }

  return {
    operation: isAdd ? 'add' : 'sub',
    leftCount,
    rightCount,
    answer,
    itemKind: item.kind,
    itemNameId: item.nameId,
    options: shuffle(Array.from(optionSet)),
    prompt,
  };
}

export function generateCompareQuestion(age: number): CompareQuestion {
  const maxAnimals = age <= 4 ? 4 : age <= 6 ? 5 : 6;
  const makeEqual = Math.random() < 0.25;
  const frogs = randInt(1, maxAnimals);
  let monkeys = makeEqual ? frogs : randInt(1, maxAnimals);
  if (!makeEqual && frogs === monkeys) {
    monkeys = monkeys < maxAnimals ? monkeys + 1 : monkeys - 1;
  }

  const answer: CompareQuestion['answer'] =
    frogs > monkeys ? 'frog' : monkeys > frogs ? 'monkey' : 'equal';

  return {
    frogs,
    monkeys,
    answer,
    prompt: 'Sisi mana yang lebih banyak?',
  };
}

export function generateWormQuestion(age: number): WormQuestion {
  const mode: WormQuestion['mode'] =
    age <= 4 || Math.random() < 0.65 ? 'longest' : 'shortest';

  const lengthSlots = shuffle([38, 56, 74, 94]);
  const meta: { id: WormItem['id']; name: string }[] = [
    { id: 'purple', name: 'Ulat Ungu' },
    { id: 'pink', name: 'Ulat Pink Bertopi' },
    { id: 'blue', name: 'Ulat Biru' },
    { id: 'green', name: 'Ulat Hijau Berkacamata' },
  ];

  const worms: WormItem[] = meta.map((m, idx) => {
    const w = lengthSlots[idx];
    const segs = w <= 42 ? 3 : w <= 60 ? 5 : w <= 78 ? 6 : 8;
    return { ...m, widthPct: w, segments: segs };
  });

  const target =
    mode === 'longest'
      ? worms.reduce((a, b) => (b.widthPct > a.widthPct ? b : a))
      : worms.reduce((a, b) => (b.widthPct < a.widthPct ? b : a));

  return {
    mode,
    worms,
    answerId: target.id,
    prompt:
      mode === 'longest'
        ? 'Ulat mana yang paling panjang?'
        : 'Ulat mana yang paling pendek?',
  };
}

export function generateEggsQuestion(age: number): EggsQuestion {
  const minEggs = age <= 4 ? 2 : 3;
  const maxEggs = age <= 4 ? 5 : 8;
  const eggCount = randInt(minEggs, maxEggs);
  const chickCount = Math.min(9 - eggCount, randInt(1, 3));
  const emptyCount = Math.max(0, 9 - eggCount - chickCount);

  const flat: ('egg' | 'chick' | 'empty')[] = shuffle([
    ...Array<'egg'>(eggCount).fill('egg'),
    ...Array<'chick'>(chickCount).fill('chick'),
    ...Array<'empty'>(emptyCount).fill('empty'),
  ]);

  const shelves = [flat.slice(0, 3), flat.slice(3, 6), flat.slice(6, 9)];

  const optionSet = new Set<number>([eggCount]);
  const deltas = shuffle([-2, -1, 1, 2, 3]);
  for (const d of deltas) {
    if (optionSet.size >= 3) break;
    const cand = eggCount + d;
    if (cand >= 1 && cand <= 9) optionSet.add(cand);
  }

  return {
    shelves,
    eggCount,
    options: shuffle(Array.from(optionSet)),
    prompt: 'Ada berapa telur di kandang?',
  };
}

export const SHAPE_LABELS_ID: Record<ShapeKind, string> = {
  triangle: 'Segitiga',
  circle: 'Lingkaran',
  square: 'Persegi',
  hexagon: 'Segi Enam',
  diamond: 'Belah Ketupat',
  star: 'Bintang',
};

export function generateShapeQuestion(age: number): ShapeQuestion {
  const pool: ShapeKind[] =
    age <= 4
      ? ['triangle', 'circle', 'square', 'star']
      : ['triangle', 'circle', 'square', 'hexagon', 'diamond', 'star'];

  const target = pool[randInt(0, pool.length - 1)];
  const distractors = shuffle(pool.filter((s) => s !== target)).slice(0, 2);

  return {
    target,
    targetNameId: SHAPE_LABELS_ID[target],
    options: shuffle([target, ...distractors]),
    prompt: 'Bentuk apakah ini?',
  };
}

export function generateClockQuestion(age: number): ClockQuestion {
  const targetHour = randInt(1, 12);
  let targetMinute = 0;
  let minuteStep = 60;

  if (age <= 5) {
    targetMinute = 0;
    minuteStep = 30;
  } else if (age === 6) {
    targetMinute = Math.random() < 0.5 ? 0 : 30;
    minuteStep = 30;
  } else {
    const mins = [0, 15, 30, 45];
    targetMinute = mins[randInt(0, mins.length - 1)];
    minuteStep = 15;
  }

  const spokenTime =
    targetMinute === 0
      ? `pukul ${targetHour} tepat`
      : `pukul ${targetHour} lewat ${targetMinute} menit`;

  return {
    targetHour,
    targetMinute,
    minuteStep,
    prompt: `Samakan jamnya ke ${spokenTime}!`,
  };
}

export function generateTraceQuestion(age: number, usedDigits: number[] = []): TraceQuestion {
  const maxDigit = age <= 4 ? 5 : 9;
  const available = Array.from({ length: maxDigit }, (_, i) => i + 1).filter(
    (d) => !usedDigits.includes(d)
  );
  const pool = available.length > 0 ? available : [1, 2, 3, 4, 5];
  const digit = pool[randInt(0, pool.length - 1)];

  return {
    digit,
    sheepCount: digit,
    prompt: `Ada ${digit} domba! Yuk tulis angka ${digit}`,
  };
}
