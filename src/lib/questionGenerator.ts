import type {
  ArithmeticItemKind,
  ArithmeticQuestion,
  BodyOrganId,
  BodyOrganQuestion,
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

const ARITHMETIC_ITEMS: {
  kind: ArithmeticItemKind;
  nameId: string;
  addPrompt: string;
  subPrompt: string;
}[] = [
  {
    kind: 'apple',
    nameId: 'apel',
    addPrompt: 'Yuk kita jumlahkan semua buah apelnya, jadi berapa ya?',
    subPrompt: 'Wah, sebagian apelnya dimakan. Yuk hitung sisanya berapa ya?',
  },
  {
    kind: 'orange',
    nameId: 'jeruk',
    addPrompt: 'Ayo jumlahkan semua buah jeruknya, jadi berapa ya?',
    subPrompt: 'Sebagian jeruknya diberikan ke teman. Sisa berapa ya?',
  },
  {
    kind: 'strawberry',
    nameId: 'stroberi',
    addPrompt: 'Yuk hitung semua stroberinya bersama-sama, jadi berapa ya?',
    subPrompt: 'Wah, sebagian stroberinya dimakan. Sisa berapa ya?',
  },
  {
    kind: 'balloon',
    nameId: 'balon',
    addPrompt: 'Ayo kita jumlahkan semua balonnya, jadi berapa ya?',
    subPrompt: 'Wah, sebagian balonnya terbang. Yuk hitung sisanya berapa ya?',
  },
  {
    kind: 'cupcake',
    nameId: 'kue',
    addPrompt: 'Yuk jumlahkan semua kuenya bersama-sama, jadi berapa ya?',
    subPrompt: 'Sebagian kuenya sudah dimakan. Sisa berapa ya?',
  },
];

export function generateArithmeticQuestion(age: number): ArithmeticQuestion {
  const item = ARITHMETIC_ITEMS[randInt(0, ARITHMETIC_ITEMS.length - 1)];
  const isAdd = age <= 4 ? Math.random() < 0.72 : Math.random() < 0.52;

  let leftCount: number;
  let rightCount: number;
  let answer: number;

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
  }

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
    prompt: isAdd ? item.addPrompt : item.subPrompt,
    audioKey: isAdd ? `prompt_add_${item.kind}` : `prompt_sub_${item.kind}`,
  };
}

export interface BodyOrganMeta {
  id: BodyOrganId;
  nameId: string;
  category: 'internal' | 'external';
  accent: string;
  softBg: string;
  factId: string;
  locatePrompt: string;
  functionPrompt: string;
  /** Exact anatomical pin dot coordinates (%) on body-kid.webp */
  pinX: number;
  pinY: number;
  /** Preferred side callout bubble coordinates (%) outside the body */
  badgeX: number;
  badgeY: number;
}

