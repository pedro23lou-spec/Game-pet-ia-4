import type {
  AccessoryStyle,
  FloorStyleId,
  FloorStyleInfo,
  FurnitureCatalogItem,
  FurnitureType,
  GardenPlot,
  HouseFloorMap,
  HouseRoomId,
  HouseTier,
  HouseTierInfo,
  PetAppearance,
  PlacedFurniture,
  SeedType,
  TimeOfDay,
  Vec2,
  WallRect,
  WorkGig,
  ZoneArea,
} from '../types/game';

export const WORLD_WIDTH = 1400;
export const WORLD_HEIGHT = 1000;
export const NAV_CELL_SIZE = 40;
export const NAV_COLS = WORLD_WIDTH / NAV_CELL_SIZE; // 35
export const NAV_ROWS = WORLD_HEIGHT / NAV_CELL_SIZE; // 25

export const WORK_GATE = {
  x: 1356,
  y: 520,
  approachX: 1300,
  approachY: 520,
  radius: 40,
};

export const DEFAULT_APPEARANCE: PetAppearance = {
  primaryColor: '#FFE3BF',
  secondaryColor: '#F6C08E',
  eyeColor: '#2B1B12',
  accentColor: '#E07A5F',
  bodyShape: 'round',
  earType: 'bear_round',
  backFeature: 'tail',
  faceFeature: 'cute_eyes',
  accessory: 'none',
  descriptionPrompt: 'Bichinho clássico aconchegante cor de caramelo',
};

export const FURNITURE_CATALOG: Record<FurnitureType, FurnitureCatalogItem> = {
  fridge: {
    type: 'fridge',
    name: 'Geladeira Básica',
    shortName: 'Geladeira',
    description: 'Armazena alimentos variados com bônus especiais conforme o horário real.',
    radius: 26,
    price: 80,
  },
  mat: {
    type: 'mat',
    name: 'Cama Simples',
    shortName: 'Cama Simples',
    description: 'Um colchonete básico e aconchegante para descansar.',
    radius: 28,
    price: 60,
  },
  bed: {
    type: 'bed',
    name: 'Cama Macia',
    shortName: 'Cama Macia',
    description: 'Super confortável! Recupera Energia e Diversão muito mais rápido.',
    radius: 32,
    price: 85,
  },
  easel: {
    type: 'easel',
    name: 'Cavalete de Pintura',
    shortName: 'Cavalete',
    description: 'Desbloqueia desenhos autônomos e sessões em parceria.',
    radius: 28,
    price: 65,
  },
  computer: {
    type: 'computer',
    name: 'Computador de Mesa',
    shortName: 'Computador',
    description: 'Libera o Bico Freelance Digital (30–40🪙), pesquisas na internet, jogos e evolução Nerd.',
    radius: 28,
    price: 130,
    sellPrice: 65,
  },
  diary: {
    type: 'diary',
    name: 'Diário Secreto',
    shortName: 'Diário',
    description: 'O pet escreve segredos sinceros sobre você. Cuidado ao ler escondido!',
    radius: 24,
    price: 50,
  },
  ball: {
    type: 'ball',
    name: 'Bola de Futebol',
    shortName: 'Bola',
    description: 'Melhora a Saúde do pet e libera o minigame de pênaltis!',
    radius: 22,
    price: 50,
  },
  sofa: {
    type: 'sofa',
    name: 'Sofá Confortável',
    shortName: 'Sofá',
    description: 'Sofá macio de sala para deixar o ambiente super acolhedor.',
    radius: 30,
    price: 80,
  },
  table: {
    type: 'table',
    name: 'Mesinha de Centro',
    shortName: 'Mesinha',
    description: 'Mesinha de madeira com xícara de café e livro decorativo.',
    radius: 22,
    price: 50,
  },
  bookshelf: {
    type: 'bookshelf',
    name: 'Estante de Livros',
    shortName: 'Estante',
    description: 'Estante cheia de livros coloridos para decorar o cômodo.',
    radius: 26,
    price: 70,
  },
  kitchen_sink: {
    type: 'kitchen_sink',
    name: 'Módulo Pia de Cozinha',
    shortName: 'Pia',
    description: 'Módulo 1x1 com cuba de inox e torneira para lavar as mãos e a louça.',
    radius: 18,
    price: 50,
    sellPrice: 25,
  },
  kitchen_counter: {
    type: 'kitchen_counter',
    name: 'Balcão de Preparo',
    shortName: 'Balcão',
    description: 'Bancada lisa 1x1 de madeira e mármore para montar sua cozinha modular.',
    radius: 18,
    price: 35,
    sellPrice: 18,
  },
  kitchen_stove: {
    type: 'kitchen_stove',
    name: 'Fogão Simples',
    shortName: 'Fogão',
    description: 'Módulo 1x1 de fogão para preparar receitas caseiras com livros e ingredientes.',
    radius: 18,
    price: 60,
    sellPrice: 30,
  },
  kitchen_stove_inox: {
    type: 'kitchen_stove_inox',
    name: 'Fogão Chef Inox',
    shortName: 'Fogão Inox',
    description: 'Módulo 1x1 profissional! Amplia a zona "No Ponto!" na culinária e valoriza a cozinha.',
    radius: 18,
    price: 340,
    sellPrice: 170,
  },
  rug_living: {
    type: 'rug_living',
    name: 'Tapete da Sala',
    shortName: 'Tapete Sala',
    description: 'Tapete macio e aconchegante para decorar a sala ou outros cômodos.',
    radius: 26,
    price: 25,
    sellPrice: 12,
  },
  rug_bathroom: {
    type: 'rug_bathroom',
    name: 'Tapete de Banheiro',
    shortName: 'Tapete Banheiro',
    description: 'Tapetinho azul macio e absorvente para o piso do banheiro.',
    radius: 20,
    price: 20,
    sellPrice: 10,
  },
  shower_basic: {
    type: 'shower_basic',
    name: 'Chuveiro Simples',
    shortName: 'Chuveiro',
    description: 'Banho prático no Banheiro. Restaura +40% da Higiene do pet.',
    radius: 24,
    price: 60,
  },
  shower_electric: {
    type: 'shower_electric',
    name: 'Chuveiro Elétrico',
    shortName: 'Chuveiro Elét.',
    description: 'Água quentinha! +70% Higiene e +10% Diversão.',
    radius: 24,
    price: 260,
  },
  bathtub: {
    type: 'bathtub',
    name: 'Banheira de Espuma',
    shortName: 'Banheira',
    description: 'Banho relaxante com espuma! +100% Higiene, +20% Diversão e +2 Afinidade.',
    radius: 30,
    price: 480,
  },
  ofuro: {
    type: 'ofuro',
    name: 'Ofurô Relaxante',
    shortName: 'Ofurô',
    description: 'Ofurô terapêutico! +100% Higiene, +35% Diversão, +15% Energia e +3 Afinidade.',
    radius: 28,
    price: 750,
  },
  grass_tuft: {
    type: 'grass_tuft',
    name: 'Tufo de Mato',
    shortName: 'Matinho',
    description: 'Tufo verdinho de grama natural para deixar o quintal mais vivo.',
    radius: 14,
    price: 5,
  },
  pebble_stone: {
    type: 'pebble_stone',
    name: 'Pedrinha de Caminho',
    shortName: 'Pedrinha',
    description: 'Pedra lisa de jardim para montar trilhas pelo gramado.',
    radius: 14,
    price: 8,
  },
  wildflower: {
    type: 'wildflower',
    name: 'Florzinha Silvestre',
    shortName: 'Florzinha',
    description: 'Florzinha colorida que balança ao vento no quintal.',
    radius: 14,
    price: 10,
  },
  bush: {
    type: 'bush',
    name: 'Arbusto Decorativo',
    shortName: 'Arbusto',
    description: 'Arbusto fofinho com folhas e micro flores para o jardim.',
    radius: 18,
    price: 15,
  },
  fishing_rod: {
    type: 'fishing_rod',
    name: 'Vara de Pesca Profissional',
    shortName: 'Vara Pro',
    description: 'Item de quintal! Estabiliza e amplia a zona verde na pesca do lago.',
    radius: 20,
    price: 180,
    sellPrice: 90,
  },
  basketball_hoop: {
    type: 'basketball_hoop',
    name: 'Tabela de Basquete',
    shortName: 'Basquete',
    description: 'Item de quintal! Libera 5 arremessos de Basquete (+3 Afinidade e +5% Saúde).',
    radius: 26,
    price: 300,
    sellPrice: 150,
  },
  arcade_cabinet: {
    type: 'arcade_cabinet',
    name: 'Mini Fliperama Retrô',
    shortName: 'Fliperama',
    description: 'Item de interior! Libera o minigame Flappy Pet (+3 Afinidade, +10% Diversão e até +20 moedas).',
    radius: 24,
    price: 450,
    sellPrice: 225,
  },
  acoustic_guitar: {
    type: 'acoustic_guitar',
    name: 'Violão Acústico',
    shortName: 'Violão',
    description: 'Item de interior! Libera Memória Musical (+3 Afinidade e +10% Inspiração).',
    radius: 22,
    price: 280,
    sellPrice: 140,
  },
  bed_comfy: {
    type: 'bed_comfy',
    name: 'Cama Confortável',
    shortName: 'Cama Luxo',
    description: 'Colchão premium super macio! Recarrega a Energia 2x mais rápido ao dormir.',
    radius: 32,
    price: 320,
    sellPrice: 160,
  },
  nightstand_lamp: {
    type: 'nightstand_lamp',
    name: 'Luminária & Criado-Mudo',
    shortName: 'Luminária',
    description: 'Ilumina a casa à noite e dá bônus aconchegante de Inspiração e menos tédio.',
    radius: 20,
    price: 220,
    sellPrice: 110,
  },
  tv: {
    type: 'tv',
    name: 'TV da Sala',
    shortName: 'TV',
    description: 'Televisão aconchegante para a sala! Relaxa o pet (+Diversão) e espanta o tédio.',
    radius: 22,
    price: 190,
    sellPrice: 95,
  },
};

