import type {
  DailyWish,
  DailyWishKind,
  FoodItemId,
  FoodSlotPeriod,
  FridgeInventory,
  FurnitureType,
  HappinessRewardId,
  HouseBillState,
  PetState,
  PetTraits,
  PlacedFurniture,
} from '../types/game';

export const BILL_CYCLE_MS = 48 * 60 * 60 * 1000; // 2 dias reais (48h)
export const BILL_GRACE_MS = 24 * 60 * 60 * 1000; // 24h reais para pagar
export const TECHNICIAN_REPAIR_COST = 80;
export const TOOLKIT_SHOP_PRICE = 45;
export const GARDENING_KIT_PRICE = 85;
export const FISHING_KIT_PRICE = 95;
export const REPAIR_XP_REWARD = 18;
export const REPAIR_TRY_XP_REWARD = 3;

export interface FoodCatalogItem {
  id: FoodItemId;
  name: string;
  emoji: string;
  price: number;
  period: FoodSlotPeriod;
  baseHunger: number;
  baseHealth: number;
  baseEnergy: number;
  baseMental: number;
  baseInspiration?: number;
  isFishingDrop?: boolean;
  bonusLabel: string;
  description: string;
}

export const FOOD_ITEMS: FoodCatalogItem[] = [
  {
    id: 'coffee',
    name: 'Café Quentinho',
    emoji: '☕',
    price: 10,
    period: 'morning',
    baseHunger: 40,
    baseHealth: 2,
    baseEnergy: 12,
    baseMental: 8,
    bonusLabel: '+15 Energia extra (06h–11h)',
    description: 'Desperta o pet pela manhã com energia extra.',
  },
  {
    id: 'toast',
    name: 'Pão na Chapa',
    emoji: '🍞',
    price: 12,
    period: 'morning',
    baseHunger: 46,
    baseHealth: 4,
    baseEnergy: 6,
    baseMental: 2,
    bonusLabel: '+14 Energia extra (06h–11h)',
    description: 'Crocante e amanteigado, clássico do café da manhã.',
  },
  {
    id: 'fruits',
    name: 'Salada de Frutas',
    emoji: '🍓',
    price: 15,
    period: 'morning',
    baseHunger: 44,
    baseHealth: 10,
    baseEnergy: 8,
    baseMental: 4,
    bonusLabel: '+12 Energia e +6 Saúde (06h–11h)',
    description: 'Fresca, leve e cheia de vitaminas matinais.',
  },
  {
    id: 'pf',
    name: 'Prato Feito',
    emoji: '🍛',
    price: 22,
    period: 'meal',
    baseHunger: 60,
    baseHealth: 8,
    baseEnergy: 4,
    baseMental: 3,
    bonusLabel: '+10 Saúde e bônus de sabor (Almoço/Jantar)',
    description: 'Refeição pronta e caprichada para matar a fome.',
  },
  {
    id: 'soup',
    name: 'Sopa Caseira',
    emoji: '🍲',
    price: 18,
    period: 'meal',
    baseHunger: 52,
    baseHealth: 12,
    baseEnergy: 4,
    baseMental: 6,
    bonusLabel: '+12 Saúde extra (Almoço/Jantar)',
    description: 'Quentinha e nutritiva para o almoço ou jantar.',
  },
  {
    id: 'roasted_fish',
    name: 'Peixe Assado',
    emoji: '🐟',
    price: 25,
    period: 'meal',
    baseHunger: 56,
    baseHealth: 14,
    baseEnergy: 5,
    baseMental: 6,
    bonusLabel: '+14 Saúde extra (Almoço/Jantar)',
    description: 'Rico em ômega, ótimo para saúde e saciedade.',
  },
  {
    id: 'cake',
    name: 'Fatia de Bolo',
    emoji: '🍰',
    price: 16,
    period: 'snack',
    baseHunger: 42,
    baseHealth: 0,
    baseEnergy: 6,
    baseMental: 10,
    bonusLabel: '+10 Diversão e +8 Inspiração (Lanche/Madrugada)',
    description: 'Doce aconchegante para tardes e madrugadas.',
  },
  {
    id: 'snack',
    name: 'Lanche Rápido',
    emoji: '🥪',
    price: 14,
    period: 'snack',
    baseHunger: 48,
    baseHealth: 2,
    baseEnergy: 4,
    baseMental: 6,
    bonusLabel: '+8 Diversão e +6 Fome (Lanche/Madrugada)',
    description: 'Sanduíche prático para qualquer lanche ou madrugada.',
  },
  {
    id: 'fish_lambari',
    name: 'Porção de Lambari / Tilápia',
    emoji: '🐟',
    price: 0,
    period: 'meal',
    baseHunger: 40,
    baseHealth: 5,
    baseEnergy: 2,
    baseMental: 0,
    baseInspiration: 0,
    isFishingDrop: true,
    bonusLabel: 'Comum · Pescaria (+40% Fome)',
    description: 'Porção fresca pescada no lago. Também serve para receitas no Fogão!',
  },
  {
    id: 'fish_carpa',
    name: 'Porção de Carpa / Tucunaré',
    emoji: '🐠',
    price: 0,
    period: 'meal',
    baseHunger: 48,
    baseHealth: 10,
    baseEnergy: 3,
    baseMental: 2,
    baseInspiration: 0,
    isFishingDrop: true,
    bonusLabel: 'Incomum · Pescaria (+48% Fome · +10% Saúde)',
    description: 'Peixe saboroso e saudável pescado no lago!',
  },
  {
    id: 'fish_salmao',
    name: 'Porção de Salmão Prateado',
    emoji: '🍣',
    price: 0,
    period: 'meal',
    baseHunger: 55,
    baseHealth: 10,
    baseEnergy: 4,
    baseMental: 15,
    baseInspiration: 4,
    isFishingDrop: true,
    bonusLabel: 'Raro · Pescaria (+55% Fome · +15% Diversão)',
    description: 'Corte nobre de salmão prateado pescado no lago!',
  },
  {
    id: 'fish_robalo',
    name: 'Porção de Robalo Real',
    emoji: '🐡',
    price: 0,
    period: 'meal',
    baseHunger: 60,
    baseHealth: 12,
    baseEnergy: 5,
    baseMental: 12,
    baseInspiration: 15,
    isFishingDrop: true,
    bonusLabel: 'Épico · Pescaria (+60% Fome · +15 Felicidade)',
    description: 'Filé épico de Robalo Real que eleva a felicidade do pet!',
  },
  {
    id: 'fish_dragao',
    name: 'Porção de Peixe-Dragão Dourado',
    emoji: '🐉',
    price: 0,
    period: 'meal',
    baseHunger: 60,
    baseHealth: 18,
    baseEnergy: 8,
    baseMental: 20,
    baseInspiration: 30,
    isFishingDrop: true,
    bonusLabel: 'Lendário · Pescaria (+60% Fome · +30 Felicidade)',
    description: 'Iguaria lendária pescada no lago! Dá +60% Fome e +30 Felicidade.',
  },
];

