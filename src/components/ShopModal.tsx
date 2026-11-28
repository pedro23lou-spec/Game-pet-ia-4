import React, { useEffect, useState } from 'react';
import {
  Armchair,
  Bath,
  Bed,
  BedDouble,
  BookLock,
  BookOpen,
  Brush,
  CheckCircle2,
  CircleDot,
  Coffee,
  Coins,
  Cookie,
  Droplets,
  Fish,
  Flame,
  Flower2,
  Gamepad2,
  Glasses,
  Hammer,
  HardHat,
  Headphones,
  Home,
  LampDesk,
  Layers,
  Leaf,
  Lock,
  Monitor,
  Mountain,
  Music,
  PaintBucket,
  Refrigerator,
  ShowerHead,
  Sparkles,
  Sprout,
  Square,
  Trees,
  Trophy,
  Tv,
  Waves,
  X,
  Zap,
} from 'lucide-react';
import type {
  AccessoryStyle,
  FloorStyleId,
  FoodItemId,
  FridgeInventory,
  FurnitureType,
  HappinessRewardId,
  HouseFloorMap,
  HouseRoomId,
  HouseTier,
  IngredientId,
  PantryInventory,
  RecipeId,
  RoomFloorConfig,
  SeedType,
} from '../types/game';
import {
  ACCESSORY_SHOP_ITEMS,
  FLOOR_STYLE_CATALOG,
  FURNITURE_CATALOG,
  getFurnitureSellPrice,
  getMaxHouseTierForLevel,
  getRoomComfortBonus,
  HOUSE_TIER_BLUEPRINT_PIECES,
  HOUSE_TIER_REQUIRED_LEVEL,
  HOUSE_TIERS,
  ROOM_LABELS_BY_TIER,
  SEED_CATALOG,
} from '../world/mapData';
import {
  FISHING_KIT_PRICE,
  FOOD_ITEMS,
  GARDENING_KIT_PRICE,
  getCurrentMealPeriod,
  getMealPeriodLabel,
  HAPPINESS_REWARDS,
} from '../services/lifeSystems';
import { INGREDIENT_ITEMS, RECIPE_ITEMS } from '../services/skillsAndCrafting';

export type ShopTab =
  | 'food'
  | 'recipes'
  | 'garden_fishing'
  | 'house_reform'
  | 'minigames'
  | 'furniture'
  | 'bathroom'
  | 'garden'
  | 'accessories'
  | 'special'
  | 'happiness';

type MainShopCategory = 'food' | 'recipes' | 'garden_fishing' | 'house_reform';
type ReformSubTab =
  | 'expansion'
  | 'floors'
  | 'furniture'
  | 'bathroom'
  | 'minigames'
  | 'accessories'
  | 'special'
  | 'happiness';

interface ShopModalProps {
  isOpen: boolean;
  initialTab?: ShopTab;
  onClose: () => void;
  coins: number;
  careerLevel: number;
  houseTier: HouseTier;
  roomFloors: HouseFloorMap;
  hasFridge: boolean;
  fridgeInventory: FridgeInventory;
  hasGardeningKit: boolean;
  hasFishingKit: boolean;
  starterSeeds: { carrot: number; tomato: number };
  pantry: PantryInventory;
  knownRecipes: RecipeId[];
  cookingLevel: 1 | 2 | 3 | 4 | 5;
  happinessPoints: number;
  unlockedHappinessRewards: HappinessRewardId[];
  unlockedAccessories: AccessoryStyle[];
  equippedAccessory: AccessoryStyle;
  socialBattery: number;
  socialBatteryMax: number;
  espressoCooldownEndTime: number;
  onBuyFurniture: (type: FurnitureType) => void;
  onBuyFoodItem: (foodId: FoodItemId) => void;
  onBuyIngredient: (ingredientId: IngredientId) => void;
  onBuyRecipeBook: (recipeId: RecipeId) => void;
  onBuyTreat: () => void;
  onBuySeed: (seed: SeedType) => void;
  onBuyGardeningKit: () => void;
  onBuyFishingKit: () => void;
  onPlantStarterSeed: (seed: 'carrot' | 'tomato') => void;
  onBuyAccessory: (acc: Exclude<AccessoryStyle, 'none'>) => void;
  onEquipAccessory: (acc: AccessoryStyle) => void;
  onBuyEspresso: () => void;
  onRedeemHappinessReward: (id: HappinessRewardId) => void;
  onUpgradeHouse: (targetTier: HouseTier) => void;
  onApplyRoomFloor: (roomId: HouseRoomId, config: RoomFloorConfig, cost: number) => void;
  onEnterArrangeMode?: () => void;
}

const MINIGAMES_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'ball', Icon: CircleDot },
  { type: 'basketball_hoop', Icon: Trophy },
  { type: 'arcade_cabinet', Icon: Gamepad2 },
  { type: 'acoustic_guitar', Icon: Music },
];

const HOUSE_FURNITURE_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'mat', Icon: Bed },
  { type: 'fridge', Icon: Refrigerator },
  { type: 'kitchen_sink', Icon: Droplets },
  { type: 'kitchen_counter', Icon: Square },
  { type: 'kitchen_stove', Icon: Flame },
  { type: 'kitchen_stove_inox', Icon: Flame },
  { type: 'computer', Icon: Monitor },
  { type: 'tv', Icon: Tv },
  { type: 'diary', Icon: BookLock },
  { type: 'sofa', Icon: Armchair },
  { type: 'table', Icon: Coffee },
  { type: 'rug_living', Icon: Layers },
  { type: 'bookshelf', Icon: BookOpen },
  { type: 'bed', Icon: BedDouble },
  { type: 'bed_comfy', Icon: BedDouble },
  { type: 'nightstand_lamp', Icon: LampDesk },
  { type: 'easel', Icon: Brush },
];