export interface AccessoryCatalogItem {
  id: Exclude<AccessoryStyle, 'none'>;
  name: string;
  price?: number;
  description: string;
}

export const ACCESSORY_SHOP_ITEMS: AccessoryCatalogItem[] = [
  {
    id: 'cap',
    name: 'Boné Estiloso',
    price: 120,
    description: 'Boné aba curva estiloso para o seu pet usar pelo cenário.',
  },
  {
    id: 'sunglasses',
    name: 'Óculos de Sol',
    price: 150,
    description: 'Óculos escuros cheios de atitude para os dias ensolarados.',
  },
  {
    id: 'headphones',
    name: 'Fone de Ouvido',
    price: 200,
    description: 'Headphone aconchegante para curtir música o dia inteiro.',
  },
];

export const ACCESSORY_LABELS: Record<AccessoryStyle, string> = {
  none: 'Sem Acessório',
  scarf: 'Cachecol',
  crown: 'Coroa',
  bow: 'Lacinho',
  glasses: 'Óculos',
  cap: 'Boné',
  sunglasses: 'Óculos de Sol',
  headphones: 'Fone de Ouvido',
};

export function isNaturalYardDecor(type: FurnitureType): boolean {
  return (
    type === 'grass_tuft' ||
    type === 'pebble_stone' ||
    type === 'wildflower' ||
    type === 'bush'
  );
}

export function isYardOnlyMinigame(type: FurnitureType): boolean {
  return type === 'fishing_rod' || type === 'basketball_hoop';
}

export function isYardOnlyFurniture(type: FurnitureType): boolean {
  return isNaturalYardDecor(type) || isYardOnlyMinigame(type);
}

export function isIndoorOnlyFurniture(type: FurnitureType): boolean {
  return (
    type === 'arcade_cabinet' ||
    type === 'acoustic_guitar' ||
    type === 'nightstand_lamp' ||
    type === 'tv'
  );
}

export function isStoveFurniture(type: FurnitureType): boolean {
  return type === 'kitchen_stove' || type === 'kitchen_stove_inox';
}

export function isModularKitchenFurniture(type: FurnitureType): boolean {
  return (
    type === 'kitchen_sink' ||
    type === 'kitchen_counter' ||
    type === 'kitchen_stove' ||
    type === 'kitchen_stove_inox'
  );
}

export function isRugFurniture(type: FurnitureType): boolean {
  return type === 'rug_living' || type === 'rug_bathroom';
}

export function getFurnitureSellPrice(type: FurnitureType): number {
  if (isNaturalYardDecor(type)) return 0;
  const info = FURNITURE_CATALOG[type];
  if (typeof info.sellPrice === 'number') return info.sellPrice;
  return Math.floor(info.price * 0.5);
}

export function isBathFurniture(type: FurnitureType): boolean {
  return (
    type === 'shower_basic' ||
    type === 'shower_electric' ||
    type === 'bathtub' ||
    type === 'ofuro'
  );
}

export const BATHROOM_BOUNDS = {
  x: 620,
  y: 700,
  w: 232,
  h: 212,
};

export interface SeedInfo {
  type: SeedType;
  name: string;
  price: number;
  growthSeconds: number;
  harvestCoins?: number;
  description: string;
}

export const SEED_CATALOG: Record<SeedType, SeedInfo> = {
  carrot: {
    type: 'carrot',
    name: 'Semente de Cenoura',
    price: 12,
    growthSeconds: 22,
    description: 'Alimento natural: +30 Fome e +15 Saúde quando o pet colher.',
  },
  tomato: {
    type: 'tomato',
    name: 'Semente de Tomate',
    price: 15,
    growthSeconds: 26,
    description: 'Alimento suculento: +35 Fome e +18 Saúde.',
  },
  sunflower: {
    type: 'sunflower',
    name: 'Semente de Girassol',
    price: 18,
    growthSeconds: 24,
    description: 'Flor radiante: +20 Inspiração e +14 Diversão ao admirar.',
  },
  golden: {
    type: 'golden',
    name: 'Semente Dourada',
    price: 60,
    growthSeconds: 32,
    harvestCoins: 140,
    description: 'Fruto dourado raro: ao colher, vende direto por +140 moedas!',
  },
};