export const FOOD_CATALOG: Record<FoodItemId, FoodCatalogItem> = FOOD_ITEMS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<FoodItemId, FoodCatalogItem>
);

export const DEFAULT_FRIDGE_INVENTORY: FridgeInventory = {
  coffee: 1,
  toast: 1,
  fruits: 1,
  pf: 1,
  soup: 0,
  roasted_fish: 0,
  cake: 0,
  snack: 1,
  fish_lambari: 0,
  fish_carpa: 0,
  fish_salmao: 0,
  fish_robalo: 0,
  fish_dragao: 0,
};

export function createEmptyFridgeInventory(): FridgeInventory {
  return {
    coffee: 0,
    toast: 0,
    fruits: 0,
    pf: 0,
    soup: 0,
    roasted_fish: 0,
    cake: 0,
    snack: 0,
    fish_lambari: 0,
    fish_carpa: 0,
    fish_salmao: 0,
    fish_robalo: 0,
    fish_dragao: 0,
  };
}

export function getTotalFridgeItems(inv: FridgeInventory): number {
  return (Object.keys(inv) as FoodItemId[]).reduce((sum, key) => sum + Math.max(0, inv[key] || 0), 0);
}

export function getCurrentMealPeriod(date: Date = new Date()): FoodSlotPeriod {
  const hour = date.getHours();
  if (hour >= 6 && hour < 11) return 'morning';
  if ((hour >= 11 && hour < 14) || (hour >= 18 && hour < 22)) return 'meal';
  return 'snack';
}