const BATHROOM_FURNITURE_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'shower_basic', Icon: Droplets },
  { type: 'shower_electric', Icon: ShowerHead },
  { type: 'bathtub', Icon: Bath },
  { type: 'ofuro', Icon: Waves },
  { type: 'rug_bathroom', Icon: Layers },
];

const YARD_DECOR_FOR_SALE: Array<{
  type: FurnitureType;
  Icon: React.FC<{ className?: string }>;
}> = [
  { type: 'grass_tuft', Icon: Leaf },
  { type: 'pebble_stone', Icon: Mountain },
  { type: 'wildflower', Icon: Flower2 },
  { type: 'bush', Icon: Trees },
];

const FLOOR_STYLE_ORDER: FloorStyleId[] = [
  'taco',
  'porcelanato',
  'marmore',
  'xadrez',
  'cimento',
  'carpete',
];

function resolveInitialNavigation(tab?: ShopTab): {
  category: MainShopCategory;
  subTab: ReformSubTab;
} {
  switch (tab) {
    case 'recipes':
      return { category: 'recipes', subTab: 'expansion' };
    case 'garden':
    case 'garden_fishing':
      return { category: 'garden_fishing', subTab: 'expansion' };
    case 'house_reform':
      return { category: 'house_reform', subTab: 'expansion' };
    case 'furniture':
      return { category: 'house_reform', subTab: 'furniture' };
    case 'bathroom':
      return { category: 'house_reform', subTab: 'bathroom' };
    case 'minigames':
      return { category: 'house_reform', subTab: 'minigames' };
    case 'accessories':
      return { category: 'house_reform', subTab: 'accessories' };
    case 'special':
      return { category: 'house_reform', subTab: 'special' };
    case 'happiness':
      return { category: 'house_reform', subTab: 'happiness' };
    case 'food':
    default:
      return { category: 'food', subTab: 'expansion' };
  }
}

function format24hCooldown(remainingMs: number): string {
  const totalMin = Math.max(1, Math.ceil(remainingMs / 60000));
  const hours = Math.floor(totalMin / 60);
  const mins = totalMin % 60;
  if (hours <= 0) return `${mins}min`;
  return `${hours}h ${mins.toString().padStart(2, '0')}min`;
}

function getFloorPreviewStyle(style: FloorStyleId, color: string): React.CSSProperties {
  if (style === 'taco') {
    return {
      backgroundColor: color,
      backgroundImage:
        'repeating-linear-gradient(0deg, rgba(60,34,14,0.14) 0px, rgba(60,34,14,0.14) 1px, transparent 1px, transparent 10px), repeating-linear-gradient(90deg, rgba(60,34,14,0.09) 0px, rgba(60,34,14,0.09) 1px, transparent 1px, transparent 22px)',
    };
  }
  if (style === 'porcelanato') {
    return {
      backgroundColor: color,
      backgroundImage:
        'linear-gradient(to right, rgba(90,82,72,0.16) 1px, transparent 1px), linear-gradient(to bottom, rgba(90,82,72,0.16) 1px, transparent 1px)',
      backgroundSize: '18px 18px',
    };
  }
  if (style === 'marmore') {
    return {
      backgroundColor: color,
      backgroundImage:
        'linear-gradient(125deg, transparent 36%, rgba(120,115,108,0.18) 42%, transparent 48%), linear-gradient(35deg, transparent 60%, rgba(255,255,255,0.4) 68%, transparent 74%)',
    };
  }
  if (style === 'xadrez') {
    return {
      backgroundColor: '#FAF5EC',
      backgroundImage: `linear-gradient(45deg, ${color} 25%, transparent 25%), linear-gradient(-45deg, ${color} 25%, transparent 25%), linear-gradient(45deg, transparent 75%, ${color} 75%), linear-gradient(-45deg, transparent 75%, ${color} 75%)`,
      backgroundSize: '18px 18px',
      backgroundPosition: '0 0, 0 9px, 9px -9px, -9px 0px',
    };
  }
  if (style === 'cimento') {
    return {
      backgroundColor: color,
      backgroundImage:
        'radial-gradient(circle at 24% 30%, rgba(255,255,255,0.22), transparent 52%), radial-gradient(circle at 75% 70%, rgba(45,42,38,0.14), transparent 50%)',
    };
  }
  // carpete
  return {
    backgroundColor: color,
    backgroundImage:
      'radial-gradient(rgba(255,255,255,0.28) 1px, transparent 1px), radial-gradient(rgba(40,32,24,0.09) 1px, transparent 1px)',
    backgroundSize: '8px 8px',
    backgroundPosition: '0 0, 4px 4px',
  };
}