export const WORK_GIGS: WorkGig[] = [
  {
    id: 'delivery',
    title: 'Entregador Express (2h)',
    shiftHours: 2,
    durationSec: 2 * 3600,
    rewardCoins: 65,
    xpReward: 40,
    energyCost: 16,
    mentalCost: 8,
    healthDelta: 5,
    traitBoost: 'trabalhador',
  },
  {
    id: 'cafe',
    title: 'Atendente de Café (4h)',
    shiftHours: 4,
    durationSec: 4 * 3600,
    rewardCoins: 140,
    xpReward: 85,
    energyCost: 24,
    mentalCost: 12,
    healthDelta: 0,
    traitBoost: 'carinhoso',
  },
  {
    id: 'freelancer',
    title: 'Expediente Digital (8h)',
    shiftHours: 8,
    durationSec: 8 * 3600,
    rewardCoins: 300,
    xpReward: 180,
    energyCost: 34,
    mentalCost: 20,
    healthDelta: -3,
    traitBoost: 'nerd',
  },
];

export const GARDEN_PLOT_TEMPLATES: GardenPlot[] = [
  { id: 'plot-1', x: 970, y: 760, seed: null, stage: 0, watered: false, growthProgress: 0 },
  { id: 'plot-2', x: 1090, y: 760, seed: null, stage: 0, watered: false, growthProgress: 0 },
  { id: 'plot-3', x: 1210, y: 760, seed: null, stage: 0, watered: false, growthProgress: 0 },
];

// Nível 1 começa sem os 3 canteiros de plantação no quintal
export const DEFAULT_GARDEN_PLOTS: GardenPlot[] = [];

export function getUnlockedGardenPlotCountForHouseTier(houseTier: HouseTier): number {
  if (houseTier <= 0) return 0; // Kitnet (Casa Nível 1): 0 canteiros
  if (houseTier === 1) return 1; // Casa 1 Quarto (Casa Nível 2): 1 canteiro
  if (houseTier === 2) return 2; // Cozinha Separada (Casa Nível 3): 2 canteiros
  return GARDEN_PLOT_TEMPLATES.length; // Casa Grande 2 Quartos (Casa Nível 4): 3 canteiros
}

export function syncGardenPlotsForHouseTier(
  houseTier: HouseTier,
  existingPlots: GardenPlot[] = []
): GardenPlot[] {
  const count = getUnlockedGardenPlotCountForHouseTier(houseTier);
  if (count <= 0) return [];
  const existingById = new Map(existingPlots.map((p) => [p.id, p]));
  return GARDEN_PLOT_TEMPLATES.slice(0, count).map((tpl) => {
    const existing = existingById.get(tpl.id);
    return existing ? { ...tpl, ...existing, x: tpl.x, y: tpl.y } : { ...tpl };
  });
}