export function getMealPeriodLabel(period: FoodSlotPeriod): string {
  if (period === 'morning') return 'Manhã (06h–11h)';
  if (period === 'meal') return 'Almoço / Jantar (11h–14h e 18h–22h)';
  return 'Lanche / Madrugada';
}

export function computeFoodEffects(
  foodId: FoodItemId,
  date: Date = new Date()
): {
  hungerGain: number;
  healthGain: number;
  energyGain: number;
  mentalGain: number;
  inspirationGain: number;
  affinityGain: number;
  isRecommendedHour: boolean;
} {
  const item = FOOD_CATALOG[foodId];
  const currentPeriod = getCurrentMealPeriod(date);
  const isRecommendedHour = item.period === currentPeriod;

  let hungerGain = item.baseHunger;
  let healthGain = item.baseHealth;
  let energyGain = item.baseEnergy;
  let mentalGain = item.baseMental;
  let inspirationGain = item.baseInspiration ?? 2;
  let affinityGain = item.isFishingDrop ? 4 : 3;

  if (isRecommendedHour && !item.isFishingDrop) {
    affinityGain += 1;
    if (currentPeriod === 'morning') {
      energyGain += foodId === 'coffee' ? 15 : foodId === 'toast' ? 14 : 12;
      if (foodId === 'fruits') healthGain += 6;
    } else if (currentPeriod === 'meal') {
      hungerGain = Math.min(60, hungerGain + (foodId === 'pf' ? 0 : 4));
      healthGain += foodId === 'roasted_fish' ? 14 : foodId === 'soup' ? 12 : 10;
      mentalGain += 4;
    } else {
      mentalGain += foodId === 'cake' ? 10 : 8;
      if (foodId === 'cake') inspirationGain += 8;
      if (foodId === 'snack') hungerGain = Math.min(60, hungerGain + 6);
    }
  }

  return {
    hungerGain,
    healthGain,
    energyGain,
    mentalGain,
    inspirationGain,
    affinityGain,
    isRecommendedHour,
  };
}

export function pickFirstAvailableFoodId(
  inv: FridgeInventory,
  date: Date = new Date()
): FoodItemId | null {
  const period = getCurrentMealPeriod(date);
  const preferred = FOOD_ITEMS.filter((f) => f.period === period && inv[f.id] > 0);
  if (preferred.length > 0) return preferred[0].id;
  const any = FOOD_ITEMS.find((f) => inv[f.id] > 0);
  return any ? any.id : null;
}

// ============================================================================
// HAPPINESS REWARDS & DAILY WISHES
// ============================================================================

export interface HappinessRewardItem {
  id: HappinessRewardId;
  name: string;
  cost: number;
  emoji: string;
  description: string;
}

export const HAPPINESS_REWARDS: HappinessRewardItem[] = [
  {
    id: 'stainless_steel',
    name: 'Toque Cuidadoso',
    cost: 300,
    emoji: '🧤',
    description:
      'Fome e Higiene caem 25% mais devagar e o desgaste oculto dos aparelhos cai pela metade enquanto Felicidade estiver ≥ 300 pts.',
  },
  {
    id: 'fast_observer',
    name: 'Observador Rápido',
    cost: 450,
    emoji: '🔭',
    description: 'Evolução de traços e afinidade +30% mais rápida enquanto Felicidade ≥ 450 pts.',
  },
  {
    id: 'friendship_master',
    name: 'Mestre da Amizade',
    cost: 600,
    emoji: '💛',
    description: 'Bônus dobrado de afinidade ao elogiar e dar carinho enquanto Felicidade ≥ 600 pts.',
  },
];