export const BODY_ORGANS_META: Record<BodyOrganId, BodyOrganMeta> = {
  brain: {
    id: 'brain',
    nameId: 'Otak',
    category: 'internal',
    accent: '#9C7BFF',
    softBg: '#F3EEFF',
    factId: 'Otak ada di kepala untuk berpikir, belajar, dan mengingat!',
    locatePrompt: 'Di mana letak otak? Sentuh bagian otak ya!',
    functionPrompt: 'Organ mana yang digunakan untuk berpikir dan belajar?',
    pinX: 50,
    pinY: 13,
    badgeX: 84,
    badgeY: 17,
  },
  heart: {
    id: 'heart',
    nameId: 'Jantung',
    category: 'internal',
    accent: '#F25042',
    softBg: '#FFE8E6',
    factId: 'Jantung berdetak memompa darah ke seluruh tubuh kita!',
    locatePrompt: 'Di mana letak jantung? Sentuh organ jantung ya!',
    functionPrompt: 'Organ mana yang memompa darah ke seluruh tubuh?',
    pinX: 53,
    pinY: 50,
    badgeX: 84,
    badgeY: 49,
  },
  lungs: {
    id: 'lungs',
    nameId: 'Paru-Paru',
    category: 'internal',
    accent: '#FF7597',
    softBg: '#FFEBF0',
    factId: 'Paru-paru mengembang saat kita bernapas menghirup udara segar!',
    locatePrompt: 'Di mana letak paru-paru? Sentuh paru-paru ya!',
    functionPrompt: 'Organ mana yang membantu kita bernapas menghirup udara?',
    pinX: 46,
    pinY: 47,
    badgeX: 16,
    badgeY: 44,
  },
  stomach: {
    id: 'stomach',
    nameId: 'Lambung',
    category: 'internal',
    accent: '#FFA726',
    softBg: '#FFF3DF',
    factId: 'Lambung di perut mencerna makanan agar tubuh kita kuat!',
    locatePrompt: 'Di mana letak lambung? Sentuh organ lambung ya!',
    functionPrompt: 'Organ mana yang mencerna makanan di dalam perut?',
    pinX: 54,
    pinY: 59,
    badgeX: 84,
    badgeY: 74,
  },
  liver: {
    id: 'liver',
    nameId: 'Hati',
    category: 'internal',
    accent: '#D96B43',
    softBg: '#FDEEE8',
    factId: 'Hati membantu menyaring racun dan menjaga tubuh tetap sehat!',
    locatePrompt: 'Di mana letak hati? Sentuh organ hati ya!',
    functionPrompt: 'Organ mana yang membantu menyaring racun di tubuh kita?',
    pinX: 45,
    pinY: 57,
    badgeX: 16,
    badgeY: 70,
  },
  eyes: {
    id: 'eyes',
    nameId: 'Mata',
    category: 'external',
    accent: '#3B93FF',
    softBg: '#E7F3FF',
    factId: 'Mata membantu kita melihat warna, huruf, dan dunia sekitar!',
    locatePrompt: 'Yang mana ya mata kita? Yuk sentuh mata!',
    functionPrompt: 'Bagian tubuh mana yang kita gunakan untuk melihat?',
    pinX: 44,
    pinY: 25,
    badgeX: 16,
    badgeY: 18,
  },
  ears: {
    id: 'ears',
    nameId: 'Telinga',
    category: 'external',
    accent: '#F4931E',
    softBg: '#FFF2DF',
    factId: 'Telinga menangkap suara musik, cerita, dan sapaan ayah bunda!',
    locatePrompt: 'Yang mana ya telinga kita? Yuk sentuh telinga!',
    functionPrompt: 'Bagian tubuh mana yang kita gunakan untuk mendengar suara?',
    pinX: 37,
    pinY: 27,
    badgeX: 16,
    badgeY: 43,
  },
  nose: {
    id: 'nose',
    nameId: 'Hidung',
    category: 'external',
    accent: '#26B59E',
    softBg: '#E6FBF6',
    factId: 'Hidung mencium aroma wangi bunga dan makanan lezat!',
    locatePrompt: 'Yang mana ya hidung kita? Yuk sentuh hidung!',
    functionPrompt: 'Bagian tubuh mana yang kita gunakan untuk mencium aroma?',
    pinX: 50,
    pinY: 27,
    badgeX: 84,
    badgeY: 21,
  },
  mouth: {
    id: 'mouth',
    nameId: 'Mulut',
    category: 'external',
    accent: '#FF5C8A',
    softBg: '#FFEAF0',
    factId: 'Mulut digunakan untuk tersenyum, berbicara, dan makan sehat!',
    locatePrompt: 'Yang mana ya mulut kita? Yuk sentuh mulut!',
    functionPrompt: 'Bagian tubuh mana yang kita gunakan untuk berbicara dan makan?',
    pinX: 50,
    pinY: 32,
    badgeX: 84,
    badgeY: 47,
  },
  hands: {
    id: 'hands',
    nameId: 'Tangan',
    category: 'external',
    accent: '#56AB31',
    softBg: '#EEF9E6',
    factId: 'Tangan membantu kita memegang benda, menggambar, dan menulis!',
    locatePrompt: 'Yang mana ya tangan kita? Yuk sentuh tangan!',
    functionPrompt: 'Bagian tubuh mana yang kita gunakan untuk memegang dan menulis?',
    pinX: 31,
    pinY: 57,
    badgeX: 16,
    badgeY: 69,
  },
  feet: {
    id: 'feet',
    nameId: 'Kaki',
    category: 'external',
    accent: '#6366F1',
    softBg: '#EEF0FF',
    factId: 'Kaki yang kuat membantu kita berjalan, berlari, dan melompat!',
    locatePrompt: 'Yang mana ya kaki kita? Yuk sentuh kaki!',
    functionPrompt: 'Bagian tubuh mana yang kita gunakan untuk berjalan dan melompat?',
    pinX: 56,
    pinY: 88,
    badgeX: 84,
    badgeY: 82,
  },
};

export function generateBodyOrganQuestion(
  age: number,
  usedOrgans: BodyOrganId[] = []
): BodyOrganQuestion {
  const pool: BodyOrganId[] =
    age <= 4
      ? ['eyes', 'ears', 'nose', 'mouth', 'hands', 'feet', 'heart']
      : age <= 6
        ? ['brain', 'heart', 'lungs', 'stomach', 'eyes', 'ears', 'nose', 'mouth']
        : ['brain', 'heart', 'lungs', 'stomach', 'liver', 'eyes', 'ears', 'nose'];

  const freshPool = pool.filter((id) => !usedOrgans.includes(id));
  const pickPool = freshPool.length > 0 ? freshPool : pool;
  const target = pickPool[randInt(0, pickPool.length - 1)];
  const meta = BODY_ORGANS_META[target];

  // PAUD mostly locate, TK balanced, SD Awal mostly function
  const mode: 'locate' | 'function' =
    age <= 4
      ? Math.random() < 0.7
        ? 'locate'
        : 'function'
      : age <= 6
        ? Math.random() < 0.45
          ? 'locate'
          : 'function'
        : Math.random() < 0.25
          ? 'locate'
          : 'function';

  // Prefer distractors from same category so diagram stays anatomically clean & uncluttered
  const sameCategory = pool.filter(
    (id) => id !== target && BODY_ORGANS_META[id].category === meta.category
  );
  const otherCategory = pool.filter(
    (id) => id !== target && BODY_ORGANS_META[id].category !== meta.category
  );
  const distractors = [...shuffle(sameCategory), ...shuffle(otherCategory)].slice(
    0,
    2
  );

  return {
    target,
    mode,
    nameId: meta.nameId,
    factId: meta.factId,
    options: shuffle([target, ...distractors]),
    prompt: mode === 'locate' ? meta.locatePrompt : meta.functionPrompt,
    audioKey: mode === 'locate' ? `body_loc_${target}` : `body_fn_${target}`,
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

export function generateTraceQuestion(
  age: number,
  usedDigits: number[] = []
): TraceQuestion {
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