export const DEFAULT_FURNITURE: PlacedFurniture[] = [
  {
    id: 'starter-rug-living',
    type: 'rug_living',
    x: 490,
    y: 740,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-rug-bathroom',
    type: 'rug_bathroom',
    x: 726,
    y: 770,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-fridge',
    type: 'fridge',
    x: 820,
    y: 455,
    foodStock: 2,
    maxFoodStock: 4,
    isStarter: true,
  },
  {
    id: 'starter-mat',
    type: 'mat',
    x: 420,
    y: 455,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-diary',
    type: 'diary',
    x: 500,
    y: 455,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-shower',
    type: 'shower_basic',
    x: 815,
    y: 855,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-sofa',
    type: 'sofa',
    x: 425,
    y: 625,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-table',
    type: 'table',
    x: 525,
    y: 625,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-bookshelf',
    type: 'bookshelf',
    x: 490,
    y: 868,
    foodStock: 0,
    maxFoodStock: 0,
    isStarter: true,
  },
  {
    id: 'starter-kitchen-sink',
    type: 'kitchen_sink',
    x: 660,
    y: 455,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-kitchen-counter',
    type: 'kitchen_counter',
    x: 700,
    y: 455,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  {
    id: 'starter-kitchen-stove',
    type: 'kitchen_stove',
    x: 740,
    y: 455,
    foodStock: 0,
    maxFoodStock: 0,
    rotation: 0,
    isStarter: true,
  },
  { id: 'yard-pebble-1', type: 'pebble_stone', x: 940, y: 620, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-2', type: 'pebble_stone', x: 1020, y: 620, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-3', type: 'pebble_stone', x: 1060, y: 580, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-4', type: 'pebble_stone', x: 1140, y: 500, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-5', type: 'pebble_stone', x: 1220, y: 500, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-pebble-6', type: 'pebble_stone', x: 1140, y: 420, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-1', type: 'grass_tuft', x: 940, y: 260, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-2', type: 'grass_tuft', x: 1260, y: 140, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-3', type: 'grass_tuft', x: 980, y: 460, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-4', type: 'grass_tuft', x: 1300, y: 660, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-grass-5', type: 'grass_tuft', x: 940, y: 860, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-1', type: 'wildflower', x: 980, y: 140, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-2', type: 'wildflower', x: 1260, y: 340, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-3', type: 'wildflower', x: 1060, y: 860, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-flower-4', type: 'wildflower', x: 1220, y: 860, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-bush-1', type: 'bush', x: 940, y: 140, foodStock: 0, maxFoodStock: 0 },
  { id: 'yard-bush-2', type: 'bush', x: 1300, y: 860, foodStock: 0, maxFoodStock: 0 },
];

export function isStarterFurniture(item: PlacedFurniture): boolean {
  return Boolean(item.isStarter || item.id.startsWith('starter-'));
}

export const HOUSE_TIERS: Record<HouseTier, HouseTierInfo> = {
  0: {
    tier: 0,
    name: 'Kitnet Compacta',
    shortName: 'Kitnet',
    price: 0,
    areaLabel: '2 cômodos · 260m²',
    description:
      'Ambiente único aconchegante integrando sala, cozinha e cantinho de descanso, com Banheiro privativo.',
    unlockedRooms: ['main', 'bathroom'],
  },
  1: {
    tier: 1,
    name: 'Casa 1 Quarto',
    shortName: '1 Quarto',
    price: 1400,
    areaLabel: '3 cômodos · 390m²',
    description:
      'Amplia a planta para a esquerda e constrói um Quarto Privativo separado para descanso.',
    unlockedRooms: ['main', 'bedroom1', 'bathroom'],
  },
  2: {
    tier: 2,
    name: 'Casa com Cozinha Separada',
    shortName: 'Cozinha Sep.',
    price: 3200,
    areaLabel: '4 cômodos · 590m²',
    description:
      'Expande a ala norte da casa e separa a Cozinha da Sala de Estar, além do Quarto Privativo.',
    unlockedRooms: ['main', 'kitchen', 'bedroom1', 'bathroom'],
  },
  3: {
    tier: 3,
    name: 'Casa Grande 2 Quartos',
    shortName: '2 Quartos',
    price: 6800,
    areaLabel: '5 cômodos · 655m²',
    description:
      'Planta máxima com 2 Quartos! Use o 2º Quarto como Escritório/Ateliê para bônus de foco e inspiração no PC e Cavalete.',
    unlockedRooms: ['main', 'kitchen', 'bedroom1', 'bedroom2', 'bathroom'],
  },
};

export const ROOM_LABELS_BY_TIER: Record<HouseTier, Partial<Record<HouseRoomId, string>>> = {
  0: {
    main: 'Área Principal',
    bathroom: 'Banheiro',
  },
  1: {
    main: 'Sala & Cozinha',
    bedroom1: 'Quarto Privativo',
    bathroom: 'Banheiro',
  },
  2: {
    main: 'Sala de Estar',
    kitchen: 'Cozinha',
    bedroom1: 'Quarto Privativo',
    bathroom: 'Banheiro',
  },
  3: {
    main: 'Sala de Estar',
    kitchen: 'Cozinha',
    bedroom1: 'Quarto 1',
    bedroom2: 'Quarto 2 · Ateliê',
    bathroom: 'Banheiro',
  },
};

export const HOUSE_TIER_REQUIRED_LEVEL: Record<HouseTier, 1 | 2 | 3 | 4> = {
  0: 1,
  1: 2,
  2: 3,
  3: 4,
};

export const HOUSE_TIER_BLUEPRINT_PIECES: Record<HouseTier, string[]> = {
  0: [],
  1: ['+1 Ampliação: Quarto Privativo'],
  2: ['+1 Ampliação: Cozinha Separada'],
  3: ['Quarto 2 · Ateliê/Escritório', 'Ala Oeste Ampliada', 'Ala Norte Ampliada'],
};

export function getMaxHouseTierForLevel(careerLevel: number): HouseTier {
  if (careerLevel <= 1) return 0;
  if (careerLevel === 2) return 1;
  if (careerLevel === 3) return 2;
  return 3;
}

export const FLOOR_STYLE_CATALOG: Record<FloorStyleId, FloorStyleInfo> = {
  taco: {
    id: 'taco',
    name: 'Madeira / Taco',
    price: 70,
    comfortBonus: 1,
    description: 'Tábuas quentes clássicas com veios naturais de madeira.',
    defaultColor: '#D9B689',
    swatches: ['#E5CCA8', '#D9B689', '#B98552', '#8D5B34', '#C49A6C'],
  },
  porcelanato: {
    id: 'porcelanato',
    name: 'Porcelanato / Cerâmica',
    price: 80,
    comfortBonus: 1,
    description: 'Lajotas brilhantes fáceis de limpar com rejunte suave.',
    defaultColor: '#EAE4DA',
    swatches: ['#F4EFE6', '#EAE4DA', '#D7E6EE', '#DCE5D7', '#D8D1C7'],
  },
  marmore: {
    id: 'marmore',
    name: 'Mármore',
    price: 110,
    comfortBonus: 2,
    description: 'Pedra polida elegante com veios sutis e alto conforto.',
    defaultColor: '#F3F1ED',
    swatches: ['#F8F7F4', '#E5E2DC', '#D8E3E8', '#E9DDD4', '#4B5056'],
  },
  xadrez: {
    id: 'xadrez',
    name: 'Xadrez Retrô',
    price: 75,
    comfortBonus: 1,
    description: 'Quadriculado clássico estiloso para cozinhas e salas retrô.',
    defaultColor: '#4E5D52',
    swatches: ['#3B3530', '#4E5D52', '#4F6D8A', '#9E4B3E', '#7C5E99'],
  },
  cimento: {
    id: 'cimento',
    name: 'Cimento Queimado',
    price: 60,
    comfortBonus: 1,
    description: 'Visual urbano moderno, resistente e econômico.',
    defaultColor: '#B5B2AA',
    swatches: ['#C8C5BE', '#B5B2AA', '#96938C', '#A6B0B5', '#C2B7A8'],
  },
  carpete: {
    id: 'carpete',
    name: 'Carpete',
    price: 90,
    comfortBonus: 2,
    description: 'Tecido fofinho e acolhedor para máximo conforto nos pés.',
    defaultColor: '#D8C8B4',
    swatches: ['#D8C8B4', '#C4D4C0', '#C6D4E5', '#E4C7CE', '#CFC3DF'],
  },
};

export const DEFAULT_ROOM_FLOORS: HouseFloorMap = {
  main: { style: 'taco', color: '#D9B689' },
  kitchen: { style: 'xadrez', color: '#5A7060' },
  bedroom1: { style: 'taco', color: '#E5CCA8' },
  bedroom2: { style: 'carpete', color: '#C6D4E5' },
  bathroom: { style: 'porcelanato', color: '#D7E6EE' },
};

export function getRoomComfortBonus(
  houseTier: HouseTier,
  roomFloors?: Partial<HouseFloorMap> | null
): number {
  const unlocked = HOUSE_TIERS[houseTier].unlockedRooms;
  let total = 0;
  for (const roomId of unlocked) {
    const cfg = roomFloors?.[roomId] ?? DEFAULT_ROOM_FLOORS[roomId];
    total += FLOOR_STYLE_CATALOG[cfg.style]?.comfortBonus ?? 1;
  }
  return total;
}

export function getHouseBounds(houseTier: HouseTier = 0): {
  x: number;
  y: number;
  w: number;
  h: number;
} {
  if (houseTier === 0) return { x: 360, y: 400, w: 500, h: 520 };
  if (houseTier === 1) return { x: 160, y: 360, w: 700, h: 560 };
  if (houseTier === 2) return { x: 120, y: 120, w: 740, h: 800 };
  return { x: 80, y: 80, w: 780, h: 840 };
}

export function getBedroom2Bounds(houseTier: HouseTier): {
  x: number;
  y: number;
  w: number;
  h: number;
} | null {
  if (houseTier < 3) return null;
  return { x: 350, y: 80, w: 250, h: 400 };
}

export function getHouseIndoorPots(
  houseTier: HouseTier = 0
): Array<{ id: string; x: number; y: number }> {
  const hb = getHouseBounds(houseTier);
  return [
    { id: 'indoor-pot-1', x: hb.x + 36, y: 878 },
    { id: 'indoor-pot-2', x: 574, y: 878 },
  ];
}

export function sortFurnitureLayers(items: PlacedFurniture[]): PlacedFurniture[] {
  const rugs = items.filter((item) => isRugFurniture(item.type)).sort((a, b) => a.y - b.y);
  const standing = items.filter((item) => !isRugFurniture(item.type)).sort((a, b) => a.y - b.y);
  return [...rugs, ...standing];
}

export function isPointInRoom(
  x: number,
  y: number,
  roomId: HouseRoomId,
  houseTier: HouseTier = 0
): boolean {
  const zones = getZonesForTier(houseTier);
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (z.floor === 'grass') continue;
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      return z.roomId === roomId;
    }
  }
  return false;
}