export const HAPPINESS_BAR_MILESTONE = 300;
export const HAPPINESS_DECAY_STORAGE_KEY = 'cantinho_happiness_decay_at_v1';
export const HAPPINESS_DECAY_PER_HOUR = 7; // ~7 pts/hour real-time continuous decay
export const HAPPINESS_MAX_POINTS = 750;

export function getActiveHappinessRewards(happinessPoints: number): HappinessRewardId[] {
  const effective = Math.floor(Math.max(0, happinessPoints));
  return HAPPINESS_REWARDS.filter((r) => effective >= r.cost).map((r) => r.id);
}

export function resetHappinessDecayClock(nowMs: number = Date.now()): void {
  try {
    localStorage.setItem(HAPPINESS_DECAY_STORAGE_KEY, String(nowMs));
  } catch {
    // Ignore storage quota errors
  }
}

export function applyRealTimeHappinessDecay(
  currentPoints: number,
  nowMs: number = Date.now()
): { nextPoints: number; decayed: number } {
  const safeCurrent =
    typeof currentPoints === 'number' && Number.isFinite(currentPoints)
      ? Math.max(0, currentPoints)
      : 0;

  let lastDecayAt = 0;
  try {
    const raw = localStorage.getItem(HAPPINESS_DECAY_STORAGE_KEY);
    if (raw) {
      const parsed = Number(raw);
      if (Number.isFinite(parsed) && parsed > 0) {
        lastDecayAt = Math.min(nowMs, parsed);
      }
    }
  } catch {
    // Ignore storage read errors
  }

  if (lastDecayAt <= 0) {
    resetHappinessDecayClock(nowMs);
    return { nextPoints: safeCurrent, decayed: 0 };
  }

  const elapsedMs = Math.max(0, nowMs - lastDecayAt);
  if (elapsedMs < 1000) {
    return { nextPoints: safeCurrent, decayed: 0 };
  }

  const loss = (elapsedMs / (60 * 60 * 1000)) * HAPPINESS_DECAY_PER_HOUR;
  const nextPoints = Math.max(0, Number((safeCurrent - loss).toFixed(4)));
  resetHappinessDecayClock(nowMs);
  return {
    nextPoints,
    decayed: Math.max(0, safeCurrent - nextPoints),
  };
}

interface WishTemplate {
  kind: DailyWishKind;
  title: string;
  description: string;
  points: number;
  score: (pet: PetState, ctx: WishContext) => number;
}

export interface WishContext {
  dirtyDishes: number;
  hasBrokenObject: boolean;
  hasComputer: boolean;
  hasEasel: boolean;
  hasBath: boolean;
  hasGardeningKit?: boolean;
}