export const ShopModal: React.FC<ShopModalProps> = ({
  isOpen,
  initialTab,
  onClose,
  coins,
  careerLevel,
  houseTier,
  roomFloors,
  hasFridge,
  fridgeInventory,
  hasGardeningKit,
  hasFishingKit,
  starterSeeds,
  pantry,
  knownRecipes,
  cookingLevel,
  happinessPoints,
  unlockedHappinessRewards,
  unlockedAccessories,
  equippedAccessory,
  socialBattery,
  socialBatteryMax,
  espressoCooldownEndTime,
  onBuyFurniture,
  onBuyFoodItem,
  onBuyIngredient,
  onBuyRecipeBook,
  onBuyTreat,
  onBuySeed,
  onBuyGardeningKit,
  onBuyFishingKit,
  onPlantStarterSeed,
  onBuyAccessory,
  onEquipAccessory,
  onBuyEspresso,
  onUpgradeHouse,
  onApplyRoomFloor,
  onEnterArrangeMode,
}) => {
  const [category, setCategory] = useState<MainShopCategory>('food');
  const [reformSubTab, setReformSubTab] = useState<ReformSubTab>('expansion');
  const [selectedRoomId, setSelectedRoomId] = useState<HouseRoomId>('main');
  const [draftStyle, setDraftStyle] = useState<FloorStyleId>(roomFloors.main.style);
  const [draftColor, setDraftColor] = useState<string>(roomFloors.main.color);
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    if (isOpen) {
      const resolved = resolveInitialNavigation(initialTab);
      setCategory(resolved.category);
      setReformSubTab(resolved.subTab);
    }
  }, [isOpen, initialTab]);

  useEffect(() => {
    if (!isOpen) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [isOpen]);

  // Keep selected room valid when house tier changes
  useEffect(() => {
    const unlocked = HOUSE_TIERS[houseTier].unlockedRooms;
    const validRoom = unlocked.includes(selectedRoomId) ? selectedRoomId : 'main';
    if (validRoom !== selectedRoomId) {
      setSelectedRoomId(validRoom);
    }
  }, [houseTier, selectedRoomId]);

  // Sync draft floor style/color when picking a room or after applying
  useEffect(() => {
    const cfg = roomFloors[selectedRoomId];
    if (cfg) {
      setDraftStyle(cfg.style);
      setDraftColor(cfg.color);
    }
  }, [selectedRoomId, roomFloors]);

  if (!isOpen) return null;

  const espressoRemainingMs = Math.max(0, espressoCooldownEndTime - nowMs);
  const espressoOnCooldown = espressoRemainingMs > 0;
  const batteryFull = socialBattery >= socialBatteryMax;
  const currentPeriod = getCurrentMealPeriod(new Date(nowMs));
  const periodLabel = getMealPeriodLabel(currentPeriod);
  const unlockedRooms = HOUSE_TIERS[houseTier].unlockedRooms;
  const roomLabels = ROOM_LABELS_BY_TIER[houseTier];
  const totalComfort = getRoomComfortBonus(houseTier, roomFloors);
  const selectedFloorInfo = FLOOR_STYLE_CATALOG[draftStyle];
  const currentAppliedFloor = roomFloors[selectedRoomId];
  const floorUnchanged =
    currentAppliedFloor?.style === draftStyle &&
    currentAppliedFloor?.color.toLowerCase() === draftColor.toLowerCase();

  const renderFurnitureGrid = (
    items: Array<{ type: FurnitureType; Icon: React.FC<{ className?: string }> }>
  ) => (
    <div className="grid grid-cols-2 gap-2.5">
      {items.map(({ type, Icon }) => {
        const info = FURNITURE_CATALOG[type];
        const canAfford = coins >= info.price;
        const sellValue = getFurnitureSellPrice(type);
        return (
          <div
            key={type}
            className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2.5"
          >
            <div className="space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#F3ECE1] text-[#2B2520] flex items-center justify-center shrink-0">
                  <Icon className="w-4 h-4" />
                </div>
                <span className="text-[10px] text-[#8A7C6E] font-medium tabular-nums">
                  Revenda +{sellValue}
                </span>
              </div>
              <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                {info.name}
              </h3>
              <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                {info.description}
              </p>
            </div>

            <div className="flex items-center justify-between gap-1.5 pt-2 border-t border-[#F0E9DE]">
              <span className="text-xs font-bold text-amber-800 tabular-nums">
                {info.price}🪙
              </span>
              <button
                type="button"
                disabled={!canAfford}
                onClick={() => onBuyFurniture(type)}
                className="px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                Comprar
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center p-2.5 sm:p-5 bg-[#1B1612]/65 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Loja da Vizinhança"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl max-h-[88dvh] bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Compact Single-Line Header */}
        <div className="px-4 py-3 border-b border-[#E5DDD0] flex items-center justify-between gap-2 bg-[#F5EFE6] shrink-0">
          <h2 className="font-display font-bold text-base sm:text-lg text-[#2B2520] truncate">
            Loja da Vizinhança
          </h2>
          <div className="flex items-center gap-2 shrink-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-100/90 border border-amber-300/80 text-xs font-bold text-amber-950 tabular-nums">
              <Coins className="w-3.5 h-3.5 text-amber-600" />
              {coins}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar loja"
              className="p-1.5 rounded-xl text-[#6C6054] hover:text-[#2B2520] hover:bg-[#E5DDD0]/70 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* 4 Main Categories in Compact 2-Column Grid */}
        <div className="px-4 py-2.5 border-b border-[#E5DDD0] bg-[#FAF7F2] shrink-0">
          <div className="grid grid-cols-2 gap-2">
            {(
              [
                { id: 'food', label: '🍎 Comidas Prontas' },
                { id: 'recipes', label: '📖 Receitas, Livros & Ingredientes' },
                { id: 'garden_fishing', label: '🌱 Jardinagem & Pesca' },
                { id: 'house_reform', label: '🏠 Móveis & Reformas' },
              ] as const
            ).map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={`px-2.5 py-2 rounded-xl text-[11px] sm:text-xs font-bold text-left transition-colors cursor-pointer leading-tight ${
                  category === cat.id
                    ? 'bg-[#2B2520] text-[#FAF7F2] shadow-xs'
                    : 'bg-[#EFE8DC] text-[#4F443A] hover:bg-[#E5DDD0] hover:text-[#2B2520]'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Store Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-4 space-y-4">
          {/* 1. COMIDAS PRONTAS */}
          {category === 'food' && (
            <div className="space-y-3">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036] flex items-center justify-between gap-2 flex-wrap">
                <span>
                  Horário: <strong>{periodLabel}</strong> (bônus na Geladeira)
                </span>
                {!hasFridge && (
                  <span className="text-rose-700 font-bold">Compre uma Geladeira!</span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {FOOD_ITEMS.filter((item) => !item.isFishingDrop).map((item) => {
                  const canAfford = coins >= item.price;
                  const isIdeal = item.period === currentPeriod;
                  const owned = fridgeInventory[item.id] || 0;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                        isIdeal
                          ? 'bg-amber-50/55 border-amber-300'
                          : 'bg-white border-[#E5DDD0]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xl leading-none" aria-hidden="true">
                            {item.emoji}
                          </span>
                          <span className="text-[10px] font-bold text-[#7A6E61] tabular-nums">
                            Est: x{owned}
                          </span>
                        </div>
                        <div className="flex items-center gap-1 flex-wrap">
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {item.name}
                          </h3>
                          {isIdeal && (
                            <span className="px-1.5 py-0.5 rounded bg-amber-500 text-white text-[9px] font-bold">
                              Ideal
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                          +{item.baseHunger} Fome · {item.bonusLabel}
                        </p>
                      </div>
                      <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                        <span className="text-xs font-bold text-amber-800 tabular-nums">
                          {item.price}🪙
                        </span>
                        <button
                          type="button"
                          disabled={!canAfford || !hasFridge}
                          onClick={() => onBuyFoodItem(item.id)}
                          className="px-2.5 py-1.5 rounded-xl bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                        >
                          {hasFridge ? 'Guardar' : 'Sem Gelad.'}
                        </button>
                      </div>
                    </div>
                  );
                })}

                <div className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2">
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-amber-50 text-amber-700 flex items-center justify-center">
                      <Cookie className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                      Petisco Saudável
                    </h3>
                    <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                      Na hora: +25 Fome, +10 Saúde e +4 Afinidade!
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                    <span className="text-xs font-bold text-amber-800 tabular-nums">10🪙</span>
                    <button
                      type="button"
                      disabled={coins < 10}
                      onClick={onBuyTreat}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                    >
                      Dar Agora
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 2. RECEITAS, LIVROS & INGREDIENTES */}
          {category === 'recipes' && (
            <div className="space-y-4">
              <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-xl px-3 py-2 text-[11px] text-[#4A4036] flex items-center justify-between gap-2 flex-wrap">
                <span>Ingredientes vão para a despensa e receitas para o Fogão.</span>
                <span className="px-2 py-0.5 rounded-md bg-orange-100 text-orange-900 font-bold tabular-nums">
                  Culinária Nv. {cookingLevel}
                </span>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  Ingredientes Básicos
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {INGREDIENT_ITEMS.filter((ing) => ing.shopBuyable).map((ing) => {
                    const count = pantry[ing.id] || 0;
                    const canAfford = coins >= ing.price;
                    return (
                      <div
                        key={ing.id}
                        className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xl leading-none" aria-hidden="true">
                              {ing.emoji}
                            </span>
                            <span className="text-[10px] font-bold text-[#7A6E61] tabular-nums">
                              Despensa: x{count}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {ing.name}
                          </h4>
                          <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                            {ing.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                          <span className="text-xs font-bold text-amber-800 tabular-nums">
                            {ing.price}🪙
                          </span>
                          <button
                            type="button"
                            disabled={!canAfford}
                            onClick={() => onBuyIngredient(ing.id)}
                            className="px-2.5 py-1.5 rounded-xl bg-emerald-700 text-white text-[11px] font-bold hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                          >
                            Comprar +1
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  <div className="bg-[#FAF5EB] border border-dashed border-[#D6CBB8] rounded-2xl p-3 flex flex-col justify-center gap-1 text-[11px] text-[#5C5044]">
                    <p className="font-display font-bold text-xs text-[#2B2520]">
                      🥕 Horta & 🐟 Lago
                    </p>
                    <p className="leading-snug">
                      Legumes (<strong>x{pantry.garden_veggie}</strong>) vêm da horta e Peixes vêm
                      da pesca!
                    </p>
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  📖 Livros de Receitas
                </h3>
                <div className="grid grid-cols-2 gap-2.5">
                  {RECIPE_ITEMS.filter((r) => !r.knownByDefault).map((recipe) => {
                    const owned = knownRecipes.includes(recipe.id);
                    const canAfford = coins >= recipe.bookPrice;
                    const levelMet = cookingLevel >= recipe.requiredCookingLevel;
                    return (
                      <div
                        key={recipe.id}
                        className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                          owned
                            ? 'bg-emerald-50/55 border-emerald-200'
                            : 'bg-white border-[#E5DDD0]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-xl leading-none" aria-hidden="true">
                              {recipe.emoji}
                            </span>
                            <span
                              className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                                levelMet
                                  ? 'bg-emerald-100 text-emerald-900'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              Nv.{recipe.requiredCookingLevel}
                            </span>
                          </div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {recipe.bookTitle}
                          </h4>
                          <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                            {recipe.rewardSummary} · {recipe.ingredientsSummary}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                          <span className="text-xs font-bold text-amber-800 tabular-nums">
                            {recipe.bookPrice}🪙
                          </span>
                          {owned ? (
                            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                              <CheckCircle2 className="w-3 h-3" />
                              Aprendida
                            </span>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyRecipeBook(recipe.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                            >
                              Comprar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* 3. JARDINAGEM & PESCA */}
          {category === 'garden_fishing' && (
            <div className="space-y-4">
              {/* Kits 2-col */}
              <div className="grid grid-cols-2 gap-2.5">
                <div
                  className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                    hasGardeningKit
                      ? 'bg-emerald-50/65 border-emerald-300'
                      : 'bg-lime-50/75 border-lime-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-lime-100 text-lime-800 flex items-center justify-center">
                      <Sprout className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                      🌱 Kit de Jardinagem
                    </h3>
                    <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                      Libera os canteiros + 2 Cenouras e 1 Tomate grátis!
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-lime-200/70">
                    <span className="text-xs font-bold text-amber-800 tabular-nums">
                      {GARDENING_KIT_PRICE}🪙
                    </span>
                    {hasGardeningKit ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Adquirido
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < GARDENING_KIT_PRICE}
                        onClick={onBuyGardeningKit}
                        className="px-2.5 py-1.5 rounded-xl bg-lime-700 text-white text-[11px] font-bold hover:bg-lime-800 disabled:opacity-45 cursor-pointer"
                      >
                        Comprar
                      </button>
                    )}
                  </div>
                </div>

                <div
                  className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                    hasFishingKit
                      ? 'bg-emerald-50/65 border-emerald-300'
                      : 'bg-sky-50/75 border-sky-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="w-8 h-8 rounded-xl bg-sky-100 text-sky-800 flex items-center justify-center">
                      <Fish className="w-4 h-4" />
                    </div>
                    <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                      🎣 Kit de Pesca
                    </h3>
                    <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                      Vara e iscas p/ pescar no lago do quintal e parque!
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-1 pt-2 border-t border-sky-200/70">
                    <span className="text-xs font-bold text-amber-800 tabular-nums">
                      {FISHING_KIT_PRICE}🪙
                    </span>
                    {hasFishingKit ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                        <CheckCircle2 className="w-3 h-3" />
                        Adquirido
                      </span>
                    ) : (
                      <button
                        type="button"
                        disabled={coins < FISHING_KIT_PRICE}
                        onClick={onBuyFishingKit}
                        className="px-2.5 py-1.5 rounded-xl bg-sky-700 text-white text-[11px] font-bold hover:bg-sky-800 disabled:opacity-45 cursor-pointer"
                      >
                        Comprar
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {hasGardeningKit && (starterSeeds.carrot > 0 || starterSeeds.tomato > 0) && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-2 flex flex-wrap items-center gap-2">
                  <span className="text-[11px] font-bold text-emerald-900">
                    Sementes do Kit:
                  </span>
                  {starterSeeds.carrot > 0 && (
                    <button
                      type="button"
                      onClick={() => onPlantStarterSeed('carrot')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-semibold hover:bg-emerald-800 cursor-pointer tabular-nums"
                    >
                      🥕 Plantar Cenoura (x{starterSeeds.carrot})
                    </button>
                  )}
                  {starterSeeds.tomato > 0 && (
                    <button
                      type="button"
                      onClick={() => onPlantStarterSeed('tomato')}
                      className="px-2.5 py-1 rounded-lg bg-emerald-700 text-white text-[11px] font-semibold hover:bg-emerald-800 cursor-pointer tabular-nums"
                    >
                      🍅 Plantar Tomate (x{starterSeeds.tomato})
                    </button>
                  )}
                </div>
              )}

              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054]">
                    Sementes para Horta
                  </h3>
                  {!hasGardeningKit && (
                    <span className="text-[10.5px] font-semibold text-amber-800">
                      🔒 Requer Kit de Jardinagem
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-2.5">
                  {(['carrot', 'tomato', 'sunflower', 'golden'] as const).map((seedKey) => {
                    const info = SEED_CATALOG[seedKey];
                    const canAfford = coins >= info.price;
                    const isGolden = seedKey === 'golden';
                    return (
                      <div
                        key={seedKey}
                        className={`bg-white border rounded-2xl p-3 flex flex-col justify-between gap-2 ${
                          !hasGardeningKit
                            ? 'opacity-70 border-[#E5DDD0]'
                            : isGolden
                              ? 'border-amber-300 bg-amber-50/35'
                              : 'border-[#E5DDD0]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div
                            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
                              isGolden
                                ? 'bg-amber-100 text-amber-700'
                                : 'bg-lime-50 text-lime-700'
                            }`}
                          >
                            {isGolden ? (
                              <Sparkles className="w-4 h-4" />
                            ) : (
                              <Sprout className="w-4 h-4" />
                            )}
                          </div>
                          <h4 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {info.name}
                          </h4>
                          <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                            {info.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                          <span className="text-xs font-bold text-amber-800 tabular-nums">
                            {info.price}🪙
                          </span>
                          <button
                            type="button"
                            disabled={!canAfford || !hasGardeningKit}
                            onClick={() => onBuySeed(seedKey)}
                            className={`px-2.5 py-1.5 rounded-xl text-white text-[11px] font-bold disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer ${
                              isGolden
                                ? 'bg-amber-600 hover:bg-amber-700'
                                : 'bg-lime-700 hover:bg-lime-800'
                            }`}
                          >
                            {hasGardeningKit ? 'Plantar' : 'Bloqueado'}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div>
                <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-2">
                  Equipamento de Pesca &amp; Quintal
                </h3>
                {renderFurnitureGrid([
                  { type: 'fishing_rod', Icon: Fish },
                  ...YARD_DECOR_FOR_SALE,
                ])}
              </div>
            </div>
          )}

          {/* 4. MÓVEIS & REFORMAS */}
          {category === 'house_reform' && (
            <div className="space-y-3.5">
              {/* Sub-navigation inside Móveis & Reformas */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {(
                  [
                    { id: 'expansion', label: '📐 Ampliação' },
                    { id: 'floors', label: '🎨 Pisos' },
                    { id: 'furniture', label: '🛋️ Móveis' },
                    { id: 'bathroom', label: '🛁 Banheiro' },
                    { id: 'minigames', label: '🎮 Lazer' },
                    { id: 'accessories', label: '🎀 Acessórios' },
                    { id: 'special', label: '✨ Especiais' },
                    { id: 'happiness', label: '⭐ Felicidade' },
                  ] as const
                ).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setReformSubTab(sub.id)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                      reformSubTab === sub.id
                        ? 'bg-amber-600 text-white shadow-xs'
                        : 'bg-[#EFE8DC] text-[#5C5044] hover:text-[#2B2520]'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {/* 4A. EXPANSÃO PROGRESSIVA DA PLANTA DA CASA */}
              {reformSubTab === 'expansion' && (
                <div className="space-y-3">
                  <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-2xl p-3 flex items-center justify-between gap-2 flex-wrap">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <Home className="w-4 h-4 text-amber-800 shrink-0" />
                        <div className="text-xs text-[#2B2520]">
                          Planta atual: <strong>{HOUSE_TIERS[houseTier].name}</strong>{' '}
                          <span className="text-[#6C6054]">({HOUSE_TIERS[houseTier].areaLabel})</span>
                        </div>
                      </div>
                      <p className="text-[11px] text-[#6C6054]">
                        Carreira <strong>Nível {careerLevel}</strong> · Liberação da planta: Nv.1 Kitnet · Nv.2 +1 · Nv.3 +1 · Nv.4+ 3 finais (completa).
                      </p>
                    </div>
                    {onEnterArrangeMode && (
                      <button
                        type="button"
                        onClick={onEnterArrangeMode}
                        className="px-2.5 py-1 rounded-lg bg-[#2B2520] text-[#FAF7F2] text-[11px] font-semibold hover:bg-[#3E352D] cursor-pointer"
                      >
                        🛠️ Organizar Móveis
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {([0, 1, 2, 3] as HouseTier[]).map((tier) => {
                      const info = HOUSE_TIERS[tier];
                      const reqLevel = HOUSE_TIER_REQUIRED_LEVEL[tier];
                      const maxTierAllowed = getMaxHouseTierForLevel(careerLevel);
                      const levelMet = careerLevel >= reqLevel && tier <= maxTierAllowed;
                      const blueprintPieces = HOUSE_TIER_BLUEPRINT_PIECES[tier];
                      const isCurrent = houseTier === tier;
                      const isBuilt = houseTier >= tier;
                      const isNext = tier === houseTier + 1;
                      const canAfford = coins >= info.price;

                      return (
                        <div
                          key={tier}
                          className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-2.5 ${
                            isCurrent
                              ? 'bg-emerald-50/75 border-emerald-400'
                              : isBuilt
                                ? 'bg-[#F8F4EC] border-[#DFD5C5]'
                                : isNext && levelMet
                                  ? 'bg-white border-amber-300 shadow-xs'
                                  : 'bg-white/75 border-[#E5DDD0] opacity-85'
                          }`}
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A6E61]">
                                {info.areaLabel}
                              </span>
                              <div className="flex items-center gap-1">
                                <span
                                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                                    levelMet
                                      ? 'bg-amber-100 text-amber-900'
                                      : 'bg-stone-200 text-stone-700'
                                  }`}
                                >
                                  Nv. {reqLevel}+
                                </span>
                                {isCurrent ? (
                                  <span className="px-2 py-0.5 rounded-md bg-emerald-700 text-white text-[10px] font-bold">
                                    Atual ✓
                                  </span>
                                ) : isBuilt ? (
                                  <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 text-[10px] font-bold">
                                    Construída ✓
                                  </span>
                                ) : null}
                              </div>
                            </div>

                            <h3 className="font-display font-bold text-sm text-[#2B2520]">
                              {info.name}
                            </h3>
                            <p className="text-[11px] text-[#6C6054] leading-snug">
                              {info.description}
                            </p>

                            {blueprintPieces.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-0.5">
                                {blueprintPieces.map((piece) => (
                                  <span
                                    key={piece}
                                    className="px-1.5 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-amber-900 text-[10px] font-semibold"
                                  >
                                    {piece}
                                  </span>
                                ))}
                              </div>
                            )}

                            <div className="flex flex-wrap gap-1 pt-0.5">
                              {info.unlockedRooms.map((rId) => (
                                <span
                                  key={rId}
                                  className="px-1.5 py-0.5 rounded-md bg-[#EFE8DC] text-[#4A4036] text-[10px] font-semibold"
                                >
                                  {ROOM_LABELS_BY_TIER[tier][rId]}
                                </span>
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#EAE2D6]">
                            <span className="text-xs font-bold text-amber-800 tabular-nums">
                              {info.price === 0 ? 'Inicial (Grátis)' : `${info.price.toLocaleString('pt-BR')}🪙`}
                            </span>
                            {isBuilt ? (
                              <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-800">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                Liberada
                              </span>
                            ) : !levelMet ? (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#7A6E61]">
                                <Lock className="w-3 h-3" />
                                Requer Nível {reqLevel}
                              </span>
                            ) : isNext ? (
                              <button
                                type="button"
                                disabled={!canAfford}
                                onClick={() => onUpgradeHouse(tier)}
                                className="px-3 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer"
                              >
                                <span className="inline-flex items-center gap-1">
                                  <Hammer className="w-3 h-3" />
                                  Ampliar
                                </span>
                              </button>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#7A6E61]">
                                <Lock className="w-3 h-3" />
                                Etapa anterior
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* 4B. REFORMA DE PISOS POR CÔMODO COM PALETA DE CORES */}
              {reformSubTab === 'floors' && (
                <div className="space-y-3">
                  <div className="bg-[#F3ECE1] border border-[#E5DDD0] rounded-2xl p-3 flex items-center justify-between gap-2 flex-wrap">
                    <div className="text-xs text-[#2B2520]">
                      🛋️ Conforto da Casa:{' '}
                      <strong className="text-emerald-800">+{totalComfort}</strong>{' '}
                      <span className="text-[#6C6054]">(melhora sono &amp; lazer)</span>
                    </div>
                    {onEnterArrangeMode && (
                      <button
                        type="button"
                        onClick={onEnterArrangeMode}
                        className="px-2.5 py-1 rounded-lg bg-[#2B2520] text-[#FAF7F2] text-[11px] font-semibold hover:bg-[#3E352D] cursor-pointer"
                      >
                        🛠️ Organizar Móveis
                      </button>
                    )}
                  </div>

                  {/* Built Rooms Selector */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-1.5">
                      1. Escolha o Cômodo Construído
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {unlockedRooms.map((rId) => {
                        const active = selectedRoomId === rId;
                        const applied = roomFloors[rId];
                        return (
                          <button
                            key={rId}
                            type="button"
                            onClick={() => setSelectedRoomId(rId)}
                            className={`px-2.5 py-1.5 rounded-xl text-[11px] font-bold flex items-center gap-1.5 transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#2B2520] text-[#FAF7F2]'
                                : 'bg-white border border-[#E5DDD0] text-[#4A4036] hover:bg-[#F3ECE1]'
                            }`}
                          >
                            <span
                              className="w-3 h-3 rounded-sm border border-black/20 shrink-0"
                              style={{ backgroundColor: applied?.color ?? '#D9B689' }}
                            />
                            <span>{roomLabels[rId]}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 6 Floor Materials in 2-col compact grid */}
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#6C6054] mb-1.5">
                      2. Material do Piso (60–110🪙)
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      {FLOOR_STYLE_ORDER.map((styleId) => {
                        const info = FLOOR_STYLE_CATALOG[styleId];
                        const isSelected = draftStyle === styleId;
                        return (
                          <button
                            key={styleId}
                            type="button"
                            onClick={() => {
                              setDraftStyle(styleId);
                              setDraftColor(info.defaultColor);
                            }}
                            className={`rounded-2xl p-2.5 border text-left transition-all cursor-pointer flex items-center gap-2.5 ${
                              isSelected
                                ? 'bg-amber-50 border-amber-500 ring-1 ring-amber-400'
                                : 'bg-white border-[#E5DDD0] hover:bg-[#FAF5EB]'
                            }`}
                          >
                            <div
                              className="w-9 h-9 rounded-xl border border-black/15 shrink-0"
                              style={getFloorPreviewStyle(
                                styleId,
                                isSelected ? draftColor : info.defaultColor
                              )}
                            />
                            <div className="min-w-0">
                              <p className="font-display font-bold text-xs text-[#2B2520] truncate">
                                {info.name}
                              </p>
                              <p className="text-[10.5px] text-amber-800 font-bold tabular-nums">
                                {info.price}🪙 · +{info.comfortBonus} Conforto
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Color Palette + Live Preview + Apply */}
                  <div className="bg-white border border-[#E5DDD0] rounded-2xl p-3 space-y-2.5">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span className="text-[11px] font-bold text-[#2B2520] flex items-center gap-1.5">
                        <PaintBucket className="w-3.5 h-3.5 text-amber-700" />
                        3. Cor &amp; Prévia em Tempo Real
                      </span>
                      <div className="flex items-center gap-1.5">
                        {selectedFloorInfo.swatches.map((hex) => (
                          <button
                            key={hex}
                            type="button"
                            onClick={() => setDraftColor(hex)}
                            aria-label={`Selecionar cor ${hex}`}
                            className={`w-6 h-6 rounded-lg border transition-transform cursor-pointer ${
                              draftColor.toLowerCase() === hex.toLowerCase()
                                ? 'border-[#2B2520] scale-110 ring-2 ring-amber-400'
                                : 'border-black/20 hover:scale-105'
                            }`}
                            style={{ backgroundColor: hex }}
                          />
                        ))}
                        <label className="relative inline-flex items-center justify-center w-7 h-6 rounded-lg border border-[#D6CBB8] bg-[#FAF7F2] cursor-pointer text-[10px] font-bold text-[#4A4036]">
                          <span>🎨</span>
                          <input
                            type="color"
                            value={draftColor}
                            onChange={(e) => setDraftColor(e.target.value)}
                            aria-label="Escolher cor personalizada do piso"
                            className="sr-only"
                          />
                        </label>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 pt-1">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div
                          className="w-16 h-12 rounded-xl border border-black/20 shadow-inner shrink-0"
                          style={getFloorPreviewStyle(draftStyle, draftColor)}
                        />
                        <div className="min-w-0">
                          <p className="font-display font-bold text-xs text-[#2B2520] truncate">
                            {roomLabels[selectedRoomId]} · {selectedFloorInfo.name}
                          </p>
                          <p className="text-[10.5px] text-[#6C6054]">
                            Conforto +{selectedFloorInfo.comfortBonus} · Cor {draftColor.toUpperCase()}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={coins < selectedFloorInfo.price || floorUnchanged}
                        onClick={() =>
                          onApplyRoomFloor(
                            selectedRoomId,
                            { style: draftStyle, color: draftColor },
                            selectedFloorInfo.price
                          )
                        }
                        className="px-3 py-2 rounded-xl bg-emerald-700 text-white text-xs font-bold hover:bg-emerald-800 disabled:opacity-45 disabled:cursor-not-allowed transition-colors cursor-pointer shrink-0 tabular-nums"
                      >
                        {floorUnchanged
                          ? 'Aplicado ✓'
                          : `Aplicar (${selectedFloorInfo.price}🪙)`}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 4C. MÓVEIS */}
              {reformSubTab === 'furniture' && renderFurnitureGrid(HOUSE_FURNITURE_FOR_SALE)}

              {/* 4D. BANHEIRO */}
              {reformSubTab === 'bathroom' && renderFurnitureGrid(BATHROOM_FURNITURE_FOR_SALE)}

              {/* 4E. LAZER & MINIGAMES */}
              {reformSubTab === 'minigames' && renderFurnitureGrid(MINIGAMES_FOR_SALE)}

              {/* 4F. ACESSÓRIOS */}
              {reformSubTab === 'accessories' && (
                <div className="grid grid-cols-2 gap-2.5">
                  {ACCESSORY_SHOP_ITEMS.map((item) => {
                    const isOwned = unlockedAccessories.includes(item.id);
                    const isEquipped = equippedAccessory === item.id;
                    const price = item.price ?? 120;
                    const canAfford = coins >= price;
                    const Icon =
                      item.id === 'cap'
                        ? HardHat
                        : item.id === 'sunglasses'
                          ? Glasses
                          : Headphones;

                    return (
                      <div
                        key={item.id}
                        className="bg-white border border-[#E5DDD0] rounded-2xl p-3 flex flex-col justify-between gap-2"
                      >
                        <div className="space-y-1">
                          <div className="w-8 h-8 rounded-xl bg-[#F3ECE1] text-[#2B2520] flex items-center justify-center">
                            <Icon className="w-4 h-4" />
                          </div>
                          <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                            {item.name}
                          </h3>
                          <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                        <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                          <span className="text-xs font-bold text-amber-800 tabular-nums">
                            {isOwned ? 'Seu' : `${price}🪙`}
                          </span>
                          {isOwned ? (
                            <button
                              type="button"
                              disabled={isEquipped}
                              onClick={() => onEquipAccessory(item.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] text-[11px] font-bold hover:bg-[#3E362F] disabled:opacity-55 disabled:cursor-default cursor-pointer"
                            >
                              {isEquipped ? 'Equipado ✓' : 'Equipar'}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={!canAfford}
                              onClick={() => onBuyAccessory(item.id)}
                              className="px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                            >
                              Comprar
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* 4G. ESPECIAIS */}
              {reformSubTab === 'special' && (
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="bg-white border border-amber-300 rounded-2xl p-3 flex flex-col justify-between gap-2 col-span-2 sm:col-span-1">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-1">
                        <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
                          <Zap className="w-4 h-4" />
                        </div>
                        <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 text-[9px] font-bold">
                          24h
                        </span>
                      </div>
                      <h3 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                        ☕ Café Expresso Social
                      </h3>
                      <p className="text-[11px] text-[#6C6054] leading-snug">
                        Restaura +2 ⚡ na Bateria Social ({socialBattery}/{socialBatteryMax}).
                        {espressoOnCooldown ? ` (${format24hCooldown(espressoRemainingMs)})` : ''}
                      </p>
                    </div>
                    <div className="flex items-center justify-between gap-1 pt-2 border-t border-[#F0E9DE]">
                      <span className="text-xs font-bold text-amber-800 tabular-nums">350🪙</span>
                      <button
                        type="button"
                        disabled={coins < 350 || espressoOnCooldown || batteryFull}
                        onClick={onBuyEspresso}
                        className="px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
                      >
                        {espressoOnCooldown
                          ? 'Recarga'
                          : batteryFull
                            ? 'Cheia'
                            : 'Comprar +2 ⚡'}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* 4H. FELICIDADE DURADOURA */}
              {reformSubTab === 'happiness' && (
                <div className="space-y-3">
                  <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 flex items-center justify-between gap-2">
                    <p className="text-[11px] text-amber-950 leading-snug">
                      Ativados automaticamente conforme seus pontos de Felicidade.
                    </p>
                    <span className="px-2.5 py-1 rounded-xl bg-amber-600 text-white text-xs font-bold tabular-nums shrink-0">
                      ⭐ {Math.floor(happinessPoints)} pts
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {HAPPINESS_REWARDS.map((reward) => {
                      const displayPts = Math.floor(happinessPoints);
                      const isActive =
                        unlockedHappinessRewards.includes(reward.id) || displayPts >= reward.cost;
                      const missing = Math.max(0, reward.cost - displayPts);
                      return (
                        <div
                          key={reward.id}
                          className={`rounded-2xl p-3 border flex flex-col justify-between gap-2 ${
                            isActive
                              ? 'bg-emerald-50/70 border-emerald-300'
                              : 'bg-white border-[#E5DDD0]'
                          }`}
                        >
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-1">
                              <span className="text-xl leading-none" aria-hidden="true">
                                {reward.emoji}
                              </span>
                              <span className="text-[10px] font-bold text-amber-800 tabular-nums">
                                {reward.cost} pts
                              </span>
                            </div>
                            <h4 className="font-display font-bold text-xs sm:text-sm text-[#2B2520] leading-tight">
                              {reward.name}
                            </h4>
                            <p className="text-[11px] text-[#6C6054] leading-snug line-clamp-2">
                              {reward.description}
                            </p>
                          </div>
                          <div className="pt-2 border-t border-[#F0E9DE] flex justify-end">
                            {isActive ? (
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded-xl bg-emerald-700 text-white text-[10px] font-bold">
                                <CheckCircle2 className="w-3 h-3" />
                                Ativo
                              </span>
                            ) : (
                              <span className="px-2 py-1 rounded-xl bg-[#EFE8DC] text-[#6C6054] text-[10px] font-bold tabular-nums">
                                Faltam {missing} pts
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