export function getZonesForTier(houseTier: HouseTier = 0): ZoneArea[] {
  const yardZone: ZoneArea = {
    id: 'yard',
    label: 'Quintal',
    floor: 'grass',
    x: 0,
    y: 0,
    w: WORLD_WIDTH,
    h: WORLD_HEIGHT,
  };
  const bathroomZone: ZoneArea = {
    id: 'bathroom',
    roomId: 'bathroom',
    label: 'Banheiro',
    floor: 'tile-bathroom',
    x: 612,
    y: 692,
    w: 248,
    h: 228,
  };

  if (houseTier === 0) {
    return [
      yardZone,
      {
        id: 'main',
        roomId: 'main',
        label: 'Área Principal',
        floor: 'wood-warm',
        x: 360,
        y: 400,
        w: 500,
        h: 520,
      },
      bathroomZone,
    ];
  }

  if (houseTier === 1) {
    return [
      yardZone,
      {
        id: 'main',
        roomId: 'main',
        label: 'Sala & Cozinha',
        floor: 'wood-warm',
        x: 160,
        y: 360,
        w: 700,
        h: 560,
      },
      {
        id: 'bedroom1',
        roomId: 'bedroom1',
        label: 'Quarto Privativo',
        floor: 'wood-cozy',
        x: 160,
        y: 360,
        w: 256,
        h: 348,
      },
      bathroomZone,
    ];
  }

  if (houseTier === 2) {
    return [
      yardZone,
      {
        id: 'main',
        roomId: 'main',
        label: 'Sala de Estar',
        floor: 'wood-warm',
        x: 120,
        y: 480,
        w: 740,
        h: 440,
      },
      {
        id: 'bedroom1',
        roomId: 'bedroom1',
        label: 'Quarto Privativo',
        floor: 'wood-cozy',
        x: 120,
        y: 120,
        w: 340,
        h: 360,
      },
      {
        id: 'kitchen',
        roomId: 'kitchen',
        label: 'Cozinha',
        floor: 'tile-kitchen',
        x: 460,
        y: 120,
        w: 400,
        h: 360,
      },
      bathroomZone,
    ];
  }

  return [
    yardZone,
    {
      id: 'main',
      roomId: 'main',
      label: 'Sala de Estar',
      floor: 'wood-warm',
      x: 80,
      y: 480,
      w: 780,
      h: 440,
    },
    {
      id: 'bedroom1',
      roomId: 'bedroom1',
      label: 'Quarto 1',
      floor: 'wood-cozy',
      x: 80,
      y: 80,
      w: 270,
      h: 400,
    },
    {
      id: 'bedroom2',
      roomId: 'bedroom2',
      label: 'Quarto 2 · Ateliê',
      floor: 'wood-cozy',
      x: 350,
      y: 80,
      w: 250,
      h: 400,
    },
    {
      id: 'kitchen',
      roomId: 'kitchen',
      label: 'Cozinha',
      floor: 'tile-kitchen',
      x: 600,
      y: 80,
      w: 260,
      h: 400,
    },
    bathroomZone,
  ];
}

const BATHROOM_WALLS: WallRect[] = [
  // Bathroom partition walls (88px doorway gap at x=682..770)
  { x: 604, y: 684, w: 16, h: 236 },
  { x: 604, y: 684, w: 78, h: 16 },
  { x: 770, y: 684, w: 90, h: 16 },
];

export function getWallsForTier(houseTier: HouseTier = 0): WallRect[] {
  if (houseTier === 0) {
    return [
      { x: 352, y: 392, w: 520, h: 20 },
      { x: 352, y: 392, w: 20, h: 540 },
      { x: 352, y: 912, w: 520, h: 20 },
      { x: 852, y: 392, w: 20, h: 128 },
      { x: 852, y: 668, w: 20, h: 264 },
      ...BATHROOM_WALLS,
    ];
  }

  if (houseTier === 1) {
    return [
      { x: 152, y: 352, w: 720, h: 20 },
      { x: 152, y: 352, w: 20, h: 580 },
      { x: 152, y: 912, w: 720, h: 20 },
      { x: 852, y: 352, w: 20, h: 168 },
      { x: 852, y: 668, w: 20, h: 264 },
      // Quarto 1 walls (doorway gap y=510..620)
      { x: 412, y: 372, w: 16, h: 138 },
      { x: 412, y: 620, w: 16, h: 100 },
      { x: 172, y: 704, w: 256, h: 16 },
      ...BATHROOM_WALLS,
    ];
  }

  if (houseTier === 2) {
    return [
      { x: 112, y: 112, w: 760, h: 20 },
      { x: 112, y: 112, w: 20, h: 820 },
      { x: 112, y: 912, w: 760, h: 20 },
      { x: 852, y: 112, w: 20, h: 408 },
      { x: 852, y: 668, w: 20, h: 264 },
      // Divider between Quarto 1 and Cozinha
      { x: 452, y: 132, w: 16, h: 348 },
      // Quarto 1 -> Sala doorway (x=220..340)
      { x: 132, y: 472, w: 88, h: 16 },
      { x: 340, y: 472, w: 128, h: 16 },
      // Cozinha -> Sala doorway (x=580..710)
      { x: 468, y: 472, w: 112, h: 16 },
      { x: 710, y: 472, w: 142, h: 16 },
      ...BATHROOM_WALLS,
    ];
  }

  return [
    { x: 72, y: 72, w: 800, h: 20 },
    { x: 72, y: 72, w: 20, h: 860 },
    { x: 72, y: 912, w: 800, h: 20 },
    { x: 852, y: 72, w: 20, h: 448 },
    { x: 852, y: 668, w: 20, h: 264 },
    // Quarto 1 / Quarto 2 divider
    { x: 342, y: 92, w: 16, h: 388 },
    // Quarto 2 / Cozinha divider
    { x: 592, y: 92, w: 16, h: 388 },
    // Quarto 1 -> Sala doorway (x=160..270)
    { x: 92, y: 472, w: 68, h: 16 },
    { x: 270, y: 472, w: 88, h: 16 },
    // Quarto 2 -> Sala doorway (x=430..530)
    { x: 358, y: 472, w: 72, h: 16 },
    { x: 530, y: 472, w: 78, h: 16 },
    // Cozinha -> Sala doorway (x=680..790)
    { x: 608, y: 472, w: 72, h: 16 },
    { x: 790, y: 472, w: 62, h: 16 },
    ...BATHROOM_WALLS,
  ];
}