const WISH_TEMPLATES: WishTemplate[] = [
  {
    kind: 'eat_on_time',
    title: 'Comer no horário certo',
    description: 'Sirva da geladeira um alimento recomendado para o horário atual.',
    points: 14,
    score: (pet) => (pet.hunger < 72 ? 95 : 42) + pet.traits.carinhoso * 0.2,
  },
  {
    kind: 'relaxing_bath',
    title: 'Tomar um banho relaxante',
    description: 'Use um chuveiro, banheira ou ofurô no Banheiro.',
    points: 14,
    score: (pet, ctx) =>
      ctx.hasBath ? (pet.hygiene < 65 ? 95 : 38) + (100 - pet.hygiene) * 0.4 : 0,
  },
  {
    kind: 'pet_affection',
    title: 'Fazer carinho',
    description: 'Dê carinho no pet pelo toque ou pelo menu radial.',
    points: 10,
    score: (pet) => 45 + pet.traits.carinhoso * 0.55 + (pet.mentalEnergy < 65 ? 20 : 0),
  },
  {
    kind: 'praise_pet',
    title: 'Elogiar o pet',
    description: 'Clique no pet e dê um elogio sincero.',
    points: 10,
    score: (pet) => 38 + pet.traits.carinhoso * 0.4 + (pet.affinity < 50 ? 25 : 0),
  },
  {
    kind: 'pc_research',
    title: 'Pesquisar no PC',
    description: 'Sugira uma pesquisa no computador ou deixe o pet explorar.',
    points: 16,
    score: (pet, ctx) =>
      ctx.hasComputer ? 30 + pet.traits.nerd * 0.55 + pet.traits.curioso * 0.45 : 0,
  },
  {
    kind: 'wash_dishes',
    title: 'Lavar a louça',
    description: 'Mande o pet lavar os pratos sujos na Pia da Cozinha.',
    points: 12,
    score: (pet, ctx) => (ctx.dirtyDishes > 0 ? 92 + ctx.dirtyDishes * 10 : 12),
  },
  {
    kind: 'work_shift',
    title: 'Cumprir um turno de trabalho',
    description: 'Envie o pet pelo portão para trabalhar e subir na carreira.',
    points: 20,
    score: (pet) => 24 + pet.traits.trabalhador * 0.65 - pet.traits.preguicoso * 0.2,
  },
  {
    kind: 'garden_care',
    title: 'Cuidar da horta',
    description: 'Plante, regue ou colha um canteiro no quintal.',
    points: 12,
    score: (pet, ctx) =>
      ctx.hasGardeningKit === false
        ? 0
        : 28 + pet.traits.curioso * 0.35 + pet.traits.trabalhador * 0.25,
  },
  {
    kind: 'sleep_rest',
    title: 'Tirar uma soneca revigorante',
    description: 'Recupere a energia dormindo em uma cama.',
    points: 12,
    score: (pet) => (pet.energy < 55 ? 85 : 20) + pet.traits.preguicoso * 0.4,
  },
  {
    kind: 'paint_art',
    title: 'Criar uma nova arte',
    description: 'Desenhe no cavalete (sozinho ou em parceria).',
    points: 16,
    score: (pet, ctx) =>
      ctx.hasEasel ? 26 + pet.traits.artistico * 0.7 + pet.traits.filosofo * 0.25 : 0,
  },
  {
    kind: 'repair_object',
    title: 'Consertar objeto quebrado',
    description: 'Conserte um aparelho quebrado com Técnico ou no minigame.',
    points: 18,
    score: (_pet, ctx) => (ctx.hasBrokenObject ? 120 : 0),
  },
];

export function generateDailyWishes(
  pet: PetState,
  ctx: WishContext,
  existing: DailyWish[] = [],
  nowMs: number = Date.now()
): DailyWish[] {
  const result = existing.slice(0, 3).map((wish) => {
    const tmpl = WISH_TEMPLATES.find((t) => t.kind === wish.kind);
    return tmpl ? { ...wish, points: tmpl.points } : wish;
  });
  const usedKinds = new Set<DailyWishKind>(result.map((w) => w.kind));

  while (result.length < 3) {
    const candidates = WISH_TEMPLATES.filter((t) => !usedKinds.has(t.kind))
      .map((t) => ({
        template: t,
        weight: Math.max(0, t.score(pet, ctx) + Math.random() * 18),
      }))
      .filter((c) => c.weight > 0);

    if (candidates.length === 0) break;

    candidates.sort((a, b) => b.weight - a.weight);
    const poolTop = candidates.slice(0, Math.min(4, candidates.length));
    const chosen = poolTop[Math.floor(Math.random() * poolTop.length)].template;

    usedKinds.add(chosen.kind);
    result.push({
      id: `wish-${chosen.kind}-${nowMs}-${Math.random().toString(36).slice(2, 6)}`,
      kind: chosen.kind,
      title: chosen.title,
      description: chosen.description,
      points: chosen.points,
      createdAt: nowMs,
    });
  }

  return result;
}

// ============================================================================
// CAREER PROGRESSION (LEVELS 1..5)
// ============================================================================

export interface CareerLevelInfo {
  level: 1 | 2 | 3 | 4 | 5;
  title: string;
  minXp: number;
  nextXp: number | null;
  payMultiplier: number;
}