export function getWindowsForTier(houseTier: HouseTier = 0): WallRect[] {
  if (houseTier === 0) {
    return [
      { x: 460, y: 394, w: 96, h: 16 },
      { x: 670, y: 394, w: 96, h: 16 },
      { x: 354, y: 600, w: 16, h: 96 },
    ];
  }
  if (houseTier === 1) {
    return [
      { x: 240, y: 354, w: 96, h: 16 },
      { x: 580, y: 354, w: 110, h: 16 },
      { x: 154, y: 600, w: 16, h: 96 },
    ];
  }
  if (houseTier === 2) {
    return [
      { x: 240, y: 114, w: 96, h: 16 },
      { x: 610, y: 114, w: 110, h: 16 },
      { x: 114, y: 670, w: 16, h: 96 },
    ];
  }
  return [
    { x: 170, y: 74, w: 96, h: 16 },
    { x: 430, y: 74, w: 96, h: 16 },
    { x: 680, y: 74, w: 96, h: 16 },
    { x: 74, y: 690, w: 16, h: 96 },
  ];
}

export function getIndoorWindowSpotsForTier(houseTier: HouseTier = 0): Vec2[] {
  if (houseTier === 0) {
    return [
      { x: 508, y: 448 },
      { x: 718, y: 448 },
      { x: 408, y: 648 },
    ];
  }
  if (houseTier === 1) {
    return [
      { x: 288, y: 408 },
      { x: 635, y: 408 },
      { x: 208, y: 752 },
    ];
  }
  if (houseTier === 2) {
    return [
      { x: 288, y: 168 },
      { x: 665, y: 168 },
      { x: 168, y: 718 },
    ];
  }
  return [
    { x: 218, y: 128 },
    { x: 478, y: 128 },
    { x: 728, y: 128 },
    { x: 128, y: 738 },
  ];
}

export function getDoorwayZonesForTier(houseTier: HouseTier = 0): WallRect[] {
  const baseZones: WallRect[] = [
    { x: 830, y: 515, w: 60, h: 160 }, // Front door
    { x: 676, y: 662, w: 100, h: 58 }, // Bathroom door
    { x: 915, y: 710, w: 350, h: 100 }, // Garden plots
    { x: 1270, y: 465, w: 105, h: 110 }, // Work gate
  ];
  if (houseTier === 1) {
    baseZones.push({ x: 392, y: 505, w: 56, h: 120 });
  } else if (houseTier === 2) {
    baseZones.push(
      { x: 215, y: 450, w: 130, h: 60 },
      { x: 575, y: 450, w: 140, h: 60 }
    );
  } else if (houseTier === 3) {
    baseZones.push(
      { x: 155, y: 450, w: 120, h: 60 },
      { x: 425, y: 450, w: 110, h: 60 },
      { x: 675, y: 450, w: 120, h: 60 }
    );
  }
  return baseZones;
}

export const ZONES: ZoneArea[] = getZonesForTier(3);
export const WALLS: WallRect[] = getWallsForTier(3);

export interface StaticObstacle {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'pond';
}

export const STATIC_OBSTACLES: StaticObstacle[] = [
  { x: 1060, y: 200, w: 165, h: 125, kind: 'pond' },
];