export const CAREER_LEVELS: CareerLevelInfo[] = [
  { level: 1, title: 'Aprendiz', minXp: 0, nextXp: 100, payMultiplier: 1.0 },
  { level: 2, title: 'Assistente', minXp: 100, nextXp: 260, payMultiplier: 1.35 },
  { level: 3, title: 'Especialista', minXp: 260, nextXp: 500, payMultiplier: 1.75 },
  { level: 4, title: 'Gerente', minXp: 500, nextXp: 850, payMultiplier: 2.2 },
  { level: 5, title: 'Diretor', minXp: 850, nextXp: null, payMultiplier: 2.8 },
];

export function getCareerLevelInfo(careerXp: number): CareerLevelInfo {
  let current = CAREER_LEVELS[0];
  for (const lvl of CAREER_LEVELS) {
    if (careerXp >= lvl.minXp) {
      current = lvl;
    }
  }
  return current;
}

export function getScaledWorkReward(baseCoins: number, careerXp: number): number {
  const info = getCareerLevelInfo(careerXp);
  return Math.round(baseCoins * info.payMultiplier);
}

// ============================================================================
// UTILITY BILLS (3-DAY REAL CYCLE, 24H GRACE PERIOD)
// ============================================================================

export function calculateHouseBill(furniture: PlacedFurniture[]): {
  amount: number;
  breakdown: string;
} {
  let electricCount = 0;
  let waterCount = 0;
  let houseCount = 0;

  for (const item of furniture) {
    if (
      item.type === 'computer' ||
      item.type === 'tv' ||
      item.type === 'fridge' ||
      item.type === 'arcade_cabinet' ||
      item.type === 'nightstand_lamp' ||
      item.type === 'kitchen_stove' ||
      item.type === 'kitchen_stove_inox'
    ) {
      electricCount += 1;
    } else if (
      item.type === 'shower_basic' ||
      item.type === 'shower_electric' ||
      item.type === 'bathtub' ||
      item.type === 'ofuro' ||
      item.type === 'kitchen_sink'
    ) {
      waterCount += 1;
      if (item.type === 'shower_electric') electricCount += 1;
    } else if (
      item.type !== 'grass_tuft' &&
      item.type !== 'pebble_stone' &&
      item.type !== 'wildflower' &&
      item.type !== 'bush'
    ) {
      houseCount += 1;
    }
  }

  const raw = 28 + electricCount * 8 + waterCount * 7 + houseCount * 2;
  const amount = Math.max(40, Math.min(120, Math.round(raw)));
  const breakdown = `${electricCount} elétricos · ${waterCount} hidráulicos · ${houseCount} móveis da casa`;
  return { amount, breakdown };
}

export function createInitialHouseBillState(nowMs: number = Date.now()): HouseBillState {
  return {
    cycleStartAt: nowMs,
    currentBill: null,
    powerWaterCut: false,
  };
}

export function evaluateHouseBillState(
  prev: HouseBillState,
  furniture: PlacedFurniture[],
  nowMs: number = Date.now()
): { nextState: HouseBillState; billJustArrived: boolean; utilitiesJustCut: boolean } {
  let next: HouseBillState = {
    cycleStartAt: prev.cycleStartAt || nowMs,
    currentBill: prev.currentBill ? { ...prev.currentBill } : null,
    powerWaterCut: Boolean(prev.powerWaterCut),
  };
  let billJustArrived = false;
  let utilitiesJustCut = false;

  if (!next.currentBill && nowMs - next.cycleStartAt >= BILL_CYCLE_MS) {
    const calc = calculateHouseBill(furniture);
    const createdAt = next.cycleStartAt + BILL_CYCLE_MS;
    next.currentBill = {
      id: `bill-${createdAt}`,
      amount: calc.amount,
      createdAt,
      dueAt: createdAt + BILL_GRACE_MS,
      paid: false,
      breakdown: calc.breakdown,
    };
    billJustArrived = true;
  }

  if (next.currentBill && !next.currentBill.paid) {
    const overdue = nowMs >= next.currentBill.dueAt;
    if (overdue && !next.powerWaterCut) {
      utilitiesJustCut = true;
    }
    next.powerWaterCut = overdue;
  } else {
    next.powerWaterCut = false;
  }

  return { nextState: next, billJustArrived, utilitiesJustCut };
}