export function getTimeOfDayFromClock(date: Date = new Date()): TimeOfDay {
  const hour = date.getHours();
  if (hour >= 6 && hour < 17) return 'day';
  if (hour >= 17 && hour < 20) return 'dusk';
  return 'night';
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function isPointBlocked(
  x: number,
  y: number,
  padding = 18,
  houseTier: HouseTier = 0
): boolean {
  if (x < 42 + padding || x > WORLD_WIDTH - 42 - padding) return true;
  if (y < 42 + padding || y > WORLD_HEIGHT - 42 - padding) return true;

  const walls = getWallsForTier(houseTier);
  for (const wall of walls) {
    if (
      rectsOverlap(
        x - padding,
        y - padding,
        padding * 2,
        padding * 2,
        wall.x,
        wall.y,
        wall.w,
        wall.h
      )
    ) {
      return true;
    }
  }

  for (const obs of STATIC_OBSTACLES) {
    if (
      rectsOverlap(
        x - padding,
        y - padding,
        padding * 2,
        padding * 2,
        obs.x,
        obs.y,
        obs.w,
        obs.h
      )
    ) {
      return true;
    }
  }

  return false;
}

export function isInsideBathroom(x: number, y: number, radius = 16): boolean {
  return (
    x - radius >= BATHROOM_BOUNDS.x &&
    x + radius <= BATHROOM_BOUNDS.x + BATHROOM_BOUNDS.w &&
    y - radius >= BATHROOM_BOUNDS.y &&
    y + radius <= BATHROOM_BOUNDS.y + BATHROOM_BOUNDS.h
  );
}

export function isInsideHouseBounds(
  x: number,
  y: number,
  margin = 12,
  houseTier: HouseTier = 0
): boolean {
  const hb = getHouseBounds(houseTier);
  return (
    x >= hb.x + margin &&
    x <= hb.x + hb.w - margin &&
    y >= hb.y + margin &&
    y <= hb.y + hb.h - margin
  );
}

export function canPlaceFurniture(
  x: number,
  y: number,
  radius: number,
  existing: PlacedFurniture[],
  ignoreId?: string,
  furnitureType?: FurnitureType,
  houseTier: HouseTier = 0,
  rotation = 0
): boolean {
  const isRug = Boolean(furnitureType && isRugFurniture(furnitureType));
  if (isPointBlocked(x, y, isRug ? 16 : radius * 0.75, houseTier)) {
    return false;
  }

  const hb = getHouseBounds(houseTier);
  const insideInterior = isInsideHouseBounds(x, y, 8, houseTier);

  if (isRug && furnitureType) {
    const rotated = rotation === 90 || rotation === 270;
    const hw = furnitureType === 'rug_living' ? (rotated ? 75 : 110) : rotated ? 16 : 32;
    const hh = furnitureType === 'rug_living' ? (rotated ? 110 : 75) : rotated ? 32 : 16;
    if (
      !insideInterior ||
      x - hw < hb.x + 12 ||
      x + hw > hb.x + hb.w - 12 ||
      y - hh < hb.y + 12 ||
      y + hh > hb.y + hb.h - 12
    ) {
      return false;
    }
    const walls = getWallsForTier(houseTier);
    for (const wall of walls) {
      if (rectsOverlap(x - hw + 4, y - hh + 4, (hw - 4) * 2, (hh - 4) * 2, wall.x, wall.y, wall.w, wall.h)) {
        return false;
      }
    }
    for (const item of existing) {
      if (ignoreId && item.id === ignoreId) continue;
      if (!isRugFurniture(item.type)) continue;
      const itemRadius = FURNITURE_CATALOG[item.type].radius;
      const dist = Math.hypot(x - item.x, y - item.y);
      if (dist < radius + itemRadius + 6) {
        return false;
      }
    }
    return true;
  }

  if (furnitureType && isBathFurniture(furnitureType) && !isInsideBathroom(x, y, radius * 0.75)) {
    return false;
  }

  if (furnitureType && isYardOnlyFurniture(furnitureType)) {
    const insideHouseFootprint =
      x > hb.x - 14 && x < hb.x + hb.w + 14 && y > hb.y - 14 && y < hb.y + hb.h + 14;
    if (insideHouseFootprint) {
      return false;
    }
  }

  if (furnitureType && isIndoorOnlyFurniture(furnitureType)) {
    if (!insideInterior) {
      return false;
    }
  }

  const doorwayZones = getDoorwayZonesForTier(houseTier);
  for (const d of doorwayZones) {
    if (rectsOverlap(x - radius, y - radius, radius * 2, radius * 2, d.x, d.y, d.w, d.h)) {
      return false;
    }
  }

  for (const pot of getHouseIndoorPots(houseTier)) {
    if (Math.hypot(x - pot.x, y - pot.y) < radius + 32) {
      return false;
    }
  }

  const isYardNatural = Boolean(furnitureType && isNaturalYardDecor(furnitureType));
  const isModularKitchen = Boolean(furnitureType && isModularKitchenFurniture(furnitureType));
  for (const item of existing) {
    if (ignoreId && item.id === ignoreId) continue;
    // Flat floor rugs never block standing furniture above them
    if (isRugFurniture(item.type)) continue;
    const itemRadius = FURNITURE_CATALOG[item.type].radius;
    const dist = Math.hypot(x - item.x, y - item.y);
    const bothModularKitchen = isModularKitchen && isModularKitchenFurniture(item.type);
    const minSpacing =
      isYardNatural || isNaturalYardDecor(item.type) || bothModularKitchen ? 2 : 14;
    if (dist < radius + itemRadius + minSpacing) {
      return false;
    }
  }

  return true;
}

export function snapToGridCenter(x: number, y: number): Vec2 {
  const col = Math.max(1, Math.min(NAV_COLS - 2, Math.floor(x / NAV_CELL_SIZE)));
  const row = Math.max(1, Math.min(NAV_ROWS - 2, Math.floor(y / NAV_CELL_SIZE)));
  return {
    x: col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
    y: row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
  };
}

export function findFirstValidGridSpot(
  type: FurnitureType,
  existing: PlacedFurniture[],
  preferPos?: Vec2,
  houseTier: HouseTier = 0
): Vec2 {
  const radius = FURNITURE_CATALOG[type].radius;
  const bathOnly = isBathFurniture(type);
  const yardOnly = isYardOnlyFurniture(type);
  const indoorOnly = isIndoorOnlyFurniture(type);
  const kitchenBlock = isModularKitchenFurniture(type);
  const hb = getHouseBounds(houseTier);

  const defaultIndoorCenter: Vec2 = {
    x: Math.round((hb.x + hb.w * 0.42) / NAV_CELL_SIZE) * NAV_CELL_SIZE + 20,
    y: Math.round((hb.y + hb.h * 0.52) / NAV_CELL_SIZE) * NAV_CELL_SIZE + 20,
  };

  const anchor =
    bathOnly || type === 'rug_bathroom'
      ? { x: 726, y: 770 }
      : type === 'fishing_rod'
        ? { x: 1020, y: 260 }
        : type === 'basketball_hoop'
          ? { x: 1100, y: 460 }
          : yardOnly
            ? { x: 1060, y: 460 }
            : kitchenBlock
              ? houseTier >= 2
                ? { x: 660, y: 180 }
                : { x: 700, y: 455 }
              : type === 'rug_living'
                ? { x: 490, y: 740 }
                : type === 'bed_comfy' || type === 'nightstand_lamp'
                  ? houseTier >= 1
                    ? { x: hb.x + 100, y: hb.y + 100 }
                    : { x: 420, y: 460 }
                  : preferPos ?? defaultIndoorCenter;

  const candidates: Vec2[] = [];
  const startCol = bathOnly
    ? 15
    : yardOnly
      ? 22
      : Math.max(2, Math.floor((hb.x + 12) / NAV_CELL_SIZE));
  const endCol = bathOnly ? 20 : yardOnly ? 32 : 21;
  const startRow = bathOnly
    ? 17
    : yardOnly
      ? 2
      : Math.max(2, Math.floor((hb.y + 12) / NAV_CELL_SIZE));
  const endRow = 22;

  for (let row = startRow; row <= endRow; row++) {
    for (let col = startCol; col <= endCol; col++) {
      const cx = col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      const cy = row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      if (canPlaceFurniture(cx, cy, radius, existing, undefined, type, houseTier)) {
        candidates.push({ x: cx, y: cy });
      }
    }
  }

  if (candidates.length === 0 && !bathOnly && !yardOnly && !indoorOnly && !isRugFurniture(type)) {
    for (let row = 2; row <= 22; row++) {
      for (let col = 22; col <= 32; col++) {
        const cx = col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
        const cy = row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
        if (canPlaceFurniture(cx, cy, radius, existing, undefined, type, houseTier)) {
          candidates.push({ x: cx, y: cy });
        }
      }
    }
  }

  if (candidates.length === 0) {
    return snapToGridCenter(anchor.x, anchor.y);
  }

  candidates.sort(
    (a, b) =>
      Math.hypot(a.x - anchor.x, a.y - anchor.y) -
      Math.hypot(b.x - anchor.x, b.y - anchor.y)
  );
  return candidates[0];
}

export function relocateOutOfBoundsFurniture(
  items: PlacedFurniture[],
  houseTier: HouseTier
): PlacedFurniture[] {
  const placed: PlacedFurniture[] = [];
  const needsMove: PlacedFurniture[] = [];
  const indoorPots = getHouseIndoorPots(houseTier);

  for (const item of items) {
    const radius = FURNITURE_CATALOG[item.type].radius;
    const yardOnly = isYardOnlyFurniture(item.type);
    const bathOnly = isBathFurniture(item.type);
    const insideHouse = isInsideHouseBounds(item.x, item.y, 12, houseTier);
    const blocked = isPointBlocked(item.x, item.y, isRugFurniture(item.type) ? 14 : radius * 0.72, houseTier);
    const overlapsPot =
      !isRugFurniture(item.type) &&
      indoorPots.some((pot) => Math.hypot(item.x - pot.x, item.y - pot.y) < radius + 28);

    const invalidLocation =
      blocked ||
      overlapsPot ||
      (bathOnly && !isInsideBathroom(item.x, item.y, radius * 0.7)) ||
      (yardOnly && insideHouse) ||
      (!yardOnly && !bathOnly && isIndoorOnlyFurniture(item.type) && !insideHouse) ||
      (!yardOnly && item.x < 855 && !insideHouse);

    if (invalidLocation) {
      needsMove.push(item);
    } else {
      placed.push(item);
    }
  }

  for (const item of needsMove) {
    const spot = findFirstValidGridSpot(
      item.type,
      placed,
      { x: item.x, y: item.y },
      houseTier
    );
    placed.push({ ...item, x: spot.x, y: spot.y });
  }

  return placed;
}

const WALKABLE_GRID_CACHE = new Map<HouseTier, boolean[][]>();

function getWalkableGrid(houseTier: HouseTier = 0): boolean[][] {
  const cached = WALKABLE_GRID_CACHE.get(houseTier);
  if (cached) return cached;
  const grid: boolean[][] = [];
  for (let row = 0; row < NAV_ROWS; row++) {
    const rowArr: boolean[] = [];
    for (let col = 0; col < NAV_COLS; col++) {
      const cx = col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      const cy = row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2;
      rowArr.push(!isPointBlocked(cx, cy, 16, houseTier));
    }
    grid.push(rowArr);
  }
  WALKABLE_GRID_CACHE.set(houseTier, grid);
  return grid;
}

function toCell(x: number, y: number): { col: number; row: number } {
  return {
    col: Math.max(0, Math.min(NAV_COLS - 1, Math.floor(x / NAV_CELL_SIZE))),
    row: Math.max(0, Math.min(NAV_ROWS - 1, Math.floor(y / NAV_CELL_SIZE))),
  };
}

function cellCenter(col: number, row: number): Vec2 {
  return {
    x: col * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
    y: row * NAV_CELL_SIZE + NAV_CELL_SIZE / 2,
  };
}

function findNearestWalkableCell(
  col: number,
  row: number,
  grid: boolean[][]
): { col: number; row: number } {
  if (grid[row]?.[col]) return { col, row };

  const visited = new Set<string>();
  const queue: Array<{ col: number; row: number }> = [{ col, row }];
  visited.add(`${col},${row}`);

  const dirs = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1],
    [1, 1],
    [-1, 1],
    [1, -1],
    [-1, -1],
  ];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    if (grid[cur.row]?.[cur.col]) {
      return cur;
    }
    for (const [dc, dr] of dirs) {
      const nc = cur.col + dc;
      const nr = cur.row + dr;
      if (nc < 0 || nc >= NAV_COLS || nr < 0 || nr >= NAV_ROWS) continue;
      const key = `${nc},${nr}`;
      if (!visited.has(key)) {
        visited.add(key);
        queue.push({ col: nc, row: nr });
      }
    }
  }

  return { col: 13, row: 15 };
}