export function formatRemainingDuration(ms: number): string {
  const safeMs = Math.max(0, ms);
  const totalMinutes = Math.ceil(safeMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days > 0) {
    return `${days}d ${hours}h`;
  }
  if (hours > 0) {
    return `${hours}h ${mins.toString().padStart(2, '0')}m`;
  }
  return `${mins}min`;
}

// ============================================================================
// BREAKABLE APPLIANCES / FIXTURES & REPAIR
// ============================================================================

export type RepairMinigameCategory = 'plumbing' | 'thermal' | 'electronics';

export function isBreakableFurniture(type: FurnitureType): boolean {
  return (
    type === 'computer' ||
    type === 'tv' ||
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'fridge' ||
    type === 'kitchen_sink' ||
    type === 'kitchen_stove' ||
    type === 'kitchen_stove_inox' ||
    type === 'arcade_cabinet'
  );
}

export function getRepairMinigameCategory(type: FurnitureType): RepairMinigameCategory {
  if (
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'kitchen_sink' ||
    type === 'bathtub' ||
    type === 'ofuro'
  ) {
    return 'plumbing';
  }
  if (
    type === 'fridge' ||
    type === 'kitchen_stove' ||
    type === 'kitchen_stove_inox'
  ) {
    return 'thermal';
  }
  return 'electronics';
}

export function isElectricBrokenStyle(type: FurnitureType): boolean {
  return (
    type === 'computer' ||
    type === 'tv' ||
    type === 'arcade_cabinet' ||
    type === 'fridge' ||
    type === 'kitchen_stove' ||
    type === 'kitchen_stove_inox' ||
    type === 'shower_electric'
  );
}

export function isWaterBrokenStyle(type: FurnitureType): boolean {
  return (
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'kitchen_sink'
  );
}

export function isBlockedByUtilityCut(type: FurnitureType): boolean {
  return (
    type === 'computer' ||
    type === 'tv' ||
    type === 'arcade_cabinet' ||
    type === 'shower_electric' ||
    type === 'bathtub' ||
    type === 'ofuro' ||
    type === 'kitchen_stove_inox'
  );
}

/**
 * Hidden 0..100 furniture wear system:
 * On each use, 72% chance to add 1..10 damage points (halved when Toque Cuidadoso is active).
 * Appliance breaks when damage reaches 100.
 */
export function applyHiddenFurnitureDamage(
  currentDamage: number,
  hasCarefulTouch: boolean
): { nextDamage: number; added: number; broke: boolean } {
  const safeCurrent = Math.max(0, Math.min(100, Number.isFinite(currentDamage) ? currentDamage : 0));
  if (Math.random() > 0.72) {
    return {
      nextDamage: safeCurrent,
      added: 0,
      broke: safeCurrent >= 100,
    };
  }
  const rawRoll = 1 + Math.floor(Math.random() * 10);
  const added = hasCarefulTouch ? Math.max(1, Math.round(rawRoll * 0.5)) : rawRoll;
  const nextDamage = Math.min(100, safeCurrent + added);
  return {
    nextDamage,
    added,
    broke: nextDamage >= 100,
  };
}

export function shouldBreakAfterUse(type: FurnitureType, nextWearCount: number): boolean {
  if (!isBreakableFurniture(type)) return false;
  return nextWearCount >= 100;
}

export function getToolkitRepairChance(traits: PetTraits, mecanicaLevel = 1): number {
  const skillScore = traits.nerd * 0.24 + traits.trabalhador * 0.24;
  const mecanicaBonus = Math.max(0, mecanicaLevel - 1) * 0.065;
  return Math.max(0.55, Math.min(0.97, 0.52 + skillScore / 100 + mecanicaBonus));
}