export function findPath(start: Vec2, goal: Vec2, houseTier: HouseTier = 0): Vec2[] {
  const grid = getWalkableGrid(houseTier);
  const rawStart = toCell(start.x, start.y);
  const rawGoal = toCell(goal.x, goal.y);

  const s = findNearestWalkableCell(rawStart.col, rawStart.row, grid);
  const g = findNearestWalkableCell(rawGoal.col, rawGoal.row, grid);

  if (s.col === g.col && s.row === g.row) {
    return [
      !isPointBlocked(goal.x, goal.y, 16, houseTier) ? goal : cellCenter(g.col, g.row),
    ];
  }

  const total = NAV_COLS * NAV_ROWS;
  const cameFrom = new Int32Array(total).fill(-1);
  const gScore = new Float32Array(total).fill(Infinity);
  const closed = new Uint8Array(total);

  const startIdx = s.row * NAV_COLS + s.col;
  const goalIdx = g.row * NAV_COLS + g.col;
  gScore[startIdx] = 0;

  const open: number[] = [startIdx];

  const dirs = [
    [1, 0, 1],
    [-1, 0, 1],
    [0, 1, 1],
    [0, -1, 1],
    [1, 1, 1.414],
    [-1, 1, 1.414],
    [1, -1, 1.414],
    [-1, -1, 1.414],
  ] as const;

  while (open.length > 0) {
    let bestPos = 0;
    let bestF = Infinity;
    for (let i = 0; i < open.length; i++) {
      const idx = open[i];
      const c = idx % NAV_COLS;
      const r = Math.floor(idx / NAV_COLS);
      const h = Math.hypot(g.col - c, g.row - r);
      const f = gScore[idx] + h;
      if (f < bestF) {
        bestF = f;
        bestPos = i;
      }
    }

    const current = open.splice(bestPos, 1)[0];
    if (current === goalIdx) {
      const cells: Vec2[] = [];
      let cur = goalIdx;
      while (cur !== -1 && cur !== startIdx) {
        const c = cur % NAV_COLS;
        const r = Math.floor(cur / NAV_COLS);
        cells.push(cellCenter(c, r));
        cur = cameFrom[cur];
      }
      cells.reverse();
      if (cells.length > 0 && !isPointBlocked(goal.x, goal.y, 16, houseTier)) {
        cells[cells.length - 1] = goal;
      }
      return cells;
    }

    closed[current] = 1;
    const cc = current % NAV_COLS;
    const cr = Math.floor(current / NAV_COLS);

    for (const [dc, dr, cost] of dirs) {
      const nc = cc + dc;
      const nr = cr + dr;
      if (nc < 0 || nc >= NAV_COLS || nr < 0 || nr >= NAV_ROWS) continue;
      if (!grid[nr][nc]) continue;
      if (dc !== 0 && dr !== 0) {
        if (!grid[cr][nc] || !grid[nr][cc]) continue;
      }

      const nIdx = nr * NAV_COLS + nc;
      if (closed[nIdx]) continue;

      const tentativeG = gScore[current] + cost;
      if (tentativeG < gScore[nIdx]) {
        cameFrom[nIdx] = current;
        gScore[nIdx] = tentativeG;
        if (!open.includes(nIdx)) {
          open.push(nIdx);
        }
      }
    }
  }

  return [cellCenter(g.col, g.row)];
}

export const INDOOR_WINDOW_SPOTS: Vec2[] = getIndoorWindowSpotsForTier(0);

export function getRandomWalkablePoint(houseTier: HouseTier = 0): Vec2 {
  for (let i = 0; i < 40; i++) {
    const x = 95 + Math.random() * (WORLD_WIDTH - 190);
    const y = 95 + Math.random() * (WORLD_HEIGHT - 190);
    if (!isPointBlocked(x, y, 22, houseTier)) {
      return { x, y };
    }
  }
  return { x: 540, y: 620 };
}

export function getRandomIndoorWalkablePoint(houseTier: HouseTier = 0): Vec2 {
  const hb = getHouseBounds(houseTier);
  for (let i = 0; i < 40; i++) {
    const x = hb.x + 28 + Math.random() * Math.max(80, hb.w - 56);
    const y = hb.y + 28 + Math.random() * Math.max(80, hb.h - 56);
    if (!isPointBlocked(x, y, 22, houseTier)) {
      return { x, y };
    }
  }
  return { x: 540, y: 620 };
}

export function getZoneNameAt(x: number, y: number, houseTier: HouseTier = 0): string {
  const zones = getZonesForTier(houseTier);
  for (let i = zones.length - 1; i >= 0; i--) {
    const z = zones[i];
    if (x >= z.x && x <= z.x + z.w && y >= z.y && y <= z.y + z.h) {
      return z.label;
    }
  }
  return 'Quintal';
}

export function isPetSeeingFurniture(
  petPos: Vec2,
  furnPos: Vec2,
  houseTier: HouseTier = 0
): boolean {
  const dist = Math.hypot(petPos.x - furnPos.x, petPos.y - furnPos.y);
  if (dist < 245) return true;
  const petZone = getZoneNameAt(petPos.x, petPos.y, houseTier);
  const furnZone = getZoneNameAt(furnPos.x, furnPos.y, houseTier);
  return petZone === furnZone && dist < 430;
}
