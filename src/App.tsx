import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArtGalleryModal } from './components/ArtGalleryModal';
import { BasketballMinigameModal } from './components/BasketballMinigameModal';
import { ChatDrawer } from './components/ChatDrawer';
import { CityMapModal } from './components/CityMapModal';
import { CollaborativeCanvasModal } from './components/CollaborativeCanvasModal';
import { CompanionCreatorModal } from './components/CompanionCreatorModal';
import { CookingMinigameModal } from './components/CookingMinigameModal';
import { DiaryModal, type DiaryViewPhase } from './components/DiaryModal';
import { EaselModal } from './components/EaselModal';
import { FishingMinigameModal } from './components/FishingMinigameModal';
import { FlappyPetModal } from './components/FlappyPetModal';
import { FridgeModal } from './components/FridgeModal';
import { InventoryBar } from './components/InventoryBar';
import { LakeActionModal } from './components/LakeActionModal';
import { MailboxModal } from './components/MailboxModal';
import { ParkScene } from './components/ParkScene';
import { PenaltyMinigameModal } from './components/PenaltyMinigameModal';
import { PetProfileModal } from './components/PetProfileModal';
import { PetRadialMenu } from './components/PetRadialMenu';
import { QuickGigMinigameModal } from './components/QuickGigMinigameModal';
import { RepairModal } from './components/RepairModal';
import { ShopModal, type ShopTab } from './components/ShopModal';
import { SimonGuitarModal } from './components/SimonGuitarModal';
import { type SimTimeScale, TopHud } from './components/TopHud';
import { WishesPanel } from './components/WishesPanel';
import { computeEarlyAbandonPayout, WorkGateModal } from './components/WorkGateModal';
import type { CityWorkContext } from './world/cityData';
import type { PetMoodEmotion } from './world/canvasRenderer';
import {
  applyHiddenFurnitureDamage,
  applyRealTimeHappinessDecay,
  CAREER_LEVELS,
  computeFoodEffects,
  createInitialHouseBillState,
  DEFAULT_FRIDGE_INVENTORY,
  evaluateHouseBillState,
  FISHING_KIT_PRICE,
  FOOD_CATALOG,
  GARDENING_KIT_PRICE,
  generateDailyWishes,
  getActiveHappinessRewards,
  getCareerLevelInfo,
  getTotalFridgeItems,
  HAPPINESS_DECAY_STORAGE_KEY,
  HAPPINESS_REWARDS,
  isBlockedByUtilityCut,
  isBreakableFurniture,
  isWaterBrokenStyle,
  pickFirstAvailableFoodId,
  REPAIR_TRY_XP_REWARD,
  REPAIR_XP_REWARD,
  resetHappinessDecayClock,
  TECHNICIAN_REPAIR_COST,
} from './services/lifeSystems';
import {
  addSkillXp,
  computeCookedDishOutcome,
  consumeRecipeIngredients,
  createDefaultPetSkills,
  DEFAULT_KNOWN_RECIPES,
  DEFAULT_PANTRY_INVENTORY,
  getSkillProgress,
  hasRecipeIngredients,
  INGREDIENT_CATALOG,
  RECIPE_CATALOG,
  rollCaughtFish,
  sanitizeKnownRecipes,
  sanitizePantryInventory,
  sanitizePetSkills,
  SKILL_META,
} from './services/skillsAndCrafting';
import type {
  AccessoryStyle,
  ArtworkEntry,
  BackFeature,
  BodyShape,
  ChatMessage,
  DailyWish,
  DailyWishKind,
  DiaryEntry,
  DiscoveryEntry,
  EarType,
  FaceFeature,
  FishSpecies,
  FloorStyleId,
  FoodItemId,
  FridgeInventory,
  FurnitureType,
  GardenPlot,
  HappinessRewardId,
  HouseBillState,
  HouseFloorMap,
  HouseRoomId,
  HouseTier,
  IngredientId,
  InitialTemperament,
  PantryInventory,
  PetAppearance,
  PetGender,
  PetSkills,
  PetState,
  PetTraits,
  PlacedFurniture,
  QuickGigId,
  RecipeId,
  RoomFloorConfig,
  SeedType,
  SkillKey,
  TimeOfDay,
  TraitKey,
  Vec2,
  WeatherType,
  WorkGig,
} from './types/game';
import {
  chatWithPet,
  collaborativePaintArtwork,
  discoverPetKnowledge,
  summarizePetMemory,
  writePetDiary,
} from './services/geminiService';
import {
  generateProceduralPainting,
  getArtworkSellPrice,
} from './services/proceduralArt';
import {
  getFreeWillRefusalLine,
  getGenderMeta,
  getLocalPetLine,
  type FreeWillActivity,
} from './services/petPersonality';
import {
  AUTO_PAINT_STORAGE_KEY,
  AUTONOMOUS_AI_STORAGE_KEY,
  SOCIAL_BATTERY_MAX,
  SOCIAL_BATTERY_STORAGE_KEY,
  addSocialBattery,
  canRunAutonomousAi,
  canRunAutonomousPaint,
  consumeSocialBattery,
  markAutonomousAiUsed,
  markAutonomousPaintUsed,
  readSocialBattery,
  type SocialBatteryState,
} from './services/socialBattery';
import {
  consumeQuickGigCharge,
  QUICK_GIG_CHARGES_STORAGE_KEY,
  QUICK_GIG_HOURLY_CAP_STORAGE_KEY,
  readQuickGigCharges,
  readQuickGigHourlyCap,
  recordQuickGigHourlyCoins,
  resetQuickGigCharges,
  resetQuickGigHourlyCap,
  type QuickGigChargeState,
  type QuickGigHourlyCapState,
} from './services/quickGigCharges';
import {
  renderWorldCanvas,
  type FloatingNotice,
  type HeartParticle,
  type ParticleKind,
} from './world/canvasRenderer';
import {
  ACCESSORY_SHOP_ITEMS,
  canPlaceFurniture,
  DEFAULT_APPEARANCE,
  DEFAULT_FURNITURE,
  DEFAULT_ROOM_FLOORS,
  findFirstValidGridSpot,
  findPath,
  FLOOR_STYLE_CATALOG,
  FURNITURE_CATALOG,
  GARDEN_PLOT_TEMPLATES,
  getFurnitureSellPrice,
  getHouseIndoorPots,
  getMaxHouseTierForLevel,
  getRandomIndoorWalkablePoint,
  getRoomComfortBonus,
  getTimeOfDayFromClock,
  HOUSE_TIER_REQUIRED_LEVEL,
  HOUSE_TIERS,
  isBathFurniture,
  isIndoorOnlyFurniture,
  isModularKitchenFurniture,
  isNaturalYardDecor,
  isPetSeeingFurniture,
  isPointBlocked,
  isPointInRoom,
  isRugFurniture,
  isStoveFurniture,
  isYardOnlyFurniture,
  relocateOutOfBoundsFurniture,
  ROOM_LABELS_BY_TIER,
  SEED_CATALOG,
  snapToGridCenter,
  sortFurnitureLayers,
  syncGardenPlotsForHouseTier,
  WORK_GATE,
  WORK_GIGS,
  WORLD_HEIGHT,
  WORLD_WIDTH,
} from './world/mapData';
import {
  describePetMood,
  pushPetMemory,
  sendPetToBath,
  sendPetToPaint,
  sendPetToWork,
  startPetAffectionWalk,
  stepPetSimulation,
} from './world/petBrain';
import {
  SOUND_VOLUME_STORAGE_KEY,
  soundFx,
  type SoundVolumeLevel,
} from './world/soundFx';

const STORAGE_KEYS = {
  PET: 'cantinho_pet_state_v1',
  FURNITURE: 'cantinho_pet_furniture_v1',
  FURNITURE_V2_MIGRATED: 'cantinho_pet_furniture_v2_migrated',
  YARD_DECOR_V1_MIGRATED: 'cantinho_pet_yard_decor_v1_migrated',
  KITCHEN_RUGS_V3_MIGRATED: 'cantinho_pet_kitchen_rugs_v3_migrated',
  DIRTY_DISHES: 'cantinho_pet_dirty_dishes_v1',
  SINK_COMPLAINT_COOLDOWN_END: 'sinkComplaintCooldownEndTime',
  ARTWORKS: 'cantinho_pet_artworks_v1',
  DISCOVERIES: 'cantinho_pet_discoveries_v1',
  DIARY: 'cantinho_pet_diary_v1',
  CHAT: 'cantinho_pet_chat_v1',
  COINS: 'cantinho_pet_coins_v1',
  GARDEN: 'cantinho_pet_garden_v1',
  INITIALIZED: 'cantinho_pet_initialized_v1',
  LAST_SEEN: 'lastSeenTimestamp',
  PET_COOLDOWN_END: 'petCooldownEndTime',
  PRAISE_COOLDOWN_END: 'praiseCooldownEndTime',
  SOCCER_COOLDOWN_END: 'soccerCooldownEndTime',
  LAKE_COOLDOWN_END: 'lakeSwimCooldownEndTime',
  FISHING_COOLDOWN_END: 'fishingCooldownEndTime',
  BASKETBALL_COOLDOWN_END: 'basketballCooldownEndTime',
  ARCADE_COOLDOWN_END: 'arcadeCooldownEndTime',
  GUITAR_COOLDOWN_END: 'guitarCooldownEndTime',
  ESPRESSO_COOLDOWN_END: 'espressoCooldownEndTime',
  FREE_WILL_STREAK: 'cantinho_freewill_streak_v1',
  UNLOCKED_ACCESSORIES: 'cantinho_unlocked_accessories_v1',
  FRIDGE_INVENTORY: 'cantinho_pet_fridge_inventory_v1',
  PANTRY_INGREDIENTS: 'cantinho_pet_pantry_ingredients_v1',
  KNOWN_RECIPES: 'cantinho_pet_known_recipes_v1',
  DAILY_WISHES: 'cantinho_pet_daily_wishes_v1',
  HOUSE_BILLS: 'cantinho_pet_house_bills_v1',
  HAS_GARDENING_KIT: 'cantinho_pet_has_gardening_kit_v1',
  HAS_FISHING_KIT: 'cantinho_pet_has_fishing_kit_v1',
  STARTER_SEEDS: 'cantinho_pet_starter_seeds_v1',
  HOUSE_TIER: 'cantinho_pet_house_tier_v1',
  ROOM_FLOORS: 'cantinho_pet_room_floors_v1',
  KITNET_RELOCATED_V1: 'cantinho_pet_kitnet_relocated_v1',
  KITNET_LAYOUT_V4_FIXED: 'cantinho_pet_kitnet_layout_v4_fixed',
  LEGACY_LAST_PET: 'lastPetTime',
  LEGACY_LAST_PRAISE: 'lastPraiseTime',
  LEGACY_LAST_SOCCER: 'lastSoccerTime',
};

const SOCIAL_COOLDOWN_MS = 5 * 60 * 1000;
const SOCCER_COOLDOWN_MS = 30 * 60 * 1000;
const LAKE_COOLDOWN_MS = 30 * 60 * 1000;
const MINIGAME_COOLDOWN_MS = 30 * 60 * 1000;
const ESPRESSO_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const SINK_COMPLAINT_COOLDOWN_MS = 10 * 60 * 1000;
const PRAISE_GRUMPY_COOLDOWN_MS = 2 * 60 * 1000;

function loadStoredTimestamp(key: string, legacyKey?: string, legacyDurationMs = 0): number {
  try {
    const raw = localStorage.getItem(key);
    if (raw) {
      const n = Number(raw);
      if (Number.isFinite(n) && n > 0) return n;
    }
    if (legacyKey && legacyDurationMs > 0) {
      const legacyRaw = localStorage.getItem(legacyKey);
      if (legacyRaw) {
        const legacyTs = Number(legacyRaw);
        if (Number.isFinite(legacyTs) && legacyTs > 0) {
          return legacyTs + legacyDurationMs;
        }
      }
    }
    return 0;
  } catch {
    return 0;
  }
}

function formatCountdownClock(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const mins = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const secs = (totalSec % 60).toString().padStart(2, '0');
  return `${mins}:${secs}`;
}

const VALID_FURNITURE_TYPES = new Set<FurnitureType>([
  'fridge',
  'mat',
  'bed',
  'easel',
  'computer',
  'diary',
  'ball',
  'sofa',
  'table',
  'bookshelf',
  'kitchen_sink',
  'kitchen_counter',
  'kitchen_stove',
  'kitchen_stove_inox',
  'rug_living',
  'rug_bathroom',
  'shower_basic',
  'shower_electric',
  'bathtub',
  'ofuro',
  'grass_tuft',
  'pebble_stone',
  'wildflower',
  'bush',
  'fishing_rod',
  'basketball_hoop',
  'arcade_cabinet',
  'acoustic_guitar',
  'tv',
  'bed_comfy',
  'nightstand_lamp',
]);

const DEFAULT_TRAITS: PetTraits = {
  curioso: 22,
  nerd: 14,
  filosofo: 16,
  artistico: 24,
  carinhoso: 28,
  trabalhador: 15,
  preguicoso: 15,
};

function createDefaultPet(
  overrides?: Partial<
    Pick<
      PetState,
      'name' | 'gender' | 'initialTemperament' | 'appearance' | 'traits' | 'bubbleText'
    >
  >
): PetState {
  return {
    name: overrides?.name ?? 'Pipoca',
    gender: overrides?.gender ?? 'masculino',
    initialTemperament: overrides?.initialTemperament ?? 'fofinho',
    appearance: overrides?.appearance ? { ...overrides.appearance } : { ...DEFAULT_APPEARANCE },
    x: 540,
    y: 620,
    houseTier: 0,
    vx: 0,
    vy: 0,
    lookX: 1,
    lookY: 0,
    hunger: 74,
    energy: 82,
    mentalEnergy: 90,
    hygiene: 88,
    health: 86,
    inspiration: 45,
    boredom: 22,
    affinity: 52,
    traits: overrides?.traits ? { ...overrides.traits } : { ...DEFAULT_TRAITS },
    workCount: 0,
    neglectCount: 0,
    activeComputerActivity: null,
    activeWorkReward: 0,
    activeWorkLabel: null,
    workStartTime: undefined,
    workDurationMs: undefined,
    workEndTime: undefined,
    sleepEndTime: undefined,
    targetPlotId: null,
    grumpyTimer: 0,
    happyEyesTimer: 0,
    interactionPauseTimer: 0,
    affectionSeekCooldown: 0,
    longTermMemory: '',
    recentEvents: [],
    lastActiveAt: Date.now(),
    state: 'WANDERING',
    stateTimer: 1.5,
    targetFurnitureId: null,
    path: [],
    bubbleText: overrides?.bubbleText ?? 'Oi! Que bom te ver aqui!',
    bubbleKind: 'speech',
    bubbleTimer: 3.8,
    isLookingAtScreen: false,
    blinkTimer: 2.5,
    isBlinking: false,
    walkCycle: 0,
    paintCooldown: 0,
    computerCooldown: 0,
    diaryCooldown: 0,
    ballCooldown: 0,
    workCooldown: 0,
    pendingDiaryEntry: false,
    secondsWithoutAttention: 0,
    lastUsedActivityType: null,
    consecutiveUseCount: 0,
    satiationMap: {},
    skills: createDefaultPetSkills(),
    careerXp: 0,
    careerLevel: 1,
    happinessPoints: 0,
    lifetimeHappinessPoints: 0,
    unlockedHappinessRewards: [],
    activeWorkXp: undefined,
  };
}

const VALID_BODY_SHAPES = new Set<BodyShape>(['round', 'boxy_robot', 'ghost_tail', 'chubby']);
const VALID_EAR_TYPES = new Set<EarType>(['cat', 'bat_pointed', 'bear_round', 'antennas', 'horns', 'none']);
const VALID_BACK_FEATURES = new Set<BackFeature>(['bat_wings', 'angel_wings', 'tail', 'jetpack', 'none']);
const VALID_FACE_FEATURES = new Set<FaceFeature>(['cute_eyes', 'robot_visor', 'fangs', 'beak']);
const VALID_ACCESSORIES = new Set<AccessoryStyle>([
  'scarf',
  'crown',
  'bow',
  'glasses',
  'cap',
  'sunglasses',
  'headphones',
  'none',
]);

function sanitizeStoredAppearance(raw: unknown): PetAppearance {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_APPEARANCE };
  const obj = raw as Record<string, unknown>;

  let bodyShape: BodyShape = DEFAULT_APPEARANCE.bodyShape;
  if (typeof obj.bodyShape === 'string') {
    if (VALID_BODY_SHAPES.has(obj.bodyShape as BodyShape)) {
      bodyShape = obj.bodyShape as BodyShape;
    } else if (obj.bodyShape === 'boxy') {
      bodyShape = 'boxy_robot';
    }
  }

  let earType: EarType = DEFAULT_APPEARANCE.earType;
  if (typeof obj.earType === 'string' && VALID_EAR_TYPES.has(obj.earType as EarType)) {
    earType = obj.earType as EarType;
  } else if (typeof obj.earStyle === 'string') {
    if (obj.earStyle === 'cat') earType = 'cat';
    else if (obj.earStyle === 'antenna') earType = 'antennas';
    else if (obj.earStyle === 'horns') earType = 'horns';
    else if (obj.earStyle === 'floppy') earType = 'bear_round';
    else if (obj.earStyle === 'none') earType = 'none';
  }

  let backFeature: BackFeature = bodyShape === 'boxy_robot' ? 'none' : DEFAULT_APPEARANCE.backFeature;
  if (typeof obj.backFeature === 'string' && VALID_BACK_FEATURES.has(obj.backFeature as BackFeature)) {
    backFeature = obj.backFeature as BackFeature;
  }

  let faceFeature: FaceFeature = DEFAULT_APPEARANCE.faceFeature;
  if (typeof obj.faceFeature === 'string' && VALID_FACE_FEATURES.has(obj.faceFeature as FaceFeature)) {
    faceFeature = obj.faceFeature as FaceFeature;
  } else if (obj.eyeStyle === 'visor') {
    faceFeature = 'robot_visor';
  }

  let accessory: AccessoryStyle = DEFAULT_APPEARANCE.accessory;
  if (typeof obj.accessory === 'string' && VALID_ACCESSORIES.has(obj.accessory as AccessoryStyle)) {
    accessory = obj.accessory as AccessoryStyle;
  }

  return {
    primaryColor:
      typeof obj.primaryColor === 'string' ? obj.primaryColor : DEFAULT_APPEARANCE.primaryColor,
    secondaryColor:
      typeof obj.secondaryColor === 'string'
        ? obj.secondaryColor
        : DEFAULT_APPEARANCE.secondaryColor,
    eyeColor:
      typeof obj.eyeColor === 'string' ? obj.eyeColor : DEFAULT_APPEARANCE.eyeColor,
    accentColor:
      typeof obj.accentColor === 'string' ? obj.accentColor : DEFAULT_APPEARANCE.accentColor,
    bodyShape,
    earType,
    backFeature,
    faceFeature,
    accessory,
    descriptionPrompt:
      typeof obj.descriptionPrompt === 'string'
        ? obj.descriptionPrompt
        : DEFAULT_APPEARANCE.descriptionPrompt,
  };
}

const VALID_FLOOR_STYLES = new Set<FloorStyleId>([
  'taco',
  'porcelanato',
  'marmore',
  'xadrez',
  'cimento',
  'carpete',
]);

function normalizeHouseTier(raw: unknown): HouseTier {
  if (raw === 1 || raw === 2 || raw === 3) return raw;
  return 0;
}

function loadStoredHouseTier(petTierHint?: unknown): HouseTier {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HOUSE_TIER);
    if (raw !== null) {
      return normalizeHouseTier(Number(JSON.parse(raw)));
    }
  } catch {
    // Ignore storage issues
  }
  return normalizeHouseTier(petTierHint);
}

function loadStoredRoomFloors(): HouseFloorMap {
  const base: HouseFloorMap = {
    main: { ...DEFAULT_ROOM_FLOORS.main },
    kitchen: { ...DEFAULT_ROOM_FLOORS.kitchen },
    bedroom1: { ...DEFAULT_ROOM_FLOORS.bedroom1 },
    bedroom2: { ...DEFAULT_ROOM_FLOORS.bedroom2 },
    bathroom: { ...DEFAULT_ROOM_FLOORS.bathroom },
  };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ROOM_FLOORS);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Record<HouseRoomId, Partial<RoomFloorConfig>>>;
    if (!parsed || typeof parsed !== 'object') return base;
    for (const roomId of ['main', 'kitchen', 'bedroom1', 'bedroom2', 'bathroom'] as HouseRoomId[]) {
      const item = parsed[roomId];
      if (!item || typeof item !== 'object') continue;
      const style =
        typeof item.style === 'string' && VALID_FLOOR_STYLES.has(item.style as FloorStyleId)
          ? (item.style as FloorStyleId)
          : base[roomId].style;
      const color =
        typeof item.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(item.color)
          ? item.color
          : base[roomId].color;
      base[roomId] = { style, color };
    }
  } catch {
    // Ignore storage issues
  }
  return base;
}

function loadStoredPet(): PetState {
  const fallback = createDefaultPet();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PET);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PetState>;
    const houseTier = loadStoredHouseTier(parsed.houseTier);
    const x =
      typeof parsed.x === 'number' && !isPointBlocked(parsed.x, parsed.y ?? fallback.y, 18, houseTier)
        ? parsed.x
        : fallback.x;
    const y =
      typeof parsed.y === 'number' && !isPointBlocked(x, parsed.y, 18, houseTier)
        ? parsed.y
        : fallback.y;

    const traits: PetTraits = { ...DEFAULT_TRAITS };
    if (parsed.traits && typeof parsed.traits === 'object') {
      for (const key of Object.keys(DEFAULT_TRAITS) as TraitKey[]) {
        const val = parsed.traits[key];
        if (typeof val === 'number' && !Number.isNaN(val)) {
          traits[key] = Math.max(0, Math.min(100, val));
        }
      }
    }

    const gender: PetGender =
      parsed.gender === 'feminino' ? 'feminino' : 'masculino';

    const initialTemperament: InitialTemperament =
      parsed.initialTemperament === 'rabugento' ||
      parsed.initialTemperament === 'descolado' ||
      parsed.initialTemperament === 'intelectual' ||
      parsed.initialTemperament === 'fofinho'
        ? parsed.initialTemperament
        : 'fofinho';

    const restoredState =
      parsed.state === 'WORKING' || parsed.state === 'SLEEPING' ? parsed.state : 'WANDERING';

    return {
      ...fallback,
      name:
        typeof parsed.name === 'string' && parsed.name.trim().length > 0
          ? parsed.name.trim().slice(0, 24)
          : fallback.name,
      gender,
      initialTemperament,
      appearance: sanitizeStoredAppearance(parsed.appearance),
      x,
      y,
      hunger:
        typeof parsed.hunger === 'number'
          ? Math.max(0, Math.min(100, parsed.hunger))
          : fallback.hunger,
      energy:
        typeof parsed.energy === 'number'
          ? Math.max(0, Math.min(100, parsed.energy))
          : fallback.energy,
      mentalEnergy:
        typeof parsed.mentalEnergy === 'number'
          ? Math.max(0, Math.min(100, parsed.mentalEnergy))
          : fallback.mentalEnergy,
      hygiene:
        typeof parsed.hygiene === 'number'
          ? Math.max(0, Math.min(100, parsed.hygiene))
          : fallback.hygiene,
      health:
        typeof parsed.health === 'number'
          ? Math.max(0, Math.min(100, parsed.health))
          : fallback.health,
      inspiration:
        typeof parsed.inspiration === 'number'
          ? Math.max(0, Math.min(100, parsed.inspiration))
          : fallback.inspiration,
      boredom:
        typeof parsed.boredom === 'number'
          ? Math.max(0, Math.min(100, parsed.boredom))
          : fallback.boredom,
      affinity:
        typeof parsed.affinity === 'number'
          ? Math.max(0, Math.min(100, parsed.affinity))
          : fallback.affinity,
      workCount:
        typeof parsed.workCount === 'number' && parsed.workCount >= 0
          ? Math.floor(parsed.workCount)
          : 0,
      neglectCount:
        typeof parsed.neglectCount === 'number' && parsed.neglectCount >= 0
          ? Math.floor(parsed.neglectCount)
          : 0,
      state: restoredState,
      activeWorkReward:
        typeof parsed.activeWorkReward === 'number' && parsed.activeWorkReward > 0
          ? parsed.activeWorkReward
          : 0,
      activeWorkLabel:
        typeof parsed.activeWorkLabel === 'string' ? parsed.activeWorkLabel : null,
      ...(() => {
        const workEndTime =
          typeof parsed.workEndTime === 'number' && Number.isFinite(parsed.workEndTime)
            ? parsed.workEndTime
            : undefined;
        const matchedGig =
          typeof parsed.activeWorkLabel === 'string'
            ? WORK_GIGS.find((g) => g.title === parsed.activeWorkLabel)
            : undefined;
        const workDurationMs =
          typeof parsed.workDurationMs === 'number' &&
          Number.isFinite(parsed.workDurationMs) &&
          parsed.workDurationMs > 0
            ? parsed.workDurationMs
            : workEndTime
              ? (matchedGig?.durationSec ?? 2 * 3600) * 1000
              : undefined;
        const workStartTime =
          typeof parsed.workStartTime === 'number' && Number.isFinite(parsed.workStartTime)
            ? parsed.workStartTime
            : workEndTime && workDurationMs
              ? workEndTime - workDurationMs
              : undefined;
        return { workStartTime, workDurationMs, workEndTime };
      })(),
      sleepEndTime:
        typeof parsed.sleepEndTime === 'number' && Number.isFinite(parsed.sleepEndTime)
          ? parsed.sleepEndTime
          : undefined,
      targetFurnitureId:
        typeof parsed.targetFurnitureId === 'string' ? parsed.targetFurnitureId : null,
      traits,
      grumpyTimer:
        typeof parsed.grumpyTimer === 'number' && parsed.grumpyTimer > 0
          ? Math.min(60, parsed.grumpyTimer)
          : 0,
      happyEyesTimer: 0,
      interactionPauseTimer: 0,
      affectionSeekCooldown: 0,
      secondsWithoutAttention:
        typeof parsed.secondsWithoutAttention === 'number' && parsed.secondsWithoutAttention >= 0
          ? parsed.secondsWithoutAttention
          : 0,
      longTermMemory:
        typeof parsed.longTermMemory === 'string'
          ? parsed.longTermMemory.trim().slice(0, 400)
          : '',
      recentEvents: Array.isArray(parsed.recentEvents)
        ? parsed.recentEvents.filter((s): s is string => typeof s === 'string').slice(0, 8)
        : [],
      houseTier,
      lastActiveAt:
        typeof parsed.lastActiveAt === 'number' && Number.isFinite(parsed.lastActiveAt)
          ? parsed.lastActiveAt
          : undefined,
      careerXp:
        typeof parsed.careerXp === 'number' && Number.isFinite(parsed.careerXp) && parsed.careerXp >= 0
          ? Math.floor(parsed.careerXp)
          : 0,
      careerLevel:
        typeof parsed.careerLevel === 'number' && parsed.careerLevel >= 1 && parsed.careerLevel <= 5
          ? (Math.floor(parsed.careerLevel) as 1 | 2 | 3 | 4 | 5)
          : getCareerLevelInfo(
              typeof parsed.careerXp === 'number' && parsed.careerXp >= 0 ? parsed.careerXp : 0
            ).level,
      happinessPoints:
        typeof parsed.happinessPoints === 'number' &&
        Number.isFinite(parsed.happinessPoints) &&
        parsed.happinessPoints >= 0
          ? Number(parsed.happinessPoints.toFixed(4))
          : 0,
      lifetimeHappinessPoints:
        typeof parsed.lifetimeHappinessPoints === 'number' &&
        Number.isFinite(parsed.lifetimeHappinessPoints) &&
        parsed.lifetimeHappinessPoints >= 0
          ? Math.floor(parsed.lifetimeHappinessPoints)
          : typeof parsed.happinessPoints === 'number' && parsed.happinessPoints >= 0
            ? Math.floor(parsed.happinessPoints)
            : 0,
      unlockedHappinessRewards: getActiveHappinessRewards(
        typeof parsed.happinessPoints === 'number' &&
          Number.isFinite(parsed.happinessPoints) &&
          parsed.happinessPoints >= 0
          ? parsed.happinessPoints
          : 0
      ),
      activeWorkXp:
        typeof parsed.activeWorkXp === 'number' && parsed.activeWorkXp > 0
          ? parsed.activeWorkXp
          : undefined,
      skills: sanitizePetSkills(parsed.skills),
    };
  } catch {
    return fallback;
  }
}

function loadStoredArray<T>(key: string, fallback: T[]): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

function loadStoredCoins(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.COINS);
    if (!raw) return 100;
    const n = Number(JSON.parse(raw));
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 100;
  } catch {
    return 100;
  }
}

function loadStoredDirtyDishes(): number {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.DIRTY_DISHES);
    if (!raw) return 0;
    const n = Number(JSON.parse(raw));
    return Number.isFinite(n) && n >= 0 ? Math.floor(n) : 0;
  } catch {
    return 0;
  }
}

function loadStoredGardenPlots(houseTier: HouseTier): GardenPlot[] {
  const stored = loadStoredArray<GardenPlot>(STORAGE_KEYS.GARDEN, GARDEN_PLOT_TEMPLATES);
  const sanitized = GARDEN_PLOT_TEMPLATES.map((base, idx) => {
    const item = stored.find((s) => s && s.id === base.id) ?? stored[idx];
    if (!item || typeof item !== 'object') return { ...base };
    const validSeed =
      item.seed === 'carrot' ||
      item.seed === 'tomato' ||
      item.seed === 'sunflower' ||
      item.seed === 'golden'
        ? item.seed
        : null;
    const stage: 0 | 1 | 2 | 3 =
      item.stage === 1 || item.stage === 2 || item.stage === 3 ? item.stage : 0;
    const watered = Boolean(validSeed && item.watered && stage < 3);
    const growthProgress =
      validSeed && typeof item.growthProgress === 'number'
        ? Math.max(0, Math.min(1, item.growthProgress))
        : 0;
    const growthEndTime =
      watered && typeof item.growthEndTime === 'number' && Number.isFinite(item.growthEndTime)
        ? item.growthEndTime
        : watered && validSeed
          ? Date.now() + (1 - growthProgress) * SEED_CATALOG[validSeed].growthSeconds * 1000
          : undefined;
    return {
      ...base,
      seed: validSeed,
      stage: validSeed ? stage : 0,
      watered,
      growthProgress,
      growthEndTime,
    };
  });
  return syncGardenPlotsForHouseTier(houseTier, sanitized);
}

function loadStoredFridgeInventory(): FridgeInventory {
  const base: FridgeInventory = { ...DEFAULT_FRIDGE_INVENTORY };
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.FRIDGE_INVENTORY);
    if (!raw) return base;
    const parsed = JSON.parse(raw) as Partial<Record<FoodItemId, unknown>>;
    if (!parsed || typeof parsed !== 'object') return base;
    for (const key of Object.keys(base) as FoodItemId[]) {
      const val = parsed[key];
      if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
        base[key] = Math.floor(val);
      }
    }
    return base;
  } catch {
    return base;
  }
}

function loadStoredPantry(): PantryInventory {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PANTRY_INGREDIENTS);
    if (!raw) return { ...DEFAULT_PANTRY_INVENTORY };
    return sanitizePantryInventory(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_PANTRY_INVENTORY };
  }
}

function loadStoredKnownRecipes(): RecipeId[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.KNOWN_RECIPES);
    if (!raw) return [...DEFAULT_KNOWN_RECIPES];
    return sanitizeKnownRecipes(JSON.parse(raw));
  } catch {
    return [...DEFAULT_KNOWN_RECIPES];
  }
}

function loadStoredBoolean(key: string, fallback = false): boolean {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    if (raw === '1' || raw === 'true') return true;
    if (raw === '0' || raw === 'false') return false;
    return Boolean(JSON.parse(raw));
  } catch {
    return fallback;
  }
}

function loadStoredStarterSeeds(): { carrot: number; tomato: number } {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.STARTER_SEEDS);
    if (!raw) return { carrot: 0, tomato: 0 };
    const parsed = JSON.parse(raw) as Partial<{ carrot: unknown; tomato: unknown }>;
    return {
      carrot:
        typeof parsed?.carrot === 'number' && Number.isFinite(parsed.carrot) && parsed.carrot > 0
          ? Math.floor(parsed.carrot)
          : 0,
      tomato:
        typeof parsed?.tomato === 'number' && Number.isFinite(parsed.tomato) && parsed.tomato > 0
          ? Math.floor(parsed.tomato)
          : 0,
    };
  } catch {
    return { carrot: 0, tomato: 0 };
  }
}

function loadStoredHouseBills(): HouseBillState {
  const fallback = createInitialHouseBillState();
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.HOUSE_BILLS);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<HouseBillState>;
    if (!parsed || typeof parsed !== 'object') return fallback;
    return {
      cycleStartAt:
        typeof parsed.cycleStartAt === 'number' && Number.isFinite(parsed.cycleStartAt)
          ? parsed.cycleStartAt
          : fallback.cycleStartAt,
      currentBill:
        parsed.currentBill && typeof parsed.currentBill === 'object'
          ? {
              id: String(parsed.currentBill.id || `bill-${Date.now()}`),
              amount: Number(parsed.currentBill.amount) || 50,
              createdAt: Number(parsed.currentBill.createdAt) || Date.now(),
              dueAt: Number(parsed.currentBill.dueAt) || Date.now(),
              paid: Boolean(parsed.currentBill.paid),
              breakdown: String(parsed.currentBill.breakdown || ''),
            }
          : null,
      powerWaterCut: Boolean(parsed.powerWaterCut),
    };
  } catch {
    return fallback;
  }
}

function loadStoredDailyWishes(
  pet: PetState,
  furn: PlacedFurniture[],
  dirty: number,
  hasGardeningKit = false
): DailyWish[] {
  const saved = loadStoredArray<DailyWish>(STORAGE_KEYS.DAILY_WISHES, []).filter(
    (w) =>
      w &&
      typeof w.id === 'string' &&
      typeof w.kind === 'string' &&
      typeof w.title === 'string' &&
      typeof w.points === 'number'
  );
  return generateDailyWishes(
    pet,
    {
      dirtyDishes: dirty,
      hasBrokenObject: furn.some((f) => Boolean(f.isBroken)),
      hasComputer: furn.some((f) => f.type === 'computer'),
      hasEasel: furn.some((f) => f.type === 'easel'),
      hasBath: furn.some((f) => isBathFurniture(f.type)),
      hasGardeningKit,
    },
    saved
  );
}

function hasExistingSave(): boolean {
  try {
    return Boolean(
      localStorage.getItem(STORAGE_KEYS.INITIALIZED) || localStorage.getItem(STORAGE_KEYS.PET)
    );
  } catch {
    return false;
  }
}

function formatClockText(date: Date): string {
  return new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const petRef = useRef<PetState>(loadStoredPet());
  const initialHouseTier: HouseTier = petRef.current.houseTier ?? loadStoredHouseTier();
  const furnitureRef = useRef<PlacedFurniture[]>(
    (() => {
      let loaded = loadStoredArray<PlacedFurniture>(
        STORAGE_KEYS.FURNITURE,
        DEFAULT_FURNITURE
      ).filter(
        (item) =>
          item &&
          typeof item.id === 'string' &&
          VALID_FURNITURE_TYPES.has(item.type)
      );
      try {
        if (localStorage.getItem(STORAGE_KEYS.FURNITURE_V2_MIGRATED) !== '1') {
          const starterDefaults = DEFAULT_FURNITURE.filter(
            (d) =>
              d.type === 'shower_basic' ||
              d.type === 'sofa' ||
              d.type === 'table' ||
              d.type === 'bookshelf'
          );
          for (const starter of starterDefaults) {
            const alreadyHas = loaded.some((item) => item.id === starter.id || item.type === starter.type);
            if (!alreadyHas) {
              const spot = canPlaceFurniture(
                starter.x,
                starter.y,
                FURNITURE_CATALOG[starter.type].radius,
                loaded,
                undefined,
                starter.type,
                initialHouseTier
              )
                ? { x: starter.x, y: starter.y }
                : findFirstValidGridSpot(starter.type, loaded, { x: starter.x, y: starter.y }, initialHouseTier);
              loaded.push({ ...starter, x: spot.x, y: spot.y });
            }
          }
          localStorage.setItem(STORAGE_KEYS.FURNITURE_V2_MIGRATED, '1');
        }
        if (localStorage.getItem(STORAGE_KEYS.YARD_DECOR_V1_MIGRATED) !== '1') {
          const yardDefaults = DEFAULT_FURNITURE.filter((d) => isNaturalYardDecor(d.type));
          for (const decor of yardDefaults) {
            const alreadyHas = loaded.some((item) => item.id === decor.id);
            if (
              !alreadyHas &&
              canPlaceFurniture(
                decor.x,
                decor.y,
                FURNITURE_CATALOG[decor.type].radius,
                loaded,
                undefined,
                decor.type,
                initialHouseTier
              )
            ) {
              loaded.push({ ...decor });
            }
          }
          localStorage.setItem(STORAGE_KEYS.YARD_DECOR_V1_MIGRATED, '1');
        }
        if (localStorage.getItem(STORAGE_KEYS.KITCHEN_RUGS_V3_MIGRATED) !== '1') {
          const kitchenAndRugs = DEFAULT_FURNITURE.filter(
            (d) => isModularKitchenFurniture(d.type) || isRugFurniture(d.type)
          );
          for (const starter of kitchenAndRugs) {
            const alreadyHas = loaded.some((item) => item.id === starter.id);
            if (!alreadyHas) {
              const spot = canPlaceFurniture(
                starter.x,
                starter.y,
                FURNITURE_CATALOG[starter.type].radius,
                loaded,
                undefined,
                starter.type,
                initialHouseTier
              )
                ? { x: starter.x, y: starter.y }
                : findFirstValidGridSpot(starter.type, loaded, { x: starter.x, y: starter.y }, initialHouseTier);
              loaded.push({ ...starter, x: spot.x, y: spot.y });
            }
          }
          localStorage.setItem(STORAGE_KEYS.KITCHEN_RUGS_V3_MIGRATED, '1');
        }
        if (localStorage.getItem(STORAGE_KEYS.KITNET_RELOCATED_V1) !== '1') {
          loaded = relocateOutOfBoundsFurniture(loaded, initialHouseTier);
          localStorage.setItem(STORAGE_KEYS.KITNET_RELOCATED_V1, '1');
        }
        if (localStorage.getItem(STORAGE_KEYS.KITNET_LAYOUT_V4_FIXED) !== '1') {
          if (initialHouseTier === 0) {
            const starterById = new Map(DEFAULT_FURNITURE.map((d) => [d.id, d]));
            loaded = loaded.map((item) => {
              const clean = starterById.get(item.id);
              if (clean && item.id.startsWith('starter-')) {
                return { ...item, x: clean.x, y: clean.y, rotation: clean.rotation ?? 0 };
              }
              return item;
            });
          }
          localStorage.setItem(STORAGE_KEYS.KITNET_LAYOUT_V4_FIXED, '1');
        }
        const initialPots = getHouseIndoorPots(initialHouseTier);
        const hasPotOverlap = loaded.some(
          (item) =>
            !isRugFurniture(item.type) &&
            initialPots.some(
              (pot) =>
                Math.hypot(item.x - pot.x, item.y - pot.y) <
                FURNITURE_CATALOG[item.type].radius + 28
            )
        );
        if (hasPotOverlap) {
          loaded = relocateOutOfBoundsFurniture(loaded, initialHouseTier);
        }
      } catch {
        // Ignore storage errors
      }
      return sortFurnitureLayers(
        loaded.map((item) => {
          const legacyWear =
            typeof item.wearCount === 'number' && item.wearCount >= 0 ? item.wearCount : 0;
          const damage =
            typeof item.damage === 'number' && item.damage >= 0
              ? Math.min(100, item.damage)
              : item.isBroken
                ? 100
                : Math.min(95, legacyWear * 12);
          return {
            ...item,
            damage,
            wearCount: damage,
            isBroken: Boolean(item.isBroken || damage >= 100),
          };
        })
      );
    })()
  );
  const gardenPlotsRef = useRef<GardenPlot[]>(loadStoredGardenPlots(initialHouseTier));
  const cameraRef = useRef<{ x: number; y: number; zoom: number; follow: boolean }>({
    x: petRef.current.x,
    y: petRef.current.y,
    zoom: 1,
    follow: true,
  });
  const noticesRef = useRef<FloatingNotice[]>([]);
  const heartsRef = useRef<HeartParticle[]>([]);

  const paintInFlightRef = useRef(false);
  const soloPaintRequestedRef = useRef(false);
  const collabAttemptIdRef = useRef(0);
  const collabCompletedRef = useRef(false);
  const discoveryInFlightRef = useRef(false);
  const diaryInFlightRef = useRef(false);
  const memoryInFlightRef = useRef(false);
  const sentChatCountRef = useRef<number | null>(null);
  const lastPetPatAtRef = useRef(0);
  const pondSplashUntilRef = useRef(0);
  const lastOfflineSyncAtRef = useRef(0);
  const lastSpokenBubbleRef = useRef<string | null>(petRef.current.bubbleText);
  const lastHudBubbleRef = useRef<string | null>(null);
  const hudBubbleTimersRef = useRef<{ fade?: number; clear?: number }>({});

  const timeScaleRef = useRef<SimTimeScale>(1);
  const timeOfDayRef = useRef<TimeOfDay>(getTimeOfDayFromClock());
  const weatherRef = useRef<WeatherType>('sunny');
  const placingTypeRef = useRef<FurnitureType | null>(null);
  const movingFurnitureIdRef = useRef<string | null>(null);
  const editDraftPosRef = useRef<Vec2 | null>(null);
  const editDraggingRef = useRef<boolean>(false);
  const activeSeedRef = useRef<SeedType | null>(null);
  const placingPaidPriceRef = useRef<number>(0);
  const seedPaidPriceRef = useRef<number>(0);
  const pendingStarterSeedRef = useRef<'carrot' | 'tomato' | null>(null);

  const hoverWorldRef = useRef<Vec2 | null>(null);
  const hoveredFurnitureIdRef = useRef<string | null>(null);
  const hoveredPlotIdRef = useRef<string | null>(null);
  const hoveredGateRef = useRef<boolean>(false);
  const hoveredPondRef = useRef<boolean>(false);
  const selectedFurnitureIdRef = useRef<string | null>(null);

  const petStrokeRef = useRef<{
    active: boolean;
    startScreenX: number;
    startScreenY: number;
    lastX: number;
    lastY: number;
    strokeAccum: number;
    didStroke: boolean;
    lastHeartAt: number;
  }>({
    active: false,
    startScreenX: 0,
    startScreenY: 0,
    lastX: 0,
    lastY: 0,
    strokeAccum: 0,
    didStroke: false,
    lastHeartAt: 0,
  });

  const dragStateRef = useRef<{
    active: boolean;
    moved: boolean;
    startScreenX: number;
    startScreenY: number;
    startCamX: number;
    startCamY: number;
  }>({
    active: false,
    moved: false,
    startScreenX: 0,
    startScreenY: 0,
    startCamX: 0,
    startCamY: 0,
  });

  // React UI states
  const [hudStats, setHudStats] = useState({
    name: petRef.current.name,
    gender: petRef.current.gender,
    initialTemperament: petRef.current.initialTemperament,
    hunger: petRef.current.hunger,
    energy: petRef.current.energy,
    mentalEnergy: petRef.current.mentalEnergy,
    hygiene: petRef.current.hygiene,
    health: petRef.current.health,
    inspiration: petRef.current.inspiration,
    affinity: petRef.current.affinity,
    traits: petRef.current.traits,
    mood: describePetMood(petRef.current),
    workCount: petRef.current.workCount,
    state: petRef.current.state,
    skills: sanitizePetSkills(petRef.current.skills),
    careerXp: petRef.current.careerXp ?? 0,
    careerLevel: petRef.current.careerLevel ?? 1,
    happinessPoints: petRef.current.happinessPoints ?? 0,
    unlockedHappinessRewards: petRef.current.unlockedHappinessRewards ?? [],
    workStartTime: petRef.current.workStartTime,
    workDurationMs: petRef.current.workDurationMs,
    workEndTime: petRef.current.workEndTime,
    activeWorkReward: petRef.current.activeWorkReward,
    activeWorkXp: petRef.current.activeWorkXp,
    activeWorkLabel: petRef.current.activeWorkLabel,
    grumpyTimer: petRef.current.grumpyTimer,
  });

  const [petCooldownEndTime, setPetCooldownEndTime] = useState<number>(() =>
    loadStoredTimestamp(
      STORAGE_KEYS.PET_COOLDOWN_END,
      STORAGE_KEYS.LEGACY_LAST_PET,
      SOCIAL_COOLDOWN_MS
    )
  );
  const petCooldownEndRef = useRef<number>(petCooldownEndTime);
  petCooldownEndRef.current = petCooldownEndTime;

  const [praiseCooldownEndTime, setPraiseCooldownEndTime] = useState<number>(() =>
    loadStoredTimestamp(
      STORAGE_KEYS.PRAISE_COOLDOWN_END,
      STORAGE_KEYS.LEGACY_LAST_PRAISE,
      SOCIAL_COOLDOWN_MS
    )
  );
  const praiseCooldownEndRef = useRef<number>(praiseCooldownEndTime);
  praiseCooldownEndRef.current = praiseCooldownEndTime;

  const [soccerCooldownEndTime, setSoccerCooldownEndTime] = useState<number>(() =>
    loadStoredTimestamp(
      STORAGE_KEYS.SOCCER_COOLDOWN_END,
      STORAGE_KEYS.LEGACY_LAST_SOCCER,
      SOCCER_COOLDOWN_MS
    )
  );
  const soccerCooldownEndRef = useRef<number>(soccerCooldownEndTime);
  soccerCooldownEndRef.current = soccerCooldownEndTime;

  const [lakeCooldownEndTime, setLakeCooldownEndTime] = useState<number>(() =>
    loadStoredTimestamp(STORAGE_KEYS.LAKE_COOLDOWN_END)
  );
  const lakeCooldownEndRef = useRef<number>(lakeCooldownEndTime);
  lakeCooldownEndRef.current = lakeCooldownEndTime;

  const fishingCooldownEndRef = useRef<number>(
    loadStoredTimestamp(STORAGE_KEYS.FISHING_COOLDOWN_END)
  );
  const basketballCooldownEndRef = useRef<number>(
    loadStoredTimestamp(STORAGE_KEYS.BASKETBALL_COOLDOWN_END)
  );
  const arcadeCooldownEndRef = useRef<number>(
    loadStoredTimestamp(STORAGE_KEYS.ARCADE_COOLDOWN_END)
  );
  const guitarCooldownEndRef = useRef<number>(
    loadStoredTimestamp(STORAGE_KEYS.GUITAR_COOLDOWN_END)
  );
  const [espressoCooldownEndTime, setEspressoCooldownEndTime] = useState<number>(() =>
    loadStoredTimestamp(STORAGE_KEYS.ESPRESSO_COOLDOWN_END)
  );
  const [quickGigCharges, setQuickGigCharges] = useState<QuickGigChargeState>(() =>
    readQuickGigCharges()
  );
  const [quickGigHourlyCap, setQuickGigHourlyCap] = useState<QuickGigHourlyCapState>(() =>
    readQuickGigHourlyCap()
  );
  const [activeQuickGigId, setActiveQuickGigId] = useState<QuickGigId>('express_sort');
  const indoorPotCooldownRef = useRef<Record<string, number>>({});
  const secretFenceClicksRef = useRef<{ count: number; lastClickAt: number }>({
    count: 0,
    lastClickAt: 0,
  });
  const freeWillStreakRef = useRef<number>(
    (() => {
      try {
        const raw = localStorage.getItem(STORAGE_KEYS.FREE_WILL_STREAK);
        const n = raw ? Number(raw) : 0;
        return Number.isFinite(n) && n >= 0 ? Math.min(2, Math.floor(n)) : 0;
      } catch {
        return 0;
      }
    })()
  );

  const [unlockedAccessories, setUnlockedAccessories] = useState<AccessoryStyle[]>(() => {
    const saved = loadStoredArray<AccessoryStyle>(STORAGE_KEYS.UNLOCKED_ACCESSORIES, []).filter(
      (a) => VALID_ACCESSORIES.has(a) && a !== 'none'
    );
    const starterAcc = petRef.current.appearance.accessory;
    if (starterAcc && starterAcc !== 'none' && !saved.includes(starterAcc)) {
      saved.push(starterAcc);
    }
    return saved;
  });
  const [equippedAccessory, setEquippedAccessory] = useState<AccessoryStyle>(
    () => petRef.current.appearance.accessory
  );

  const [soccerCooldownBanner, setSoccerCooldownBanner] = useState<string | null>(null);
  const soccerBannerTimerRef = useRef<number | null>(null);

  const [coins, setCoins] = useState<number>(() => loadStoredCoins());
  const coinsRef = useRef<number>(coins);
  coinsRef.current = coins;

  const [dirtyDishes, setDirtyDishes] = useState<number>(() => loadStoredDirtyDishes());
  const dirtyDishesRef = useRef<number>(dirtyDishes);
  dirtyDishesRef.current = dirtyDishes;
  const sinkComplaintEndRef = useRef<number>(
    loadStoredTimestamp(STORAGE_KEYS.SINK_COMPLAINT_COOLDOWN_END)
  );

  const [fridgeInventory, setFridgeInventory] = useState<FridgeInventory>(() =>
    loadStoredFridgeInventory()
  );
  const fridgeInventoryRef = useRef<FridgeInventory>(fridgeInventory);
  fridgeInventoryRef.current = fridgeInventory;

  const [pantry, setPantry] = useState<PantryInventory>(() => loadStoredPantry());
  const pantryRef = useRef<PantryInventory>(pantry);
  pantryRef.current = pantry;

  const [knownRecipes, setKnownRecipes] = useState<RecipeId[]>(() => loadStoredKnownRecipes());
  const knownRecipesRef = useRef<RecipeId[]>(knownRecipes);
  knownRecipesRef.current = knownRecipes;

  const [hasGardeningKit, setHasGardeningKit] = useState<boolean>(() =>
    loadStoredBoolean(STORAGE_KEYS.HAS_GARDENING_KIT, false)
  );
  const hasGardeningKitRef = useRef<boolean>(hasGardeningKit);
  hasGardeningKitRef.current = hasGardeningKit;

  const [hasFishingKit, setHasFishingKit] = useState<boolean>(
    () =>
      loadStoredBoolean(STORAGE_KEYS.HAS_FISHING_KIT, false) ||
      furnitureRef.current.some((f) => f.type === 'fishing_rod')
  );
  const hasFishingKitRef = useRef<boolean>(hasFishingKit);
  hasFishingKitRef.current = hasFishingKit;

  const [starterSeeds, setStarterSeeds] = useState<{ carrot: number; tomato: number }>(() =>
    loadStoredStarterSeeds()
  );
  const starterSeedsRef = useRef<{ carrot: number; tomato: number }>(starterSeeds);
  starterSeedsRef.current = starterSeeds;

  const [kitNoticeBanner, setKitNoticeBanner] = useState<string | null>(null);
  const kitBannerTimerRef = useRef<number | null>(null);

  const [houseBillState, setHouseBillState] = useState<HouseBillState>(() =>
    loadStoredHouseBills()
  );
  const houseBillStateRef = useRef<HouseBillState>(houseBillState);
  houseBillStateRef.current = houseBillState;

  const [dailyWishes, setDailyWishes] = useState<DailyWish[]>(() =>
    loadStoredDailyWishes(
      petRef.current,
      furnitureRef.current,
      dirtyDishesRef.current,
      hasGardeningKitRef.current
    )
  );
  const dailyWishesRef = useRef<DailyWish[]>(dailyWishes);
  dailyWishesRef.current = dailyWishes;

  const [houseTier, setHouseTier] = useState<HouseTier>(() => initialHouseTier);
  const houseTierRef = useRef<HouseTier>(houseTier);
  houseTierRef.current = houseTier;

  const [roomFloors, setRoomFloors] = useState<HouseFloorMap>(() => loadStoredRoomFloors());
  const roomFloorsRef = useRef<HouseFloorMap>(roomFloors);
  roomFloorsRef.current = roomFloors;

  const [furniture, setFurniture] = useState<PlacedFurniture[]>(() => {
    const totalFood = getTotalFridgeItems(fridgeInventoryRef.current);
    const synced = furnitureRef.current.map((item) =>
      item.type === 'fridge'
        ? { ...item, foodStock: totalFood, maxFoodStock: Math.max(8, totalFood) }
        : item
    );
    furnitureRef.current = synced;
    return synced;
  });
  const [gardenPlots, setGardenPlots] = useState<GardenPlot[]>(gardenPlotsRef.current);
  const [artworks, setArtworks] = useState<ArtworkEntry[]>(() =>
    loadStoredArray<ArtworkEntry>(STORAGE_KEYS.ARTWORKS, [])
  );
  const [discoveries, setDiscoveries] = useState<DiscoveryEntry[]>(() =>
    loadStoredArray<DiscoveryEntry>(STORAGE_KEYS.DISCOVERIES, [])
  );
  const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>(() =>
    loadStoredArray<DiaryEntry>(STORAGE_KEYS.DIARY, [])
  );
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() =>
    loadStoredArray<ChatMessage>(STORAGE_KEYS.CHAT, [])
  );

  const [creatorState, setCreatorState] = useState<{ open: boolean; canCancel: boolean }>(() => ({
    open: !hasExistingSave(),
    canCancel: hasExistingSave(),
  }));

  const [hasUnreadGallery, setHasUnreadGallery] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [galleryTab, setGalleryTab] = useState<'art' | 'discoveries'>('art');

  const [shopOpen, setShopOpen] = useState(false);
  const [shopInitialTab, setShopInitialTab] = useState<ShopTab>('food');
  const [fridgeModalId, setFridgeModalId] = useState<string | null>(null);
  const [mailboxOpen, setMailboxOpen] = useState(false);
  const [promotionBanner, setPromotionBanner] = useState<{
    level: number;
    title: string;
    payMultiplier: number;
  } | null>(null);
  const promotionBannerTimerRef = useRef<number | null>(null);
  const [workGateOpen, setWorkGateOpen] = useState(false);
  const [workContext, setWorkContext] = useState<CityWorkContext>('all');
  const [cityMapOpen, setCityMapOpen] = useState(false);
  const [gateChoiceOpen, setGateChoiceOpen] = useState(false);
  const [activeScene, setActiveScene] = useState<'home' | 'park'>('home');
  const [quickGigOpen, setQuickGigOpen] = useState(false);
  const [wishesOpen, setWishesOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [penaltyOpen, setPenaltyOpen] = useState(false);
  const [lakeActionOpen, setLakeActionOpen] = useState(false);
  const [fishingOpen, setFishingOpen] = useState(false);
  const [activeFishingFish, setActiveFishingFish] = useState<FishSpecies | null>(null);
  const [cookingStoveId, setCookingStoveId] = useState<string | null>(null);
  const [activeCookingSession, setActiveCookingSession] = useState<{
    recipeId: RecipeId;
    stoveId: string;
  } | null>(null);
  const [basketballOpen, setBasketballOpen] = useState(false);
  const [flappyOpen, setFlappyOpen] = useState(false);
  const [simonOpen, setSimonOpen] = useState(false);
  const [easelModalOpen, setEaselModalOpen] = useState(false);
  const [collabOpen, setCollabOpen] = useState(false);
  const [collabSubmitting, setCollabSubmitting] = useState(false);
  const [collabError, setCollabError] = useState<string | null>(null);
  const [debugModalOpen, setDebugModalOpen] = useState(false);
  const [hudBubble, setHudBubble] = useState<{
    text: string;
    kind: 'speech' | 'thought';
    visible: boolean;
  } | null>(null);

  const [chatOpen, setChatOpen] = useState(false);
  const [chatSending, setChatSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatActiveRef = useRef(false);
  chatActiveRef.current = chatOpen || chatSending;

  const [diaryModal, setDiaryModal] = useState<{
    open: boolean;
    furnitureId: string | null;
    phase: DiaryViewPhase;
  }>({ open: false, furnitureId: null, phase: 'choice' });
  const [repairModal, setRepairModal] = useState<{
    open: boolean;
    furnitureId: string | null;
    initialMode: 'choice' | 'minigame';
  }>({ open: false, furnitureId: null, initialMode: 'choice' });

  const [placingType, setPlacingType] = useState<FurnitureType | null>(null);
  const [movingFurnitureId, setMovingFurnitureId] = useState<string | null>(null);
  const [editDraftPos, setEditDraftPos] = useState<Vec2 | null>(null);
  const [activeSeedToPlant, setActiveSeedToPlant] = useState<SeedType | null>(null);
  const [selectedFurnitureId, setSelectedFurnitureId] = useState<string | null>(null);

  const [cameraFollowsPet, setCameraFollowsPet] = useState(true);
  const [timeScale, setTimeScale] = useState<SimTimeScale>(1);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(timeOfDayRef.current);
  const [weather, setWeather] = useState<WeatherType>('sunny');
  const [clockText, setClockText] = useState<string>(() => formatClockText(new Date()));
  const [petRadialMenu, setPetRadialMenu] = useState<{
    open: boolean;
    screenX: number;
    screenY: number;
    openedAtTimestamp: number;
  }>({ open: false, screenX: 0, screenY: 0, openedAtTimestamp: 0 });
  const petRadialMenuRef = useRef(petRadialMenu);
  petRadialMenuRef.current = petRadialMenu;
  const [volumeLevel, setVolumeLevel] = useState<SoundVolumeLevel>(() => soundFx.getVolumeLevel());
  const [isMuted, setIsMuted] = useState(() => soundFx.isMuted());
  const [apiErrorBanner, setApiErrorBanner] = useState<string | null>(null);
  const [socialBattery, setSocialBattery] = useState<SocialBatteryState>(() =>
    readSocialBattery()
  );
  const [offlineNotice, setOfflineNotice] = useState<{
    hoursAway: number;
    affinityLoss: number;
    petName: string;
    summary: string;
  } | null>(null);

  const showSafeApiBanner = useCallback((msg: string | null) => {
    setApiErrorBanner(msg || null);
  }, []);

  const triggerHudBubble = useCallback(
    (text: string | null | undefined, kind: 'speech' | 'thought' = 'speech') => {
      const clean = typeof text === 'string' ? text.trim() : '';
      if (!clean) return;
      if (hudBubbleTimersRef.current.fade !== undefined) {
        window.clearTimeout(hudBubbleTimersRef.current.fade);
      }
      if (hudBubbleTimersRef.current.clear !== undefined) {
        window.clearTimeout(hudBubbleTimersRef.current.clear);
      }
      const fadeMs =
        clean.length > 50
          ? Math.min(8200, 6200 + Math.round((clean.length - 50) * 40))
          : 5400;
      setHudBubble({ text: clean, kind, visible: true });
      hudBubbleTimersRef.current.fade = window.setTimeout(() => {
        setHudBubble((prev) => (prev ? { ...prev, visible: false } : null));
      }, fadeMs);
      hudBubbleTimersRef.current.clear = window.setTimeout(() => {
        setHudBubble(null);
      }, fadeMs + 450);
    },
    []
  );

  useEffect(() => {
    return () => {
      if (hudBubbleTimersRef.current.fade !== undefined) {
        window.clearTimeout(hudBubbleTimersRef.current.fade);
      }
      if (hudBubbleTimersRef.current.clear !== undefined) {
        window.clearTimeout(hudBubbleTimersRef.current.clear);
      }
    };
  }, []);

  useEffect(() => {
    const syncBattery = () => {
      const nowMs = Date.now();
      setSocialBattery(readSocialBattery(nowMs));
      setQuickGigCharges(readQuickGigCharges(nowMs));
      setQuickGigHourlyCap(readQuickGigHourlyCap(nowMs));
    };
    syncBattery();
    const timer = window.setInterval(syncBattery, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleConsumeSocialBattery = useCallback((cost: number): boolean => {
    const next = consumeSocialBattery(cost);
    setSocialBattery({
      energy: next.energy,
      lastRechargeAt: next.lastRechargeAt,
      nextRechargeMs: next.nextRechargeMs,
    });
    return next.ok;
  }, []);

  const artworksRef = useRef<ArtworkEntry[]>(artworks);
  artworksRef.current = artworks;
  const discoveriesRef = useRef<DiscoveryEntry[]>(discoveries);
  discoveriesRef.current = discoveries;
  const diaryModalRef = useRef(diaryModal);
  diaryModalRef.current = diaryModal;

  placingTypeRef.current = placingType;
  movingFurnitureIdRef.current = movingFurnitureId;
  editDraftPosRef.current = editDraftPos;
  activeSeedRef.current = activeSeedToPlant;
  selectedFurnitureIdRef.current = selectedFurnitureId;
  timeScaleRef.current = timeScale;

  // LocalStorage persistence effects
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FURNITURE, JSON.stringify(furniture));
    } catch {
      // Ignore quota errors
    }
  }, [furniture]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.GARDEN, JSON.stringify(gardenPlots));
    } catch {
      // Ignore quota errors
    }
  }, [gardenPlots]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.COINS, JSON.stringify(coins));
    } catch {
      // Ignore quota errors
    }
  }, [coins]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DIRTY_DISHES, JSON.stringify(dirtyDishes));
    } catch {
      // Ignore quota errors
    }
  }, [dirtyDishes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ARTWORKS, JSON.stringify(artworks));
    } catch {
      // Ignore quota errors
    }
  }, [artworks]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DISCOVERIES, JSON.stringify(discoveries));
    } catch {
      // Ignore quota errors
    }
  }, [discoveries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DIARY, JSON.stringify(diaryEntries));
    } catch {
      // Ignore quota errors
    }
  }, [diaryEntries]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CHAT, JSON.stringify(chatMessages.slice(-40)));
    } catch {
      // Ignore quota errors
    }
  }, [chatMessages]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.UNLOCKED_ACCESSORIES, JSON.stringify(unlockedAccessories));
    } catch {
      // Ignore quota errors
    }
  }, [unlockedAccessories]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.FRIDGE_INVENTORY, JSON.stringify(fridgeInventory));
    } catch {
      // Ignore quota errors
    }
  }, [fridgeInventory]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.PANTRY_INGREDIENTS, JSON.stringify(pantry));
    } catch {
      // Ignore quota errors
    }
  }, [pantry]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.KNOWN_RECIPES, JSON.stringify(knownRecipes));
    } catch {
      // Ignore quota errors
    }
  }, [knownRecipes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HAS_GARDENING_KIT, JSON.stringify(hasGardeningKit));
    } catch {
      // Ignore quota errors
    }
  }, [hasGardeningKit]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HAS_FISHING_KIT, JSON.stringify(hasFishingKit));
    } catch {
      // Ignore quota errors
    }
  }, [hasFishingKit]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.STARTER_SEEDS, JSON.stringify(starterSeeds));
    } catch {
      // Ignore quota errors
    }
  }, [starterSeeds]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HOUSE_BILLS, JSON.stringify(houseBillState));
    } catch {
      // Ignore quota errors
    }
  }, [houseBillState]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.DAILY_WISHES, JSON.stringify(dailyWishes));
    } catch {
      // Ignore quota errors
    }
  }, [dailyWishes]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.HOUSE_TIER, JSON.stringify(houseTier));
    } catch {
      // Ignore quota errors
    }
  }, [houseTier]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ROOM_FLOORS, JSON.stringify(roomFloors));
    } catch {
      // Ignore quota errors
    }
  }, [roomFloors]);

  // Unlock Web Audio API on first gesture and pause inactivity affinity decay while player is active
  useEffect(() => {
    const markPlayerActive = () => {
      soundFx.unlock();
      petRef.current.secondsWithoutAttention = 0;
    };
    window.addEventListener('pointerdown', markPlayerActive, { passive: true });
    window.addEventListener('keydown', markPlayerActive, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', markPlayerActive);
      window.removeEventListener('keydown', markPlayerActive);
    };
  }, []);

  const addFloatingNotice = useCallback((x: number, y: number, text: string, color = '#047857') => {
    noticesRef.current.push({
      id: `${Date.now()}-${Math.random()}`,
      x,
      y,
      text,
      color,
      timer: 1.5,
      maxTimer: 1.5,
    });
  }, []);

  const incrementDirtyDishes = useCallback((delta = 1) => {
    setDirtyDishes((prev) => {
      const next = Math.max(0, prev + delta);
      dirtyDishesRef.current = next;
      return next;
    });
  }, []);

  const spawnParticleBurst = useCallback(
    (x: number, y: number, kind: ParticleKind = 'heart', count = 3) => {
      for (let i = 0; i < count; i++) {
        let vx = (Math.random() - 0.5) * 24;
        let vy = -(24 + Math.random() * 22);
        let size = 7 + Math.random() * 4;
        let maxTimer = 1.15;

        if (kind === 'star') {
          vx = (Math.random() - 0.5) * 68;
          vy = -(30 + Math.random() * 30);
          size = 6.5 + Math.random() * 4;
          maxTimer = 1.1;
        } else if (kind === 'water') {
          vx = (Math.random() - 0.5) * 84;
          vy = -(45 + Math.random() * 42);
          size = 4.5 + Math.random() * 3;
          maxTimer = 0.72;
        } else if (kind === 'dust') {
          vx = (Math.random() - 0.5) * 30;
          vy = -(8 + Math.random() * 12);
          size = 4.5 + Math.random() * 3;
          maxTimer = 0.52;
        }

        heartsRef.current.push({
          id: `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          x: x + (Math.random() - 0.5) * (kind === 'dust' ? 12 : 26),
          y: y + (Math.random() - 0.5) * (kind === 'dust' ? 6 : 14),
          vx,
          vy,
          size,
          timer: maxTimer,
          maxTimer,
          kind,
        });
      }
    },
    []
  );

  const spawnHeartBurst = useCallback(
    (x: number, y: number, count = 3) => {
      spawnParticleBurst(x, y, 'heart', count);
    },
    [spawnParticleBurst]
  );

  const persistPetSnapshot = useCallback((p: PetState) => {
    const now = Date.now();
    try {
      localStorage.setItem(
        STORAGE_KEYS.PET,
        JSON.stringify({
          name: p.name,
          gender: p.gender,
          initialTemperament: p.initialTemperament,
          appearance: p.appearance,
          x: p.x,
          y: p.y,
          hunger: p.hunger,
          energy: p.energy,
          mentalEnergy: p.mentalEnergy,
          hygiene: p.hygiene,
          health: p.health,
          inspiration: p.inspiration,
          boredom: p.boredom,
          affinity: p.affinity,
          workCount: p.workCount,
          neglectCount: p.neglectCount,
          state: p.state === 'WORKING' || p.state === 'SLEEPING' ? p.state : 'WANDERING',
          activeWorkReward: p.activeWorkReward,
          activeWorkLabel: p.activeWorkLabel,
          workStartTime: p.workStartTime,
          workDurationMs: p.workDurationMs,
          workEndTime: p.workEndTime,
          sleepEndTime: p.sleepEndTime,
          targetFurnitureId: p.targetFurnitureId,
          grumpyTimer: p.grumpyTimer,
          secondsWithoutAttention: p.secondsWithoutAttention,
          traits: p.traits,
          longTermMemory: p.longTermMemory,
          recentEvents: p.recentEvents,
          lastActiveAt: now,
          careerXp: p.careerXp ?? 0,
          careerLevel: p.careerLevel ?? 1,
          happinessPoints: p.happinessPoints ?? 0,
          lifetimeHappinessPoints: p.lifetimeHappinessPoints ?? 0,
          unlockedHappinessRewards: p.unlockedHappinessRewards ?? [],
          activeWorkXp: p.activeWorkXp,
          skills: sanitizePetSkills(p.skills),
        })
      );
      if (localStorage.getItem(STORAGE_KEYS.INITIALIZED)) {
        localStorage.setItem(STORAGE_KEYS.LAST_SEEN, String(now));
      }
    } catch {
      // Ignore quota issues
    }
  }, []);

  const syncFridgeFoodStock = useCallback((nextInv: FridgeInventory) => {
    const total = getTotalFridgeItems(nextInv);
    const updated = furnitureRef.current.map((item) =>
      item.type === 'fridge'
        ? { ...item, foodStock: total, maxFoodStock: Math.max(8, total) }
        : item
    );
    furnitureRef.current = updated;
    setFurniture(updated);
  }, []);

  const applyTraitGain = useCallback((pet: PetState, key: TraitKey, baseDelta: number): number => {
    const mult = pet.unlockedHappinessRewards?.includes('fast_observer') ? 1.3 : 1;
    const actual = Number((baseDelta * mult).toFixed(2));
    pet.traits[key] = Math.min(100, pet.traits[key] + actual);
    return actual;
  }, []);

  const applyAffinityGain = useCallback(
    (pet: PetState, baseDelta: number, isPetOrPraise = false): number => {
      let mult = pet.unlockedHappinessRewards?.includes('fast_observer') ? 1.3 : 1;
      if (isPetOrPraise && pet.unlockedHappinessRewards?.includes('friendship_master')) {
        mult *= 2;
      }
      const prev = pet.affinity;
      pet.affinity = Math.min(100, pet.affinity + Math.round(baseDelta * mult));
      return Math.max(0, Math.round(pet.affinity - prev));
    },
    []
  );

  const awardSkillXp = useCallback(
    (skillKey: SkillKey, amount: number, noticePos?: { x: number; y: number }) => {
      if (amount <= 0) return null;
      const pet = petRef.current;
      const currentSkills = sanitizePetSkills(pet.skills);
      const res = addSkillXp(currentSkills, skillKey, amount);
      pet.skills = res.nextSkills;
      const meta = SKILL_META.find((m) => m.key === skillKey) ?? SKILL_META[0];
      const fxX = noticePos?.x ?? pet.x;
      const fxY = (noticePos?.y ?? pet.y) - 42;
      if (res.leveledUp) {
        soundFx.playSkillLevelUp();
        spawnParticleBurst(pet.x, pet.y - 18, 'star', 8);
        addFloatingNotice(
          fxX,
          fxY,
          `${meta.emoji} ${meta.label} Nv. ${res.newLevel}!`,
          '#D97706'
        );
        pushPetMemory(pet, `Alcancei Nível ${res.newLevel} em ${meta.label}!`);
      } else {
        addFloatingNotice(fxX, fxY, `+${amount} XP ${meta.emoji} ${meta.label}`, '#0369A1');
      }
      setHudStats((prev) => ({
        ...prev,
        skills: sanitizePetSkills(pet.skills),
      }));
      persistPetSnapshot(pet);
      return res;
    },
    [addFloatingNotice, persistPetSnapshot, spawnParticleBurst]
  );

  const refreshDailyWishes = useCallback((existing?: DailyWish[]) => {
    const pet = petRef.current;
    const furn = furnitureRef.current;
    const next = generateDailyWishes(
      pet,
      {
        dirtyDishes: dirtyDishesRef.current,
        hasBrokenObject: furn.some((f) => Boolean(f.isBroken)),
        hasComputer: furn.some((f) => f.type === 'computer'),
        hasEasel: furn.some((f) => f.type === 'easel'),
        hasBath: furn.some((f) => isBathFurniture(f.type)),
        hasGardeningKit: hasGardeningKitRef.current,
      },
      existing ?? dailyWishesRef.current
    );
    dailyWishesRef.current = next;
    setDailyWishes(next);
  }, []);

  const syncHappinessAndBoosts = useCallback(
    (nowMs: number = Date.now(), notifyOnDeactivate = false) => {
      const pet = petRef.current;
      const prevRewards = pet.unlockedHappinessRewards ?? [];
      const res = applyRealTimeHappinessDecay(pet.happinessPoints ?? 0, nowMs);
      pet.happinessPoints = res.nextPoints;
      const nextRewards = getActiveHappinessRewards(res.nextPoints);
      pet.unlockedHappinessRewards = nextRewards;
      if (notifyOnDeactivate) {
        for (const prevId of prevRewards) {
          if (!nextRewards.includes(prevId)) {
            const meta = HAPPINESS_REWARDS.find((r) => r.id === prevId);
            if (meta) {
              addFloatingNotice(
                pet.x,
                pet.y - 38,
                `${meta.emoji} ${meta.name} desativado (< ${meta.cost} pts)`,
                '#DC2626'
              );
            }
          }
        }
      }
      return { points: res.nextPoints, rewards: nextRewards, decayed: res.decayed };
    },
    [addFloatingNotice]
  );

  const rollFreeWillAcceptance = useCallback((isChore = false): boolean => {
    const streak = freeWillStreakRef.current;
    const isBored = petRef.current.mentalEnergy < 30;
    const chance = isBored
      ? isChore
        ? streak >= 2
          ? 0.85
          : streak === 1
            ? 0.55
            : 0.25
        : streak >= 2
          ? 1.0
          : streak === 1
            ? 0.65
            : 0.35
      : streak >= 2
        ? 1.0
        : streak === 1
          ? 0.8
          : 0.5;
    const accepted = Math.random() < chance;
    const nextStreak = accepted ? 0 : Math.min(2, streak + 1);
    freeWillStreakRef.current = nextStreak;
    try {
      localStorage.setItem(STORAGE_KEYS.FREE_WILL_STREAK, String(nextStreak));
    } catch {
      // Ignore storage quota errors
    }
    return accepted;
  }, []);

  const completeWish = useCallback(
    (kind: DailyWishKind) => {
      const match = dailyWishesRef.current.find((w) => w.kind === kind);
      if (!match) return;
      const pet = petRef.current;
      syncHappinessAndBoosts(Date.now(), false);
      const prevRewards = pet.unlockedHappinessRewards ?? [];
      pet.happinessPoints = (pet.happinessPoints ?? 0) + match.points;
      pet.lifetimeHappinessPoints = (pet.lifetimeHappinessPoints ?? 0) + match.points;
      const nextRewards = getActiveHappinessRewards(pet.happinessPoints);
      pet.unlockedHappinessRewards = nextRewards;
      soundFx.playWishComplete();
      addFloatingNotice(
        pet.x,
        pet.y - 44,
        `⭐ Desejo "${match.title}" · +${match.points} Felicidade!`,
        '#D97706'
      );
      for (const rewardId of nextRewards) {
        if (!prevRewards.includes(rewardId)) {
          const reward = HAPPINESS_REWARDS.find((r) => r.id === rewardId);
          if (reward) {
            soundFx.playPromotion();
            addFloatingNotice(
              pet.x,
              pet.y - 62,
              `${reward.emoji} Boost ativo: ${reward.name}!`,
              '#059669'
            );
          }
        }
      }
      const remaining = dailyWishesRef.current.filter((w) => w.id !== match.id);
      refreshDailyWishes(remaining);
      setHudStats((prev) => ({
        ...prev,
        happinessPoints: pet.happinessPoints ?? 0,
        unlockedHappinessRewards: [...nextRewards],
      }));
      persistPetSnapshot(pet);
    },
    [addFloatingNotice, persistPetSnapshot, refreshDailyWishes, syncHappinessAndBoosts]
  );

  const awardWorkXpAndCheckPromotion = useCallback(
    (xpReward: number): { promoted: boolean; level: number; title: string; payMultiplier: number } => {
      const pet = petRef.current;
      const prevLevel = pet.careerLevel ?? getCareerLevelInfo(pet.careerXp ?? 0).level;
      const nextXp = (pet.careerXp ?? 0) + Math.max(0, Math.round(xpReward));
      pet.careerXp = nextXp;
      const nextInfo = getCareerLevelInfo(nextXp);
      pet.careerLevel = nextInfo.level;
      const promoted = nextInfo.level > prevLevel;
      if (promoted) {
        soundFx.playPromotion();
        pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 3.0);
        pet.bubbleText = `🎉 Fui promovido a ${nextInfo.title} (Nível ${nextInfo.level})!`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 5.5;
        lastSpokenBubbleRef.current = pet.bubbleText;
        pet.pendingDiaryEntry = true;
        pushPetMemory(
          pet,
          `Recebi uma promoção no trabalho! Agora sou Nível ${nextInfo.level} (${nextInfo.title}).`
        );
        setPromotionBanner({
          level: nextInfo.level,
          title: nextInfo.title,
          payMultiplier: nextInfo.payMultiplier,
        });
        if (promotionBannerTimerRef.current !== null) {
          window.clearTimeout(promotionBannerTimerRef.current);
        }
        promotionBannerTimerRef.current = window.setTimeout(() => {
          setPromotionBanner(null);
          promotionBannerTimerRef.current = null;
        }, 6500);
      }
      setHudStats((prev) => ({
        ...prev,
        careerXp: nextXp,
        careerLevel: nextInfo.level,
      }));
      return {
        promoted,
        level: nextInfo.level,
        title: nextInfo.title,
        payMultiplier: nextInfo.payMultiplier,
      };
    },
    []
  );

  const showKitNoticeBanner = useCallback((msg: string) => {
    setKitNoticeBanner(msg);
    if (kitBannerTimerRef.current !== null) {
      window.clearTimeout(kitBannerTimerRef.current);
    }
    kitBannerTimerRef.current = window.setTimeout(() => {
      setKitNoticeBanner(null);
      kitBannerTimerRef.current = null;
    }, 4500);
  }, []);

  const recordFurnitureUsage = useCallback(
    (furnitureId: string) => {
      const target = furnitureRef.current.find((f) => f.id === furnitureId);
      if (!target || !isBreakableFurniture(target.type) || target.isBroken) return;
      const pet = petRef.current;
      const hasCarefulTouch = Boolean(
        pet.unlockedHappinessRewards?.includes('stainless_steel') ||
          (pet.happinessPoints ?? 0) >= 300
      );
      const dmgResult = applyHiddenFurnitureDamage(target.damage ?? 0, hasCarefulTouch);
      const updated = furnitureRef.current.map((item) =>
        item.id === furnitureId
          ? {
              ...item,
              damage: dmgResult.nextDamage,
              wearCount: dmgResult.nextDamage,
              isBroken: dmgResult.broke,
            }
          : item
      );
      furnitureRef.current = updated;
      setFurniture(updated);
      if (dmgResult.broke) {
        soundFx.playStartle();
        spawnParticleBurst(
          target.x,
          target.y - 10,
          isWaterBrokenStyle(target.type) ? 'water' : 'star',
          7
        );
        const name = FURNITURE_CATALOG[target.type].shortName;
        addFloatingNotice(target.x, target.y - 30, `⚠️ ${name} quebrou!`, '#DC2626');
        pet.bubbleText = `Eita! ${name} quebrou e precisa de conserto!`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 4.2;
        lastSpokenBubbleRef.current = pet.bubbleText;
        refreshDailyWishes();
        persistPetSnapshot(pet);
      }
    },
    [addFloatingNotice, persistPetSnapshot, refreshDailyWishes, spawnParticleBurst]
  );

  const syncBillsAndCheck = useCallback(
    (nowMs: number = Date.now()) => {
      const evaluated = evaluateHouseBillState(
        houseBillStateRef.current,
        furnitureRef.current,
        nowMs
      );
      const prev = houseBillStateRef.current;
      const changed =
        evaluated.billJustArrived ||
        evaluated.utilitiesJustCut ||
        evaluated.nextState.powerWaterCut !== prev.powerWaterCut ||
        evaluated.nextState.currentBill?.id !== prev.currentBill?.id;

      if (changed) {
        houseBillStateRef.current = evaluated.nextState;
        setHouseBillState(evaluated.nextState);
        if (evaluated.billJustArrived) {
          soundFx.playBillAlert();
          addFloatingNotice(
            petRef.current.x,
            petRef.current.y - 40,
            '📬 Conta de Luz/Água chegou no Correio!',
            '#D97706'
          );
        }
        if (evaluated.utilitiesJustCut) {
          soundFx.playStartle();
          addFloatingNotice(
            petRef.current.x,
            petRef.current.y - 42,
            '⚡ Luz e Água cortadas! Pague no Correio!',
            '#DC2626'
          );
        }
      }
    },
    [addFloatingNotice]
  );

  const syncOfflineProgress = useCallback(
    (trigger: 'mount' | 'visibility') => {
      const now = Date.now();
      setSocialBattery(readSocialBattery(now));
      setQuickGigCharges(readQuickGigCharges(now));
      setQuickGigHourlyCap(readQuickGigHourlyCap(now));

      if (!hasExistingSave()) return;
      if (now - lastOfflineSyncAtRef.current < 1200) return;
      lastOfflineSyncAtRef.current = now;

      let prevSeenMs: number | undefined;
      try {
        const rawSeen = localStorage.getItem(STORAGE_KEYS.LAST_SEEN);
        if (rawSeen) {
          const parsedSeen = Number(rawSeen);
          if (Number.isFinite(parsedSeen) && parsedSeen > 0) {
            prevSeenMs = parsedSeen;
          }
        }
      } catch {
        // Ignore storage read errors
      }
      if (!prevSeenMs && petRef.current.lastActiveAt) {
        prevSeenMs = petRef.current.lastActiveAt;
      }
      if (!prevSeenMs) {
        try {
          localStorage.setItem(STORAGE_KEYS.LAST_SEEN, String(now));
        } catch {
          // Ignore
        }
        return;
      }

      const elapsedMs = Math.max(0, now - prevSeenMs);
      const elapsedSec = elapsedMs / 1000;
      const elapsedHours = elapsedMs / (1000 * 60 * 60);
      const pet = petRef.current;
      const gm = getGenderMeta(pet.gender);
      const summaryLines: string[] = [];

      // 1. Auto-finish offline work
      if (pet.state === 'WORKING') {
        if (pet.workEndTime && now >= pet.workEndTime) {
          const reward = pet.activeWorkReward > 0 ? pet.activeWorkReward : 65;
          const gigTitle = pet.activeWorkLabel || 'Turno na cidade';
          const xpEarned = pet.activeWorkXp ?? 40;
          pet.state = 'WANDERING';
          pet.x = WORK_GATE.approachX;
          pet.y = WORK_GATE.approachY;
          pet.stateTimer = 2.2;
          pet.workCooldown = 25;
          pet.isLookingAtScreen = true;
          pet.activeWorkReward = 0;
          pet.activeWorkLabel = null;
          pet.activeWorkXp = undefined;
          pet.workStartTime = undefined;
          pet.workDurationMs = undefined;
          pet.workEndTime = undefined;

          setCoins((c) => {
            const next = c + reward;
            coinsRef.current = next;
            return next;
          });
          soundFx.playCoin();
          const promo = awardWorkXpAndCheckPromotion(xpEarned);
          completeWish('work_shift');
          addFloatingNotice(
            WORK_GATE.approachX,
            WORK_GATE.approachY - 30,
            `+${reward} moedas`,
            '#D97706'
          );
          pushPetMemory(
            pet,
            `Terminei o trabalho "${gigTitle}" enquanto você estava fora e ganhei +${reward} moedas!`
          );
          pet.bubbleText = promo.promoted
            ? `Voltei promovido a ${promo.title}! +${reward} moedas!`
            : `Voltei do trabalho (${gigTitle})! Ganhei +${reward} moedas!`;
          pet.bubbleKind = 'speech';
          pet.bubbleTimer = 5.0;
          lastSpokenBubbleRef.current = pet.bubbleText;
          summaryLines.push(
            promo.promoted
              ? `Terminou "${gigTitle}", ganhou +${reward} moedas e foi promovido a ${promo.title}!`
              : `Terminou "${gigTitle}" e ganhou +${reward} moedas.`
          );
        } else if (pet.workEndTime && pet.workEndTime > now) {
          pet.stateTimer = Math.max(1, (pet.workEndTime - now) / 1000);
        }
      }

      // 2. Auto-finish or advance offline sleep
      if (pet.state === 'SLEEPING') {
        if (pet.sleepEndTime && now >= pet.sleepEndTime) {
          pet.energy = 98;
          pet.mentalEnergy = Math.max(pet.mentalEnergy, 96);
          pet.state = 'WANDERING';
          pet.stateTimer = 2.4;
          pet.targetFurnitureId = null;
          pet.sleepEndTime = undefined;
          summaryLines.push(`Dormiu super bem e recuperou toda a energia.`);
        } else if (elapsedSec >= 3) {
          const bedItem = furnitureRef.current.find((f) => f.id === pet.targetFurnitureId);
          const rate =
            bedItem?.type === 'bed_comfy'
              ? 28
              : bedItem?.type === 'bed'
                ? 14
                : bedItem?.type === 'mat'
                  ? 9.5
                  : 5.5;
          pet.energy = Math.min(98, pet.energy + elapsedSec * rate);
        }
      }

      // 3. Advance watered garden plots by real timestamp
      let gardenChanged = false;
      let readyCount = 0;
      const updatedPlots = gardenPlotsRef.current.map((plot) => {
        if (!plot.seed || !plot.watered || plot.stage >= 3) return plot;
        const info = SEED_CATALOG[plot.seed];
        const totalMs = info.growthSeconds * 1000;
        const endTime =
          plot.growthEndTime ?? now + Math.max(0, 1 - plot.growthProgress) * totalMs;
        if (now >= endTime) {
          gardenChanged = true;
          readyCount += 1;
          return {
            ...plot,
            growthProgress: 1,
            stage: 3 as const,
            watered: false,
            growthEndTime: undefined,
          };
        }
        const nextProgress = Math.max(
          plot.growthProgress,
          Math.min(1, 1 - (endTime - now) / totalMs)
        );
        const nextStage: 0 | 1 | 2 | 3 =
          nextProgress >= 1 ? 3 : nextProgress >= 0.5 ? 2 : 1;
        if (nextProgress !== plot.growthProgress || nextStage !== plot.stage) {
          gardenChanged = true;
        }
        return {
          ...plot,
          growthProgress: nextProgress,
          stage: nextStage,
          growthEndTime: endTime,
        };
      });
      if (gardenChanged) {
        gardenPlotsRef.current = updatedPlots;
        setGardenPlots(updatedPlots);
      }
      if (readyCount > 0) {
        summaryLines.push(`${readyCount} canteiro(s) da horta ficaram prontos para colher!`);
      }

      // 4. Proportional needs update with 15% safety floor (Toque Cuidadoso = 0.75x decay)
      if (elapsedSec >= 5) {
        const workFactor = pet.state === 'WORKING' ? 0.3 : 1;
        const stainlessFactor = pet.unlockedHappinessRewards?.includes('stainless_steel') ? 0.75 : 1;
        const applyFloorDecay = (val: number, drop: number) =>
          val > 15 ? Math.max(15, val - drop) : val;

        pet.hunger = applyFloorDecay(pet.hunger, elapsedHours * 5 * workFactor * stainlessFactor);
        pet.hygiene = applyFloorDecay(
          pet.hygiene ?? 100,
          elapsedHours * 7 * workFactor * stainlessFactor
        );
        if (pet.state !== 'SLEEPING') {
          pet.energy = applyFloorDecay(pet.energy, elapsedHours * 3.2 * workFactor);
        }
        pet.mentalEnergy = applyFloorDecay(pet.mentalEnergy, elapsedHours * 3.5 * workFactor);
      }

      // 5. Offline affinity decay (-5 per full hour away)
      const fullHours = Math.floor(elapsedMs / (1000 * 60 * 60));
      let actualLoss = 0;
      if (fullHours >= 1) {
        const prevAff = pet.affinity;
        const nextAff = Math.max(0, prevAff - fullHours * 5);
        actualLoss = Math.round(prevAff - nextAff);
        pet.affinity = nextAff;
        if (actualLoss > 0) {
          pushPetMemory(
            pet,
            `Você ficou ${fullHours}h fora e eu senti muito a sua falta (-${actualLoss} Afinidade).`
          );
        }
      }

      syncBillsAndCheck(now);
      syncHappinessAndBoosts(now, false);
      pet.lastActiveAt = now;
      persistPetSnapshot(pet);

      setHudStats({
        name: pet.name,
        gender: pet.gender,
        initialTemperament: pet.initialTemperament,
        hunger: pet.hunger,
        energy: pet.energy,
        mentalEnergy: pet.mentalEnergy,
        hygiene: pet.hygiene,
        health: pet.health,
        inspiration: pet.inspiration,
        affinity: pet.affinity,
        traits: { ...pet.traits },
        mood: describePetMood(pet),
        workCount: pet.workCount,
        state: pet.state,
        skills: sanitizePetSkills(pet.skills),
        careerXp: pet.careerXp ?? 0,
        careerLevel: pet.careerLevel ?? 1,
        happinessPoints: pet.happinessPoints ?? 0,
        unlockedHappinessRewards: [...(pet.unlockedHappinessRewards ?? [])],
        workStartTime: pet.workStartTime,
        workDurationMs: pet.workDurationMs,
        workEndTime: pet.workEndTime,
        activeWorkReward: pet.activeWorkReward,
        activeWorkXp: pet.activeWorkXp,
        activeWorkLabel: pet.activeWorkLabel,
        grumpyTimer: pet.grumpyTimer,
      });

      if (summaryLines.length > 0 || fullHours >= 1) {
        const awaySummary =
          fullHours >= 4
            ? `${pet.name} passou ${fullHours}h esperando você voltar, descansou e manteve os cuidados no mínimo seguro.`
            : fullHours >= 1
              ? `${pet.name} sentiu sua falta durante ${fullHours}h fora e ficou te esperando.`
              : `${pet.name} continuou a rotina enquanto você esteve fora.`;

        setOfflineNotice({
          hoursAway: fullHours,
          affinityLoss: actualLoss,
          petName: pet.name,
          summary:
            summaryLines.length > 0
              ? `${awaySummary} ${summaryLines.join(' ')}`
              : awaySummary,
        });
      }

      if (
        (trigger === 'mount' || trigger === 'visibility') &&
        elapsedMs > 90_000 &&
        pet.state !== 'WORKING' &&
        pet.state !== 'SLEEPING'
      ) {
        window.setTimeout(() => {
          if (petRef.current.state !== 'WORKING' && petRef.current.state !== 'SLEEPING') {
            startPetAffectionWalk(petRef.current, 'welcome_back');
          }
        }, 650);
      } else if (summaryLines.length > 0 && pet.state !== 'WORKING') {
        addFloatingNotice(
          pet.x,
          pet.y - 36,
          `Bem-vind${gm.suffixAO} de volta!`,
          '#059669'
        );
      }
    },
    [
      addFloatingNotice,
      awardWorkXpAndCheckPromotion,
      completeWish,
      persistPetSnapshot,
      syncBillsAndCheck,
      syncHappinessAndBoosts,
    ]
  );

  // Real-time lighting clock sync + natural weather progression + utility bills + offline sync on mount
  useEffect(() => {
    soundFx.setTimeOfDay(timeOfDayRef.current);
    const syncClock = () => {
      const now = new Date();
      const nextTod = getTimeOfDayFromClock(now);
      timeOfDayRef.current = nextTod;
      soundFx.setTimeOfDay(nextTod);
      setTimeOfDay(nextTod);
      setClockText(formatClockText(now));
      syncBillsAndCheck(now.getTime());
    };
    const clockTimer = window.setInterval(syncClock, 5000);

    const weatherTimer = window.setInterval(() => {
      const cur = weatherRef.current;
      let next: WeatherType = cur;
      const r = Math.random();
      if (cur === 'sunny') {
        if (r < 0.45) next = 'cloudy';
      } else if (cur === 'cloudy') {
        if (r < 0.4) next = 'rainy';
        else if (r < 0.8) next = 'sunny';
      } else {
        if (r < 0.55) next = 'cloudy';
        else if (r < 0.72) next = 'sunny';
      }
      if (next !== cur) {
        weatherRef.current = next;
        setWeather(next);
      }
    }, 85000);

    syncOfflineProgress('mount');

    return () => {
      window.clearInterval(clockTimer);
      window.clearInterval(weatherTimer);
    };
  }, [syncBillsAndCheck, syncOfflineProgress]);

  const waterPlotsFromRain = useCallback(() => {
    const now = Date.now();
    const wateredPlots: GardenPlot[] = [];
    const next = gardenPlotsRef.current.map((p) => {
      if (p.seed && p.stage < 3 && !p.watered) {
        wateredPlots.push(p);
        const remainingMs =
          Math.max(0.05, 1 - p.growthProgress) * SEED_CATALOG[p.seed].growthSeconds * 1000;
        return {
          ...p,
          watered: true,
          growthEndTime: p.growthEndTime ?? now + remainingMs,
        };
      }
      return p;
    });
    if (wateredPlots.length > 0) {
      gardenPlotsRef.current = next;
      setGardenPlots(next);
      soundFx.playWater();
      for (const wp of wateredPlots) {
        spawnParticleBurst(wp.x, wp.y - 6, 'water', 4);
      }
      addFloatingNotice(
        gardenPlotsRef.current[1]?.x ?? 1090,
        (gardenPlotsRef.current[1]?.y ?? 760) - 34,
        'Chuva regou a horta!',
        '#0284C7'
      );
    }
  }, [addFloatingNotice, spawnParticleBurst]);

  useEffect(() => {
    if (weather === 'rainy') {
      waterPlotsFromRain();
    }
  }, [weather, waterPlotsFromRain]);

  const handleCycleWeather = useCallback(() => {
    soundFx.unlock();
    const order: WeatherType[] = ['sunny', 'cloudy', 'rainy'];
    const next = order[(order.indexOf(weatherRef.current) + 1) % order.length];
    weatherRef.current = next;
    setWeather(next);
    const label =
      next === 'sunny' ? 'Ensolarado 🌤️' : next === 'cloudy' ? 'Nublado ☁️' : 'Chuvoso 🌧️';
    addFloatingNotice(petRef.current.x, petRef.current.y - 38, label, '#0284C7');
  }, [addFloatingNotice]);

  const cancelPlacementOrSeed = useCallback(() => {
    if (placingPaidPriceRef.current > 0) {
      const refund = placingPaidPriceRef.current;
      placingPaidPriceRef.current = 0;
      setCoins((c) => {
        const next = c + refund;
        coinsRef.current = next;
        return next;
      });
      addFloatingNotice(petRef.current.x, petRef.current.y - 30, `+${refund} reembolso`, '#D97706');
    }
    if (seedPaidPriceRef.current > 0) {
      const refund = seedPaidPriceRef.current;
      seedPaidPriceRef.current = 0;
      setCoins((c) => {
        const next = c + refund;
        coinsRef.current = next;
        return next;
      });
      addFloatingNotice(petRef.current.x, petRef.current.y - 30, `+${refund} reembolso`, '#D97706');
    }
    editDraggingRef.current = false;
    editDraftPosRef.current = null;
    pendingStarterSeedRef.current = null;
    setEditDraftPos(null);
    setPlacingType(null);
    setMovingFurnitureId(null);
    setActiveSeedToPlant(null);
  }, [addFloatingNotice]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        cancelPlacementOrSeed();
        setSelectedFurnitureId(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cancelPlacementOrSeed]);

  // Trigger Flagra if caught sneaking at diary
  const triggerDiaryCaught = useCallback(() => {
    const pet = petRef.current;
    pet.affinity = Math.max(0, pet.affinity - 12);
    pet.grumpyTimer = 20;
    pet.isLookingAtScreen = true;
    pet.bubbleText = 'Ei!! Isso é privado!';
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 4.8;
    pet.pendingDiaryEntry = true;
    pushPetMemory(pet, 'Peguei o humano tentando ler meu diário escondido!');
    soundFx.playCaught();
    setDiaryModal((prev) => ({ ...prev, phase: 'caught' }));
  }, []);

  // 1. Local Procedural Painting Handler (Solo encouragement OR 25-min zero-API autonomy)
  const handleRequestArtwork = useCallback(
    async (petSnapshot: PetState) => {
      const isSoloEncouraged = soloPaintRequestedRef.current;
      soloPaintRequestedRef.current = false;

      if (
        paintInFlightRef.current ||
        chatActiveRef.current ||
        (!isSoloEncouraged && !canRunAutonomousPaint())
      ) {
        const pet = petRef.current;
        if (pet.state === 'PAINTING') {
          pet.state = 'WANDERING';
          pet.targetFurnitureId = null;
          pet.paintCooldown = 90;
        }
        return;
      }

      paintInFlightRef.current = true;
      if (!isSoloEncouraged) {
        markAutonomousPaintUsed();
      }

      try {
        // Brief painting pause so the pet performs the easel animation before revealing the canvas
        await new Promise<void>((resolve) => {
          window.setTimeout(resolve, 1800);
        });

        const curPet = petRef.current;
        if (curPet.state === 'WORKING') {
          return;
        }

        const mood = describePetMood(curPet);
        const previousTitles = artworksRef.current.slice(0, 6).map((a) => a.title);
        const generated = generateProceduralPainting({
          petName: curPet.name || petSnapshot.name,
          gender: curPet.gender,
          mood,
          timeOfDay: timeOfDayRef.current,
          appearance: curPet.appearance,
          previousTitles,
          isCollaborative: false,
        });

        const newEntry: ArtworkEntry = {
          id: `art-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: generated.title,
          explanation: generated.explanation,
          svg: generated.svg,
          mood,
          timeOfDay: timeOfDayRef.current,
          createdAt: Date.now(),
        };

        setArtworks((prev) => [newEntry, ...prev]);
        setGalleryTab('art');
        setHasUnreadGallery(true);
        soundFx.playArtworkReady();

        applyTraitGain(curPet, 'artistico', 3);
        awardSkillXp('criatividade', 15, { x: curPet.x, y: curPet.y });
        pushPetMemory(curPet, `Pintei o quadro "${generated.title}" no cavalete!`);
        curPet.state = 'CALLING_PLAYER';
        curPet.stateTimer = 5.0;
        curPet.targetFurnitureId = null;
        curPet.paintCooldown = 120;
        curPet.boredom = 0;
        curPet.inspiration = Math.min(100, Math.max(55, curPet.inspiration + 12));
        curPet.isLookingAtScreen = true;
        curPet.bubbleText = 'Terminei um desenho! Vem ver!';
        curPet.bubbleKind = 'speech';
        curPet.bubbleTimer = 5.0;
        lastSpokenBubbleRef.current = curPet.bubbleText;
        lastHudBubbleRef.current = curPet.bubbleText;
        triggerHudBubble(curPet.bubbleText, 'speech');
        completeWish('paint_art');
        persistPetSnapshot(curPet);
      } finally {
        paintInFlightRef.current = false;
      }
    },
    [applyTraitGain, awardSkillXp, completeWish, persistPetSnapshot, triggerHudBubble]
  );

  // 1b. Collaborative Easel Pre-Validation (Checks ⚡ and Free Will BEFORE opening the canvas)
  const handleStartCollabPaintRequest = useCallback(() => {
    const pet = petRef.current;
    setEaselModalOpen(false);
    if (pet.state === 'WORKING') {
      const msg = `${pet.name} está trabalhando agora e não pode pintar!`;
      addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
      triggerHudBubble(msg, 'thought');
      return;
    }

    const freshBattery = readSocialBattery();
    setSocialBattery(freshBattery);
    if (freshBattery.energy < 1) {
      const msg = 'Sem energia social (0 ⚡) para desenhar juntos agora!';
      addFloatingNotice(pet.x, pet.y - 28, 'Sem energia social (0 ⚡)!', '#DC2626');
      triggerHudBubble(msg, 'thought');
      return;
    }

    // Consume 1 ⚡ and run Free Will check (with Pity System) BEFORE the player spends time sketching
    handleConsumeSocialBattery(1);
    const accepted = rollFreeWillAcceptance();
    if (!accepted) {
      setSelectedFurnitureId(null);
      pet.secondsWithoutAttention = 0;
      pet.isLookingAtScreen = true;
      pet.interactionPauseTimer = Math.max(pet.interactionPauseTimer, 2.5);
      pet.bubbleText = getFreeWillRefusalLine(pet, 'easel');
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.2;
      lastSpokenBubbleRef.current = pet.bubbleText;
      lastHudBubbleRef.current = pet.bubbleText;
      triggerHudBubble(pet.bubbleText, 'speech');
      soundFx.playPetVoice(pet.affinity < 26 ? 'grumpy' : 'happy', 2);
      addFloatingNotice(pet.x, pet.y - 34, 'Recusou desenhar (-1 ⚡)', '#6C6054');
      return;
    }

    setCollabError(null);
    setCollabOpen(true);
  }, [addFloatingNotice, handleConsumeSocialBattery, rollFreeWillAcceptance, triggerHudBubble]);

  // 1c. Encourage Pet to Paint Solo (Free, 0 ⚡, local procedural canvas)
  const handleEncourageSoloPaint = useCallback(() => {
    const pet = petRef.current;
    setEaselModalOpen(false);
    if (pet.state === 'WORKING') {
      addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
      triggerHudBubble(`${pet.name} está trabalhando agora!`, 'thought');
      return;
    }
    if (paintInFlightRef.current) {
      addFloatingNotice(pet.x, pet.y - 28, 'Já está pintando agora!', '#059669');
      return;
    }
    const easel = furnitureRef.current.find((f) => f.type === 'easel');
    if (!easel) {
      addFloatingNotice(pet.x, pet.y - 28, 'Coloque um cavalete primeiro!', '#DC2626');
      return;
    }
    setSelectedFurnitureId(null);
    pet.secondsWithoutAttention = 0;
    soloPaintRequestedRef.current = true;
    sendPetToPaint(pet, easel);
    lastSpokenBubbleRef.current = pet.bubbleText;
    lastHudBubbleRef.current = pet.bubbleText;
    triggerHudBubble(pet.bubbleText, 'speech');
    soundFx.playPetVoice('happy', 2);
  }, [addFloatingNotice, triggerHudBubble]);

  // Finalizes collaborative painting (from Gemini API OR 12s procedural fallback)
  const finalizeCollabArtwork = useCallback(
    (
      data: { title: string; explanation: string; svg: string },
      usedFallback = false
    ) => {
      if (collabCompletedRef.current) return;
      collabCompletedRef.current = true;

      const pet = petRef.current;
      const mood = describePetMood(pet);
      const newEntry: ArtworkEntry = {
        id: `collab-art-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        title: data.title,
        explanation: data.explanation,
        svg: data.svg,
        mood,
        timeOfDay: timeOfDayRef.current,
        createdAt: Date.now(),
        isCollaborative: true,
      };

      setArtworks((prev) => [newEntry, ...prev]);
      setGalleryTab('art');
      setGalleryOpen(true);
      setHasUnreadGallery(false);
      if (!usedFallback) {
        setApiErrorBanner(null);
      }
      soundFx.playArtworkReady();

      const inAtelier =
        houseTierRef.current === 3 &&
        furnitureRef.current.some(
          (f) => f.type === 'easel' && isPointInRoom(f.x, f.y, 'bedroom2', 3)
        );
      const affDelta = applyAffinityGain(pet, 4);
      applyTraitGain(pet, 'artistico', inAtelier ? 5 : 4);
      awardSkillXp('criatividade', inAtelier ? 18 : 12, { x: pet.x, y: pet.y });
      pet.inspiration = Math.min(100, pet.inspiration + (inAtelier ? 18 : 12));
      pet.boredom = 0;
      if (pet.grumpyTimer > 0) {
        pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 10);
      }
      if (inAtelier) {
        addFloatingNotice(
          pet.x,
          pet.y - 54,
          '✨ Bônus do 2º Quarto (Ateliê)! +6 Inspiração',
          '#7C3AED'
        );
      }
      pet.happyEyesTimer = 2.4;
      pet.isLookingAtScreen = true;
      pet.bubbleText = `Olha nossa obra em parceria: "${data.title}"!`;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 5.0;
      lastSpokenBubbleRef.current = pet.bubbleText;
      lastHudBubbleRef.current = pet.bubbleText;
      triggerHudBubble(pet.bubbleText, 'speech');
      pet.pendingDiaryEntry = true;
      pushPetMemory(pet, `Fiz uma pintura em parceria com o humano: "${data.title}"!`);

      addFloatingNotice(
        pet.x,
        pet.y - 36,
        usedFallback
          ? `+${affDelta} Afinidade · 🎨 Obra concluída localmente!`
          : `+${affDelta} Afinidade · 🤝 Obra em Parceria!`,
        '#EC4899'
      );
      completeWish('paint_art');
      setHudStats((prev) => ({
        ...prev,
        affinity: pet.affinity,
        inspiration: pet.inspiration,
        traits: { ...pet.traits },
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
      setCollabSubmitting(false);
      setCollabError(null);
      setCollabOpen(false);
    },
    [
      addFloatingNotice,
      applyAffinityGain,
      applyTraitGain,
      awardSkillXp,
      completeWish,
      persistPetSnapshot,
      triggerHudBubble,
    ]
  );

  // 1d. Collaborative Easel Painting Submit (with 12s auto-fallback so it never hangs)
  const handleSubmitCollabPaint = useCallback(
    async (imageBase64: string) => {
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        setCollabError('Seu pet está trabalhando agora e não pode pintar!');
        return;
      }

      const attemptId = ++collabAttemptIdRef.current;
      collabCompletedRef.current = false;
      setCollabSubmitting(true);
      setCollabError(null);
      pet.secondsWithoutAttention = 0;

      const mood = describePetMood(pet);
      const runFallback = () => {
        if (attemptId !== collabAttemptIdRef.current || collabCompletedRef.current) return;
        const fallback = generateProceduralPainting({
          petName: pet.name,
          gender: pet.gender,
          mood,
          timeOfDay: timeOfDayRef.current,
          appearance: pet.appearance,
          previousTitles: artworksRef.current.slice(0, 6).map((a) => a.title),
          isCollaborative: true,
        });
        finalizeCollabArtwork(fallback, true);
      };

      try {
        const timeoutPromise = new Promise<null>((resolve) => {
          window.setTimeout(() => resolve(null), 12000);
        });
        const apiPromise = collaborativePaintArtwork({
          imageBase64,
          petName: pet.name,
          gender: pet.gender,
          initialTemperament: pet.initialTemperament,
          affinity: pet.affinity,
          hygiene: pet.hygiene ?? 100,
          hunger: pet.hunger,
          mood,
          timeOfDay: timeOfDayRef.current,
        });

        const res = await Promise.race([apiPromise, timeoutPromise]);
        if (attemptId !== collabAttemptIdRef.current || collabCompletedRef.current) return;

        if (!res || !res.ok || !res.data.svg || !res.data.title || !res.data.explanation) {
          runFallback();
          return;
        }

        finalizeCollabArtwork(
          {
            title: res.data.title,
            explanation: res.data.explanation,
            svg: res.data.svg,
          },
          false
        );
      } catch {
        runFallback();
      }
    },
    [finalizeCollabArtwork]
  );

  const handleCollabTimeoutFallback = useCallback(() => {
    if (collabCompletedRef.current) return;
    const pet = petRef.current;
    const mood = describePetMood(pet);
    const fallback = generateProceduralPainting({
      petName: pet.name,
      gender: pet.gender,
      mood,
      timeOfDay: timeOfDayRef.current,
      appearance: pet.appearance,
      previousTitles: artworksRef.current.slice(0, 6).map((a) => a.title),
      isCollaborative: true,
    });
    finalizeCollabArtwork(fallback, true);
  }, [finalizeCollabArtwork]);

  // 2. Gemini Internet Discovery Handler (30-min autonomous AI cooldown; silent resilience)
  const handleRequestDiscovery = useCallback(
    async (petSnapshot: PetState) => {
      if (
        discoveryInFlightRef.current ||
        chatActiveRef.current ||
        !canRunAutonomousAi()
      ) {
        return;
      }
      discoveryInFlightRef.current = true;
      markAutonomousAiUsed();

      try {
        const mood = describePetMood(petSnapshot);
        const previousTopics = discoveriesRef.current.slice(0, 8).map((d) => d.topic);

        const res = await discoverPetKnowledge({
          petName: petSnapshot.name,
          gender: petSnapshot.gender,
          initialTemperament: petSnapshot.initialTemperament,
          affinity: petSnapshot.affinity,
          hygiene: petSnapshot.hygiene ?? 100,
          mood,
          traits: petSnapshot.traits,
          previousTopics,
        });

        if (!res.ok || !res.data.topic || !res.data.learned) {
          const pet = petRef.current;
          if (!res.ok && (res.code === 'NO_API_KEY' || res.code === 'INVALID_API_KEY')) {
            pet.computerCooldown = 180;
            showSafeApiBanner(res.error);
          } else {
            pet.computerCooldown = 90;
            pet.activeComputerActivity = null;
            pet.state = 'WANDERING';
            pet.targetFurnitureId = null;
            pet.bubbleText = 'Vou descansar os olhos e pesquisar depois...';
            pet.bubbleKind = 'thought';
            pet.bubbleTimer = 3.0;
          }
          return;
        }

        const traitKey: TraitKey = res.data.traitKey ?? 'curioso';
        const traitDelta = res.data.traitDelta ?? 3;

        const newDisc: DiscoveryEntry = {
          id: `disc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          topic: res.data.topic,
          learned: res.data.learned,
          traitKey,
          traitDelta,
          mood,
          createdAt: Date.now(),
        };

        setDiscoveries((prev) => [newDisc, ...prev]);
        setGalleryTab('discoveries');
        setHasUnreadGallery(true);
        setApiErrorBanner(null);
        soundFx.playDiscovery();

        const pet = petRef.current;
        applyTraitGain(pet, traitKey, traitDelta);
        awardSkillXp('criatividade', 12, { x: pet.x, y: pet.y });
        pet.pendingDiaryEntry = true;
        pushPetMemory(pet, `Pesquisei na internet sobre "${res.data.topic}".`);
        pet.state = 'CALLING_PLAYER';
        pet.stateTimer = 4.6;
        pet.targetFurnitureId = null;
        pet.computerCooldown = 70;
        pet.isLookingAtScreen = true;
        pet.bubbleText = 'Ei! Olha o que eu descobri na internet!';
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 5.0;
        completeWish('pc_research');
      } finally {
        discoveryInFlightRef.current = false;
      }
    },
    [applyTraitGain, awardSkillXp, completeWish, showSafeApiBanner]
  );

  const focusCameraOnPet = useCallback(() => {
    const pet = petRef.current;
    cameraRef.current.follow = true;
    cameraRef.current.x = Math.max(120, Math.min(WORLD_WIDTH - 120, pet.x));
    cameraRef.current.y = Math.max(100, Math.min(WORLD_HEIGHT - 100, pet.y));
    setCameraFollowsPet(true);
  }, []);

  const triggerFreeWillRefusal = useCallback(
    (activity: FreeWillActivity, noticeText: string) => {
      const pet = petRef.current;
      pet.secondsWithoutAttention = 0;
      pet.isLookingAtScreen = true;
      pet.interactionPauseTimer = Math.max(pet.interactionPauseTimer, 2.5);
      pet.bubbleText = getFreeWillRefusalLine(pet, activity);
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.2;
      lastSpokenBubbleRef.current = pet.bubbleText;
      lastHudBubbleRef.current = pet.bubbleText;
      triggerHudBubble(pet.bubbleText, 'speech');
      soundFx.playPetVoice(pet.affinity < 26 ? 'grumpy' : 'happy', 2);
      addFloatingNotice(pet.x, pet.y - 34, noticeText, '#6C6054');
      setSelectedFurnitureId(null);
    },
    [addFloatingNotice, triggerHudBubble]
  );

  // 2b. Player-Suggested Computer Research (1 ⚡ Social Battery, 50% Free Will roll)
  const handleSuggestPcResearch = useCallback(
    async (computerId: string) => {
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }
      if (discoveryInFlightRef.current) {
        addFloatingNotice(pet.x, pet.y - 28, 'Já está pesquisando agora!', '#0284C7');
        return;
      }

      const pcItem = furnitureRef.current.find((f) => f.id === computerId);
      if (pcItem?.isBroken) {
        addFloatingNotice(pcItem.x, pcItem.y - 28, 'PC quebrado! Conserte antes.', '#DC2626');
        return;
      }
      if (houseBillStateRef.current.powerWaterCut) {
        addFloatingNotice(pet.x, pet.y - 28, 'Luz cortada! Pague a conta no Correio!', '#DC2626');
        return;
      }

      const freshBattery = readSocialBattery();
      setSocialBattery(freshBattery);
      if (freshBattery.energy < 1) {
        addFloatingNotice(
          pet.x,
          pet.y - 28,
          'Sem energia social (0 ⚡)!',
          '#DC2626'
        );
        return;
      }

      // Consumes 1 ⚡ immediately BEFORE the Free Will Pity roll
      handleConsumeSocialBattery(1);
      const accepted = rollFreeWillAcceptance();
      if (!accepted) {
        triggerFreeWillRefusal('pc', 'Recusou pesquisar (-1 ⚡)');
        return;
      }

      setSelectedFurnitureId(null);
      focusCameraOnPet();
      discoveryInFlightRef.current = true;

      pet.secondsWithoutAttention = 0;
      pet.targetFurnitureId = pcItem?.id ?? null;
      pet.targetPlotId = null;
      pet.activeComputerActivity = 'research';
      pet.state = 'BROWSING';
      pet.stateTimer = 5.0;
      pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 10);
      pet.bubbleText = '🔍 Boa ideia! Vou pesquisar no PC agora!';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.6;
      lastSpokenBubbleRef.current = pet.bubbleText;
      if (pcItem) {
        recordFurnitureUsage(pcItem.id);
      }

      try {
        const mood = describePetMood(pet);
        const previousTopics = discoveriesRef.current.slice(0, 8).map((d) => d.topic);
        const res = await discoverPetKnowledge({
          petName: pet.name,
          gender: pet.gender,
          initialTemperament: pet.initialTemperament,
          affinity: pet.affinity,
          hygiene: pet.hygiene ?? 100,
          mood,
          traits: pet.traits,
          previousTopics,
        });

        if (!res.ok || !res.data.topic || !res.data.learned) {
          if (!res.ok && (res.code === 'NO_API_KEY' || res.code === 'INVALID_API_KEY')) {
            showSafeApiBanner(res.error);
          }
          pet.activeComputerActivity = null;
          pet.state = 'WANDERING';
          pet.targetFurnitureId = null;
          pet.bubbleText = 'A internet deu uma travada agora...';
          pet.bubbleKind = 'thought';
          pet.bubbleTimer = 3.0;
          return;
        }

        const traitKey: TraitKey = res.data.traitKey ?? 'curioso';
        const traitDelta = res.data.traitDelta ?? 3;
        const newDisc: DiscoveryEntry = {
          id: `disc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          topic: res.data.topic,
          learned: res.data.learned,
          traitKey,
          traitDelta,
          mood,
          createdAt: Date.now(),
        };

        setDiscoveries((prev) => [newDisc, ...prev]);
        setGalleryTab('discoveries');
        setHasUnreadGallery(true);
        setApiErrorBanner(null);
        soundFx.playDiscovery();

        const pcInStudio =
          houseTierRef.current === 3 &&
          Boolean(pcItem && isPointInRoom(pcItem.x, pcItem.y, 'bedroom2', 3));
        applyTraitGain(pet, traitKey, pcInStudio ? traitDelta + 1 : traitDelta);
        const affGain = applyAffinityGain(pet, 2);
        awardSkillXp('criatividade', pcInStudio ? 18 : 12, { x: pet.x, y: pet.y });
        if (pcInStudio) {
          pet.inspiration = Math.min(100, pet.inspiration + 6);
          addFloatingNotice(
            pet.x,
            pet.y - 54,
            '✨ Bônus de Foco no 2º Quarto!',
            '#7C3AED'
          );
        }
        pet.pendingDiaryEntry = true;
        pushPetMemory(pet, `Pesquisei sobre "${res.data.topic}" no PC por sugestão do humano!`);
        pet.activeComputerActivity = null;
        pet.state = 'CALLING_PLAYER';
        pet.stateTimer = 4.6;
        pet.targetFurnitureId = null;
        pet.computerCooldown = 50;
        pet.isLookingAtScreen = true;
        pet.bubbleText = `Ei! Olha o que eu descobri: "${res.data.topic}"!`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 5.0;
        lastSpokenBubbleRef.current = pet.bubbleText;
        addFloatingNotice(
          pet.x,
          pet.y - 34,
          `+${affGain} Afinidade · Nova Descoberta!`,
          '#0284C7'
        );
        completeWish('pc_research');
        persistPetSnapshot(pet);
      } finally {
        discoveryInFlightRef.current = false;
      }
    },
    [
      addFloatingNotice,
      applyAffinityGain,
      applyTraitGain,
      awardSkillXp,
      completeWish,
      focusCameraOnPet,
      handleConsumeSocialBattery,
      persistPetSnapshot,
      recordFurnitureUsage,
      rollFreeWillAcceptance,
      showSafeApiBanner,
      triggerFreeWillRefusal,
    ]
  );

  // 3. Gemini Secret Diary Entry Handler (30-min autonomous AI cooldown; silent resilience)
  const handleRequestDiary = useCallback(
    async (petSnapshot: PetState) => {
      if (
        diaryInFlightRef.current ||
        chatActiveRef.current ||
        !canRunAutonomousAi()
      ) {
        const pet = petRef.current;
        if (pet.state === 'WRITING_DIARY') {
          pet.state = 'WANDERING';
          pet.targetFurnitureId = null;
          pet.diaryCooldown = 120;
        }
        return;
      }
      diaryInFlightRef.current = true;
      markAutonomousAiUsed();

      try {
        const mood = describePetMood(petSnapshot);
        const lastArt = artworksRef.current[0]?.title ?? '';
        const lastDisc = discoveriesRef.current[0]?.topic ?? '';

        const res = await writePetDiary({
          petName: petSnapshot.name,
          gender: petSnapshot.gender,
          initialTemperament: petSnapshot.initialTemperament,
          mood,
          affinity: petSnapshot.affinity,
          hunger: petSnapshot.hunger,
          energy: petSnapshot.energy,
          hygiene: petSnapshot.hygiene ?? 100,
          health: petSnapshot.health,
          traits: petSnapshot.traits,
          timeOfDay: timeOfDayRef.current,
          weather: weatherRef.current,
          recentEvents: petSnapshot.recentEvents,
          lastArtwork: lastArt,
          lastDiscovery: lastDisc,
        });

        if (!res.ok || !res.data.title || !res.data.content) {
          const pet = petRef.current;
          if (!res.ok && (res.code === 'NO_API_KEY' || res.code === 'INVALID_API_KEY')) {
            pet.diaryCooldown = 180;
            showSafeApiBanner(res.error);
          } else {
            pet.diaryCooldown = 180;
          }
          return;
        }

        const entry: DiaryEntry = {
          id: `diary-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title: res.data.title,
          content: res.data.content,
          mood,
          affinityAtTime: Math.round(petSnapshot.affinity),
          createdAt: Date.now(),
        };

        setDiaryEntries((prev) => [entry, ...prev]);
        setApiErrorBanner(null);
      } finally {
        diaryInFlightRef.current = false;
      }
    },
    [showSafeApiBanner]
  );

  useEffect(() => {
    const saveOnExit = () => {
      persistPetSnapshot(petRef.current);
    };
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        saveOnExit();
      } else if (document.visibilityState === 'visible') {
        soundFx.resumeIfUnlocked();
        syncOfflineProgress('visibility');
      }
    };
    window.addEventListener('beforeunload', saveOnExit);
    window.addEventListener('pagehide', saveOnExit);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('beforeunload', saveOnExit);
      window.removeEventListener('pagehide', saveOnExit);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [persistPetSnapshot, syncOfflineProgress]);

  const runBackgroundMemoryUpdate = useCallback(
    async (recentMessages: ChatMessage[]) => {
      if (memoryInFlightRef.current) return;
      memoryInFlightRef.current = true;
      try {
        const pet = petRef.current;
        const res = await summarizePetMemory({
          petName: pet.name,
          gender: pet.gender,
          initialTemperament: pet.initialTemperament,
          affinity: pet.affinity,
          currentMemory: pet.longTermMemory,
          recentMessages: recentMessages.slice(-8),
          recentEvents: pet.recentEvents.slice(0, 6),
        });
        if (res.ok && typeof res.data.longTermMemory === 'string') {
          const updated = res.data.longTermMemory.trim().slice(0, 400);
          if (updated) {
            petRef.current.longTermMemory = updated;
            persistPetSnapshot(petRef.current);
          }
        }
      } catch {
        // Silent background failure
      } finally {
        memoryInFlightRef.current = false;
      }
    },
    [persistPetSnapshot]
  );

  // 4. Direct Memory Chat Handler (1 ⚡ Social Battery per reply, +2+ affinity)
  const handleSendChatMessage = useCallback(
    async (text: string) => {
      const freshBattery = readSocialBattery();
      setSocialBattery(freshBattery);
      if (freshBattery.energy < 1) {
        return;
      }

      const userMsg: ChatMessage = {
        id: `msg-${Date.now()}-u`,
        sender: 'user',
        text,
        createdAt: Date.now(),
      };
      if (sentChatCountRef.current === null) {
        sentChatCountRef.current = chatMessages.filter((m) => m.sender === 'user').length;
      }
      sentChatCountRef.current += 1;
      const shouldSummarizeMemory = sentChatCountRef.current % 8 === 0;

      setChatMessages((prev) => [...prev, userMsg]);
      setChatError(null);
      setChatSending(true);

      try {
        const pet = petRef.current;
        pet.secondsWithoutAttention = 0;
        const mood = describePetMood(pet);
        const recentArtTitles = artworksRef.current.slice(0, 5).map((art) => art.title);
        const recentDiscoveryTitles = discoveriesRef.current
          .slice(0, 5)
          .map((disc) => disc.topic);

        const res = await chatWithPet({
          message: text,
          petName: pet.name,
          gender: pet.gender,
          initialTemperament: pet.initialTemperament,
          mood,
          affinity: pet.affinity,
          hunger: pet.hunger,
          energy: pet.energy,
          hygiene: pet.hygiene ?? 100,
          health: pet.health,
          isGrumpy: pet.grumpyTimer > 0 || pet.affinity < 26 || (pet.hygiene ?? 100) < 25,
          weather: weatherRef.current,
          longTermMemory: pet.longTermMemory,
          recentArtTitles,
          recentDiscoveryTitles,
          recentEvents: pet.recentEvents.slice(0, 4),
          history: chatMessages.slice(-6),
        });

        if (!res.ok || !res.data.reply) {
          const errText = res.ok
            ? 'Seu pet ficou pensativo e não concluiu a resposta. Tente novamente!'
            : res.error;
          setChatError(errText);
          if (!res.ok && (res.code === 'NO_API_KEY' || res.code === 'INVALID_API_KEY')) {
            showSafeApiBanner(errText);
          }
          return;
        }

        handleConsumeSocialBattery(1);

        const petMsg: ChatMessage = {
          id: `msg-${Date.now()}-p`,
          sender: 'pet',
          text: res.data.reply,
          createdAt: Date.now(),
        };
        setChatMessages((prev) => [...prev, petMsg]);
        setChatError(null);
        setApiErrorBanner(null);
        soundFx.playChatReply();

        const affDelta = applyAffinityGain(pet, Math.max(2, res.data.affinityDelta ?? 2));
        if (res.data.traitKey && res.data.traitDelta) {
          applyTraitGain(pet, res.data.traitKey, res.data.traitDelta);
        }
        if (pet.grumpyTimer > 0) {
          pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 6);
        }
        addFloatingNotice(pet.x, pet.y - 34, `+${affDelta} Afinidade`, '#EC4899');
        setHudStats((prev) => ({
          ...prev,
          affinity: pet.affinity,
        }));
        pet.pendingDiaryEntry = true;
        pushPetMemory(pet, `Conversei com o humano sobre: "${text.slice(0, 50)}"`);

        pet.bubbleText =
          res.data.reply.length > 72 ? `${res.data.reply.slice(0, 69)}...` : res.data.reply;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 4.2;

        if (shouldSummarizeMemory) {
          void runBackgroundMemoryUpdate([...chatMessages.slice(-6), userMsg, petMsg]);
        }
      } catch {
        setChatError('Seu pet se distraiu por um momento. Tente enviar novamente!');
      } finally {
        setChatSending(false);
      }
    },
    [
      addFloatingNotice,
      applyAffinityGain,
      applyTraitGain,
      chatMessages,
      handleConsumeSocialBattery,
      runBackgroundMemoryUpdate,
      showSafeApiBanner,
    ]
  );

  // Main 60 FPS Simulation & Canvas Render Loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    let hudSyncAccum = 0;
    let gardenSyncAccum = 0;
    let happinessSyncAccum = 0;
    let saveAccum = 0;
    let dustAccum = 0;

    const tick = (now: number) => {
      const dtReal = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const timeSec = now / 1000;

      const nowMs = Date.now();
      if (timeScaleRef.current === 0) {
        const pausedDeltaMs = dtReal * 1000;
        const p = petRef.current;
        if (p.workStartTime) p.workStartTime += pausedDeltaMs;
        if (p.workEndTime) p.workEndTime += pausedDeltaMs;
        if (p.sleepEndTime) p.sleepEndTime += pausedDeltaMs;
        if (
          gardenPlotsRef.current.some(
            (plot) => plot.seed && plot.watered && plot.stage < 3 && plot.growthEndTime
          )
        ) {
          gardenPlotsRef.current = gardenPlotsRef.current.map((plot) =>
            plot.seed && plot.watered && plot.stage < 3 && plot.growthEndTime
              ? { ...plot, growthEndTime: plot.growthEndTime + pausedDeltaMs }
              : plot
          );
        }
      } else {
        // Advance watered backyard garden plots via real-time timestamps
        let stageChanged = false;
        let anyGrowing = false;
        const nextPlots = gardenPlotsRef.current.map((plot) => {
          if (!plot.seed || !plot.watered || plot.stage >= 3) return plot;
          anyGrowing = true;
          const info = SEED_CATALOG[plot.seed];
          const totalMs = info.growthSeconds * 1000;
        let endTime =
          plot.growthEndTime ?? nowMs + Math.max(0, 1 - plot.growthProgress) * totalMs;
        if (timeScaleRef.current > 1) {
          endTime -= dtReal * (timeScaleRef.current - 1) * 1000;
        }
        const nextProgress = Math.min(
          1,
          Math.max(plot.growthProgress, 1 - Math.max(0, endTime - nowMs) / totalMs)
        );
        const nextStage: 0 | 1 | 2 | 3 =
          nextProgress >= 1 ? 3 : nextProgress >= 0.5 ? 2 : 1;
        if (nextStage !== plot.stage) {
          stageChanged = true;
          if (nextStage === 3) {
            addFloatingNotice(plot.x, plot.y - 26, 'Pronto para colher!', '#16A34A');
          }
        }
        return {
          ...plot,
          growthProgress: nextProgress,
          stage: nextStage,
          watered: nextStage < 3,
          growthEndTime: nextStage < 3 ? endTime : undefined,
        };
      });
      if (anyGrowing) {
        gardenPlotsRef.current = nextPlots;
        gardenSyncAccum += dtReal;
        if (stageChanged || gardenSyncAccum >= 0.5) {
          gardenSyncAccum = 0;
          setGardenPlots(nextPlots);
        }
      }

      const autoAiBlocked = !canRunAutonomousAi();
      const autoPaintAllowed = canRunAutonomousPaint();
      const prevPetState = petRef.current.state;
      stepPetSimulation(
        petRef.current,
        furnitureRef.current,
        gardenPlotsRef.current,
        coinsRef.current,
        dtReal,
        timeScaleRef.current,
        timeOfDayRef.current,
        weatherRef.current,
        paintInFlightRef.current || chatActiveRef.current,
        discoveryInFlightRef.current || chatActiveRef.current || autoAiBlocked,
        diaryInFlightRef.current || chatActiveRef.current || autoAiBlocked,
        {
          onConsumeFood: (furnitureId) => {
            const updated = furnitureRef.current.map((item) =>
              item.id === furnitureId
                ? { ...item, foodStock: Math.max(0, item.foodStock - 1) }
                : item
            );
            furnitureRef.current = updated;
            setFurniture(updated);
          },
          onExtremeFridgeRaid: (fridgeId) => {
            const pickedId = pickFirstAvailableFoodId(fridgeInventoryRef.current);
            if (pickedId) {
              const nextInv: FridgeInventory = {
                ...fridgeInventoryRef.current,
                [pickedId]: Math.max(0, (fridgeInventoryRef.current[pickedId] || 0) - 1),
              };
              fridgeInventoryRef.current = nextInv;
              setFridgeInventory(nextInv);
              syncFridgeFoodStock(nextInv);
            }
            if (fridgeId) {
              recordFurnitureUsage(fridgeId);
            }
            incrementDirtyDishes(1);
            addFloatingNotice(
              petRef.current.x,
              petRef.current.y - 36,
              '-10 Afinidade · Assaltou a geladeira!',
              '#DC2626'
            );
          },
          onHarvestPlot: (plotId, seed) => {
            const targetPlot = gardenPlotsRef.current.find((p) => p.id === plotId);
            const updated = gardenPlotsRef.current.map((p) =>
              p.id === plotId
                ? { ...p, seed: null, stage: 0 as const, watered: false, growthProgress: 0 }
                : p
            );
            gardenPlotsRef.current = updated;
            setGardenPlots(updated);
            if (seed === 'golden') {
              setCoins((c) => {
                const next = c + 140;
                coinsRef.current = next;
                return next;
              });
              soundFx.playCoin();
            } else if (seed === 'carrot' || seed === 'tomato') {
              const nextPantry: PantryInventory = {
                ...pantryRef.current,
                garden_veggie: (pantryRef.current.garden_veggie || 0) + 1,
              };
              pantryRef.current = nextPantry;
              setPantry(nextPantry);
            }
            awardSkillXp('jardinagem', 12, targetPlot);
            if (targetPlot) {
              addFloatingNotice(
                targetPlot.x,
                targetPlot.y - 26,
                seed === 'golden'
                  ? '+140 moedas (Fruto Dourado)!'
                  : seed === 'sunflower'
                    ? '+Inspiração!'
                    : '+1 🥕 Legume da Horta!',
                seed === 'golden' || seed === 'sunflower' ? '#D97706' : '#16A34A'
              );
            }
            completeWish('garden_care');
          },
          onFinishWork: (rewardCoins, gigTitle, xpReward) => {
            setCoins((c) => {
              const next = c + rewardCoins;
              coinsRef.current = next;
              return next;
            });
            soundFx.playCoin();
            awardWorkXpAndCheckPromotion(xpReward);
            completeWish('work_shift');
            addFloatingNotice(
              WORK_GATE.approachX,
              WORK_GATE.approachY - 30,
              `+${rewardCoins} moedas · +${xpReward} XP`,
              '#D97706'
            );
            pushPetMemory(
              petRef.current,
              `Voltei do trabalho (${gigTitle}) e ganhei +${rewardCoins} moedas!`
            );
          },
          onFinishBath: () => {
            completeWish('relaxing_bath');
          },
          onPlayBathWater: (mode) => {
            soundFx.playBathWater(mode);
          },
          onFurnitureUsed: (furnitureId) => {
            recordFurnitureUsage(furnitureId);
          },
          onStartPainting: (snapshot) => {
            void handleRequestArtwork(snapshot);
          },
          onStartDiscovery: (snapshot) => {
            void handleRequestDiscovery(snapshot);
          },
          onStartDiary: (snapshot) => {
            void handleRequestDiary(snapshot);
          },
          onPlayEatSound: () => {
            soundFx.playEat();
          },
          onPlayKickSound: () => {
            soundFx.playKick();
          },
          onFinishEating: () => {
            incrementDirtyDishes(1);
          },
          onIdleAffinityDecay: (loss) => {
            addFloatingNotice(
              petRef.current.x,
              petRef.current.y - 34,
              `-${loss} Afinidade (sem atenção)`,
              '#DC2626'
            );
          },
        },
        petRadialMenuRef.current.open,
        houseBillStateRef.current.powerWaterCut,
        autoPaintAllowed,
        getRoomComfortBonus(houseTierRef.current, roomFloorsRef.current)
      );
      if (prevPetState === 'SLEEPING' && petRef.current.state !== 'SLEEPING') {
        completeWish('sleep_rest');
      }

      // Dirty kitchen penalty (>= 3 dirty dishes on sink): complaint & -1 Affinity with 10-min cooldown
      if (
        dirtyDishesRef.current >= 3 &&
        petRef.current.state !== 'WORKING' &&
        nowMs >= sinkComplaintEndRef.current
      ) {
        const sinkSpot =
          furnitureRef.current.find((f) => f.type === 'kitchen_sink') ??
          furnitureRef.current.find((f) => f.type === 'kitchen_counter');
        if (sinkSpot) {
          const distToSink = Math.hypot(
            petRef.current.x - sinkSpot.x,
            petRef.current.y - sinkSpot.y
          );
          if (distToSink < 140) {
            const endAt = nowMs + SINK_COMPLAINT_COOLDOWN_MS;
            sinkComplaintEndRef.current = endAt;
            try {
              localStorage.setItem(STORAGE_KEYS.SINK_COMPLAINT_COOLDOWN_END, String(endAt));
            } catch {
              // Ignore storage quota errors
            }
            const p = petRef.current;
            p.affinity = Math.max(0, p.affinity - 1);
            p.bubbleText = 'Eca! Quanta louça suja fedendo na pia...';
            p.bubbleKind = 'speech';
            p.bubbleTimer = 3.8;
            pushPetMemory(p, 'Senti um cheiro ruim de louça suja acumulada na pia.');
            addFloatingNotice(p.x, p.y - 34, '-1 Afinidade (Pia suja!)', '#DC2626');
          }
        }
      }

      // Voice blips & compact HUD portrait speech bubble when a new speech/thought bubble appears
      const curBubble = petRef.current.bubbleText;
      if (curBubble !== lastSpokenBubbleRef.current) {
        lastSpokenBubbleRef.current = curBubble;
        if (curBubble && petRef.current.bubbleKind !== 'icon') {
          const isGrumpyNow =
            petRef.current.grumpyTimer > 0 ||
            petRef.current.affinity < 26 ||
            (petRef.current.hygiene ?? 100) < 25;
          soundFx.playPetVoice(
            isGrumpyNow ? 'grumpy' : petRef.current.bubbleKind === 'thought' ? 'thought' : 'happy',
            isGrumpyNow ? 2 : 3
          );
        }
      }
      if (!curBubble || petRef.current.bubbleTimer <= 0) {
        lastHudBubbleRef.current = null;
      } else if (
        curBubble !== lastHudBubbleRef.current &&
        petRef.current.bubbleKind !== 'icon'
      ) {
        lastHudBubbleRef.current = curBubble;
        triggerHudBubble(
          curBubble,
          petRef.current.bubbleKind === 'thought' ? 'thought' : 'speech'
        );
      }

      // If raining, automatically water any newly planted unwatered plots
      if (
        weatherRef.current === 'rainy' &&
        gardenPlotsRef.current.some((p) => p.seed && p.stage < 3 && !p.watered)
      ) {
        waterPlotsFromRain();
      }

      // Live Flagra check if player is currently sneaking a peek at the diary
      if (
        diaryModalRef.current.open &&
        diaryModalRef.current.phase === 'reading_sneak' &&
        diaryModalRef.current.furnitureId
      ) {
        const diaryFurn = furnitureRef.current.find(
          (f) => f.id === diaryModalRef.current.furnitureId
        );
          if (diaryFurn && isPetSeeingFurniture(petRef.current, diaryFurn, houseTierRef.current)) {
            triggerDiaryCaught();
          }
        }
      }

      if (noticesRef.current.length > 0) {
        noticesRef.current = noticesRef.current
          .map((n) => ({ ...n, timer: n.timer - dtReal }))
          .filter((n) => n.timer > 0);
      }

      // Dust puffs at the pet's feet when walking fast
      const petSpeed = Math.hypot(petRef.current.vx, petRef.current.vy);
      if (
        petRef.current.state !== 'WORKING' &&
        (petSpeed > 110 || (timeScaleRef.current > 1 && petSpeed > 55))
      ) {
        dustAccum += dtReal;
        if (dustAccum >= 0.14) {
          dustAccum = 0;
          spawnParticleBurst(
            petRef.current.x - petRef.current.lookX * 6,
            petRef.current.y + 15,
            'dust',
            2
          );
        }
      } else {
        dustAccum = 0.08;
      }

      if (heartsRef.current.length > 0) {
        heartsRef.current = heartsRef.current
          .map((h) => ({
            ...h,
            x: h.x + h.vx * dtReal,
            y: h.y + h.vy * dtReal,
            vy: h.kind === 'water' ? h.vy + 220 * dtReal : h.vy,
            timer: h.timer - dtReal,
          }))
          .filter((h) => h.timer > 0);
      }

      const cam = cameraRef.current;
      if (cam.follow) {
        const lerp = 1 - Math.exp(-5.5 * dtReal);
        cam.x += (petRef.current.x - cam.x) * lerp;
        cam.y += (petRef.current.y - cam.y) * lerp;
      }

      cam.x = Math.max(120, Math.min(WORLD_WIDTH - 120, cam.x));
      cam.y = Math.max(100, Math.min(WORLD_HEIGHT - 100, cam.y));

      hudSyncAccum += dtReal;
      if (hudSyncAccum >= 0.18) {
        hudSyncAccum = 0;
        const p = petRef.current;
        setHudStats({
          name: p.name,
          gender: p.gender,
          initialTemperament: p.initialTemperament,
          hunger: p.hunger,
          energy: p.energy,
          mentalEnergy: p.mentalEnergy,
          hygiene: p.hygiene,
          health: p.health,
          inspiration: p.inspiration,
          affinity: p.affinity,
          traits: { ...p.traits },
          mood: describePetMood(p),
          workCount: p.workCount,
          state: p.state,
          skills: sanitizePetSkills(p.skills),
          careerXp: p.careerXp ?? 0,
          careerLevel: p.careerLevel ?? 1,
          happinessPoints: p.happinessPoints ?? 0,
          unlockedHappinessRewards: [...(p.unlockedHappinessRewards ?? [])],
          workStartTime: p.workStartTime,
          workDurationMs: p.workDurationMs,
          workEndTime: p.workEndTime,
          activeWorkReward: p.activeWorkReward,
          activeWorkXp: p.activeWorkXp,
          activeWorkLabel: p.activeWorkLabel,
          grumpyTimer: p.grumpyTimer,
        });
      }

      happinessSyncAccum += dtReal;
      if (happinessSyncAccum >= 2.0) {
        happinessSyncAccum = 0;
        syncHappinessAndBoosts(nowMs, true);
      }

      saveAccum += dtReal;
      if (saveAccum >= 1.5) {
        saveAccum = 0;
        persistPetSnapshot(petRef.current);
      }

      const canvas = canvasRef.current;
      if (canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = window.devicePixelRatio || 1;
        const targetW = Math.round(rect.width * dpr);
        const targetH = Math.round(rect.height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.save();
          ctx.scale(dpr, dpr);

          const hoverPos = hoverWorldRef.current;
          const draftPos = editDraftPosRef.current;
          const movingItem = movingFurnitureIdRef.current
            ? furnitureRef.current.find((f) => f.id === movingFurnitureIdRef.current)
            : null;
          const activeGhostType = movingItem?.type ?? placingTypeRef.current;
          const checkPos = draftPos ?? hoverPos;
          const snappedCheckPos = checkPos ? snapToGridCenter(checkPos.x, checkPos.y) : null;
          const canPlace =
            Boolean(activeGhostType && snappedCheckPos) &&
            canPlaceFurniture(
              snappedCheckPos!.x,
              snappedCheckPos!.y,
              FURNITURE_CATALOG[activeGhostType!].radius,
              furnitureRef.current,
              movingItem?.id,
              activeGhostType!,
              houseTierRef.current
            );

          renderWorldCanvas({
            ctx,
            viewportWidth: rect.width,
            viewportHeight: rect.height,
            cameraX: cam.x,
            cameraY: cam.y,
            zoom: cam.zoom,
            timeSec,
            timeOfDay: timeOfDayRef.current,
            weather: weatherRef.current,
            pet:
              petRef.current.bubbleKind === 'icon'
                ? petRef.current
                : { ...petRef.current, bubbleText: null },
            furniture: furnitureRef.current,
            houseTier: houseTierRef.current,
            roomFloors: roomFloorsRef.current,
            gardenPlots: gardenPlotsRef.current,
            hasGardeningKit: hasGardeningKitRef.current,
            activeSeedToPlant: activeSeedRef.current,
            hoveredPlotId: hoveredPlotIdRef.current,
            hoveredGate: hoveredGateRef.current,
            hoveredPond: hoveredPondRef.current,
            lakeCooldownMs: Math.max(0, lakeCooldownEndRef.current - Date.now()),
            pondSplashUntil: pondSplashUntilRef.current,
            placingType: activeGhostType,
            movingFurnitureId: movingFurnitureIdRef.current,
            editDraftPos: draftPos,
            hoverWorldPos: hoverPos,
            canPlaceAtHover: canPlace,
            hoveredFurnitureId: hoveredFurnitureIdRef.current,
            selectedFurnitureId: selectedFurnitureIdRef.current,
            dirtyDishes: dirtyDishesRef.current,
            utilitiesCut: houseBillStateRef.current.powerWaterCut,
            artworks: artworksRef.current,
            notices: noticesRef.current,
            hearts: heartsRef.current,
          });

          ctx.restore();
        }
      }

      animId = window.requestAnimationFrame(tick);
    };

    animId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(animId);
  }, [
    addFloatingNotice,
    awardSkillXp,
    awardWorkXpAndCheckPromotion,
    completeWish,
    handleRequestArtwork,
    handleRequestDiary,
    handleRequestDiscovery,
    incrementDirtyDishes,
    persistPetSnapshot,
    recordFurnitureUsage,
    spawnParticleBurst,
    syncFridgeFoodStock,
    syncHappinessAndBoosts,
    triggerDiaryCaught,
    triggerHudBubble,
    waterPlotsFromRain,
  ]);

  const screenToWorld = useCallback((clientX: number, clientY: number): Vec2 | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const cam = cameraRef.current;
    const sx = clientX - rect.left;
    const sy = clientY - rect.top;
    return {
      x: (sx - rect.width / 2) / cam.zoom + cam.x,
      y: (sy - rect.height / 2) / cam.zoom + cam.y,
    };
  }, []);

  const worldToScreen = useCallback((worldX: number, worldY: number): Vec2 | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const cam = cameraRef.current;
    return {
      x: rect.left + rect.width / 2 + (worldX - cam.x) * cam.zoom,
      y: rect.top + rect.height / 2 + (worldY - cam.y) * cam.zoom,
    };
  }, []);

  const performPetting = useCallback(
    (source: 'stroke' | 'menu') => {
      const pet = petRef.current;
      if (pet.state === 'WORKING') return;
      pet.secondsWithoutAttention = 0;

      if (pet.affinity < 26 || pet.grumpyTimer > 0) {
        const gm = getGenderMeta(pet.gender);
        const candidates: Vec2[] = [
          { x: pet.x + 70, y: pet.y + 20 },
          { x: pet.x - 70, y: pet.y + 20 },
          { x: pet.x, y: pet.y - 68 },
          getRandomIndoorWalkablePoint(houseTierRef.current),
        ];
        const escapeTarget =
          candidates.find((pt) => !isPointBlocked(pt.x, pt.y, 18, houseTierRef.current)) ??
          candidates[3];
        pet.interactionPauseTimer = 0;
        pet.targetFurnitureId = null;
        pet.targetPlotId = null;
        pet.path = findPath(pet, escapeTarget, houseTierRef.current);
        pet.state = 'WANDERING';
        pet.stateTimer = 2.4;
        pet.grumpyTimer = Math.max(pet.grumpyTimer, 14);
        pet.bubbleText = getLocalPetLine(pet, 'grumpy_pet');
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 3.4;
        lastSpokenBubbleRef.current = pet.bubbleText;
        soundFx.playPetVoice('grumpy', 3);
        addFloatingNotice(pet.x, pet.y - 34, `Emburrad${gm.suffixAO}! Se afastou...`, '#DC2626');
        return;
      }

      const nowMs = Date.now();
      if (source === 'stroke' && nowMs - lastPetPatAtRef.current < 3000) {
        return;
      }

      const remainingMs =
        petCooldownEndRef.current > nowMs ? petCooldownEndRef.current - nowMs : 0;
      if (remainingMs > 0) {
        const timerText = formatCountdownClock(remainingMs);
        pet.bubbleText = `Já recebi carinho agora! Aguarde ${timerText}.`;
        pet.bubbleKind = 'thought';
        pet.bubbleTimer = 3.0;
        lastSpokenBubbleRef.current = pet.bubbleText;
        addFloatingNotice(pet.x, pet.y - 34, `Carinho (${timerText})`, '#6C6054');
        return;
      }

      lastPetPatAtRef.current = nowMs;
      const endAt = nowMs + SOCIAL_COOLDOWN_MS;
      petCooldownEndRef.current = endAt;
      setPetCooldownEndTime(endAt);
      try {
        localStorage.setItem(STORAGE_KEYS.PET_COOLDOWN_END, String(endAt));
      } catch {
        // Ignore storage quota errors
      }

      pet.interactionPauseTimer = Math.max(pet.interactionPauseTimer, 2.2);
      pet.happyEyesTimer = 1.9;
      spawnHeartBurst(pet.x, pet.y - 16, source === 'stroke' ? 3 : 5);
      soundFx.playPetPurr();

      const affGain = applyAffinityGain(pet, 2, true);
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 4);
      applyTraitGain(pet, 'carinhoso', 1);
      if (pet.grumpyTimer > 0) {
        pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 6);
      }
      pet.bubbleText = getLocalPetLine(pet, 'happy_pet');
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.0;
      lastSpokenBubbleRef.current = pet.bubbleText;
      pet.pendingDiaryEntry = true;
      pushPetMemory(pet, 'Recebi muito carinho do meu humano!');
      addFloatingNotice(pet.x, pet.y - 34, `+${affGain} Afinidade · +4 Diversão`, '#EC4899');
      completeWish('pet_affection');
      setHudStats((prev) => ({
        ...prev,
        affinity: pet.affinity,
        mentalEnergy: pet.mentalEnergy,
      }));
    },
    [addFloatingNotice, applyAffinityGain, applyTraitGain, completeWish, spawnHeartBurst]
  );

  const performPraise = useCallback(() => {
    const pet = petRef.current;
    if (pet.state === 'WORKING') return;
    pet.secondsWithoutAttention = 0;

    const nowMs = Date.now();
    const activePraiseCooldownMs =
      pet.affinity < 26 ? PRAISE_GRUMPY_COOLDOWN_MS : SOCIAL_COOLDOWN_MS;
    const remainingMs =
      praiseCooldownEndRef.current > nowMs ? praiseCooldownEndRef.current - nowMs : 0;
    if (remainingMs > 0) {
      const timerText = formatCountdownClock(remainingMs);
      pet.bubbleText = `Elogios demais por agora! Aguarde ${timerText}.`;
      pet.bubbleKind = 'thought';
      pet.bubbleTimer = 3.0;
      lastSpokenBubbleRef.current = pet.bubbleText;
      addFloatingNotice(pet.x, pet.y - 34, `Elogiar (${timerText})`, '#6C6054');
      return;
    }

    const endAt = nowMs + activePraiseCooldownMs;
    praiseCooldownEndRef.current = endAt;
    setPraiseCooldownEndTime(endAt);
    try {
      localStorage.setItem(STORAGE_KEYS.PRAISE_COOLDOWN_END, String(endAt));
    } catch {
      // Ignore storage quota errors
    }

    const gm = getGenderMeta(pet.gender);
    if (pet.affinity < 26) {
      const basePraiseGain = pet.affinity < 15 ? 4 : 3;
      pet.interactionPauseTimer = Math.max(pet.interactionPauseTimer, 2.2);
      const actualGain = applyAffinityGain(pet, basePraiseGain, true);
      pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 12);
      pet.bubbleText =
        pet.initialTemperament === 'rabugento'
          ? 'Hmph... valeu por tentar se aproximar.'
          : pet.initialTemperament === 'intelectual'
            ? 'Agradeço o reconhecimento.'
            : `Obrigado por lembrar de mim... ainda tô meio tímid${gm.suffixAO}.`;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.4;
      lastSpokenBubbleRef.current = pet.bubbleText;
      spawnParticleBurst(pet.x, pet.y - 16, 'star', 3);
      soundFx.playPetVoice('happy', 2);
      addFloatingNotice(pet.x, pet.y - 34, `+${actualGain} Afinidade`, '#D97706');
    } else {
      pet.interactionPauseTimer = Math.max(pet.interactionPauseTimer, 2.8);
      const actualGain = applyAffinityGain(pet, 3, true);
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 6);
      pet.inspiration = Math.min(100, pet.inspiration + 4);
      applyTraitGain(pet, 'carinhoso', 1);
      pet.happyEyesTimer = 2.2;
      pet.isLookingAtScreen = true;
      pet.bubbleText =
        pet.initialTemperament === 'rabugento'
          ? `Tsc... tá bom, até que você manda bem, parceir${gm.suffixAO}!`
          : pet.initialTemperament === 'intelectual'
            ? 'Seu incentivo eleva minha produtividade. Muito obrigado!'
            : 'Sério?! Você é incrível! Obrigado!';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.4;
      lastSpokenBubbleRef.current = pet.bubbleText;
      spawnParticleBurst(pet.x, pet.y - 16, 'star', 6);
      soundFx.playCheer();
      pushPetMemory(pet, 'Meu humano me elogiou e me deu bastante atenção!');
      addFloatingNotice(pet.x, pet.y - 34, `+${actualGain} Afinidade · +6 Diversão`, '#D97706');
    }
    completeWish('praise_pet');

    setHudStats((prev) => ({
      ...prev,
      affinity: pet.affinity,
      mentalEnergy: pet.mentalEnergy,
      inspiration: pet.inspiration,
    }));
  }, [addFloatingNotice, applyAffinityGain, applyTraitGain, completeWish, spawnParticleBurst]);

  const findFurnitureAt = useCallback((worldPos: Vec2): PlacedFurniture | null => {
    const matchesItem = (item: PlacedFurniture): boolean => {
      if (item.type === 'rug_living' || item.type === 'rug_bathroom') {
        const rotated = item.rotation === 90 || item.rotation === 270;
        const hw = item.type === 'rug_living' ? (rotated ? 75 : 110) : rotated ? 16 : 32;
        const hh = item.type === 'rug_living' ? (rotated ? 110 : 75) : rotated ? 32 : 16;
        return (
          Math.abs(worldPos.x - item.x) <= hw &&
          Math.abs(worldPos.y - item.y) <= hh
        );
      }
      const r = FURNITURE_CATALOG[item.type].radius + 4;
      return Math.hypot(worldPos.x - item.x, worldPos.y - item.y) <= r;
    };

    let bestItem: PlacedFurniture | null = null;
    let bestDist = Infinity;
    for (let i = furnitureRef.current.length - 1; i >= 0; i--) {
      const item = furnitureRef.current[i];
      if (isRugFurniture(item.type)) continue;
      if (!matchesItem(item)) continue;
      const d = Math.hypot(worldPos.x - item.x, worldPos.y - item.y);
      if (d < bestDist) {
        bestDist = d;
        bestItem = item;
      }
    }
    if (bestItem) return bestItem;

    let bestRug: PlacedFurniture | null = null;
    let bestRugDist = Infinity;
    for (let i = furnitureRef.current.length - 1; i >= 0; i--) {
      const item = furnitureRef.current[i];
      if (!isRugFurniture(item.type)) continue;
      if (!matchesItem(item)) continue;
      const d = Math.hypot(worldPos.x - item.x, worldPos.y - item.y);
      if (d < bestRugDist) {
        bestRugDist = d;
        bestRug = item;
      }
    }
    return bestRug;
  }, []);

  const findIndoorPotAt = useCallback((worldPos: Vec2): { id: string; x: number; y: number } | null => {
    const pots = getHouseIndoorPots(houseTierRef.current);
    let bestPot: { id: string; x: number; y: number } | null = null;
    let bestDist = Infinity;
    for (const pot of pots) {
      const d = Math.hypot(worldPos.x - pot.x, worldPos.y - pot.y);
      if (d <= 22 && d < bestDist) {
        bestDist = d;
        bestPot = pot;
      }
    }
    return bestPot;
  }, []);

  const shouldPrioritizeIndoorPot = useCallback(
    (
      worldPos: Vec2,
      pot: { id: string; x: number; y: number } | null,
      furn: PlacedFurniture | null
    ): pot is { id: string; x: number; y: number } => {
      if (!pot) return false;
      if (!furn || isRugFurniture(furn.type)) return true;
      const potDist = Math.hypot(worldPos.x - pot.x, worldPos.y - pot.y);
      const furnDist = Math.hypot(worldPos.x - furn.x, worldPos.y - furn.y);
      return potDist <= 18 || potDist <= furnDist;
    },
    []
  );

  const findPlotAt = useCallback((worldPos: Vec2): GardenPlot | null => {
    for (const plot of gardenPlotsRef.current) {
      if (Math.hypot(worldPos.x - plot.x, worldPos.y - plot.y) <= 46) {
        return plot;
      }
    }
    return null;
  }, []);

  const isPointOnWorkGate = useCallback((worldPos: Vec2): boolean => {
    return Math.hypot(worldPos.x - WORK_GATE.x, worldPos.y - WORK_GATE.y) <= 52;
  }, []);

  const isPointOnPet = useCallback((worldPos: Vec2): boolean => {
    const pet = petRef.current;
    if (pet.state === 'WORKING') return false;
    return Math.hypot(worldPos.x - pet.x, worldPos.y - pet.y) <= 36;
  }, []);

  const handleServeFoodFromFridge = useCallback(
    (foodId: FoodItemId, fridgeId: string) => {
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }

      const target = furnitureRef.current.find((f) => f.id === fridgeId && f.type === 'fridge');
      if (!target) return;
      if (target.isBroken) {
        addFloatingNotice(target.x, target.y - 28, 'Geladeira quebrada! Conserte antes.', '#DC2626');
        return;
      }
      if ((fridgeInventoryRef.current[foodId] || 0) <= 0) {
        addFloatingNotice(target.x, target.y - 24, 'Sem estoque desse item!', '#DC2626');
        return;
      }

      // Free Will check ONLY when already well-fed (hunger >= 75%); below 75% always accepts
      if (pet.hunger >= 75 && !rollFreeWillAcceptance()) {
        setFridgeModalId(null);
        triggerFreeWillRefusal('food', 'Sem fome agora!');
        return;
      }

      const nextInv: FridgeInventory = {
        ...fridgeInventoryRef.current,
        [foodId]: Math.max(0, (fridgeInventoryRef.current[foodId] || 0) - 1),
      };
      fridgeInventoryRef.current = nextInv;
      setFridgeInventory(nextInv);
      syncFridgeFoodStock(nextInv);

      const foodMeta = FOOD_CATALOG[foodId];
      const fx = computeFoodEffects(foodId, new Date());

      pet.secondsWithoutAttention = 0;
      pet.hunger = Math.min(100, pet.hunger + fx.hungerGain);
      pet.health = Math.min(100, pet.health + fx.healthGain);
      pet.energy = Math.min(100, pet.energy + fx.energyGain);
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + fx.mentalGain);
      pet.inspiration = Math.min(100, pet.inspiration + fx.inspirationGain);
      const affGain = applyAffinityGain(pet, fx.affinityGain);
      applyTraitGain(pet, 'carinhoso', 1);
      if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 10);
      pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 1.8);
      pet.pendingDiaryEntry = true;
      pet.bubbleText = fx.isRecommendedHour
        ? `${foodMeta.emoji} ${foodMeta.name} no horário certo! Delícia!`
        : `${foodMeta.emoji} ${foodMeta.name} bem gostoso!`;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.6;
      lastSpokenBubbleRef.current = pet.bubbleText;
      pushPetMemory(pet, `Comi ${foodMeta.name} fresquinho da geladeira!`);
      soundFx.playEat();
      incrementDirtyDishes(1);
      recordFurnitureUsage(fridgeId);
      setFridgeModalId(null);
      addFloatingNotice(
        pet.x,
        pet.y - 34,
        `${foodMeta.emoji} +${fx.hungerGain} Fome · +${affGain} Afinidade${fx.isRecommendedHour ? ' · Bônus Horário!' : ''}`,
        '#16A34A'
      );
      if (fx.isRecommendedHour) {
        completeWish('eat_on_time');
      }
      setHudStats((prev) => ({
        ...prev,
        hunger: pet.hunger,
        health: pet.health,
        energy: pet.energy,
        mentalEnergy: pet.mentalEnergy,
        inspiration: pet.inspiration,
        affinity: pet.affinity,
      }));
      persistPetSnapshot(pet);
    },
    [
      addFloatingNotice,
      applyAffinityGain,
      applyTraitGain,
      completeWish,
      incrementDirtyDishes,
      persistPetSnapshot,
      recordFurnitureUsage,
      rollFreeWillAcceptance,
      syncFridgeFoodStock,
      triggerFreeWillRefusal,
    ]
  );

  const handleCallTechnician = useCallback(
    (furnitureId: string) => {
      const target = furnitureRef.current.find((f) => f.id === furnitureId);
      if (!target || !target.isBroken) return;
      if (coinsRef.current < TECHNICIAN_REPAIR_COST) {
        addFloatingNotice(target.x, target.y - 28, 'Precisa de 80 moedas!', '#DC2626');
        return;
      }
      setCoins((c) => {
        const next = Math.max(0, c - TECHNICIAN_REPAIR_COST);
        coinsRef.current = next;
        return next;
      });
      const updated = furnitureRef.current.map((item) =>
        item.id === furnitureId ? { ...item, isBroken: false, wearCount: 0, damage: 0 } : item
      );
      furnitureRef.current = updated;
      setFurniture(updated);
      setRepairModal((prev) =>
        prev.furnitureId === furnitureId
          ? { open: false, furnitureId: null, initialMode: 'choice' }
          : prev
      );
      soundFx.playRepairSuccess();
      spawnParticleBurst(target.x, target.y - 10, 'star', 8);
      addFloatingNotice(
        target.x,
        target.y - 30,
        `👷 Técnico consertou! (-${TECHNICIAN_REPAIR_COST} moedas)`,
        '#059669'
      );
      completeWish('repair_object');
      refreshDailyWishes();
    },
    [addFloatingNotice, completeWish, refreshDailyWishes, spawnParticleBurst]
  );

  const handleOpenRepairChoice = useCallback((furnitureId: string) => {
    setSelectedFurnitureId(null);
    setRepairModal({ open: true, furnitureId, initialMode: 'choice' });
  }, []);

  const handleOpenRepairMinigame = useCallback((furnitureId: string) => {
    setSelectedFurnitureId(null);
    setRepairModal({ open: true, furnitureId, initialMode: 'minigame' });
  }, []);

  const handleRepairMinigameSuccess = useCallback(
    (furnitureId: string, xpGained: number) => {
      const target = furnitureRef.current.find((f) => f.id === furnitureId);
      if (!target) return;
      const pet = petRef.current;
      const updated = furnitureRef.current.map((item) =>
        item.id === furnitureId ? { ...item, isBroken: false, wearCount: 0, damage: 0 } : item
      );
      furnitureRef.current = updated;
      setFurniture(updated);
      applyTraitGain(pet, 'nerd', 2);
      applyTraitGain(pet, 'trabalhador', 2);
      const affGain = applyAffinityGain(pet, 3);
      pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 10);
      pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 8);
      awardWorkXpAndCheckPromotion(12);
      awardSkillXp('mecanica', xpGained || REPAIR_XP_REWARD, target);
      soundFx.playRepairSuccess();
      spawnParticleBurst(target.x, target.y - 10, 'star', 8);
      pet.secondsWithoutAttention = 0;
      const label = FURNITURE_CATALOG[target.type].shortName;
      pet.bubbleText = `🔧 Consertei ${label} sozinho! (+${xpGained || REPAIR_XP_REWARD} XP · -10% Higiene)`;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.6;
      lastSpokenBubbleRef.current = pet.bubbleText;
      pushPetMemory(pet, `Consertei ${label} com minhas próprias mãos!`);
      addFloatingNotice(
        target.x,
        target.y - 30,
        `🔧 Consertado! +${xpGained || REPAIR_XP_REWARD} XP · -10% Higiene · -8% Diversão`,
        '#059669'
      );
      completeWish('repair_object');
      refreshDailyWishes();
      setHudStats((prev) => ({
        ...prev,
        hygiene: pet.hygiene,
        mentalEnergy: pet.mentalEnergy,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
    },
    [
      addFloatingNotice,
      applyAffinityGain,
      applyTraitGain,
      awardSkillXp,
      awardWorkXpAndCheckPromotion,
      completeWish,
      persistPetSnapshot,
      refreshDailyWishes,
      spawnParticleBurst,
    ]
  );

  const handleRepairMinigameFail = useCallback(
    (furnitureId: string, xpGained: number) => {
      const target = furnitureRef.current.find((f) => f.id === furnitureId);
      const pet = petRef.current;
      applyTraitGain(pet, 'trabalhador', 1);
      pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 6);
      pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 6);
      awardSkillXp('mecanica', xpGained || REPAIR_TRY_XP_REWARD, target ?? pet);
      soundFx.playRepairFail();
      pet.secondsWithoutAttention = 0;
      pet.bubbleText = 'Ops, quase consegui! Posso tentar de novo ou chamar o Técnico!';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.2;
      lastSpokenBubbleRef.current = pet.bubbleText;
      addFloatingNotice(
        target?.x ?? pet.x,
        (target?.y ?? pet.y) - 28,
        `Quase! +${xpGained || REPAIR_TRY_XP_REWARD} XP · -6% Higiene`,
        '#D97706'
      );
      setHudStats((prev) => ({
        ...prev,
        hygiene: pet.hygiene,
        mentalEnergy: pet.mentalEnergy,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
    },
    [addFloatingNotice, applyTraitGain, awardSkillXp, persistPetSnapshot]
  );

  const handleWatchTv = useCallback(
    (tvId: string) => {
      const target = furnitureRef.current.find((f) => f.id === tvId && f.type === 'tv');
      if (!target) return;
      if (target.isBroken) {
        handleOpenRepairChoice(tvId);
        return;
      }
      if (houseBillStateRef.current.powerWaterCut && isBlockedByUtilityCut('tv')) {
        addFloatingNotice(target.x, target.y - 28, '⚡ Luz cortada! Pague a conta.', '#DC2626');
        return;
      }
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }
      pet.secondsWithoutAttention = 0;
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 12);
      pet.inspiration = Math.min(100, pet.inspiration + 8);
      if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 6);
      pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 1.8);
      pet.bubbleText = '📺 Adoro assistir um filminho na TV da sala!';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.2;
      lastSpokenBubbleRef.current = pet.bubbleText;
      soundFx.playCoin();
      recordFurnitureUsage(tvId);
      addFloatingNotice(target.x, target.y - 28, '📺 +12 Diversão · +8 Felicidade', '#0284C7');
      setHudStats((prev) => ({
        ...prev,
        mentalEnergy: pet.mentalEnergy,
        inspiration: pet.inspiration,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
    },
    [addFloatingNotice, handleOpenRepairChoice, persistPetSnapshot, recordFurnitureUsage]
  );

  const handleSellFurniture = useCallback(
    (id: string) => {
      const target = furnitureRef.current.find((f) => f.id === id);
      if (!target) return;

      const sellPrice = getFurnitureSellPrice(target.type);
      const updated = furnitureRef.current.filter((item) => item.id !== id);
      furnitureRef.current = updated;
      setFurniture(updated);

      const pet = petRef.current;
      if (pet.targetFurnitureId === id) {
        pet.targetFurnitureId = null;
        if (pet.state !== 'WORKING') {
          pet.state = 'WANDERING';
          pet.stateTimer = 1.2;
        }
      }

      if (sellPrice > 0) {
        setCoins((c) => {
          const next = c + sellPrice;
          coinsRef.current = next;
          return next;
        });
        soundFx.playCoin();
        addFloatingNotice(
          target.x,
          target.y - 20,
          `+${sellPrice} moedas (Vendido)`,
          '#D97706'
        );
      } else {
        pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 6);
        pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 6);
        soundFx.playRemove();
        addFloatingNotice(
          target.x,
          target.y - 20,
          'Quintal limpo! -6% Higiene · -6% Diversão',
          '#6C6054'
        );
        setHudStats((prev) => ({
          ...prev,
          hygiene: pet.hygiene,
          mentalEnergy: pet.mentalEnergy,
          mood: describePetMood(pet),
        }));
        persistPetSnapshot(pet);
      }
      setSelectedFurnitureId(null);
      refreshDailyWishes();
    },
    [addFloatingNotice, persistPetSnapshot, refreshDailyWishes]
  );

  const handleSendToBath = useCallback(
    (furnitureId: string) => {
      const item = furnitureRef.current.find((f) => f.id === furnitureId);
      if (!item || !isBathFurniture(item.type)) return;
      if (item.isBroken) {
        addFloatingNotice(item.x, item.y - 26, 'Banho quebrado! Conserte antes.', '#DC2626');
        return;
      }
      if (houseBillStateRef.current.powerWaterCut && isBlockedByUtilityCut(item.type)) {
        addFloatingNotice(
          item.x,
          item.y - 26,
          'Luz/Água cortada! Pague no Correio!',
          '#DC2626'
        );
        return;
      }
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }
      pet.secondsWithoutAttention = 0;
      sendPetToBath(pet, item);
      soundFx.playPlace();
      addFloatingNotice(item.x, item.y - 26, 'Indo tomar banho!', '#0284C7');
      setSelectedFurnitureId(null);
    },
    [addFloatingNotice]
  );

  const handleWashHands = useCallback(
    (sinkId: string) => {
      const item = furnitureRef.current.find((f) => f.id === sinkId && f.type === 'kitchen_sink');
      if (!item) return;
      if (item.isBroken) {
        addFloatingNotice(item.x, item.y - 26, 'Pia vazando! Conserte antes.', '#DC2626');
        return;
      }
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }
      pet.secondsWithoutAttention = 0;
      pet.hygiene = Math.min(100, (pet.hygiene ?? 100) + 10);
      soundFx.playWater();
      spawnParticleBurst(item.x, item.y - 8, 'water', 8);
      spawnParticleBurst(pet.x, pet.y - 12, 'water', 6);
      pet.bubbleText = '🧼 Mãos bem limpinhas! Que frescor!';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.2;
      lastSpokenBubbleRef.current = pet.bubbleText;
      addFloatingNotice(item.x, item.y - 26, '+10% Higiene', '#0284C7');
      recordFurnitureUsage(sinkId);
      setHudStats((prev) => ({
        ...prev,
        hygiene: pet.hygiene,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
      setSelectedFurnitureId(null);
    },
    [addFloatingNotice, persistPetSnapshot, recordFurnitureUsage, spawnParticleBurst]
  );

  const handleWashDishes = useCallback(
    (sinkId: string) => {
      const item = furnitureRef.current.find((f) => f.id === sinkId && f.type === 'kitchen_sink');
      if (!item || dirtyDishesRef.current <= 0) return;
      if (item.isBroken) {
        addFloatingNotice(item.x, item.y - 26, 'Pia vazando! Conserte antes.', '#DC2626');
        return;
      }
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }

      // Free Will rule (with Pity System) on washing dishes (chore)
      const accepted = rollFreeWillAcceptance(true);
      if (!accepted) {
        triggerFreeWillRefusal('dishes', '🍽️ Recusou lavar a louça!');
        return;
      }

      dirtyDishesRef.current = 0;
      setDirtyDishes(0);
      pet.secondsWithoutAttention = 0;
      pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 6);
      pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 7);
      soundFx.playWater();
      spawnParticleBurst(item.x, item.y - 8, 'water', 10);
      pet.bubbleText = '🍽️ Pia limpinha! Só sujei um pouco as patas (-6% Higiene).';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.4;
      lastSpokenBubbleRef.current = pet.bubbleText;
      pushPetMemory(pet, 'Lavei toda a louça suja na pia da cozinha!');
      addFloatingNotice(item.x, item.y - 28, 'Louça lavada! -6% Higiene · -7% Diversão', '#059669');
      recordFurnitureUsage(sinkId);
      completeWish('wash_dishes');
      setHudStats((prev) => ({
        ...prev,
        hygiene: pet.hygiene,
        mentalEnergy: pet.mentalEnergy,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
      setSelectedFurnitureId(null);
    },
    [
      addFloatingNotice,
      completeWish,
      persistPetSnapshot,
      recordFurnitureUsage,
      rollFreeWillAcceptance,
      spawnParticleBurst,
      triggerFreeWillRefusal,
    ]
  );

  const handleOpenDiaryModal = useCallback((furnitureId: string) => {
    setDiaryModal({
      open: true,
      furnitureId,
      phase: 'choice',
    });
  }, []);

  const handleAskDiaryPermission = () => {
    const pet = petRef.current;
    if (pet.affinity >= 60) {
      pet.bubbleText = 'Claro! Confio em você!';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.5;
      setDiaryModal((prev) => ({ ...prev, phase: 'reading_permitted' }));
    } else {
      pet.bubbleText = 'Ainda tenho vergonha de mostrar...';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 3.5;
      setDiaryModal((prev) => ({ ...prev, phase: 'refused' }));
    }
  };

  const handleSneakReadDiary = () => {
    const diaryFurn = furnitureRef.current.find((f) => f.id === diaryModal.furnitureId);
    if (diaryFurn && isPetSeeingFurniture(petRef.current, diaryFurn, houseTierRef.current)) {
      triggerDiaryCaught();
      return;
    }
    setDiaryModal((prev) => ({ ...prev, phase: 'reading_sneak' }));
  };

  // Shop handlers
  const handleBuyFurniture = (type: FurnitureType) => {
    const info = FURNITURE_CATALOG[type];
    if (coinsRef.current < info.price) return;
    cancelPlacementOrSeed();
    setCoins((c) => {
      const next = Math.max(0, c - info.price);
      coinsRef.current = next;
      return next;
    });
    const initialSpot = findFirstValidGridSpot(
      type,
      furnitureRef.current,
      {
        x: petRef.current.x,
        y: petRef.current.y,
      },
      houseTierRef.current
    );
    placingPaidPriceRef.current = info.price;
    editDraftPosRef.current = initialSpot;
    setEditDraftPos(initialSpot);
    setPlacingType(type);
    setSelectedFurnitureId(null);
    setShopOpen(false);
    soundFx.playCoin();
  };

  const handleUpgradeHouse = useCallback(
    (targetTier: HouseTier) => {
      const currentTier = houseTierRef.current;
      if (targetTier !== currentTier + 1) return;
      const petCurrent = petRef.current;
      const currentLevel =
        petCurrent.careerLevel ?? getCareerLevelInfo(petCurrent.careerXp ?? 0).level;
      const requiredLevel = HOUSE_TIER_REQUIRED_LEVEL[targetTier];
      if (
        targetTier > getMaxHouseTierForLevel(currentLevel) ||
        currentLevel < requiredLevel
      ) {
        addFloatingNotice(
          petCurrent.x,
          petCurrent.y - 34,
          `🔒 Requer Nível ${requiredLevel} para ampliar!`,
          '#D97706'
        );
        return;
      }
      const tierInfo = HOUSE_TIERS[targetTier];
      if (!tierInfo || coinsRef.current < tierInfo.price) return;

      setCoins((c) => {
        const next = Math.max(0, c - tierInfo.price);
        coinsRef.current = next;
        return next;
      });

      houseTierRef.current = targetTier;
      setHouseTier(targetTier);
      const syncedPlots = syncGardenPlotsForHouseTier(targetTier, gardenPlotsRef.current);
      gardenPlotsRef.current = syncedPlots;
      setGardenPlots(syncedPlots);
      const relocated = relocateOutOfBoundsFurniture(furnitureRef.current, targetTier);
      furnitureRef.current = relocated;
      setFurniture(relocated);

      const pet = petRef.current;
      pet.houseTier = targetTier;
      if (isPointBlocked(pet.x, pet.y, 18, targetTier)) {
        const safePt = getRandomIndoorWalkablePoint(targetTier);
        pet.x = safePt.x;
        pet.y = safePt.y;
        pet.path = [];
      }
      pet.affinity = Math.min(100, pet.affinity + 5);
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 20);
      pet.boredom = 0;
      pet.happyEyesTimer = 3.0;
      pet.bubbleText = `Nossa casa cresceu!! Agora é ${tierInfo.name} (${syncedPlots.length}/3 canteiros no quintal)!`;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 5.5;
      lastSpokenBubbleRef.current = pet.bubbleText;
      lastHudBubbleRef.current = pet.bubbleText;
      triggerHudBubble(pet.bubbleText, 'speech');
      pushPetMemory(pet, `Ampliamos nossa casa para ${tierInfo.name}!`);
      persistPetSnapshot(pet);
      soundFx.playPromotion();
      addFloatingNotice(
        pet.x,
        pet.y - 36,
        `🏠 ${tierInfo.name} · 🌱 ${syncedPlots.length}/3 canteiro(s)!`,
        '#059669'
      );
    },
    [addFloatingNotice, persistPetSnapshot, triggerHudBubble]
  );

  const handleWaterIndoorPot = useCallback(
    (pot: { id: string; x: number; y: number }) => {
      const now = Date.now();
      const cooldownEnd = indoorPotCooldownRef.current[pot.id] ?? 0;
      if (now < cooldownEnd) {
        const secs = Math.max(1, Math.ceil((cooldownEnd - now) / 1000));
        spawnParticleBurst(pot.x, pot.y - 4, 'water', 2);
        addFloatingNotice(pot.x, pot.y - 24, `💧 Vaso já regado (${secs}s)`, '#0284C7');
        return;
      }

      indoorPotCooldownRef.current[pot.id] = now + 45_000;
      spawnParticleBurst(pot.x, pot.y - 6, 'water', 7);
      spawnHeartBurst(pot.x, pot.y - 16, 2);
      soundFx.playWater();

      const pet = petRef.current;
      pet.secondsWithoutAttention = 0;
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 6);
      pet.boredom = Math.max(0, (pet.boredom ?? 0) - 12);
      pet.inspiration = Math.min(100, pet.inspiration + 3);
      pet.affinity = Math.min(100, pet.affinity + 1);
      pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 2.0);
      if (pet.state !== 'WORKING' && pet.state !== 'SLEEPING') {
        pet.bubbleText = '🌸 A plantinha da sala ficou linda e o ambiente mais fresco!';
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 3.6;
        lastSpokenBubbleRef.current = pet.bubbleText;
        triggerHudBubble(pet.bubbleText, 'speech');
      }

      addFloatingNotice(pot.x, pot.y - 26, '🌸 Vaso cuidado! +6% Diversão · Conforto', '#059669');
      setHudStats((prev) => ({
        ...prev,
        mentalEnergy: pet.mentalEnergy,
        inspiration: pet.inspiration,
        affinity: pet.affinity,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
    },
    [addFloatingNotice, persistPetSnapshot, spawnHeartBurst, spawnParticleBurst, triggerHudBubble]
  );

  const handleDebugAddCoins = useCallback(
    (amount: number) => {
      setCoins((c) => {
        const next = Math.max(0, c + amount);
        coinsRef.current = next;
        return next;
      });
      soundFx.playCoin();
      addFloatingNotice(
        petRef.current.x,
        petRef.current.y - 34,
        `🛠️ +${amount.toLocaleString('pt-BR')} Moedas!`,
        '#D97706'
      );
    },
    [addFloatingNotice]
  );

  const handleDebugLevelUp = useCallback(() => {
    const pet = petRef.current;
    const currentXp = pet.careerXp ?? 0;
    const currentInfo = getCareerLevelInfo(currentXp);
    const nextLevelInfo = CAREER_LEVELS.find((l) => l.level === currentInfo.level + 1);
    const xpDelta = nextLevelInfo ? Math.max(1, nextLevelInfo.minXp - currentXp) : 100;
    const res = awardWorkXpAndCheckPromotion(xpDelta);
    persistPetSnapshot(pet);
    addFloatingNotice(
      pet.x,
      pet.y - 36,
      res.promoted
        ? `🛠️ Nível ${res.level} (${res.title}) desbloqueado!`
        : `🛠️ Nível máximo (Nv. ${res.level}) · +${xpDelta} XP!`,
      '#059669'
    );
  }, [addFloatingNotice, awardWorkXpAndCheckPromotion, persistPetSnapshot]);

  const handleDebugRestoreAllNeeds = useCallback(() => {
    const pet = petRef.current;
    pet.hunger = 100;
    pet.energy = 100;
    pet.mentalEnergy = 100;
    pet.hygiene = 100;
    pet.health = 100;
    pet.inspiration = 100;
    pet.boredom = 0;
    pet.grumpyTimer = 0;
    pet.sleepEndTime = undefined;
    if (pet.state === 'SLEEPING') {
      pet.state = 'WANDERING';
      pet.targetFurnitureId = null;
      pet.stateTimer = 1.8;
    }
    pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 2.5);
    persistPetSnapshot(pet);
    setHudStats((prev) => ({
      ...prev,
      hunger: 100,
      energy: 100,
      mentalEnergy: 100,
      hygiene: 100,
      health: 100,
      inspiration: 100,
      grumpyTimer: 0,
      state: pet.state,
      mood: describePetMood(pet),
    }));
    soundFx.playPromotion();
    addFloatingNotice(pet.x, pet.y - 34, '🛠️ Necessidades 100% restauradas!', '#16A34A');
  }, [addFloatingNotice, persistPetSnapshot]);

  const handleDebugAdvanceTimeAndCooldowns = useCallback(() => {
    const now = Date.now();
    // 1. Zero all interaction & minigame cooldowns
    setPetCooldownEndTime(0);
    petCooldownEndRef.current = 0;
    setPraiseCooldownEndTime(0);
    praiseCooldownEndRef.current = 0;
    setSoccerCooldownEndTime(0);
    soccerCooldownEndRef.current = 0;
    setLakeCooldownEndTime(0);
    lakeCooldownEndRef.current = 0;
    fishingCooldownEndRef.current = 0;
    basketballCooldownEndRef.current = 0;
    arcadeCooldownEndRef.current = 0;
    guitarCooldownEndRef.current = 0;
    setEspressoCooldownEndTime(0);
    sinkComplaintEndRef.current = 0;
    indoorPotCooldownRef.current = {};

    try {
      [
        STORAGE_KEYS.PET_COOLDOWN_END,
        STORAGE_KEYS.PRAISE_COOLDOWN_END,
        STORAGE_KEYS.SOCCER_COOLDOWN_END,
        STORAGE_KEYS.LAKE_COOLDOWN_END,
        STORAGE_KEYS.FISHING_COOLDOWN_END,
        STORAGE_KEYS.BASKETBALL_COOLDOWN_END,
        STORAGE_KEYS.ARCADE_COOLDOWN_END,
        STORAGE_KEYS.GUITAR_COOLDOWN_END,
        STORAGE_KEYS.ESPRESSO_COOLDOWN_END,
        STORAGE_KEYS.SINK_COMPLAINT_COOLDOWN_END,
        STORAGE_KEYS.LEGACY_LAST_PET,
        STORAGE_KEYS.LEGACY_LAST_PRAISE,
        STORAGE_KEYS.LEGACY_LAST_SOCCER,
      ].forEach((k) => localStorage.removeItem(k));
    } catch {
      // Ignore storage errors
    }

    // 2. Restore quick gig charges & social battery
    setQuickGigCharges(resetQuickGigCharges());
    setQuickGigHourlyCap(resetQuickGigHourlyCap());
    setSocialBattery(addSocialBattery(SOCIAL_BATTERY_MAX));

    // 3. Mature all watered garden plots immediately
    const maturedPlots = gardenPlotsRef.current.map((p) =>
      p.seed && p.stage < 3
        ? { ...p, stage: 3 as const, growthProgress: 1, watered: false, growthEndTime: undefined }
        : p
    );
    gardenPlotsRef.current = maturedPlots;
    setGardenPlots(maturedPlots);

    // 4. Finish active sleep or work shift immediately
    const pet = petRef.current;
    pet.workCooldown = 0;
    pet.computerCooldown = 0;
    pet.paintCooldown = 0;
    pet.diaryCooldown = 0;
    pet.ballCooldown = 0;
    pet.affectionSeekCooldown = 0;
    if (pet.state === 'SLEEPING') {
      pet.sleepEndTime = now - 1000;
      pet.energy = 100;
      pet.state = 'WANDERING';
      pet.targetFurnitureId = null;
      pet.stateTimer = 1.6;
    } else if (pet.state === 'WORKING') {
      const reward = pet.activeWorkReward > 0 ? pet.activeWorkReward : 65;
      const xpEarned = pet.activeWorkXp ?? 40;
      pet.state = 'WANDERING';
      pet.x = WORK_GATE.approachX;
      pet.y = WORK_GATE.approachY;
      pet.stateTimer = 2.0;
      pet.activeWorkReward = 0;
      pet.activeWorkLabel = null;
      pet.activeWorkXp = undefined;
      pet.workStartTime = undefined;
      pet.workDurationMs = undefined;
      pet.workEndTime = undefined;
      setCoins((c) => {
        const next = c + reward;
        coinsRef.current = next;
        return next;
      });
      awardWorkXpAndCheckPromotion(xpEarned);
    }

    persistPetSnapshot(pet);
    setHudStats((prev) => ({
      ...prev,
      energy: pet.energy,
      state: pet.state,
      workStartTime: pet.workStartTime,
      workDurationMs: pet.workDurationMs,
      workEndTime: pet.workEndTime,
      activeWorkReward: pet.activeWorkReward,
      activeWorkXp: pet.activeWorkXp,
      activeWorkLabel: pet.activeWorkLabel,
      mood: describePetMood(pet),
    }));
    soundFx.playCoin();
    addFloatingNotice(pet.x, pet.y - 34, '🛠️ Tempo avançado & cooldowns zerados!', '#0284C7');
  }, [addFloatingNotice, awardWorkXpAndCheckPromotion, persistPetSnapshot]);

  const handleApplyRoomFloor = useCallback(
    (roomId: HouseRoomId, config: RoomFloorConfig, cost: number) => {
      const unlocked = HOUSE_TIERS[houseTierRef.current].unlockedRooms;
      if (!unlocked.includes(roomId)) return;
      if (coinsRef.current < cost) return;

      setCoins((c) => {
        const next = Math.max(0, c - cost);
        coinsRef.current = next;
        return next;
      });

      const nextFloors: HouseFloorMap = {
        ...roomFloorsRef.current,
        [roomId]: { ...config },
      };
      roomFloorsRef.current = nextFloors;
      setRoomFloors(nextFloors);

      const roomName = ROOM_LABELS_BY_TIER[houseTierRef.current][roomId] ?? 'Cômodo';
      const styleName = FLOOR_STYLE_CATALOG[config.style]?.name ?? 'Piso';
      const pet = petRef.current;
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 8);
      pet.affinity = Math.min(100, pet.affinity + 1);
      pet.happyEyesTimer = 2.0;
      pet.bubbleText = `Adorei o piso novo de ${styleName} no(a) ${roomName}!`;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.6;
      lastSpokenBubbleRef.current = pet.bubbleText;
      lastHudBubbleRef.current = pet.bubbleText;
      triggerHudBubble(pet.bubbleText, 'speech');
      persistPetSnapshot(pet);
      soundFx.playPlace();
      addFloatingNotice(pet.x, pet.y - 34, `🎨 Piso de ${roomName} renovado!`, '#D97706');
    },
    [addFloatingNotice, persistPetSnapshot, triggerHudBubble]
  );

  const handleEnterArrangeMode = useCallback(() => {
    setShopOpen(false);
    setSelectedFurnitureId(null);
    addFloatingNotice(
      petRef.current.x,
      petRef.current.y - 36,
      '🛠️ Toque em qualquer móvel para mover na grade!',
      '#0284C7'
    );
    triggerHudBubble('Pode organizar os móveis do jeitinho que quiser!', 'speech');
  }, [addFloatingNotice, triggerHudBubble]);

  const handleConfirmPlacement = useCallback(() => {
    const draft = editDraftPosRef.current;
    if (!draft) return;
    const snapped = snapToGridCenter(draft.x, draft.y);

    if (placingTypeRef.current) {
      const type = placingTypeRef.current;
      const radius = FURNITURE_CATALOG[type].radius;
      if (
        canPlaceFurniture(
          snapped.x,
          snapped.y,
          radius,
          furnitureRef.current,
          undefined,
          type,
          houseTierRef.current
        )
      ) {
        const totalFridge = getTotalFridgeItems(fridgeInventoryRef.current);
        const newItem: PlacedFurniture = {
          id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          type,
          x: snapped.x,
          y: snapped.y,
          foodStock: type === 'fridge' ? totalFridge : 0,
          maxFoodStock: type === 'fridge' ? Math.max(8, totalFridge) : 0,
          rotation: 0,
          noveltyBoost: 1.0,
          wearCount: 0,
          isBroken: false,
        };
        const updated = sortFurnitureLayers([...furnitureRef.current, newItem]);
        furnitureRef.current = updated;
        setFurniture(updated);
        addFloatingNotice(newItem.x, newItem.y - 24, FURNITURE_CATALOG[type].shortName, '#059669');
        soundFx.playPlace();

        const pet = petRef.current;
        pet.secondsWithoutAttention = 0;
        if (!isNaturalYardDecor(type)) {
          pet.affinity = Math.min(100, pet.affinity + 2);
          pet.pendingDiaryEntry = true;
          if (pet.state === 'WANDERING') {
            pet.stateTimer = Math.min(pet.stateTimer, 0.25);
          }
          pushPetMemory(pet, `Ganhei um novo objeto na casa: ${FURNITURE_CATALOG[type].name}!`);
        }

        placingPaidPriceRef.current = 0;
        editDraggingRef.current = false;
        editDraftPosRef.current = null;
        setEditDraftPos(null);
        setPlacingType(null);
        setSelectedFurnitureId(null);
        refreshDailyWishes();
      } else {
        soundFx.playStartle();
        addFloatingNotice(
          snapped.x,
          snapped.y - 18,
          isBathFurniture(type)
            ? 'Posicione no Banheiro!'
            : isYardOnlyFurniture(type)
              ? 'Posicione no Quintal!'
              : isIndoorOnlyFurniture(type)
                ? 'Posicione dentro de Casa!'
                : 'Quadradinho bloqueado!',
          '#DC2626'
        );
      }
      return;
    }

    if (movingFurnitureIdRef.current) {
      const moveId = movingFurnitureIdRef.current;
      const target = furnitureRef.current.find((f) => f.id === moveId);
      if (!target) {
        editDraggingRef.current = false;
        editDraftPosRef.current = null;
        setEditDraftPos(null);
        setMovingFurnitureId(null);
        return;
      }
      const radius = FURNITURE_CATALOG[target.type].radius;
      if (
        canPlaceFurniture(
          snapped.x,
          snapped.y,
          radius,
          furnitureRef.current,
          moveId,
          target.type,
          houseTierRef.current
        )
      ) {
        const updated = sortFurnitureLayers(
          furnitureRef.current.map((item) =>
            item.id === moveId ? { ...item, x: snapped.x, y: snapped.y } : item
          )
        );
        furnitureRef.current = updated;
        setFurniture(updated);
        petRef.current.secondsWithoutAttention = 0;
        addFloatingNotice(snapped.x, snapped.y - 24, 'Posição confirmada!', '#059669');
        soundFx.playPlace();
        editDraggingRef.current = false;
        editDraftPosRef.current = null;
        setEditDraftPos(null);
        setMovingFurnitureId(null);
        setSelectedFurnitureId(moveId);
      } else {
        soundFx.playStartle();
        addFloatingNotice(
          snapped.x,
          snapped.y - 18,
          isBathFurniture(target.type)
            ? 'Posicione no Banheiro!'
            : isYardOnlyFurniture(target.type)
              ? 'Posicione no Quintal!'
              : isIndoorOnlyFurniture(target.type)
                ? 'Posicione dentro de Casa!'
                : 'Quadradinho bloqueado!',
          '#DC2626'
        );
      }
    }
  }, [addFloatingNotice, refreshDailyWishes]);

  const handleBuyFoodItem = useCallback(
    (foodId: FoodItemId) => {
      const item = FOOD_CATALOG[foodId];
      if (!item || coinsRef.current < item.price) return;
      setCoins((c) => {
        const next = Math.max(0, c - item.price);
        coinsRef.current = next;
        return next;
      });
      const nextInv: FridgeInventory = {
        ...fridgeInventoryRef.current,
        [foodId]: (fridgeInventoryRef.current[foodId] || 0) + 1,
      };
      fridgeInventoryRef.current = nextInv;
      setFridgeInventory(nextInv);
      syncFridgeFoodStock(nextInv);
      soundFx.playRefill();
      addFloatingNotice(
        petRef.current.x,
        petRef.current.y - 30,
        `+1 ${item.emoji} ${item.name} na Geladeira`,
        '#059669'
      );
    },
    [addFloatingNotice, syncFridgeFoodStock]
  );

  const handleBuyIngredient = useCallback(
    (ingredientId: IngredientId) => {
      const meta = INGREDIENT_CATALOG[ingredientId];
      if (!meta || meta.price <= 0 || coinsRef.current < meta.price) return;
      setCoins((c) => {
        const next = Math.max(0, c - meta.price);
        coinsRef.current = next;
        return next;
      });
      const nextPantry: PantryInventory = {
        ...pantryRef.current,
        [ingredientId]: (pantryRef.current[ingredientId] || 0) + 1,
      };
      pantryRef.current = nextPantry;
      setPantry(nextPantry);
      soundFx.playRefill();
      addFloatingNotice(
        petRef.current.x,
        petRef.current.y - 30,
        `+1 ${meta.emoji} ${meta.name} na Despensa`,
        '#059669'
      );
    },
    [addFloatingNotice]
  );

  const handleBuyRecipeBook = useCallback(
    (recipeId: RecipeId) => {
      const recipe = RECIPE_CATALOG[recipeId];
      if (!recipe || knownRecipesRef.current.includes(recipeId)) return;
      if (coinsRef.current < recipe.bookPrice) return;
      setCoins((c) => {
        const next = Math.max(0, c - recipe.bookPrice);
        coinsRef.current = next;
        return next;
      });
      const nextRecipes = [...knownRecipesRef.current, recipeId];
      knownRecipesRef.current = nextRecipes;
      setKnownRecipes(nextRecipes);
      soundFx.playDiscovery();
      const pet = petRef.current;
      pushPetMemory(pet, `Aprendi a receita "${recipe.name}" lendo o livro de culinária!`);
      addFloatingNotice(
        pet.x,
        pet.y - 34,
        `📖 Receita aprendida: ${recipe.emoji} ${recipe.name}!`,
        '#D97706'
      );
    },
    [addFloatingNotice]
  );

  const handleRequestStartCook = useCallback(
    (recipeId: RecipeId, stoveId: string) => {
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }
      const stove = furnitureRef.current.find((f) => f.id === stoveId && isStoveFurniture(f.type));
      if (!stove) return;
      if (stove.isBroken) {
        addFloatingNotice(stove.x, stove.y - 26, 'Fogão quebrado! Conserte antes.', '#DC2626');
        return;
      }
      if (houseBillStateRef.current.powerWaterCut && isBlockedByUtilityCut(stove.type)) {
        addFloatingNotice(stove.x, stove.y - 26, 'Luz cortada! Pague no Correio!', '#DC2626');
        return;
      }
      const recipe = RECIPE_CATALOG[recipeId];
      if (!recipe) return;
      if (!knownRecipesRef.current.includes(recipeId)) {
        addFloatingNotice(stove.x, stove.y - 26, 'Compre o livro desta receita!', '#DC2626');
        return;
      }
      const cookLvl = getSkillProgress(pet.skills?.culinaria ?? 0).level;
      if (cookLvl < recipe.requiredCookingLevel) {
        addFloatingNotice(
          stove.x,
          stove.y - 26,
          `Requer Culinária Nv. ${recipe.requiredCookingLevel}!`,
          '#DC2626'
        );
        return;
      }
      if (pet.energy < recipe.energyCost) {
        addFloatingNotice(
          pet.x,
          pet.y - 28,
          `⚡ Energia insuficiente (mín. ${recipe.energyCost}%)`,
          '#DC2626'
        );
        return;
      }
      if (!hasRecipeIngredients(recipe, pantryRef.current, fridgeInventoryRef.current)) {
        addFloatingNotice(stove.x, stove.y - 26, 'Faltam ingredientes!', '#DC2626');
        return;
      }

      // Free Will rule (with Pity System) BEFORE consuming ingredients or energy
      if (!rollFreeWillAcceptance()) {
        setCookingStoveId(null);
        setActiveCookingSession(null);
        triggerFreeWillRefusal('cooking', '🍳 Recusou cozinhar agora!');
        return;
      }

      const consumed = consumeRecipeIngredients(
        recipe,
        pantryRef.current,
        fridgeInventoryRef.current
      );
      if (!consumed.ok) return;
      pantryRef.current = consumed.nextPantry;
      setPantry(consumed.nextPantry);
      fridgeInventoryRef.current = consumed.nextFridge;
      setFridgeInventory(consumed.nextFridge);
      syncFridgeFoodStock(consumed.nextFridge);

      pet.secondsWithoutAttention = 0;
      pet.energy = Math.max(0, pet.energy - recipe.energyCost);
      setHudStats((prev) => ({ ...prev, energy: pet.energy }));
      setActiveCookingSession({ recipeId, stoveId });
      persistPetSnapshot(pet);
    },
    [
      addFloatingNotice,
      persistPetSnapshot,
      rollFreeWillAcceptance,
      syncFridgeFoodStock,
      triggerFreeWillRefusal,
    ]
  );

  const handleFinishCookingGame = useCallback(
    (payload: { recipeId: RecipeId; stoveId: string; hits: number; totalStages: number }) => {
      const recipe = RECIPE_CATALOG[payload.recipeId];
      const pet = petRef.current;
      const stove = furnitureRef.current.find((f) => f.id === payload.stoveId);
      setActiveCookingSession(null);
      setCookingStoveId(null);
      if (!recipe) return;

      if (payload.hits === 0) {
        // Queimou tudo: breaks the stove and -10% Higiene, +2 XP Culinária
        if (stove) {
          const updated = furnitureRef.current.map((item) =>
            item.id === stove.id ? { ...item, isBroken: true, damage: 100, wearCount: 100 } : item
          );
          furnitureRef.current = updated;
          setFurniture(updated);
          refreshDailyWishes();
        }
        pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 10);
        pet.bubbleText = `🔥 Queimei "${recipe.name}" e o fogão quebrou!!`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 4.2;
        lastSpokenBubbleRef.current = pet.bubbleText;
        soundFx.playCookMiss();
        addFloatingNotice(
          pet.x,
          pet.y - 34,
          '🔥 Queimou tudo! Fogão quebrou · -10% Higiene',
          '#DC2626'
        );
        awardSkillXp('culinaria', 2, stove ?? pet);
        setHudStats((prev) => ({
          ...prev,
          hygiene: pet.hygiene,
          mood: describePetMood(pet),
        }));
        persistPetSnapshot(pet);
        return;
      }

      const excellent = payload.hits === payload.totalStages;
      const cookingLvl = getSkillProgress(pet.skills?.culinaria ?? 0).level;
      const outcome = computeCookedDishOutcome({
        recipe,
        cookingLevel: cookingLvl,
        excellent,
        date: new Date(),
      });
      const { hungerGain, healthGain, mentalGain, joyGain, baseAffinity, timeReaction } = outcome;

      pet.hunger = Math.min(100, pet.hunger + hungerGain);
      pet.health = Math.min(100, pet.health + healthGain);
      pet.mentalEnergy = Math.min(100, pet.mentalEnergy + mentalGain);
      pet.inspiration = Math.min(100, pet.inspiration + joyGain);
      const affGain = baseAffinity > 0 ? applyAffinityGain(pet, baseAffinity) : 0;
      if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 10);
      pet.happyEyesTimer = Math.max(pet.happyEyesTimer, excellent ? 2.2 : 1.3);
      pet.pendingDiaryEntry = true;
      pet.bubbleText = excellent
        ? `🍳 ${recipe.name} perfeito! ${timeReaction || 'Que aroma incrível!'}`
        : `😅 ${recipe.name} ficou meio queimadinho, mas deu pra comer!`;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.6;
      lastSpokenBubbleRef.current = pet.bubbleText;
      pushPetMemory(
        pet,
        excellent
          ? `Cozinhei um ${recipe.name} excelente no fogão!`
          : `Tentei cozinhar ${recipe.name}, ficou meio queimado mas valeu!`
      );

      soundFx.playCookComplete(excellent);
      soundFx.playEat();
      incrementDirtyDishes(1);
      if (stove) recordFurnitureUsage(stove.id);
      awardSkillXp('culinaria', excellent ? 12 : 10, stove ?? pet);
      completeWish('eat_on_time');
      addFloatingNotice(
        pet.x,
        pet.y - 34,
        `${recipe.emoji} +${hungerGain}% Fome${joyGain > 0 ? ` · +${joyGain} Felicidade` : ''}${affGain > 0 ? ` · +${affGain} Afinidade` : ''}`,
        excellent ? '#16A34A' : '#D97706'
      );
      setHudStats((prev) => ({
        ...prev,
        hunger: pet.hunger,
        health: pet.health,
        mentalEnergy: pet.mentalEnergy,
        inspiration: pet.inspiration,
        affinity: pet.affinity,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
    },
    [
      addFloatingNotice,
      applyAffinityGain,
      awardSkillXp,
      completeWish,
      incrementDirtyDishes,
      persistPetSnapshot,
      recordFurnitureUsage,
      refreshDailyWishes,
    ]
  );

  const handleBuyGardeningKit = useCallback(() => {
    if (hasGardeningKitRef.current || coinsRef.current < GARDENING_KIT_PRICE) return;
    setCoins((c) => {
      const next = Math.max(0, c - GARDENING_KIT_PRICE);
      coinsRef.current = next;
      return next;
    });
    hasGardeningKitRef.current = true;
    setHasGardeningKit(true);
    const nextStarter = {
      carrot: starterSeedsRef.current.carrot + 2,
      tomato: starterSeedsRef.current.tomato + 1,
    };
    starterSeedsRef.current = nextStarter;
    setStarterSeeds(nextStarter);
    soundFx.playCoin();
    soundFx.playPlace();
    refreshDailyWishes();
    addFloatingNotice(
      petRef.current.x,
      petRef.current.y - 30,
      '🌱 Kit de Jardinagem! Horta liberada + 3 Sementes',
      '#16A34A'
    );
  }, [addFloatingNotice, refreshDailyWishes]);

  const handleBuyFishingKit = useCallback(() => {
    if (hasFishingKitRef.current || coinsRef.current < FISHING_KIT_PRICE) return;
    setCoins((c) => {
      const next = Math.max(0, c - FISHING_KIT_PRICE);
      coinsRef.current = next;
      return next;
    });
    hasFishingKitRef.current = true;
    setHasFishingKit(true);
    soundFx.playCoin();
    soundFx.playPlace();
    addFloatingNotice(
      petRef.current.x,
      petRef.current.y - 30,
      '🎣 Kit de Pesca liberado! Vá até o lago pescar!',
      '#0284C7'
    );
  }, [addFloatingNotice]);

  const handleRedeemHappinessReward = useCallback(
    (rewardId: HappinessRewardId) => {
      const reward = HAPPINESS_REWARDS.find((r) => r.id === rewardId);
      if (!reward) return;
      const pet = petRef.current;
      const active = getActiveHappinessRewards(pet.happinessPoints ?? 0);
      pet.unlockedHappinessRewards = active;
      if (!active.includes(rewardId)) {
        addFloatingNotice(
          pet.x,
          pet.y - 36,
          `${reward.emoji} Requer ≥ ${reward.cost} pts de Felicidade!`,
          '#D97706'
        );
      } else {
        soundFx.playPromotion();
        addFloatingNotice(
          pet.x,
          pet.y - 36,
          `${reward.emoji} ${reward.name} está ativo!`,
          '#059669'
        );
      }
      setHudStats((prev) => ({
        ...prev,
        happinessPoints: pet.happinessPoints ?? 0,
        unlockedHappinessRewards: [...active],
      }));
      persistPetSnapshot(pet);
    },
    [addFloatingNotice, persistPetSnapshot]
  );

  const handlePayBill = useCallback(() => {
    const bill = houseBillStateRef.current.currentBill;
    if (!bill || bill.paid) return;
    if (coinsRef.current < bill.amount) {
      addFloatingNotice(petRef.current.x, petRef.current.y - 30, 'Moedas insuficientes!', '#DC2626');
      return;
    }
    setCoins((c) => {
      const next = Math.max(0, c - bill.amount);
      coinsRef.current = next;
      return next;
    });
    const nextBills: HouseBillState = {
      cycleStartAt: Date.now(),
      currentBill: null,
      powerWaterCut: false,
    };
    houseBillStateRef.current = nextBills;
    setHouseBillState(nextBills);
    soundFx.playCoin();
    addFloatingNotice(
      petRef.current.x,
      petRef.current.y - 32,
      `✅ Conta paga (-${bill.amount}🪙)! Luz e Água religadas!`,
      '#059669'
    );
    setMailboxOpen(false);
  }, [addFloatingNotice]);

  const handleBuyTreat = () => {
    if (coinsRef.current < 10) return;
    setCoins((c) => {
      const next = Math.max(0, c - 10);
      coinsRef.current = next;
      return next;
    });
    const pet = petRef.current;
    pet.secondsWithoutAttention = 0;
    pet.hunger = Math.min(100, pet.hunger + 25);
    pet.health = Math.min(100, pet.health + 10);
    const affGain = applyAffinityGain(pet, 4);
    applyTraitGain(pet, 'carinhoso', 2);
    if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 8);
    pet.pendingDiaryEntry = true;
    pet.bubbleText = 'Que petisco delicioso! Obrigado!';
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 3.5;
    pushPetMemory(pet, 'Ganhei um petisco saudável delicioso!');
    soundFx.playEat();
    incrementDirtyDishes(1);
    addFloatingNotice(pet.x, pet.y - 30, `+25 Fome · +${affGain} Afinidade`, '#16A34A');
    setHudStats((prev) => ({
      ...prev,
      hunger: pet.hunger,
      health: pet.health,
      affinity: pet.affinity,
    }));
    setShopOpen(false);
  };

  const handleBuySeed = (seed: SeedType) => {
    if (!hasGardeningKitRef.current) {
      showKitNoticeBanner('Compre o Kit de Jardinagem na Loja para preparar a terra e plantar');
      return;
    }
    if (gardenPlotsRef.current.length === 0) {
      addFloatingNotice(
        petRef.current.x,
        petRef.current.y - 30,
        '🌱 Amplie a casa para 1 Quarto para liberar o 1º canteiro!',
        '#D97706'
      );
      return;
    }
    const info = SEED_CATALOG[seed];
    if (coinsRef.current < info.price) return;
    cancelPlacementOrSeed();
    setCoins((c) => {
      const next = Math.max(0, c - info.price);
      coinsRef.current = next;
      return next;
    });
    pendingStarterSeedRef.current = null;
    seedPaidPriceRef.current = info.price;
    setActiveSeedToPlant(seed);
    setSelectedFurnitureId(null);
    setShopOpen(false);
    soundFx.playCoin();
  };

  const handlePlantStarterSeed = (seed: 'carrot' | 'tomato') => {
    if (!hasGardeningKitRef.current) {
      showKitNoticeBanner('Compre o Kit de Jardinagem na Loja para preparar a terra e plantar');
      return;
    }
    if (gardenPlotsRef.current.length === 0) {
      addFloatingNotice(
        petRef.current.x,
        petRef.current.y - 30,
        '🌱 Amplie a casa para 1 Quarto para liberar o 1º canteiro!',
        '#D97706'
      );
      return;
    }
    if ((starterSeedsRef.current[seed] || 0) <= 0) return;
    cancelPlacementOrSeed();
    pendingStarterSeedRef.current = seed;
    seedPaidPriceRef.current = 0;
    setActiveSeedToPlant(seed);
    setSelectedFurnitureId(null);
    setShopOpen(false);
    soundFx.playPlace();
  };

  const handleEquipAccessory = useCallback(
    (acc: AccessoryStyle) => {
      const pet = petRef.current;
      pet.appearance = { ...pet.appearance, accessory: acc };
      setEquippedAccessory(acc);
      persistPetSnapshot(pet);
      soundFx.playPlace();
      addFloatingNotice(pet.x, pet.y - 28, 'Visual atualizado!', '#059669');
    },
    [addFloatingNotice, persistPetSnapshot]
  );

  const handleBuyAccessory = (acc: Exclude<AccessoryStyle, 'none'>) => {
    const item = ACCESSORY_SHOP_ITEMS.find((entry) => entry.id === acc);
    const price = item?.price ?? 120;
    if (coinsRef.current < price || unlockedAccessories.includes(acc)) return;

    setCoins((c) => {
      const next = Math.max(0, c - price);
      coinsRef.current = next;
      return next;
    });
    setUnlockedAccessories((prev) => (prev.includes(acc) ? prev : [...prev, acc]));
    const pet = petRef.current;
    pet.appearance = { ...pet.appearance, accessory: acc };
    setEquippedAccessory(acc);
    pet.affinity = Math.min(100, pet.affinity + 2);
    pet.secondsWithoutAttention = 0;
    pushPetMemory(pet, `Ganhei um novo acessório estiloso: ${item?.name ?? acc}!`);
    persistPetSnapshot(pet);
    soundFx.playCoin();
    addFloatingNotice(pet.x, pet.y - 30, `${item?.name ?? acc} equipado!`, '#D97706');
  };

  const handleBuyEspresso = () => {
    const nowMs = Date.now();
    if (coinsRef.current < 350) return;
    if (espressoCooldownEndTime > nowMs) return;
    if (socialBattery.energy >= SOCIAL_BATTERY_MAX) return;

    setCoins((c) => {
      const next = Math.max(0, c - 350);
      coinsRef.current = next;
      return next;
    });
    const nextBattery = addSocialBattery(2, nowMs);
    setSocialBattery(nextBattery);

    const endAt = nowMs + ESPRESSO_COOLDOWN_MS;
    setEspressoCooldownEndTime(endAt);
    try {
      localStorage.setItem(STORAGE_KEYS.ESPRESSO_COOLDOWN_END, String(endAt));
    } catch {
      // Ignore storage quota errors
    }
    soundFx.playRefill();
    addFloatingNotice(
      petRef.current.x,
      petRef.current.y - 32,
      `+2 ⚡ Bateria Social (${nextBattery.energy}/${SOCIAL_BATTERY_MAX})`,
      '#D97706'
    );
    setShopOpen(false);
  };

  const handleSelectWorkGig = (gig: WorkGig) => {
    const pet = petRef.current;
    if (pet.state === 'WORKING') return;
    const hasFoodInFridge = furnitureRef.current.some(
      (f) => f.type === 'fridge' && f.foodStock > 0
    );
    const outcome = sendPetToWork(pet, gig, {
      coins: coinsRef.current,
      hasFoodInFridge,
    });
    setWorkGateOpen(false);
    if (!outcome.accepted) {
      soundFx.playStartle();
      addFloatingNotice(pet.x, pet.y - 34, 'Recusou trabalhar (Emburrado!)', '#DC2626');
      return;
    }
    soundFx.playPlace();
    setHudStats((prev) => ({
      ...prev,
      state: pet.state,
      energy: pet.energy,
      mentalEnergy: pet.mentalEnergy,
      workCount: pet.workCount,
      workStartTime: pet.workStartTime,
      workDurationMs: pet.workDurationMs,
      workEndTime: pet.workEndTime,
      activeWorkReward: pet.activeWorkReward,
      activeWorkXp: pet.activeWorkXp,
      activeWorkLabel: pet.activeWorkLabel,
    }));
    persistPetSnapshot(pet);
    if (outcome.survivalMode) {
      addFloatingNotice(pet.x, pet.y - 34, 'Trabalhando por necessidade!', '#D97706');
    } else if (outcome.exploitedPenalty > 0) {
      soundFx.playStartle();
      addFloatingNotice(
        pet.x,
        pet.y - 34,
        `-${outcome.exploitedPenalty} Afinidade (Exploração!)`,
        '#DC2626'
      );
    }
  };

  const handleStartQuickGig = (gigId: QuickGigId) => {
    const pet = petRef.current;
    if (pet.state === 'WORKING') {
      addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
      return;
    }

    if (gigId === 'digital_freelance') {
      const ownsPc = furnitureRef.current.some((f) => f.type === 'computer');
      if (!ownsPc) {
        soundFx.playStartle();
        addFloatingNotice(
          pet.x,
          pet.y - 30,
          '💻 Compre o Computador de Mesa (130🪙) na Loja!',
          '#D97706'
        );
        return;
      }
    }

    if (pet.energy < 10) {
      soundFx.playStartle();
      addFloatingNotice(pet.x, pet.y - 30, '⚡ Energia insuficiente (mín. 10%)', '#DC2626');
      return;
    }

    const nowMs = Date.now();
    const chargeRes = consumeQuickGigCharge(nowMs);
    setQuickGigCharges({
      charges: chargeRes.charges,
      maxCharges: chargeRes.maxCharges,
      lastRechargeAt: chargeRes.lastRechargeAt,
      nextRechargeMs: chargeRes.nextRechargeMs,
    });
    if (!chargeRes.ok) {
      addFloatingNotice(
        pet.x,
        pet.y - 30,
        `⚡ Sem cargas (0/3)! Próxima em ${formatCountdownClock(chargeRes.nextRechargeMs)}`,
        '#6C6054'
      );
      return;
    }

    setWorkGateOpen(false);
    // 0% refusal: Quick Gigs are always accepted when charges and energy are available
    pet.energy = Math.max(0, pet.energy - 10);
    pet.secondsWithoutAttention = 0;
    setHudStats((prev) => ({
      ...prev,
      energy: pet.energy,
    }));
    persistPetSnapshot(pet);
    setActiveQuickGigId(gigId);
    setQuickGigOpen(true);
  };

  const handleQuickGigComplete = ({
    gigId,
    scoreCount,
    coinsEarned,
    xpEarned,
  }: {
    gigId: QuickGigId;
    scoreCount: number;
    coinsEarned: number;
    xpEarned: number;
  }) => {
    const pet = petRef.current;
    const capRes = recordQuickGigHourlyCoins(coinsEarned, Date.now());
    setQuickGigHourlyCap({
      coinsEarned: capRes.coinsEarned,
      capCoins: capRes.capCoins,
      remainingCoins: capRes.remainingCoins,
      windowStartAt: capRes.windowStartAt,
      resetInMs: capRes.resetInMs,
    });
    const awardedCoins = capRes.grantedCoins;
    if (awardedCoins > 0) {
      setCoins((c) => {
        const next = c + awardedCoins;
        coinsRef.current = next;
        return next;
      });
      soundFx.playCoin();
    } else {
      soundFx.playPlace();
    }
    const promo = awardWorkXpAndCheckPromotion(xpEarned);
    applyTraitGain(pet, 'trabalhador', 2);
    pet.secondsWithoutAttention = 0;
    pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 2.2);

    const coinLabel = capRes.capped
      ? `+${awardedCoins}🪙 (teto ${capRes.capCoins}/h)`
      : `+${awardedCoins}🪙`;

    if (gigId === 'neighborhood_clean') {
      pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 10);
      pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 8);
      awardSkillXp('mecanica', 12);
      addFloatingNotice(
        pet.x,
        pet.y - 36,
        `🧹 ${coinLabel} · +12 XP Mecânica · -10% Higiene`,
        '#059669'
      );
      pushPetMemory(
        pet,
        `Limpei a vizinhança (${scoreCount} sujeiras) e ganhei +${awardedCoins} moedas!`
      );
      if (!promo.promoted) {
        pet.bubbleText =
          awardedCoins > 0
            ? `Calçada brilhando! Limpei ${scoreCount} itens e ganhei +${awardedCoins} moedas!`
            : `Calçada brilhando! Limpei ${scoreCount} itens e treinei Mecânica (teto 180🪙/h atingido).`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 5.4;
        lastSpokenBubbleRef.current = pet.bubbleText;
      }
    } else if (gigId === 'digital_freelance') {
      pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 3);
      pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 6);
      applyTraitGain(pet, 'nerd', 3);
      awardSkillXp('criatividade', 12);
      addFloatingNotice(
        pet.x,
        pet.y - 36,
        `💻 ${coinLabel} · +12 XP Lógica · -6% Diversão`,
        '#4F46E5'
      );
      pushPetMemory(
        pet,
        `Completei ${scoreCount} tarefas de Freelance Digital e ganhei +${awardedCoins} moedas!`
      );
      if (!promo.promoted) {
        pet.bubbleText =
          awardedCoins > 0
            ? `Código entregue! Fiz ${scoreCount} correções e ganhei +${awardedCoins} moedas!`
            : `Código entregue! Fiz ${scoreCount} correções e ganhei XP de Lógica (teto 180🪙/h atingido).`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 5.4;
        lastSpokenBubbleRef.current = pet.bubbleText;
      }
    } else {
      pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 5);
      pet.mentalEnergy = Math.max(0, pet.mentalEnergy - 6);
      addFloatingNotice(
        pet.x,
        pet.y - 36,
        `📦 ${coinLabel} · -5% Higiene · -6% Diversão`,
        '#D97706'
      );
      pushPetMemory(
        pet,
        `Fiz o Bico Separador Express (${scoreCount} encomendas) e ganhei +${awardedCoins} moedas!`
      );
      if (!promo.promoted) {
        pet.bubbleText =
          awardedCoins > 0
            ? `Bico concluído! Organizei ${scoreCount} encomendas e ganhei +${awardedCoins} moedas!`
            : `Bico concluído! Organizei ${scoreCount} encomendas e ganhei XP (teto 180🪙/h atingido).`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 5.4;
        lastSpokenBubbleRef.current = pet.bubbleText;
      }
    }

    setHudStats((prev) => ({
      ...prev,
      hygiene: pet.hygiene,
      mentalEnergy: pet.mentalEnergy,
      traits: { ...pet.traits },
      skills: sanitizePetSkills(pet.skills),
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
    setQuickGigOpen(false);
  };

  const handleAbandonWorkEarly = () => {
    const pet = petRef.current;
    if (pet.state !== 'WORKING') return;

    const nowMs = Date.now();
    const payout = computeEarlyAbandonPayout({
      nowMs,
      workStartTime: pet.workStartTime,
      workDurationMs: pet.workDurationMs,
      workEndTime: pet.workEndTime,
      activeWorkReward: pet.activeWorkReward,
      activeWorkXp: pet.activeWorkXp,
    });
    const gigLabel = pet.activeWorkLabel || 'Turno';

    pet.state = 'WANDERING';
    pet.x = WORK_GATE.approachX;
    pet.y = WORK_GATE.approachY;
    pet.path = [];
    pet.targetFurnitureId = null;
    pet.activeWorkReward = 0;
    pet.activeWorkLabel = null;
    pet.activeWorkXp = undefined;
    pet.workStartTime = undefined;
    pet.workDurationMs = undefined;
    pet.workEndTime = undefined;
    pet.workCooldown = 15;
    pet.stateTimer = 2.0;
    pet.isLookingAtScreen = true;
    pet.secondsWithoutAttention = 0;

    if (!payout.underMinimumTime && (payout.coins > 0 || payout.xp > 0)) {
      if (payout.coins > 0) {
        setCoins((c) => {
          const next = c + payout.coins;
          coinsRef.current = next;
          return next;
        });
        soundFx.playCoin();
      } else {
        soundFx.playPlace();
      }
      const promo = awardWorkXpAndCheckPromotion(payout.xp);
      addFloatingNotice(
        WORK_GATE.approachX,
        WORK_GATE.approachY - 34,
        `🏠 Encerrou turno (+${payout.coins}🪙 · +${payout.xp} XP)`,
        '#D97706'
      );
      pushPetMemory(
        pet,
        `Voltei mais cedo de "${gigLabel}" e recebi pagamento proporcional de +${payout.coins} moedas.`
      );
      if (!promo.promoted) {
        pet.bubbleText = `Voltei pra casa mais cedo! Recebi +${payout.coins} moedas pelo tempo trabalhado.`;
        pet.bubbleKind = 'speech';
        pet.bubbleTimer = 4.5;
        lastSpokenBubbleRef.current = pet.bubbleText;
      }
    } else {
      soundFx.playPlace();
      addFloatingNotice(
        WORK_GATE.approachX,
        WORK_GATE.approachY - 34,
        '🏠 Voltou cedo (0 moedas · <5 min)',
        '#6C6054'
      );
      pushPetMemory(pet, `Voltei para casa no início de "${gigLabel}" sem pagamento.`);
      pet.bubbleText = 'Voltei pra casa mais cedo! Sem pagamento por menos de 5 min.';
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.2;
      lastSpokenBubbleRef.current = pet.bubbleText;
    }

    setWorkGateOpen(false);
    focusCameraOnPet();
    setHudStats((prev) => ({
      ...prev,
      state: pet.state,
      workStartTime: undefined,
      workDurationMs: undefined,
      workEndTime: undefined,
      activeWorkReward: 0,
      activeWorkXp: undefined,
      activeWorkLabel: null,
    }));
    persistPetSnapshot(pet);
  };

  const handleOpenPenaltyGame = useCallback(
    (ballPos?: { x: number; y: number }) => {
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }

      const nowMs = Date.now();
      const remainingMs =
        soccerCooldownEndRef.current > nowMs ? soccerCooldownEndRef.current - nowMs : 0;

      if (remainingMs > 0) {
        const timerText = formatCountdownClock(remainingMs);
        const msg = `⚽ O pet precisa descansar as pernas! Jogue novamente em ${timerText}`;
        pet.bubbleText = `Preciso descansar as pernas! Jogamos de novo em ${timerText}.`;
        pet.bubbleKind = 'thought';
        pet.bubbleTimer = 3.2;
        lastSpokenBubbleRef.current = pet.bubbleText;

        const fxX = ballPos?.x ?? pet.x;
        const fxY = (ballPos?.y ?? pet.y) - 28;
        addFloatingNotice(fxX, fxY, msg, '#6C6054');
        setSoccerCooldownBanner(msg);
        if (soccerBannerTimerRef.current !== null) {
          window.clearTimeout(soccerBannerTimerRef.current);
        }
        soccerBannerTimerRef.current = window.setTimeout(() => {
          setSoccerCooldownBanner(null);
          soccerBannerTimerRef.current = null;
        }, 3600);
        return;
      }

      // Activate 30-min cooldown immediately (even if pet refuses via Free Will)
      const endAt = nowMs + SOCCER_COOLDOWN_MS;
      soccerCooldownEndRef.current = endAt;
      setSoccerCooldownEndTime(endAt);
      try {
        localStorage.setItem(STORAGE_KEYS.SOCCER_COOLDOWN_END, String(endAt));
      } catch {
        // Ignore storage quota errors
      }

      setSoccerCooldownBanner(null);
      const accepted = rollFreeWillAcceptance();
      if (!accepted) {
        triggerFreeWillRefusal('ball', '⚽ Recusou jogar bola! (Cooldown 30m)');
        return;
      }

      setSelectedFurnitureId(null);
      setPenaltyOpen(true);
    },
    [addFloatingNotice, rollFreeWillAcceptance, triggerFreeWillRefusal]
  );

  const showMinigameCooldownNotice = useCallback(
    (label: string, remainingMs: number, pos?: { x: number; y: number }) => {
      const pet = petRef.current;
      const timerText = formatCountdownClock(remainingMs);
      const msg = `${label} em descanso! Volte em ${timerText}`;
      pet.bubbleText = `${label} em descanso! Tentamos em ${timerText}.`;
      pet.bubbleKind = 'thought';
      pet.bubbleTimer = 3.2;
      lastSpokenBubbleRef.current = pet.bubbleText;
      addFloatingNotice(pos?.x ?? pet.x, (pos?.y ?? pet.y) - 28, msg, '#6C6054');
      setSoccerCooldownBanner(msg);
      if (soccerBannerTimerRef.current !== null) {
        window.clearTimeout(soccerBannerTimerRef.current);
      }
      soccerBannerTimerRef.current = window.setTimeout(() => {
        setSoccerCooldownBanner(null);
        soccerBannerTimerRef.current = null;
      }, 3600);
    },
    [addFloatingNotice]
  );

  const tryOpenLocalMinigame = useCallback(
    (
      opts: {
        cooldownRef: React.MutableRefObject<number>;
        storageKey: string;
        label: string;
        freeWillKey: FreeWillActivity;
        refusalBanner: string;
        openModal: () => void;
      },
      pos?: { x: number; y: number }
    ) => {
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }
      const nowMs = Date.now();
      const remainingMs =
        opts.cooldownRef.current > nowMs ? opts.cooldownRef.current - nowMs : 0;
      if (remainingMs > 0) {
        showMinigameCooldownNotice(opts.label, remainingMs, pos);
        return;
      }

      // Activate 30-min real-time cooldown immediately (even if pet refuses via Free Will)
      const endAt = nowMs + MINIGAME_COOLDOWN_MS;
      opts.cooldownRef.current = endAt;
      try {
        localStorage.setItem(opts.storageKey, String(endAt));
      } catch {
        // Ignore storage quota errors
      }

      setSoccerCooldownBanner(null);
      if (!rollFreeWillAcceptance()) {
        triggerFreeWillRefusal(opts.freeWillKey, opts.refusalBanner);
        return;
      }
      setSelectedFurnitureId(null);
      opts.openModal();
    },
    [addFloatingNotice, rollFreeWillAcceptance, showMinigameCooldownNotice, triggerFreeWillRefusal]
  );

  const startLakeFishing = useCallback(
    (pos?: { x: number; y: number }) => {
      if (!hasFishingKitRef.current) {
        const msg = 'Compre o Kit de Pesca na Loja (95 moedas) para pescar no lago!';
        addFloatingNotice(pos?.x ?? 1142.5, (pos?.y ?? 262.5) - 20, `🔒 ${msg}`, '#0284C7');
        showKitNoticeBanner(`🎣 ${msg}`);
        return;
      }
      const pet = petRef.current;
      if (pet.state === 'WORKING') {
        addFloatingNotice(pet.x, pet.y - 28, 'Pet trabalhando agora!', '#D97706');
        return;
      }
      if (pet.energy < 20) {
        addFloatingNotice(
          pos?.x ?? pet.x,
          (pos?.y ?? pet.y) - 28,
          '⚡ Energia baixa para pescar (mín. 20%)',
          '#DC2626'
        );
        return;
      }

      setLakeActionOpen(false);
      setSelectedFurnitureId(null);

      // Free Will rule (with Pity System) BEFORE deducting energy
      if (!rollFreeWillAcceptance()) {
        triggerFreeWillRefusal('fishing', '🎣 Recusou pescar agora!');
        return;
      }

      pet.secondsWithoutAttention = 0;
      pet.energy = Math.max(0, pet.energy - 15);
      const pescaLevel = getSkillProgress(pet.skills?.pesca ?? 0).level;
      const rolledFish = rollCaughtFish(pescaLevel);
      setActiveFishingFish(rolledFish);
      setFishingOpen(true);
      setHudStats((prev) => ({ ...prev, energy: pet.energy }));
      persistPetSnapshot(pet);
    },
    [
      addFloatingNotice,
      persistPetSnapshot,
      rollFreeWillAcceptance,
      showKitNoticeBanner,
      triggerFreeWillRefusal,
    ]
  );

  const handleOpenFishingGame = useCallback(
    (pos?: { x: number; y: number }) => {
      startLakeFishing(pos);
    },
    [startLakeFishing]
  );

  const handleLakeSwim = useCallback(() => {
    const nowMs = Date.now();
    const pet = petRef.current;
    const pondPos = { x: 1142.5, y: 262.5 };

    if (pet.state === 'WORKING') {
      pondSplashUntilRef.current = Math.max(pondSplashUntilRef.current, nowMs + 1000);
      spawnParticleBurst(pondPos.x, pondPos.y, 'water', 6);
      soundFx.playWater();
      addFloatingNotice(pondPos.x, pondPos.y - 16, 'Pet trabalhando agora!', '#D97706');
      setLakeActionOpen(false);
      return;
    }

    const remainingMs =
      lakeCooldownEndRef.current > nowMs ? lakeCooldownEndRef.current - nowMs : 0;
    if (remainingMs > 0) {
      const timerText = formatCountdownClock(remainingMs);
      spawnParticleBurst(pondPos.x, pondPos.y, 'water', 6);
      soundFx.playWater();
      pondSplashUntilRef.current = Math.max(pondSplashUntilRef.current, nowMs + 1200);
      pet.bubbleText = `🏊 Lago em descanso! Volte em ${timerText}.`;
      pet.bubbleKind = 'thought';
      pet.bubbleTimer = 3.2;
      addFloatingNotice(
        pondPos.x,
        pondPos.y - 18,
        `🏊 Lago em descanso · ${timerText}`,
        '#475569'
      );
      setLakeActionOpen(false);
      return;
    }

    const endAt = nowMs + LAKE_COOLDOWN_MS;
    setLakeCooldownEndTime(endAt);
    lakeCooldownEndRef.current = endAt;
    try {
      localStorage.setItem(STORAGE_KEYS.LAKE_COOLDOWN_END, String(endAt));
    } catch {
      // Ignore storage quota errors
    }

    setLakeActionOpen(false);
    if (!rollFreeWillAcceptance()) {
      triggerFreeWillRefusal('lake', '🏊 Recusou pular no lago! (Cooldown 30m)');
      return;
    }

    pondSplashUntilRef.current = nowMs + 2800;
    spawnParticleBurst(pondPos.x, pondPos.y, 'water', 14);
    spawnParticleBurst(pet.x, pet.y - 10, 'water', 8);
    soundFx.playWater();

    pet.secondsWithoutAttention = 0;
    pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 18);
    pet.health = Math.min(100, pet.health + 10);
    pet.inspiration = Math.min(100, pet.inspiration + 15);
    const affGain = applyAffinityGain(pet, 2);
    applyTraitGain(pet, 'curioso', 1);
    if (pet.hunger > 0 && pet.hygiene >= 25 && pet.grumpyTimer > 0) {
      pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 10);
    }
    pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 2.2);
    pet.pendingDiaryEntry = true;
    pushPetMemory(pet, 'Nadei e me refresquei no lago do quintal!');
    pet.bubbleText = '🏊 Que delícia nadar no lago! +18% Diversão!';
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 4.4;
    lastSpokenBubbleRef.current = pet.bubbleText;

    addFloatingNotice(
      pondPos.x,
      pondPos.y - 20,
      `+18% Diversão · +10% Saúde · +15 Felicidade · +${affGain} Afinidade`,
      '#0284C7'
    );
    setHudStats((prev) => ({
      ...prev,
      health: pet.health,
      mentalEnergy: pet.mentalEnergy,
      inspiration: pet.inspiration,
      affinity: pet.affinity,
      traits: { ...pet.traits },
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
  }, [
    addFloatingNotice,
    applyAffinityGain,
    applyTraitGain,
    persistPetSnapshot,
    rollFreeWillAcceptance,
    spawnParticleBurst,
    triggerFreeWillRefusal,
  ]);

  const handleFishingSnapPenalty = useCallback(() => {
    awardSkillXp('pesca', 2);
  }, [awardSkillXp]);

  const handleFishingRecast = useCallback((): FishSpecies | null => {
    const pet = petRef.current;
    if (pet.energy < 20) {
      addFloatingNotice(pet.x, pet.y - 28, '⚡ Energia baixa para pescar (mín. 20%)', '#DC2626');
      return null;
    }
    pet.energy = Math.max(0, pet.energy - 15);
    const pescaLevel = getSkillProgress(pet.skills?.pesca ?? 0).level;
    const nextFish = rollCaughtFish(pescaLevel);
    setActiveFishingFish(nextFish);
    setHudStats((prev) => ({ ...prev, energy: pet.energy }));
    persistPetSnapshot(pet);
    return nextFish;
  }, [addFloatingNotice, persistPetSnapshot]);

  const applyFishCatchBaseRewards = useCallback(
    (fish: FishSpecies) => {
      const pet = petRef.current;
      const affGain = applyAffinityGain(pet, 3);
      pet.boredom = 0;
      pet.secondsWithoutAttention = 0;
      if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 10);
      pet.pendingDiaryEntry = true;
      pet.bubbleKind = 'speech';
      pet.bubbleTimer = 4.2;
      const isRareDrop = fish.rarity === 'epic' || fish.rarity === 'legendary';
      const xpEarned = isRareDrop ? 37 : 12;
      awardSkillXp('pesca', xpEarned, pet);
      return affGain;
    },
    [applyAffinityGain, awardSkillXp]
  );

  const handleStoreCaughtFish = useCallback(
    (fish: FishSpecies) => {
      const pet = petRef.current;
      const affGain = applyFishCatchBaseRewards(fish);
      const nextInv: FridgeInventory = {
        ...fridgeInventoryRef.current,
        [fish.id]: (fridgeInventoryRef.current[fish.id] || 0) + 2,
      };
      fridgeInventoryRef.current = nextInv;
      setFridgeInventory(nextInv);
      syncFridgeFoodStock(nextInv);
      soundFx.playRefill();
      const fishIcon = fish.rarity === 'legendary' ? '🐉' : '🐟';
      pet.bubbleText = `${fishIcon} Guardamos 2 porções de ${fish.name} na Geladeira!`;
      lastSpokenBubbleRef.current = pet.bubbleText;
      pushPetMemory(pet, `Pesquei um ${fish.name} e guardei 2 porções na geladeira!`);
      addFloatingNotice(
        pet.x,
        pet.y - 34,
        `+2 ${fishIcon} na Geladeira · +${affGain} Afinidade`,
        '#0284C7'
      );
      setHudStats((prev) => ({
        ...prev,
        affinity: pet.affinity,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
      setFishingOpen(false);
      setActiveFishingFish(null);
    },
    [addFloatingNotice, applyFishCatchBaseRewards, persistPetSnapshot, syncFridgeFoodStock]
  );

  const handleSellCaughtFish = useCallback(
    (fish: FishSpecies) => {
      const pet = petRef.current;
      const affGain = applyFishCatchBaseRewards(fish);
      setCoins((c) => {
        const next = c + fish.sellPrice;
        coinsRef.current = next;
        return next;
      });
      soundFx.playCoin();
      const fishIcon = fish.rarity === 'legendary' ? '🐉' : '🐟';
      pet.bubbleText = `${fishIcon} Vendemos ${fish.name} por +${fish.sellPrice} moedas!!`;
      lastSpokenBubbleRef.current = pet.bubbleText;
      pushPetMemory(pet, `Pesquei um ${fish.name} e vendi por +${fish.sellPrice} moedas!`);
      addFloatingNotice(
        pet.x,
        pet.y - 34,
        `+${fish.sellPrice}🪙 (${fish.name}) · +${affGain} Afinidade`,
        '#D97706'
      );
      setHudStats((prev) => ({
        ...prev,
        affinity: pet.affinity,
        mood: describePetMood(pet),
      }));
      persistPetSnapshot(pet);
      setFishingOpen(false);
      setActiveFishingFish(null);
    },
    [addFloatingNotice, applyFishCatchBaseRewards, persistPetSnapshot]
  );

  const handleOpenBasketballGame = useCallback(
    (pos?: { x: number; y: number }) =>
      tryOpenLocalMinigame(
        {
          cooldownRef: basketballCooldownEndRef,
          storageKey: STORAGE_KEYS.BASKETBALL_COOLDOWN_END,
          label: '🏀 Basquete',
          freeWillKey: 'basketball',
          refusalBanner: '🏀 Recusou jogar basquete! (Cooldown 30m)',
          openModal: () => setBasketballOpen(true),
        },
        pos
      ),
    [tryOpenLocalMinigame]
  );

  const handleBasketballComplete = (result: { baskets: number; totalShots: number }) => {
    const pet = petRef.current;
    pet.affinity = Math.min(100, pet.affinity + 3);
    pet.health = Math.min(100, pet.health + 5);
    pet.boredom = 0;
    pet.secondsWithoutAttention = 0;
    if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 8);
    pet.pendingDiaryEntry = true;
    pet.bubbleText = `🏀 Fizemos ${result.baskets} de ${result.totalShots} cestas!`;
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 3.8;
    lastSpokenBubbleRef.current = pet.bubbleText;
    pushPetMemory(pet, `Jogamos basquete no quintal (${result.baskets}/${result.totalShots} cestas)!`);
    soundFx.playChatReply();
    addFloatingNotice(pet.x, pet.y - 32, '+5% Saúde · +3 Afinidade', '#EA580C');
    setHudStats((prev) => ({
      ...prev,
      health: pet.health,
      affinity: pet.affinity,
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
    setBasketballOpen(false);
  };

  const activeArcadeIdRef = useRef<string | null>(null);
  const handleOpenFlappyGame = useCallback(
    (pos?: { x: number; y: number }, arcadeId?: string) => {
      const arcade = arcadeId
        ? furnitureRef.current.find((f) => f.id === arcadeId)
        : furnitureRef.current.find((f) => f.type === 'arcade_cabinet');
      if (arcade?.isBroken) {
        addFloatingNotice(arcade.x, arcade.y - 28, 'Fliperama quebrado! Conserte antes.', '#DC2626');
        return;
      }
      if (houseBillStateRef.current.powerWaterCut) {
        addFloatingNotice(
          petRef.current.x,
          petRef.current.y - 28,
          'Luz cortada! Pague a conta no Correio!',
          '#DC2626'
        );
        return;
      }
      activeArcadeIdRef.current = arcade?.id ?? null;
      tryOpenLocalMinigame(
        {
          cooldownRef: arcadeCooldownEndRef,
          storageKey: STORAGE_KEYS.ARCADE_COOLDOWN_END,
          label: '🕹️ Fliperama',
          freeWillKey: 'arcade',
          refusalBanner: '🕹️ Recusou jogar fliperama! (Cooldown 30m)',
          openModal: () => setFlappyOpen(true),
        },
        pos
      );
    },
    [addFloatingNotice, tryOpenLocalMinigame]
  );

  const handleFlappyComplete = (result: { score: number; coinsEarned: number }) => {
    const pet = petRef.current;
    pet.affinity = Math.min(100, pet.affinity + 3);
    pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 10);
    pet.boredom = 0;
    pet.secondsWithoutAttention = 0;
    if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 8);
    if (result.coinsEarned > 0) {
      setCoins((c) => {
        const next = c + result.coinsEarned;
        coinsRef.current = next;
        return next;
      });
      soundFx.playCoin();
    } else {
      soundFx.playChatReply();
    }
    awardSkillXp('criatividade', result.score >= 2 ? 12 : 2, pet);
    pet.pendingDiaryEntry = true;
    pet.bubbleText = `🕹️ Flappy Pet (${result.score} pts)!`;
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 3.8;
    lastSpokenBubbleRef.current = pet.bubbleText;
    pushPetMemory(pet, `Jogamos Flappy Pet no fliperama e fizemos ${result.score} pontos!`);
    addFloatingNotice(
      pet.x,
      pet.y - 32,
      `+10% Diversão · +3 Afinidade${result.coinsEarned > 0 ? ` · +${result.coinsEarned} moedas` : ''}`,
      '#4F46E5'
    );
    setHudStats((prev) => ({
      ...prev,
      mentalEnergy: pet.mentalEnergy,
      affinity: pet.affinity,
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
    if (activeArcadeIdRef.current) {
      recordFurnitureUsage(activeArcadeIdRef.current);
      activeArcadeIdRef.current = null;
    }
    setFlappyOpen(false);
  };

  const handleOpenSimonGame = useCallback(
    (pos?: { x: number; y: number }) =>
      tryOpenLocalMinigame(
        {
          cooldownRef: guitarCooldownEndRef,
          storageKey: STORAGE_KEYS.GUITAR_COOLDOWN_END,
          label: '🎸 Violão',
          freeWillKey: 'guitar',
          refusalBanner: '🎸 Recusou tocar violão! (Cooldown 30m)',
          openModal: () => setSimonOpen(true),
        },
        pos
      ),
    [tryOpenLocalMinigame]
  );

  const handleSimonComplete = () => {
    const pet = petRef.current;
    pet.affinity = Math.min(100, pet.affinity + 3);
    pet.inspiration = Math.min(100, pet.inspiration + 10);
    pet.boredom = 0;
    pet.secondsWithoutAttention = 0;
    if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 8);
    awardSkillXp('criatividade', 12, pet);
    pet.pendingDiaryEntry = true;
    pet.bubbleText = '🎸 Tocamos uma melodia linda juntos!';
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 3.8;
    lastSpokenBubbleRef.current = pet.bubbleText;
    pushPetMemory(pet, 'Tocamos música juntos no violão acústico!');
    soundFx.playArtworkReady();
    addFloatingNotice(pet.x, pet.y - 32, '+10% Inspiração · +3 Afinidade', '#D97706');
    setHudStats((prev) => ({
      ...prev,
      inspiration: pet.inspiration,
      affinity: pet.affinity,
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
    setSimonOpen(false);
  };

  const handlePenaltyComplete = (result: {
    goals: number;
    saves: number;
    maxKicks: number;
  }) => {
    const pet = petRef.current;
    const perfectDefense = result.saves === result.maxKicks && result.goals === 0;
    const affinityGain = 3;

    const nowMs = Date.now();
    const endAt = nowMs + SOCCER_COOLDOWN_MS;
    soccerCooldownEndRef.current = endAt;
    setSoccerCooldownEndTime(endAt);
    try {
      localStorage.setItem(STORAGE_KEYS.SOCCER_COOLDOWN_END, String(endAt));
    } catch {
      // Ignore storage quota errors
    }

    pet.health = Math.min(100, pet.health + 18);
    pet.inspiration = Math.min(100, pet.inspiration + 16);
    pet.boredom = 0;
    pet.affinity = Math.min(100, pet.affinity + affinityGain);
    pet.secondsWithoutAttention = 0;
    if (pet.grumpyTimer > 0) {
      pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 12);
    }
    pet.pendingDiaryEntry = true;
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 4.4;

    if (perfectDefense) {
      pet.bubbleText = 'DEFENDI TODOS OS PÊNALTIS!! 🏆';
      const celebrationMsg: ChatMessage = {
        id: `msg-${Date.now()}-gk`,
        sender: 'pet',
        text: `DEFENDI TODOS OS ${result.maxKicks} PÊNALTIS!! 🏆🧤 Nenhuma bola passou por mim hoje! Tô muito orgulhoso, obrigado por jogar comigo!`,
        createdAt: Date.now(),
      };
      setChatMessages((prev) => [...prev, celebrationMsg]);
      soundFx.playArtworkReady();
    } else {
      pet.bubbleText = 'Que partida divertida! Tô cheio de energia!';
      soundFx.playChatReply();
    }

    pushPetMemory(
      pet,
      `Jogamos pênaltis juntos! Foram ${result.goals} gols e ${result.saves} defesas minhas.`
    );
    addFloatingNotice(
      pet.x,
      pet.y - 32,
      `+18 Saúde · +16 Felicidade · +${affinityGain} Afinidade`,
      '#16A34A'
    );
    setPenaltyOpen(false);
  };

  const handleConfirmCompanion = (payload: {
    name: string;
    gender: PetGender;
    initialTemperament: InitialTemperament;
    appearance: PetAppearance;
    traits: PetTraits;
    tagline: string;
  }) => {
    const freshPet = createDefaultPet({
      name: payload.name,
      gender: payload.gender,
      initialTemperament: payload.initialTemperament,
      appearance: payload.appearance,
      traits: payload.traits,
      bubbleText: payload.tagline,
    });
    petRef.current = freshPet;
    const starterInv: FridgeInventory = { ...DEFAULT_FRIDGE_INVENTORY };
    const totalStarterFood = getTotalFridgeItems(starterInv);
    const starterFurniture = DEFAULT_FURNITURE.map((item) => ({
      ...item,
      foodStock: item.type === 'fridge' ? totalStarterFood : item.foodStock,
      maxFoodStock: item.type === 'fridge' ? Math.max(8, totalStarterFood) : item.maxFoodStock,
      wearCount: 0,
      damage: 0,
      isBroken: false,
    }));
    const starterGarden = syncGardenPlotsForHouseTier(0);
    const freshBillState = createInitialHouseBillState();
    const freshWishes = generateDailyWishes(
      freshPet,
      {
        dirtyDishes: 0,
        hasBrokenObject: false,
        hasComputer: starterFurniture.some((f) => f.type === 'computer'),
        hasEasel: starterFurniture.some((f) => f.type === 'easel'),
        hasBath: starterFurniture.some((f) => isBathFurniture(f.type)),
        hasGardeningKit: false,
      },
      []
    );

    const starterPantry: PantryInventory = { ...DEFAULT_PANTRY_INVENTORY };
    const starterKnownRecipes: RecipeId[] = [...DEFAULT_KNOWN_RECIPES];
    furnitureRef.current = starterFurniture;
    gardenPlotsRef.current = starterGarden;
    coinsRef.current = 100;
    fridgeInventoryRef.current = starterInv;
    pantryRef.current = starterPantry;
    knownRecipesRef.current = starterKnownRecipes;
    hasGardeningKitRef.current = false;
    hasFishingKitRef.current = false;
    starterSeedsRef.current = { carrot: 0, tomato: 0 };
    houseBillStateRef.current = freshBillState;
    dailyWishesRef.current = freshWishes;
    houseTierRef.current = 0;
    const defaultFloors: HouseFloorMap = {
      main: { ...DEFAULT_ROOM_FLOORS.main },
      kitchen: { ...DEFAULT_ROOM_FLOORS.kitchen },
      bedroom1: { ...DEFAULT_ROOM_FLOORS.bedroom1 },
      bedroom2: { ...DEFAULT_ROOM_FLOORS.bedroom2 },
      bathroom: { ...DEFAULT_ROOM_FLOORS.bathroom },
    };
    roomFloorsRef.current = defaultFloors;

    setHouseTier(0);
    setRoomFloors(defaultFloors);
    setFurniture(starterFurniture);
    setGardenPlots(starterGarden);
    setCoins(100);
    setFridgeInventory(starterInv);
    setPantry(starterPantry);
    setKnownRecipes(starterKnownRecipes);
    setHasGardeningKit(false);
    setHasFishingKit(false);
    setStarterSeeds({ carrot: 0, tomato: 0 });
    setHouseBillState(freshBillState);
    setDailyWishes(freshWishes);
    setFridgeModalId(null);
    setCookingStoveId(null);
    setActiveCookingSession(null);
    setRepairModal({ open: false, furnitureId: null, initialMode: 'choice' });
    setLakeActionOpen(false);
    setActiveFishingFish(null);
    setMailboxOpen(false);
    setPromotionBanner(null);
    setArtworks([]);
    setDiscoveries([]);
    setDiaryEntries([]);
    setChatMessages([]);
    setSelectedFurnitureId(null);
    setPlacingType(null);
    setMovingFurnitureId(null);
    setEditDraftPos(null);
    editDraftPosRef.current = null;
    editDraggingRef.current = false;
    pendingStarterSeedRef.current = null;
    setActiveSeedToPlant(null);
    placingPaidPriceRef.current = 0;
    seedPaidPriceRef.current = 0;
    cameraRef.current = { x: freshPet.x, y: freshPet.y, zoom: 1, follow: true };
    setCameraFollowsPet(true);

    sentChatCountRef.current = 0;
    dirtyDishesRef.current = 0;
    setDirtyDishes(0);
    sinkComplaintEndRef.current = 0;
    petCooldownEndRef.current = 0;
    praiseCooldownEndRef.current = 0;
    soccerCooldownEndRef.current = 0;
    fishingCooldownEndRef.current = 0;
    basketballCooldownEndRef.current = 0;
    arcadeCooldownEndRef.current = 0;
    guitarCooldownEndRef.current = 0;
    setPetCooldownEndTime(0);
    setPraiseCooldownEndTime(0);
    setSoccerCooldownEndTime(0);
    setLakeCooldownEndTime(0);
    setEspressoCooldownEndTime(0);
    setQuickGigCharges(resetQuickGigCharges());
    setQuickGigHourlyCap(resetQuickGigHourlyCap());
    freeWillStreakRef.current = 0;
    resetHappinessDecayClock();
    setQuickGigOpen(false);
    setSoccerCooldownBanner(null);
    setKitNoticeBanner(null);
    const starterAcc = freshPet.appearance.accessory;
    setUnlockedAccessories(starterAcc && starterAcc !== 'none' ? [starterAcc] : []);
    setEquippedAccessory(starterAcc);
    setHudStats({
      name: freshPet.name,
      gender: freshPet.gender,
      initialTemperament: freshPet.initialTemperament,
      hunger: freshPet.hunger,
      energy: freshPet.energy,
      mentalEnergy: freshPet.mentalEnergy,
      hygiene: freshPet.hygiene,
      health: freshPet.health,
      inspiration: freshPet.inspiration,
      affinity: freshPet.affinity,
      traits: { ...freshPet.traits },
      mood: describePetMood(freshPet),
      workCount: freshPet.workCount,
      state: freshPet.state,
      skills: createDefaultPetSkills(),
      careerXp: 0,
      careerLevel: 1,
      happinessPoints: 0,
      unlockedHappinessRewards: [],
      workStartTime: undefined,
      workDurationMs: undefined,
      workEndTime: undefined,
      activeWorkReward: 0,
      activeWorkXp: undefined,
      activeWorkLabel: null,
      grumpyTimer: 0,
    });
    try {
      localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
      localStorage.setItem(STORAGE_KEYS.FURNITURE_V2_MIGRATED, '1');
      localStorage.setItem(STORAGE_KEYS.YARD_DECOR_V1_MIGRATED, '1');
      localStorage.setItem(STORAGE_KEYS.KITCHEN_RUGS_V3_MIGRATED, '1');
      localStorage.setItem(STORAGE_KEYS.KITNET_RELOCATED_V1, '1');
      localStorage.removeItem(STORAGE_KEYS.HOUSE_TIER);
      localStorage.removeItem(STORAGE_KEYS.ROOM_FLOORS);
      localStorage.removeItem(STORAGE_KEYS.DIRTY_DISHES);
      localStorage.removeItem(STORAGE_KEYS.SINK_COMPLAINT_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.PET_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.PRAISE_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.SOCCER_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.LAKE_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.FISHING_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.BASKETBALL_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.ARCADE_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.GUITAR_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.ESPRESSO_COOLDOWN_END);
      localStorage.removeItem(STORAGE_KEYS.FREE_WILL_STREAK);
      localStorage.removeItem('quickGigCooldownEndTime');
      localStorage.removeItem(STORAGE_KEYS.UNLOCKED_ACCESSORIES);
      localStorage.removeItem(STORAGE_KEYS.FRIDGE_INVENTORY);
      localStorage.removeItem(STORAGE_KEYS.PANTRY_INGREDIENTS);
      localStorage.removeItem(STORAGE_KEYS.KNOWN_RECIPES);
      localStorage.removeItem(STORAGE_KEYS.DAILY_WISHES);
      localStorage.removeItem(STORAGE_KEYS.HOUSE_BILLS);
      localStorage.removeItem(STORAGE_KEYS.HAS_GARDENING_KIT);
      localStorage.removeItem(STORAGE_KEYS.HAS_FISHING_KIT);
      localStorage.removeItem(STORAGE_KEYS.STARTER_SEEDS);
      localStorage.removeItem(STORAGE_KEYS.LEGACY_LAST_PET);
      localStorage.removeItem(STORAGE_KEYS.LEGACY_LAST_PRAISE);
      localStorage.removeItem(STORAGE_KEYS.LEGACY_LAST_SOCCER);
      persistPetSnapshot(freshPet);
    } catch {
      // Ignore storage quota errors
    }

    soundFx.playArtworkReady();
    setCreatorState({ open: false, canCancel: true });
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (e.button === 2) {
      cancelPlacementOrSeed();
      return;
    }
    const worldPos = screenToWorld(e.clientX, e.clientY);
    if (!worldPos) return;

    // 1 & 2. Sims 3 Grid Edit Mode (never auto-saves on tap or drag — previews snapped grid cell only)
    if (placingTypeRef.current || movingFurnitureIdRef.current) {
      e.currentTarget.setPointerCapture(e.pointerId);
      editDraggingRef.current = true;
      const snapped = snapToGridCenter(worldPos.x, worldPos.y);
      editDraftPosRef.current = snapped;
      setEditDraftPos(snapped);
      return;
    }

    // 3. Planting bought or starter seed in a backyard plot
    if (activeSeedRef.current) {
      if (!hasGardeningKitRef.current) {
        cancelPlacementOrSeed();
        showKitNoticeBanner('Compre o Kit de Jardinagem na Loja para preparar a terra e plantar');
        return;
      }
      const seed = activeSeedRef.current;
      const plot = findPlotAt(worldPos);
      if (!plot) {
        addFloatingNotice(worldPos.x, worldPos.y - 14, 'Clique em um canteiro!', '#DC2626');
        return;
      }
      if (plot.seed) {
        addFloatingNotice(plot.x, plot.y - 20, 'Canteiro ocupado!', '#DC2626');
        return;
      }
      const growthEndTime = Date.now() + SEED_CATALOG[seed].growthSeconds * 1000;
      const updated = gardenPlotsRef.current.map((p) =>
        p.id === plot.id
          ? { ...p, seed, stage: 1 as const, watered: true, growthProgress: 0, growthEndTime }
          : p
      );
      gardenPlotsRef.current = updated;
      setGardenPlots(updated);
      if (pendingStarterSeedRef.current && pendingStarterSeedRef.current === seed) {
        const starterKey = pendingStarterSeedRef.current;
        pendingStarterSeedRef.current = null;
        const nextStarter = {
          ...starterSeedsRef.current,
          [starterKey]: Math.max(0, (starterSeedsRef.current[starterKey] || 0) - 1),
        };
        starterSeedsRef.current = nextStarter;
        setStarterSeeds(nextStarter);
      }
      const gardenPet = petRef.current;
      gardenPet.secondsWithoutAttention = 0;
      gardenPet.hygiene = Math.max(0, (gardenPet.hygiene ?? 100) - 5);
      seedPaidPriceRef.current = 0;
      setActiveSeedToPlant(null);
      spawnParticleBurst(plot.x, plot.y - 6, 'water', 6);
      soundFx.playWater();
      addFloatingNotice(plot.x, plot.y - 26, 'Plantado & Regado! (-5% Higiene)', '#16A34A');
      setHudStats((prev) => ({
        ...prev,
        hygiene: gardenPet.hygiene,
        mood: describePetMood(gardenPet),
      }));
      awardSkillXp('jardinagem', 10, plot);
      completeWish('garden_care');
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);

    // Clicking / touching directly on the pet initiates tap menu (pauses movement) or stroke-petting on drag
    if (isPointOnPet(worldPos)) {
      e.stopPropagation();
      const pet = petRef.current;
      pet.interactionPauseTimer = Math.max(pet.interactionPauseTimer, 5.0);
      pet.vx = 0;
      pet.vy = 0;
      petStrokeRef.current = {
        active: true,
        startScreenX: e.clientX,
        startScreenY: e.clientY,
        lastX: worldPos.x,
        lastY: worldPos.y,
        strokeAccum: 0,
        didStroke: false,
        lastHeartAt: 0,
      };
      return;
    }

    if (petRadialMenuRef.current.open) {
      if (Date.now() - petRadialMenuRef.current.openedAtTimestamp < 300) {
        return;
      }
      setPetRadialMenu((prev) => ({ ...prev, open: false }));
    }

    dragStateRef.current = {
      active: true,
      moved: false,
      startScreenX: e.clientX,
      startScreenY: e.clientY,
      startCamX: cameraRef.current.x,
      startCamY: cameraRef.current.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const worldPos = screenToWorld(e.clientX, e.clientY);
    hoverWorldRef.current = worldPos;

    if ((placingTypeRef.current || movingFurnitureIdRef.current) && editDraggingRef.current && worldPos) {
      const snapped = snapToGridCenter(worldPos.x, worldPos.y);
      editDraftPosRef.current = snapped;
      setEditDraftPos(snapped);
      return;
    }

    // Handle direct stroke petting on the pet ONLY after deliberate drag (>= 12px) so taps never conflict
    const stroke = petStrokeRef.current;
    if (stroke.active && worldPos) {
      const pet = petRef.current;
      const screenMoved = Math.hypot(
        e.clientX - stroke.startScreenX,
        e.clientY - stroke.startScreenY
      );
      const moveDist = Math.hypot(worldPos.x - stroke.lastX, worldPos.y - stroke.lastY);
      stroke.lastX = worldPos.x;
      stroke.lastY = worldPos.y;

      const distToPet = Math.hypot(worldPos.x - pet.x, worldPos.y - pet.y);
      if (screenMoved >= 12 && distToPet <= 78 && moveDist > 0.5) {
        pet.interactionPauseTimer = Math.max(pet.interactionPauseTimer, 1.5);
        pet.vx = 0;
        pet.vy = 0;
        stroke.strokeAccum += moveDist;
        const nowMs = Date.now();
        if (pet.affinity >= 26 && pet.grumpyTimer <= 0) {
          pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 0.9);
          if (nowMs - stroke.lastHeartAt >= 180) {
            stroke.lastHeartAt = nowMs;
            spawnHeartBurst(pet.x, pet.y - 16, 1);
          }
        }
        if (!stroke.didStroke && stroke.strokeAccum >= 32) {
          stroke.didStroke = true;
          setPetRadialMenu((prev) => (prev.open ? { ...prev, open: false } : prev));
          performPetting('stroke');
        }
      }
      return;
    }

    if (
      worldPos &&
      !placingTypeRef.current &&
      !movingFurnitureIdRef.current &&
      !activeSeedRef.current
    ) {
      const hovered = findFurnitureAt(worldPos);
      const hoveredPot = findIndoorPotAt(worldPos);
      hoveredFurnitureIdRef.current = shouldPrioritizeIndoorPot(worldPos, hoveredPot, hovered)
        ? null
        : hovered
          ? hovered.id
          : null;
      const hoveredPlot = findPlotAt(worldPos);
      hoveredPlotIdRef.current = hoveredPlot ? hoveredPlot.id : null;
      hoveredGateRef.current = isPointOnWorkGate(worldPos);
      hoveredPondRef.current =
        ((worldPos.x - 1142.5) / 86) ** 2 + ((worldPos.y - 262.5) / 66) ** 2 <= 1;
    } else if (worldPos && activeSeedRef.current) {
      const hoveredPlot = findPlotAt(worldPos);
      hoveredPlotIdRef.current = hoveredPlot ? hoveredPlot.id : null;
      hoveredFurnitureIdRef.current = null;
      hoveredGateRef.current = false;
      hoveredPondRef.current = false;
    } else {
      hoveredFurnitureIdRef.current = null;
      hoveredPlotIdRef.current = null;
      hoveredGateRef.current = false;
      hoveredPondRef.current = false;
    }

    const drag = dragStateRef.current;
    if (drag.active) {
      const dx = e.clientX - drag.startScreenX;
      const dy = e.clientY - drag.startScreenY;
      if (!drag.moved && Math.hypot(dx, dy) > 5) {
        drag.moved = true;
        if (cameraRef.current.follow) {
          cameraRef.current.follow = false;
          setCameraFollowsPet(false);
        }
      }
      if (drag.moved) {
        const zoom = cameraRef.current.zoom;
        cameraRef.current.x = Math.max(
          120,
          Math.min(WORLD_WIDTH - 120, drag.startCamX - dx / zoom)
        );
        cameraRef.current.y = Math.max(
          100,
          Math.min(WORLD_HEIGHT - 100, drag.startCamY - dy / zoom)
        );
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (editDraggingRef.current) {
      editDraggingRef.current = false;
      return;
    }
    const stroke = petStrokeRef.current;
    if (stroke.active) {
      stroke.active = false;
      e.stopPropagation();
      if (!stroke.didStroke) {
        const pet = petRef.current;
        if (pet.state === 'BROWSING' && pet.activeComputerActivity === 'sus') {
          soundFx.playCaught();
          pet.interactionPauseTimer = 0;
          pet.state = 'WANDERING';
          pet.activeComputerActivity = null;
          pet.targetFurnitureId = null;
          pet.computerCooldown = 28;
          pet.stateTimer = 2.0;
          pet.isLookingAtScreen = true;
          pet.bubbleText = 'AI!! Não era nada, juro!!';
          pet.bubbleKind = 'speech';
          pet.bubbleTimer = 4.2;
          lastSpokenBubbleRef.current = pet.bubbleText;
          pet.pendingDiaryEntry = true;
          pushPetMemory(
            pet,
            'O humano me flagrou vendo coisas suspeitas no computador e eu fechei tudo rápido!'
          );
          addFloatingNotice(pet.x, pet.y - 36, 'Flagra no PC!', '#DC2626');
          return;
        }

        // Pause movement while menu is open and record openedAtTimestamp for 300ms close guard
        pet.interactionPauseTimer = 5.0;
        pet.vx = 0;
        pet.vy = 0;
        pet.isLookingAtScreen = true;
        const screenPos = worldToScreen(pet.x, pet.y);
        if (screenPos) {
          setSelectedFurnitureId(null);
          setPetRadialMenu({
            open: true,
            screenX: screenPos.x,
            screenY: screenPos.y,
            openedAtTimestamp: Date.now(),
          });
        }
      }
      return;
    }

    const drag = dragStateRef.current;
    if (!drag.active) return;
    drag.active = false;

    if (!drag.moved) {
      const worldPos = screenToWorld(e.clientX, e.clientY);
      if (!worldPos) return;

      // Secret Debug / Test Panel: 5 consecutive clicks on the top-left fence post
      if (
        worldPos.x >= 12 &&
        worldPos.x <= 78 &&
        worldPos.y >= 10 &&
        worldPos.y <= 62
      ) {
        const nowTap = Date.now();
        const prev = secretFenceClicksRef.current;
        const nextCount = nowTap - prev.lastClickAt <= 2500 ? prev.count + 1 : 1;
        secretFenceClicksRef.current = { count: nextCount, lastClickAt: nowTap };
        if (nextCount >= 5) {
          secretFenceClicksRef.current = { count: 0, lastClickAt: 0 };
          soundFx.playPlace();
          setDebugModalOpen(true);
        }
        return;
      }
      secretFenceClicksRef.current.count = 0;

      // 1. Catching or tapping pet (fallback if pet moved under cursor)
      if (isPointOnPet(worldPos)) {
        e.stopPropagation();
        const pet = petRef.current;
        if (pet.state === 'BROWSING' && pet.activeComputerActivity === 'sus') {
          soundFx.playCaught();
          pet.state = 'WANDERING';
          pet.activeComputerActivity = null;
          pet.targetFurnitureId = null;
          pet.computerCooldown = 28;
          pet.stateTimer = 2.0;
          pet.isLookingAtScreen = true;
          pet.bubbleText = 'AI!! Não era nada, juro!!';
          pet.bubbleKind = 'speech';
          pet.bubbleTimer = 4.2;
          lastSpokenBubbleRef.current = pet.bubbleText;
          pet.pendingDiaryEntry = true;
          pushPetMemory(
            pet,
            'O humano me flagrou vendo coisas suspeitas no computador e eu fechei tudo rápido!'
          );
          addFloatingNotice(pet.x, pet.y - 36, 'Flagra no PC!', '#DC2626');
          return;
        }

        pet.interactionPauseTimer = 5.0;
        pet.vx = 0;
        pet.vy = 0;
        pet.isLookingAtScreen = true;
        const screenPos = worldToScreen(pet.x, pet.y);
        if (screenPos) {
          setSelectedFurnitureId(null);
          setPetRadialMenu({
            open: true,
            screenX: screenPos.x,
            screenY: screenPos.y,
            openedAtTimestamp: Date.now(),
          });
        }
        return;
      }

      // 2. Clicking the Work Gate -> Choice between City Minimap & Work/Gigs
      if (isPointOnWorkGate(worldPos)) {
        setGateChoiceOpen(true);
        setSelectedFurnitureId(null);
        return;
      }

      // 3. Clicking a Garden Plot (Water or Harvest directly)
      const plot = findPlotAt(worldPos);
      if (plot) {
        if (plot.seed && plot.stage === 3) {
          const pet = petRef.current;
          pet.secondsWithoutAttention = 0;
          if (plot.seed === 'golden') {
            setCoins((c) => {
              const next = c + 140;
              coinsRef.current = next;
              return next;
            });
            soundFx.playCoin();
            pet.inspiration = Math.min(100, pet.inspiration + 12);
            pet.bubbleText = 'Uau!! Colhemos uma fruta dourada (+140 moedas)!';
            addFloatingNotice(plot.x, plot.y - 26, '+140 moedas (Fruto Dourado)!', '#D97706');
          } else if (plot.seed === 'sunflower') {
            pet.inspiration = Math.min(100, pet.inspiration + 20);
            pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 14);
            pet.bubbleText = 'Que girassol lindo você colheu!';
            addFloatingNotice(plot.x, plot.y - 26, '+20 Inspiração!', '#D97706');
          } else {
            const hungerGain = plot.seed === 'tomato' ? 35 : 30;
            const healthGain = plot.seed === 'tomato' ? 18 : 15;
            pet.hunger = Math.min(100, pet.hunger + hungerGain);
            pet.health = Math.min(100, pet.health + healthGain);
            pet.bubbleText = 'Colheita fresquinha da horta! +1 Legume na despensa!';
            soundFx.playEat();
            incrementDirtyDishes(1);
            const nextPantry: PantryInventory = {
              ...pantryRef.current,
              garden_veggie: (pantryRef.current.garden_veggie || 0) + 1,
            };
            pantryRef.current = nextPantry;
            setPantry(nextPantry);
            addFloatingNotice(
              plot.x,
              plot.y - 26,
              `+${hungerGain} Fome · +1 🥕 Legume na despensa`,
              '#16A34A'
            );
          }
          const gardenHarvestPet = petRef.current;
          gardenHarvestPet.hygiene = Math.max(0, (gardenHarvestPet.hygiene ?? 100) - 5);
          awardSkillXp('jardinagem', 12, plot);
          gardenHarvestPet.bubbleKind = 'speech';
          gardenHarvestPet.bubbleTimer = 4.2;
          gardenHarvestPet.pendingDiaryEntry = true;
          pushPetMemory(gardenHarvestPet, 'Comemos algo fresquinho colhido na horta do quintal!');
          setHudStats((prev) => ({
            ...prev,
            hunger: gardenHarvestPet.hunger,
            health: gardenHarvestPet.health,
            hygiene: gardenHarvestPet.hygiene,
            mentalEnergy: gardenHarvestPet.mentalEnergy,
            inspiration: gardenHarvestPet.inspiration,
            mood: describePetMood(gardenHarvestPet),
          }));

          const updated = gardenPlotsRef.current.map((p) =>
            p.id === plot.id
              ? {
                  ...p,
                  seed: null,
                  stage: 0 as const,
                  watered: false,
                  growthProgress: 0,
                  growthEndTime: undefined,
                }
              : p
          );
          gardenPlotsRef.current = updated;
          setGardenPlots(updated);
          completeWish('garden_care');
          return;
        }
        if (plot.seed && !plot.watered && plot.stage < 3) {
          const waterPet = petRef.current;
          waterPet.secondsWithoutAttention = 0;
          waterPet.hygiene = Math.max(0, (waterPet.hygiene ?? 100) - 5);
          const remainingMs =
            Math.max(0.05, 1 - plot.growthProgress) * SEED_CATALOG[plot.seed].growthSeconds * 1000;
          const growthEndTime = Date.now() + remainingMs;
          const updated = gardenPlotsRef.current.map((p) =>
            p.id === plot.id ? { ...p, watered: true, growthEndTime } : p
          );
          gardenPlotsRef.current = updated;
          setGardenPlots(updated);
          spawnParticleBurst(plot.x, plot.y - 6, 'water', 6);
          soundFx.playWater();
          addFloatingNotice(plot.x, plot.y - 24, 'Regado! (-5% Higiene)', '#0284C7');
          setHudStats((prev) => ({
            ...prev,
            hygiene: waterPet.hygiene,
            mood: describePetMood(waterPet),
          }));
          awardSkillXp('jardinagem', 10, plot);
          completeWish('garden_care');
          return;
        }
        if (!plot.seed) {
          if (!hasGardeningKitRef.current) {
            const msg = 'Compre o Kit de Jardinagem na Loja para preparar a terra e plantar';
            addFloatingNotice(plot.x, plot.y - 26, `🌱 ${msg}`, '#D97706');
            showKitNoticeBanner(`🌱 ${msg}`);
            return;
          }
          setShopInitialTab('garden');
          setShopOpen(true);
          return;
        }
      }

      // 4. Clicking the Pond -> Choice Modal ("🏊 Nadar no Lago" or "🎣 Pescar no Lago")
      const pondNorm =
        ((worldPos.x - 1142.5) / 86) ** 2 + ((worldPos.y - 262.5) / 66) ** 2;
      if (pondNorm <= 1) {
        const nowMs = Date.now();
        const pet = petRef.current;

        if (pet.state === 'WORKING') {
          pondSplashUntilRef.current = Math.max(pondSplashUntilRef.current, nowMs + 1000);
          spawnParticleBurst(worldPos.x, worldPos.y, 'water', 6);
          soundFx.playWater();
          addFloatingNotice(worldPos.x, worldPos.y - 16, 'Pet trabalhando agora!', '#D97706');
          setSelectedFurnitureId(null);
          return;
        }

        setSelectedFurnitureId(null);
        setLakeActionOpen(true);
        return;
      }

      // 5. Clicking placed furniture or indoor flower pots
      const hit = findFurnitureAt(worldPos);
      const indoorPot = findIndoorPotAt(worldPos);
      if (shouldPrioritizeIndoorPot(worldPos, indoorPot, hit)) {
        setSelectedFurnitureId(null);
        handleWaterIndoorPot(indoorPot);
        return;
      }
      if (hit) {
        setSelectedFurnitureId(hit.id);
        if (hit.type === 'fridge') {
          setFridgeModalId(hit.id);
        } else if (isStoveFurniture(hit.type)) {
          setCookingStoveId(hit.id);
        } else if (hit.isBroken && isBreakableFurniture(hit.type)) {
          handleOpenRepairChoice(hit.id);
        } else if (hit.type === 'easel') {
          setEaselModalOpen(true);
        } else if (hit.type === 'diary') {
          handleOpenDiaryModal(hit.id);
        } else if (hit.type === 'tv') {
          handleWatchTv(hit.id);
        } else if (hit.type === 'ball') {
          handleOpenPenaltyGame({ x: hit.x, y: hit.y });
        } else if (hit.type === 'fishing_rod') {
          handleOpenFishingGame({ x: hit.x, y: hit.y });
        } else if (hit.type === 'basketball_hoop') {
          handleOpenBasketballGame({ x: hit.x, y: hit.y });
        } else if (hit.type === 'arcade_cabinet') {
          handleOpenFlappyGame({ x: hit.x, y: hit.y }, hit.id);
        } else if (hit.type === 'acoustic_guitar') {
          handleOpenSimonGame({ x: hit.x, y: hit.y });
        }
      } else {
        setSelectedFurnitureId(null);
      }
    }
  };

  const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
    const delta = e.deltaY > 0 ? -0.08 : 0.08;
    const nextZoom = Math.max(0.68, Math.min(1.65, cameraRef.current.zoom + delta));
    cameraRef.current.zoom = nextZoom;
  };

  const handleCenterOnPet = () => {
    cameraRef.current.follow = true;
    setCameraFollowsPet(true);
  };

  const handleChangePetName = (newName: string) => {
    petRef.current.name = newName;
    setHudStats((prev) => ({ ...prev, name: newName }));
    persistPetSnapshot(petRef.current);
  };

  const handleToggleMute = () => {
    const nextMuted = !isMuted;
    soundFx.setMuted(nextMuted);
    setIsMuted(soundFx.isMuted());
    setVolumeLevel(soundFx.getVolumeLevel());
  };

  const handleChangeVolumeLevel = (level: SoundVolumeLevel) => {
    soundFx.setVolumeLevel(level);
    setVolumeLevel(soundFx.getVolumeLevel());
    setIsMuted(soundFx.isMuted());
  };

  const handleToggleHangArtwork = useCallback(
    (id: string) => {
      const target = artworksRef.current.find((a) => a.id === id);
      if (!target) return;
      const willHang = !target.hungOnWall;
      setArtworks((prev) => {
        if (!willHang) {
          return prev.map((a) => (a.id === id ? { ...a, hungOnWall: false } : a));
        }
        const hungIds = prev.filter((a) => a.hungOnWall && a.id !== id).map((a) => a.id);
        const dropId = hungIds.length >= 4 ? hungIds[hungIds.length - 1] : null;
        return prev.map((a) => {
          if (a.id === id) return { ...a, hungOnWall: true };
          if (dropId && a.id === dropId) return { ...a, hungOnWall: false };
          return a;
        });
      });
      soundFx.playPlace();
      addFloatingNotice(
        petRef.current.x,
        petRef.current.y - 32,
        willHang ? `🖼️ "${target.title}" pendurado na parede!` : 'Quadro guardado na galeria.',
        willHang ? '#059669' : '#6C6054'
      );
    },
    [addFloatingNotice]
  );

  const handleSellArtwork = useCallback(
    (id: string) => {
      const target = artworksRef.current.find((a) => a.id === id);
      if (!target) return;
      const criatLevel = getSkillProgress(
        sanitizePetSkills(petRef.current.skills).criatividade
      ).level;
      const price = getArtworkSellPrice(target, criatLevel);
      setArtworks((prev) => prev.filter((a) => a.id !== id));
      setCoins((prev) => {
        const next = prev + price;
        coinsRef.current = next;
        return next;
      });
      soundFx.playCoin();
      addFloatingNotice(
        petRef.current.x,
        petRef.current.y - 34,
        `+${price} 🪙 ("${target.title}")`,
        '#D97706'
      );
    },
    [addFloatingNotice]
  );

  const handleExportSave = useCallback(() => {
    persistPetSnapshot(petRef.current);
    const storage: Record<string, string> = {};
    const keysToBackup = [
      ...Object.values(STORAGE_KEYS),
      SOCIAL_BATTERY_STORAGE_KEY,
      AUTONOMOUS_AI_STORAGE_KEY,
      AUTO_PAINT_STORAGE_KEY,
      SOUND_VOLUME_STORAGE_KEY,
      QUICK_GIG_CHARGES_STORAGE_KEY,
      QUICK_GIG_HOURLY_CAP_STORAGE_KEY,
      HAPPINESS_DECAY_STORAGE_KEY,
    ];
    try {
      for (const key of keysToBackup) {
        if (key === 'cantinho_pet_gemini_api_key_v1') continue;
        const val = localStorage.getItem(key);
        if (val !== null) {
          storage[key] = val;
        }
      }
    } catch {
      // Ignore storage access issues
    }

    const payload = {
      app: 'Cantinho do Pet',
      version: 1,
      exportedAt: new Date().toISOString(),
      petName: petRef.current.name,
      storage,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const safeName = (petRef.current.name || 'pet')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'pet';
    const dateStr = new Date().toISOString().slice(0, 10);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `cantinho-do-pet-save-${safeName}-${dateStr}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    soundFx.playPlace();
  }, [persistPetSnapshot]);

  const handleImportSave = useCallback(
    (jsonText: string): { ok: boolean; message: string } => {
      try {
        const parsed = JSON.parse(jsonText) as {
          storage?: Record<string, unknown>;
          [k: string]: unknown;
        };
        const rawStorage: Record<string, unknown> =
          parsed && typeof parsed === 'object' && parsed.storage && typeof parsed.storage === 'object'
            ? (parsed.storage as Record<string, unknown>)
            : parsed && typeof parsed === 'object'
              ? parsed
              : {};

        const petEntry = rawStorage[STORAGE_KEYS.PET];
        if (!petEntry) {
          return {
            ok: false,
            message: 'Arquivo inválido: dados do pet não encontrados no save.',
          };
        }

        const petObj =
          typeof petEntry === 'string'
            ? (JSON.parse(petEntry) as Record<string, unknown>)
            : (petEntry as Record<string, unknown>);
        if (!petObj || typeof petObj !== 'object' || typeof petObj.name !== 'string') {
          return {
            ok: false,
            message: 'Arquivo corrompido: estado do pet inválido.',
          };
        }

        const allowedKeys = new Set<string>([
          ...Object.values(STORAGE_KEYS),
          SOCIAL_BATTERY_STORAGE_KEY,
          AUTONOMOUS_AI_STORAGE_KEY,
          AUTO_PAINT_STORAGE_KEY,
          SOUND_VOLUME_STORAGE_KEY,
          QUICK_GIG_CHARGES_STORAGE_KEY,
          QUICK_GIG_HOURLY_CAP_STORAGE_KEY,
          HAPPINESS_DECAY_STORAGE_KEY,
        ]);

        for (const key of allowedKeys) {
          if (key === 'cantinho_pet_gemini_api_key_v1') continue;
          if (Object.prototype.hasOwnProperty.call(rawStorage, key)) {
            const val = rawStorage[key];
            if (typeof val === 'string') {
              localStorage.setItem(key, val);
            } else if (val !== null && val !== undefined) {
              localStorage.setItem(key, JSON.stringify(val));
            }
          } else {
            localStorage.removeItem(key);
          }
        }
        localStorage.setItem(STORAGE_KEYS.INITIALIZED, '1');
        if (!localStorage.getItem(STORAGE_KEYS.FURNITURE_V2_MIGRATED)) {
          localStorage.setItem(STORAGE_KEYS.FURNITURE_V2_MIGRATED, '1');
        }
        if (!localStorage.getItem(STORAGE_KEYS.YARD_DECOR_V1_MIGRATED)) {
          localStorage.setItem(STORAGE_KEYS.YARD_DECOR_V1_MIGRATED, '1');
        }
        if (!localStorage.getItem(STORAGE_KEYS.KITCHEN_RUGS_V3_MIGRATED)) {
          localStorage.setItem(STORAGE_KEYS.KITCHEN_RUGS_V3_MIGRATED, '1');
        }

        const restoredPet = loadStoredPet();
        petRef.current = restoredPet;
        const restoredHouseTier = restoredPet.houseTier ?? loadStoredHouseTier();
        houseTierRef.current = restoredHouseTier;
        setHouseTier(restoredHouseTier);

        const restoredRoomFloors = loadStoredRoomFloors();
        roomFloorsRef.current = restoredRoomFloors;
        setRoomFloors(restoredRoomFloors);

        const restoredFridge = loadStoredFridgeInventory();
        fridgeInventoryRef.current = restoredFridge;
        setFridgeInventory(restoredFridge);
        const totalFood = getTotalFridgeItems(restoredFridge);

        const restoredFurniture = loadStoredArray<PlacedFurniture>(
          STORAGE_KEYS.FURNITURE,
          DEFAULT_FURNITURE
        )
          .filter(
            (item) =>
              item &&
              typeof item.id === 'string' &&
              VALID_FURNITURE_TYPES.has(item.type)
          )
          .map((item) => {
            const legacyWear =
              typeof item.wearCount === 'number' && item.wearCount >= 0 ? item.wearCount : 0;
            const damage =
              typeof item.damage === 'number' && item.damage >= 0
                ? Math.min(100, item.damage)
                : item.isBroken
                  ? 100
                  : Math.min(95, legacyWear * 12);
            return {
              ...item,
              foodStock: item.type === 'fridge' ? totalFood : item.foodStock,
              maxFoodStock:
                item.type === 'fridge' ? Math.max(8, totalFood) : item.maxFoodStock,
              damage,
              wearCount: damage,
              isBroken: Boolean(item.isBroken || damage >= 100),
            };
          });
        const normalizedImportedFurniture =
          restoredHouseTier === 0 &&
          localStorage.getItem(STORAGE_KEYS.KITNET_LAYOUT_V4_FIXED) !== '1'
            ? (() => {
                const starterById = new Map(DEFAULT_FURNITURE.map((d) => [d.id, d]));
                localStorage.setItem(STORAGE_KEYS.KITNET_LAYOUT_V4_FIXED, '1');
                return restoredFurniture.map((item) => {
                  const clean = starterById.get(item.id);
                  if (clean && item.id.startsWith('starter-')) {
                    return { ...item, x: clean.x, y: clean.y, rotation: clean.rotation ?? 0 };
                  }
                  return item;
                });
              })()
            : restoredFurniture;
        const layeredRestored = sortFurnitureLayers(normalizedImportedFurniture);
        furnitureRef.current = layeredRestored;
        setFurniture(layeredRestored);

        const restoredPlots = loadStoredGardenPlots(restoredHouseTier);
        gardenPlotsRef.current = restoredPlots;
        setGardenPlots(restoredPlots);

        const restoredCoins = loadStoredCoins();
        coinsRef.current = restoredCoins;
        setCoins(restoredCoins);

        const restoredDishes = loadStoredDirtyDishes();
        dirtyDishesRef.current = restoredDishes;
        setDirtyDishes(restoredDishes);

        const restoredPantry = loadStoredPantry();
        pantryRef.current = restoredPantry;
        setPantry(restoredPantry);

        const restoredRecipes = loadStoredKnownRecipes();
        knownRecipesRef.current = restoredRecipes;
        setKnownRecipes(restoredRecipes);

        const restoredGardeningKit = loadStoredBoolean(STORAGE_KEYS.HAS_GARDENING_KIT, false);
        hasGardeningKitRef.current = restoredGardeningKit;
        setHasGardeningKit(restoredGardeningKit);

        const restoredFishingKit =
          loadStoredBoolean(STORAGE_KEYS.HAS_FISHING_KIT, false) ||
          restoredFurniture.some((f) => f.type === 'fishing_rod');
        hasFishingKitRef.current = restoredFishingKit;
        setHasFishingKit(restoredFishingKit);

        const restoredStarterSeeds = loadStoredStarterSeeds();
        starterSeedsRef.current = restoredStarterSeeds;
        setStarterSeeds(restoredStarterSeeds);

        const restoredBills = loadStoredHouseBills();
        houseBillStateRef.current = restoredBills;
        setHouseBillState(restoredBills);

        const restoredWishes = loadStoredDailyWishes(
          restoredPet,
          restoredFurniture,
          restoredDishes,
          restoredGardeningKit
        );
        dailyWishesRef.current = restoredWishes;
        setDailyWishes(restoredWishes);
        setRepairModal({ open: false, furnitureId: null, initialMode: 'choice' });

        const restoredArtworks = loadStoredArray<ArtworkEntry>(STORAGE_KEYS.ARTWORKS, []);
        artworksRef.current = restoredArtworks;
        setArtworks(restoredArtworks);

        const restoredDiscoveries = loadStoredArray<DiscoveryEntry>(
          STORAGE_KEYS.DISCOVERIES,
          []
        );
        discoveriesRef.current = restoredDiscoveries;
        setDiscoveries(restoredDiscoveries);

        setDiaryEntries(loadStoredArray<DiaryEntry>(STORAGE_KEYS.DIARY, []));
        setChatMessages(loadStoredArray<ChatMessage>(STORAGE_KEYS.CHAT, []));

        const savedAccs = loadStoredArray<AccessoryStyle>(
          STORAGE_KEYS.UNLOCKED_ACCESSORIES,
          []
        ).filter((a) => VALID_ACCESSORIES.has(a) && a !== 'none');
        if (
          restoredPet.appearance.accessory &&
          restoredPet.appearance.accessory !== 'none' &&
          !savedAccs.includes(restoredPet.appearance.accessory)
        ) {
          savedAccs.push(restoredPet.appearance.accessory);
        }
        setUnlockedAccessories(savedAccs);
        setEquippedAccessory(restoredPet.appearance.accessory);

        const restoredPetCd = loadStoredTimestamp(
          STORAGE_KEYS.PET_COOLDOWN_END,
          STORAGE_KEYS.LEGACY_LAST_PET,
          SOCIAL_COOLDOWN_MS
        );
        petCooldownEndRef.current = restoredPetCd;
        setPetCooldownEndTime(restoredPetCd);

        const restoredPraiseCd = loadStoredTimestamp(
          STORAGE_KEYS.PRAISE_COOLDOWN_END,
          STORAGE_KEYS.LEGACY_LAST_PRAISE,
          SOCIAL_COOLDOWN_MS
        );
        praiseCooldownEndRef.current = restoredPraiseCd;
        setPraiseCooldownEndTime(restoredPraiseCd);

        const restoredSoccerCd = loadStoredTimestamp(
          STORAGE_KEYS.SOCCER_COOLDOWN_END,
          STORAGE_KEYS.LEGACY_LAST_SOCCER,
          SOCCER_COOLDOWN_MS
        );
        soccerCooldownEndRef.current = restoredSoccerCd;
        setSoccerCooldownEndTime(restoredSoccerCd);

        const restoredLakeCd = loadStoredTimestamp(STORAGE_KEYS.LAKE_COOLDOWN_END);
        lakeCooldownEndRef.current = restoredLakeCd;
        setLakeCooldownEndTime(restoredLakeCd);

        fishingCooldownEndRef.current = loadStoredTimestamp(
          STORAGE_KEYS.FISHING_COOLDOWN_END
        );
        basketballCooldownEndRef.current = loadStoredTimestamp(
          STORAGE_KEYS.BASKETBALL_COOLDOWN_END
        );
        arcadeCooldownEndRef.current = loadStoredTimestamp(
          STORAGE_KEYS.ARCADE_COOLDOWN_END
        );
        guitarCooldownEndRef.current = loadStoredTimestamp(
          STORAGE_KEYS.GUITAR_COOLDOWN_END
        );
        setEspressoCooldownEndTime(
          loadStoredTimestamp(STORAGE_KEYS.ESPRESSO_COOLDOWN_END)
        );
        setQuickGigCharges(readQuickGigCharges());
        setQuickGigHourlyCap(readQuickGigHourlyCap());
        try {
          const streakRaw = localStorage.getItem(STORAGE_KEYS.FREE_WILL_STREAK);
          const n = streakRaw ? Number(streakRaw) : 0;
          freeWillStreakRef.current =
            Number.isFinite(n) && n >= 0 ? Math.min(2, Math.floor(n)) : 0;
        } catch {
          freeWillStreakRef.current = 0;
        }
        sinkComplaintEndRef.current = loadStoredTimestamp(
          STORAGE_KEYS.SINK_COMPLAINT_COOLDOWN_END
        );

        setSocialBattery(readSocialBattery());
        syncHappinessAndBoosts(Date.now(), false);

        const volRaw = localStorage.getItem(SOUND_VOLUME_STORAGE_KEY);
        if (
          volRaw === 'mute' ||
          volRaw === 'low' ||
          volRaw === 'medium' ||
          volRaw === 'high'
        ) {
          soundFx.setVolumeLevel(volRaw);
          setVolumeLevel(soundFx.getVolumeLevel());
          setIsMuted(soundFx.isMuted());
        }

        setHudStats({
          name: restoredPet.name,
          gender: restoredPet.gender,
          initialTemperament: restoredPet.initialTemperament,
          hunger: restoredPet.hunger,
          energy: restoredPet.energy,
          mentalEnergy: restoredPet.mentalEnergy,
          hygiene: restoredPet.hygiene,
          health: restoredPet.health,
          inspiration: restoredPet.inspiration,
          affinity: restoredPet.affinity,
          traits: { ...restoredPet.traits },
          mood: describePetMood(restoredPet),
          workCount: restoredPet.workCount,
          state: restoredPet.state,
          skills: sanitizePetSkills(restoredPet.skills),
          careerXp: restoredPet.careerXp ?? 0,
          careerLevel: restoredPet.careerLevel ?? 1,
          happinessPoints: restoredPet.happinessPoints ?? 0,
          unlockedHappinessRewards: [
            ...(restoredPet.unlockedHappinessRewards ?? []),
          ],
          workStartTime: restoredPet.workStartTime,
          workDurationMs: restoredPet.workDurationMs,
          workEndTime: restoredPet.workEndTime,
          activeWorkReward: restoredPet.activeWorkReward,
          activeWorkXp: restoredPet.activeWorkXp,
          activeWorkLabel: restoredPet.activeWorkLabel,
          grumpyTimer: restoredPet.grumpyTimer ?? 0,
        });

        cameraRef.current = {
          x: restoredPet.x,
          y: restoredPet.y,
          zoom: 1,
          follow: true,
        };
        setCameraFollowsPet(true);
        setSelectedFurnitureId(null);
        setEaselModalOpen(false);
        setCollabOpen(false);
        setCreatorState({ open: false, canCancel: true });
        setOfflineNotice(null);
        soundFx.playArtworkReady();
        addFloatingNotice(
          restoredPet.x,
          restoredPet.y - 36,
          '💾 Save Point restaurado!',
          '#059669'
        );
        triggerHudBubble(
          `Oi! Save de ${restoredPet.name} carregado com sucesso!`,
          'speech'
        );

        return {
          ok: true,
          message: `Save de ${restoredPet.name} restaurado com sucesso!`,
        };
      } catch {
        return {
          ok: false,
          message: 'Não foi possível ler o arquivo .json selecionado.',
        };
      }
    },
    [addFloatingNotice, syncHappinessAndBoosts, triggerHudBubble]
  );

  const handleOpenGallery = () => {
    setHasUnreadGallery(false);
    setGalleryOpen(true);
  };

  const handleResetForNewPet = () => {
    cancelPlacementOrSeed();
    setSelectedFurnitureId(null);
    setChatOpen(false);
    setProfileOpen(false);
    setWishesOpen(false);
    setShopOpen(false);
    setWorkGateOpen(false);
    setQuickGigOpen(false);
    setMailboxOpen(false);
    setGalleryOpen(false);
    setFridgeModalId(null);
    setCookingStoveId(null);
    setActiveCookingSession(null);
    setRepairModal({ open: false, furnitureId: null, initialMode: 'choice' });
    setLakeActionOpen(false);
    setPenaltyOpen(false);
    setFishingOpen(false);
    setBasketballOpen(false);
    setFlappyOpen(false);
    setSimonOpen(false);
    setEaselModalOpen(false);
    setCollabOpen(false);
    setDiaryModal({ open: false, furnitureId: null, phase: 'choice' });

    try {
      for (const key of Object.values(STORAGE_KEYS)) {
        localStorage.removeItem(key);
      }
      localStorage.removeItem('quickGigCooldownEndTime');
      localStorage.removeItem(QUICK_GIG_CHARGES_STORAGE_KEY);
      localStorage.removeItem(QUICK_GIG_HOURLY_CAP_STORAGE_KEY);
      localStorage.removeItem(HAPPINESS_DECAY_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }

    setTimeScale(1);
    setCreatorState({ open: true, canCancel: false });
  };

  const selectedFurniture = furniture.find((f) => f.id === selectedFurnitureId) ?? null;
  const movingFurnitureItem = movingFurnitureId
    ? furniture.find((f) => f.id === movingFurnitureId) ?? null
    : null;
  const editActiveType = placingType ?? movingFurnitureItem?.type ?? null;
  const snappedEditDraft = editDraftPos
    ? snapToGridCenter(editDraftPos.x, editDraftPos.y)
    : null;
  const canConfirmEdit = Boolean(
    editActiveType &&
      snappedEditDraft &&
      canPlaceFurniture(
        snappedEditDraft.x,
        snappedEditDraft.y,
        FURNITURE_CATALOG[editActiveType].radius,
        furniture,
        movingFurnitureId ?? undefined,
        editActiveType,
        houseTier
      )
  );
  const hasFridge = furniture.some((f) => f.type === 'fridge');
  const fridgeTotalCount = getTotalFridgeItems(fridgeInventory);
  const hasFoodInFridge = hasFridge && fridgeTotalCount > 0;
  const activeFridgeForModal = fridgeModalId
    ? furniture.find((f) => f.id === fridgeModalId && f.type === 'fridge') ?? null
    : null;
  const activeStoveForModal = cookingStoveId
    ? furniture.find((f) => f.id === cookingStoveId && isStoveFurniture(f.type)) ?? null
    : null;
  const activeRepairFurniture = repairModal.furnitureId
    ? furniture.find((f) => f.id === repairModal.furnitureId) ?? null
    : null;
  const cookingLevel = getSkillProgress(hudStats.skills.culinaria).level;
  const criatividadeLevel = getSkillProgress(hudStats.skills.criatividade).level;
  const pescaLevel = getSkillProgress(hudStats.skills.pesca).level;
  const hasProRod = furniture.some((f) => f.type === 'fishing_rod');
  const hasComputer = furniture.some((f) => f.type === 'computer');
  const hasUnpaidBill = Boolean(
    houseBillState.currentBill && !houseBillState.currentBill.paid
  );
  const canRedeemWish = false;

  const parkMoodEmotion: PetMoodEmotion =
    hudStats.grumpyTimer > 0 || hudStats.affinity < 20 || hudStats.hunger < 20
      ? 'bravo'
      : hudStats.affinity < 40 ||
          hudStats.hygiene < 25 ||
          hudStats.mentalEnergy < 30 ||
          hudStats.energy < 20
        ? 'emburrado'
        : hudStats.affinity >= 75 &&
            hudStats.hunger >= 50 &&
            hudStats.energy >= 40 &&
            hudStats.hygiene >= 40 &&
            hudStats.mentalEnergy >= 45
          ? 'feliz'
          : 'neutro';

  const handleParkBenchRest = () => {
    const pet = petRef.current;
    if (pet.state === 'WORKING') {
      return { ok: false, notice: 'Pet trabalhando agora!', color: '#D97706' };
    }
    pet.secondsWithoutAttention = 0;
    pet.energy = Math.min(100, pet.energy + 10);
    pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 15);
    pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 2.0);
    if (pet.grumpyTimer > 0) pet.grumpyTimer = Math.max(0, pet.grumpyTimer - 6);
    soundFx.playPlace();
    const msg = '🪑 Que brisa gostosa aqui no banco do parque!';
    pet.bubbleText = msg;
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 4.8;
    triggerHudBubble(msg, 'speech');
    setHudStats((prev) => ({
      ...prev,
      energy: pet.energy,
      mentalEnergy: pet.mentalEnergy,
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
    return { ok: true, notice: '+10% Energia · +15% Diversão', color: '#B45309' };
  };

  const handleParkContemplateLake = () => {
    const pet = petRef.current;
    if (pet.state === 'WORKING') {
      return { ok: false, notice: 'Pet trabalhando agora!', color: '#D97706' };
    }
    pet.secondsWithoutAttention = 0;
    pet.inspiration = Math.min(100, pet.inspiration + 15);
    pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 10);
    pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 2.0);
    applyTraitGain(pet, 'curioso', 1);
    soundFx.playWater();
    const msg = '🌉 Olhar o lago da ponte me deu ótimas ideias!';
    pet.bubbleText = msg;
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 4.8;
    triggerHudBubble(msg, 'speech');
    setHudStats((prev) => ({
      ...prev,
      inspiration: pet.inspiration,
      mentalEnergy: pet.mentalEnergy,
      traits: { ...pet.traits },
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
    return { ok: true, notice: '+15 Inspiração · +10% Diversão', color: '#0369A1' };
  };

  const handleParkPlayTrail = () => {
    const pet = petRef.current;
    if (pet.state === 'WORKING') {
      return { ok: false, notice: 'Pet trabalhando agora!', color: '#D97706' };
    }
    if (pet.energy < 10) {
      return {
        ok: false,
        notice: '⚡ Energia baixa para correr na trilha! Descanse no banco.',
        color: '#DC2626',
      };
    }
    pet.secondsWithoutAttention = 0;
    pet.mentalEnergy = Math.min(100, pet.mentalEnergy + 16);
    pet.health = Math.min(100, pet.health + 10);
    pet.energy = Math.max(0, pet.energy - 8);
    pet.hygiene = Math.max(0, (pet.hygiene ?? 100) - 4);
    pet.happyEyesTimer = Math.max(pet.happyEyesTimer, 2.2);
    applyTraitGain(pet, 'curioso', 1);
    soundFx.playCheer();
    const msg = '🌳 Passear na trilha verde do parque renova minhas energias!';
    pet.bubbleText = msg;
    pet.bubbleKind = 'speech';
    pet.bubbleTimer = 4.8;
    triggerHudBubble(msg, 'speech');
    setHudStats((prev) => ({
      ...prev,
      mentalEnergy: pet.mentalEnergy,
      health: pet.health,
      energy: pet.energy,
      hygiene: pet.hygiene,
      traits: { ...pet.traits },
      mood: describePetMood(pet),
    }));
    persistPetSnapshot(pet);
    return {
      ok: true,
      notice: '+16% Diversão · +10% Saúde · -8% Energia · -4% Higiene',
      color: '#047857',
    };
  };

  return (
    <div className="fixed inset-0 w-full h-[100dvh] overflow-hidden select-none bg-[#1E1A16]">
      {activeScene === 'home' && (
        <TopHud
          petName={hudStats.name}
          onChangePetName={handleChangePetName}
          coins={coins}
          timeOfDay={timeOfDay}
          weather={weather}
          onCycleWeather={handleCycleWeather}
          clockText={clockText}
          timeScale={timeScale}
          onChangeTimeScale={setTimeScale}
          cameraFollowsPet={cameraFollowsPet}
          onCenterOnPet={handleCenterOnPet}
          galleryTotalCount={artworks.length + discoveries.length}
          hasUnreadGallery={hasUnreadGallery}
          onOpenGallery={handleOpenGallery}
          onResetNewPet={handleResetForNewPet}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          volumeLevel={volumeLevel}
          onChangeVolumeLevel={handleChangeVolumeLevel}
          onExportSave={handleExportSave}
          onImportSave={handleImportSave}
        />
      )}

      <WishesPanel
        isOpen={wishesOpen}
        onClose={() => setWishesOpen(false)}
        wishes={dailyWishes}
        happinessPoints={hudStats.happinessPoints}
        unlockedRewards={hudStats.unlockedHappinessRewards}
        onOpenRewardsShop={() => {
          setShopInitialTab('happiness');
          setShopOpen(true);
        }}
      />

      {promotionBanner && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[56] w-[92vw] max-w-md bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-400 text-[#2B2520] rounded-2xl px-4 py-3 shadow-2xl flex items-center justify-between gap-3"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
              🎉 Promoção na Carreira!
            </p>
            <p className="text-sm font-display font-bold text-[#2B2520]">
              Nível {promotionBanner.level}: {promotionBanner.title} ({Math.round(promotionBanner.payMultiplier * 100)}% pagamento)
            </p>
            {promotionBanner.level === 2 && (
              <p className="text-[11px] font-semibold text-emerald-800 mt-0.5">
                🏠 Planta liberada na Loja: +1 ampliação (Casa 1 Quarto).
              </p>
            )}
            {promotionBanner.level === 3 && (
              <p className="text-[11px] font-semibold text-emerald-800 mt-0.5">
                🏠 Planta liberada na Loja: +1 nova ampliação (Cozinha Separada).
              </p>
            )}
            {promotionBanner.level === 4 && (
              <p className="text-[11px] font-semibold text-emerald-800 mt-0.5">
                🏠 Planta completa liberada na Loja: os 3 últimos pedaços (Casa Grande)!
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => setPromotionBanner(null)}
            className="px-2.5 py-1 rounded-xl bg-amber-600 text-white text-xs font-semibold hover:bg-amber-700 cursor-pointer shrink-0"
          >
            Legal!
          </button>
        </div>
      )}

      <PetRadialMenu
        isOpen={petRadialMenu.open}
        openedAtTimestamp={petRadialMenu.openedAtTimestamp}
        petName={hudStats.name}
        screenX={petRadialMenu.screenX}
        screenY={petRadialMenu.screenY}
        isGrumpy={hudStats.affinity < 26}
        lastPetTime={petCooldownEndTime}
        lastPraiseTime={praiseCooldownEndTime}
        petCooldownMs={SOCIAL_COOLDOWN_MS}
        praiseCooldownMs={
          hudStats.affinity < 26 ? PRAISE_GRUMPY_COOLDOWN_MS : SOCIAL_COOLDOWN_MS
        }
        onPet={() => {
          setPetRadialMenu((prev) => ({ ...prev, open: false }));
          performPetting('menu');
        }}
        onPraise={() => {
          setPetRadialMenu((prev) => ({ ...prev, open: false }));
          performPraise();
        }}
        onChat={() => {
          setPetRadialMenu((prev) => ({ ...prev, open: false }));
          setChatOpen(true);
        }}
        onClose={() => setPetRadialMenu((prev) => ({ ...prev, open: false }))}
      />

      {offlineNotice && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-30 w-[92vw] max-w-md bg-[#FAF7F2]/96 backdrop-blur-md border border-[#DFD5C5] text-[#2B2520] rounded-2xl px-4 py-3.5 shadow-xl flex items-start gap-3 text-xs"
        >
          <div className="flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold text-sm text-[#2B2520]">
                Enquanto você estava fora ({offlineNotice.hoursAway}h)
              </span>
              {offlineNotice.affinityLoss > 0 && (
                <span className="px-2 py-0.5 rounded-lg bg-rose-100 text-rose-800 font-bold text-[11px] tabular-nums">
                  -{offlineNotice.affinityLoss} Afinidade
                </span>
              )}
            </div>
            <p className="text-[#5C5044] leading-relaxed">{offlineNotice.summary}</p>
          </div>
          <button
            type="button"
            onClick={() => setOfflineNotice(null)}
            className="px-2.5 py-1.5 rounded-xl bg-[#2B2520] text-[#FAF7F2] font-semibold hover:bg-[#3D352E] cursor-pointer shrink-0"
          >
            Entendi
          </button>
        </div>
      )}

      {soccerCooldownBanner && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[52] max-w-[90vw] bg-[#FAF7F2]/96 backdrop-blur-md border border-[#DFD5C5] text-[#2B2520] rounded-2xl px-4 py-2.5 shadow-lg text-xs font-semibold tabular-nums text-center"
        >
          {soccerCooldownBanner}
        </div>
      )}

      {kitNoticeBanner && (
        <div
          role="status"
          className="fixed top-16 left-1/2 -translate-x-1/2 z-[53] w-[92vw] max-w-md bg-amber-50/98 backdrop-blur-md border-2 border-amber-400 text-[#2B2520] rounded-2xl px-4 py-2.5 shadow-xl flex items-center justify-between gap-3 text-xs font-semibold"
        >
          <span className="leading-snug">{kitNoticeBanner}</span>
          <button
            type="button"
            onClick={() => {
              setKitNoticeBanner(null);
              setShopInitialTab(kitNoticeBanner.includes('Pesca') ? 'minigames' : 'garden');
              setShopOpen(true);
            }}
            className="px-2.5 py-1.5 rounded-xl bg-amber-600 text-white text-[11px] font-bold hover:bg-amber-700 cursor-pointer shrink-0"
          >
            Ir à Loja
          </button>
        </div>
      )}

      {apiErrorBanner && (
        <div
          role="alert"
          className="fixed top-16 right-3 z-[55] max-w-xs sm:max-w-sm bg-rose-50 border border-rose-200 text-rose-900 rounded-2xl px-4 py-3 shadow-lg flex items-start gap-3 text-xs"
        >
          <div className="flex-1 leading-relaxed">{apiErrorBanner}</div>
          <button
            type="button"
            onClick={() => setApiErrorBanner(null)}
            className="text-rose-700 font-semibold hover:underline cursor-pointer shrink-0"
          >
            Fechar
          </button>
        </div>
      )}

      {activeScene === 'park' ? (
        <ParkScene
          petName={hudStats.name}
          appearance={petRef.current.appearance}
          moodEmotion={parkMoodEmotion}
          bubbleText={null}
          energy={hudStats.energy}
          hasFishingKit={hasFishingKit}
          isWorking={hudStats.state === 'WORKING'}
          onBackHome={() => setActiveScene('home')}
          onOpenCityMap={() => setCityMapOpen(true)}
          onBenchRest={handleParkBenchRest}
          onContemplateLake={handleParkContemplateLake}
          onPlayGreenTrail={handleParkPlayTrail}
          onOpenFishingFromPark={() => startLakeFishing({ x: 1142.5, y: 262.5 })}
        />
      ) : (
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={() => {
            hoverWorldRef.current = null;
            hoveredFurnitureIdRef.current = null;
            hoveredPlotIdRef.current = null;
            hoveredGateRef.current = false;
            hoveredPondRef.current = false;
          }}
          onContextMenu={(e) => {
            e.preventDefault();
            cancelPlacementOrSeed();
          }}
          onWheel={handleWheel}
          className={`w-full h-full block touch-none ${
            placingType || movingFurnitureId || activeSeedToPlant
              ? 'cursor-crosshair'
              : 'cursor-grab active:cursor-grabbing'
          }`}
        />
      )}

      <ChatDrawer
        isOpen={chatOpen}
        onToggleOpen={() => setChatOpen((o) => !o)}
        petName={hudStats.name}
        gender={hudStats.gender}
        initialTemperament={hudStats.initialTemperament}
        mood={hudStats.mood}
        affinity={hudStats.affinity}
        traits={hudStats.traits}
        skills={hudStats.skills}
        careerXp={hudStats.careerXp}
        happinessPoints={hudStats.happinessPoints}
        unlockedHappinessRewards={hudStats.unlockedHappinessRewards}
        onRedeemHappinessReward={handleRedeemHappinessReward}
        socialBattery={socialBattery.energy}
        socialBatteryMax={SOCIAL_BATTERY_MAX}
        socialBatteryNextRechargeMs={socialBattery.nextRechargeMs}
        messages={chatMessages}
        isSending={chatSending}
        errorMessage={chatError}
        onDismissError={() => setChatError(null)}
        onSendMessage={handleSendChatMessage}
        bottomBarCollapsed={false}
        hasBottomBanner={Boolean(
          selectedFurniture || placingType || movingFurnitureId || activeSeedToPlant
        )}
        equippedAccessory={equippedAccessory}
        unlockedAccessories={unlockedAccessories}
        onSelectAccessory={handleEquipAccessory}
        hideFloatingLauncher
      />

      <InventoryBar
        coins={coins}
        petName={hudStats.name}
        petAppearance={petRef.current.appearance}
        petState={hudStats.state}
        petAffinity={hudStats.affinity}
        petGrumpyTimer={hudStats.grumpyTimer}
        hunger={hudStats.hunger}
        energy={hudStats.energy}
        hygiene={hudStats.hygiene}
        mentalEnergy={hudStats.mentalEnergy}
        health={hudStats.health}
        inspiration={hudStats.inspiration}
        socialBattery={socialBattery.energy}
        socialBatteryMax={SOCIAL_BATTERY_MAX}
        chatOpen={chatOpen}
        wishesOpen={wishesOpen}
        canRedeemWish={canRedeemWish}
        profileOpen={profileOpen}
        hasUnreadGallery={hasUnreadGallery}
        placingType={placingType}
        movingFurnitureId={movingFurnitureId}
        movingFurnitureType={movingFurnitureItem?.type ?? null}
        canConfirmEdit={canConfirmEdit}
        activeSeedToPlant={activeSeedToPlant}
        onConfirmPlacement={handleConfirmPlacement}
        onCancelPlacementOrSeed={cancelPlacementOrSeed}
        selectedFurniture={selectedFurniture}
        onStartMoveFurniture={(id) => {
          const item = furnitureRef.current.find((f) => f.id === id);
          cancelPlacementOrSeed();
          if (!item) return;
          const snapped = snapToGridCenter(item.x, item.y);
          editDraftPosRef.current = snapped;
          setEditDraftPos(snapped);
          setMovingFurnitureId(id);
          setSelectedFurnitureId(null);
        }}
        fridgeTotalCount={fridgeTotalCount}
        utilitiesCut={houseBillState.powerWaterCut}
        hasUnpaidBill={hasUnpaidBill}
        onOpenFridge={(id) => setFridgeModalId(id)}
        onOpenCooking={(id) => setCookingStoveId(id)}
        onCallTechnician={handleCallTechnician}
        onOpenRepairMinigame={handleOpenRepairMinigame}
        onOpenMailbox={() => setMailboxOpen(true)}
        onOpenDiary={handleOpenDiaryModal}
        onOpenCollabPaint={handleStartCollabPaintRequest}
        onEncourageSoloPaint={handleEncourageSoloPaint}
        onSuggestPcResearch={handleSuggestPcResearch}
        onWatchTv={handleWatchTv}
        onOpenPenaltyGame={() =>
          handleOpenPenaltyGame(
            selectedFurniture ? { x: selectedFurniture.x, y: selectedFurniture.y } : undefined
          )
        }
        onOpenFishingGame={(id) => {
          const item = furnitureRef.current.find((f) => f.id === id);
          handleOpenFishingGame(item ? { x: item.x, y: item.y } : undefined);
        }}
        onOpenBasketballGame={(id) => {
          const item = furnitureRef.current.find((f) => f.id === id);
          handleOpenBasketballGame(item ? { x: item.x, y: item.y } : undefined);
        }}
        onOpenFlappyGame={(id) => {
          const item = furnitureRef.current.find((f) => f.id === id);
          handleOpenFlappyGame(item ? { x: item.x, y: item.y } : undefined, id);
        }}
        onOpenSimonGame={(id) => {
          const item = furnitureRef.current.find((f) => f.id === id);
          handleOpenSimonGame(item ? { x: item.x, y: item.y } : undefined);
        }}
        onSendToBath={handleSendToBath}
        dirtyDishes={dirtyDishes}
        onWashHands={handleWashHands}
        onWashDishes={handleWashDishes}
        onSellFurniture={handleSellFurniture}
        onClearSelection={() => setSelectedFurnitureId(null)}
        onToggleChat={() => setChatOpen((o) => !o)}
        onOpenShop={(tab = 'food') => {
          setShopInitialTab(tab);
          setShopOpen(true);
        }}
        onToggleWishes={() => setWishesOpen((o) => !o)}
        onOpenProfile={() => setProfileOpen(true)}
        cameraFollowsPet={cameraFollowsPet}
        onCenterOnPet={handleCenterOnPet}
        hudBubble={hudBubble}
      />

      <PetProfileModal
        isOpen={profileOpen}
        onClose={() => setProfileOpen(false)}
        petName={hudStats.name}
        onChangePetName={handleChangePetName}
        appearance={petRef.current.appearance}
        gender={hudStats.gender}
        initialTemperament={hudStats.initialTemperament}
        mood={hudStats.mood}
        affinity={hudStats.affinity}
        traits={hudStats.traits}
        skills={hudStats.skills}
        careerXp={hudStats.careerXp}
        workCount={hudStats.workCount}
        happinessPoints={hudStats.happinessPoints}
        unlockedHappinessRewards={hudStats.unlockedHappinessRewards}
        onRedeemHappinessReward={handleRedeemHappinessReward}
        equippedAccessory={equippedAccessory}
        unlockedAccessories={unlockedAccessories}
        onSelectAccessory={handleEquipAccessory}
        galleryTotalCount={artworks.length + discoveries.length}
        hasUnreadGallery={hasUnreadGallery}
        onOpenGallery={handleOpenGallery}
      />

      <CompanionCreatorModal
        isOpen={creatorState.open}
        canCancel={creatorState.canCancel}
        onCancel={() => setCreatorState((prev) => ({ ...prev, open: false }))}
        socialBattery={socialBattery.energy}
        socialBatteryNextRechargeMs={socialBattery.nextRechargeMs}
        onConsumeSocialBattery={handleConsumeSocialBattery}
        onConfirmCompanion={handleConfirmCompanion}
      />

      <ShopModal
        isOpen={shopOpen}
        initialTab={shopInitialTab}
        onClose={() => setShopOpen(false)}
        coins={coins}
        careerLevel={hudStats.careerLevel}
        houseTier={houseTier}
        roomFloors={roomFloors}
        hasFridge={hasFridge}
        fridgeInventory={fridgeInventory}
        hasGardeningKit={hasGardeningKit}
        hasFishingKit={hasFishingKit}
        starterSeeds={starterSeeds}
        pantry={pantry}
        knownRecipes={knownRecipes}
        cookingLevel={cookingLevel}
        happinessPoints={hudStats.happinessPoints}
        unlockedHappinessRewards={hudStats.unlockedHappinessRewards}
        unlockedAccessories={unlockedAccessories}
        equippedAccessory={equippedAccessory}
        socialBattery={socialBattery.energy}
        socialBatteryMax={SOCIAL_BATTERY_MAX}
        espressoCooldownEndTime={espressoCooldownEndTime}
        onBuyFurniture={handleBuyFurniture}
        onBuyFoodItem={handleBuyFoodItem}
        onBuyIngredient={handleBuyIngredient}
        onBuyRecipeBook={handleBuyRecipeBook}
        onBuyTreat={handleBuyTreat}
        onBuySeed={handleBuySeed}
        onBuyGardeningKit={handleBuyGardeningKit}
        onBuyFishingKit={handleBuyFishingKit}
        onPlantStarterSeed={handlePlantStarterSeed}
        onBuyAccessory={handleBuyAccessory}
        onEquipAccessory={handleEquipAccessory}
        onBuyEspresso={handleBuyEspresso}
        onRedeemHappinessReward={handleRedeemHappinessReward}
        onUpgradeHouse={handleUpgradeHouse}
        onApplyRoomFloor={handleApplyRoomFloor}
        onEnterArrangeMode={handleEnterArrangeMode}
      />

      <FridgeModal
        isOpen={Boolean(activeFridgeForModal)}
        fridge={activeFridgeForModal}
        inventory={fridgeInventory}
        pantry={pantry}
        coins={coins}
        petName={hudStats.name}
        hunger={hudStats.hunger}
        onClose={() => setFridgeModalId(null)}
        onServeFood={handleServeFoodFromFridge}
        onOpenFoodShop={() => {
          setFridgeModalId(null);
          setShopInitialTab('food');
          setShopOpen(true);
        }}
        onCallTechnician={handleCallTechnician}
        onOpenRepairMinigame={(id) => {
          setFridgeModalId(null);
          handleOpenRepairMinigame(id);
        }}
      />

      <CookingMinigameModal
        isOpen={Boolean(activeStoveForModal)}
        stove={activeStoveForModal}
        petName={hudStats.name}
        energy={hudStats.energy}
        coins={coins}
        utilitiesCut={houseBillState.powerWaterCut}
        cookingLevel={cookingLevel}
        knownRecipes={knownRecipes}
        pantry={pantry}
        fridgeInventory={fridgeInventory}
        activeCookingSession={activeCookingSession}
        onClose={() => {
          setActiveCookingSession(null);
          setCookingStoveId(null);
        }}
        onRequestStartCook={handleRequestStartCook}
        onFinishCookingGame={handleFinishCookingGame}
        onOpenRecipesShop={() => {
          setActiveCookingSession(null);
          setCookingStoveId(null);
          setShopInitialTab('recipes');
          setShopOpen(true);
        }}
        onCallTechnician={handleCallTechnician}
        onOpenRepairMinigame={(id) => {
          setActiveCookingSession(null);
          setCookingStoveId(null);
          handleOpenRepairMinigame(id);
        }}
      />

      <RepairModal
        isOpen={repairModal.open && Boolean(activeRepairFurniture)}
        furniture={activeRepairFurniture}
        coins={coins}
        petName={hudStats.name}
        initialMode={repairModal.initialMode}
        onClose={() =>
          setRepairModal({ open: false, furnitureId: null, initialMode: 'choice' })
        }
        onCallTechnician={handleCallTechnician}
        onRepairMinigameSuccess={handleRepairMinigameSuccess}
        onRepairMinigameFail={handleRepairMinigameFail}
      />

      <LakeActionModal
        isOpen={lakeActionOpen}
        petName={hudStats.name}
        energy={hudStats.energy}
        pescaLevel={pescaLevel}
        hasFishingKit={hasFishingKit}
        hasProRod={hasProRod}
        lakeCooldownMs={Math.max(0, lakeCooldownEndTime - Date.now())}
        onClose={() => setLakeActionOpen(false)}
        onChooseSwim={handleLakeSwim}
        onChooseFish={() => startLakeFishing({ x: 1142.5, y: 262.5 })}
        onOpenFishingShop={() => {
          setLakeActionOpen(false);
          setShopInitialTab('garden_fishing');
          setShopOpen(true);
        }}
      />

      <MailboxModal
        isOpen={mailboxOpen}
        billState={houseBillState}
        coins={coins}
        onClose={() => setMailboxOpen(false)}
        onPayBill={handlePayBill}
      />

      <WorkGateModal
        isOpen={workGateOpen}
        onClose={() => setWorkGateOpen(false)}
        workContext={workContext}
        onChangeWorkContext={setWorkContext}
        petName={hudStats.name}
        hunger={hudStats.hunger}
        energy={hudStats.energy}
        affinity={hudStats.affinity}
        isAlreadyWorking={hudStats.state === 'WORKING'}
        workStartTime={hudStats.workStartTime}
        workDurationMs={hudStats.workDurationMs}
        workEndTime={hudStats.workEndTime}
        activeWorkReward={hudStats.activeWorkReward}
        activeWorkXp={hudStats.activeWorkXp}
        activeWorkLabel={hudStats.activeWorkLabel}
        workCount={hudStats.workCount}
        careerXp={hudStats.careerXp}
        traits={hudStats.traits}
        coins={coins}
        hasFoodInFridge={hasFoodInFridge}
        hasComputer={hasComputer}
        quickGigCharges={quickGigCharges}
        quickGigHourlyCap={quickGigHourlyCap}
        onSelectGig={handleSelectWorkGig}
        onStartQuickGig={handleStartQuickGig}
        onAbandonWorkEarly={handleAbandonWorkEarly}
      />

      <CityMapModal
        isOpen={cityMapOpen}
        onClose={() => setCityMapOpen(false)}
        petName={hudStats.name}
        isWorking={hudStats.state === 'WORKING'}
        hasGardeningKit={hasGardeningKit}
        hasFishingKit={hasFishingKit}
        onGoHome={() => {
          setCityMapOpen(false);
          setActiveScene('home');
        }}
        onEnterPark={() => {
          setCityMapOpen(false);
          setSelectedFurnitureId(null);
          setActiveScene('park');
        }}
        onOpenShopTab={(tab) => {
          setCityMapOpen(false);
          setShopInitialTab(tab);
          setShopOpen(true);
        }}
        onOpenWorkContext={(ctx) => {
          setCityMapOpen(false);
          setWorkContext(ctx);
          setWorkGateOpen(true);
        }}
      />

      {gateChoiceOpen && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-[#1B1612]/60 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label="Portão do Quintal"
          onClick={(e) => {
            if (e.target === e.currentTarget) setGateChoiceOpen(false);
          }}
        >
          <div className="w-full max-w-sm bg-[#FAF7F2] border border-[#DFD5C5] rounded-3xl shadow-2xl p-5 space-y-3.5">
            <div className="text-center space-y-1">
              <h3 className="font-display font-bold text-lg text-[#2B2520]">
                🚪 Portão do Bairro
              </h3>
              <p className="text-xs text-[#6C6054]">
                Para onde você quer ir com <strong>{hudStats.name}</strong>?
              </p>
            </div>
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  setGateChoiceOpen(false);
                  setCityMapOpen(true);
                }}
                className="w-full py-3 px-4 rounded-2xl bg-emerald-700 text-white text-sm font-bold hover:bg-emerald-800 transition-colors cursor-pointer shadow-xs"
              >
                🗺️ Abrir Minimapa da Cidade
              </button>
              <button
                type="button"
                onClick={() => {
                  setGateChoiceOpen(false);
                  setWorkContext('all');
                  setWorkGateOpen(true);
                }}
                className="w-full py-3 px-4 rounded-2xl bg-amber-600 text-white text-sm font-bold hover:bg-amber-700 transition-colors cursor-pointer shadow-xs"
              >
                💼 Trabalho &amp; Bicos Rápidos
              </button>
              <button
                type="button"
                onClick={() => setGateChoiceOpen(false)}
                className="w-full py-2 px-4 rounded-xl bg-[#EFE8DC] text-[#5C5044] text-xs font-semibold hover:bg-[#E5DDD0] cursor-pointer"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      <QuickGigMinigameModal
        isOpen={quickGigOpen}
        gigId={activeQuickGigId}
        petName={hudStats.name}
        appearance={petRef.current.appearance}
        careerLevel={hudStats.careerLevel as 1 | 2 | 3 | 4 | 5}
        hourlyRemainingCoins={quickGigHourlyCap.remainingCoins}
        onClose={() => setQuickGigOpen(false)}
        onComplete={handleQuickGigComplete}
      />

      <PenaltyMinigameModal
        isOpen={penaltyOpen}
        petName={hudStats.name}
        appearance={petRef.current.appearance}
        onClose={() => setPenaltyOpen(false)}
        onComplete={handlePenaltyComplete}
      />

      <FishingMinigameModal
        isOpen={fishingOpen}
        petName={hudStats.name}
        appearance={petRef.current.appearance}
        pescaLevel={pescaLevel}
        hasProRod={hasProRod}
        energy={hudStats.energy}
        activeFish={activeFishingFish}
        onClose={() => {
          setFishingOpen(false);
          setActiveFishingFish(null);
        }}
        onSnapPenalty={handleFishingSnapPenalty}
        onRecast={handleFishingRecast}
        onStoreInFridge={handleStoreCaughtFish}
        onSellFish={handleSellCaughtFish}
      />

      <BasketballMinigameModal
        isOpen={basketballOpen}
        petName={hudStats.name}
        appearance={petRef.current.appearance}
        onClose={() => setBasketballOpen(false)}
        onComplete={handleBasketballComplete}
      />

      <FlappyPetModal
        isOpen={flappyOpen}
        petName={hudStats.name}
        appearance={petRef.current.appearance}
        onClose={() => setFlappyOpen(false)}
        onComplete={handleFlappyComplete}
      />

      <SimonGuitarModal
        isOpen={simonOpen}
        petName={hudStats.name}
        onClose={() => setSimonOpen(false)}
        onComplete={handleSimonComplete}
      />

      <EaselModal
        isOpen={easelModalOpen}
        petName={hudStats.name}
        isWorking={hudStats.state === 'WORKING'}
        socialBattery={socialBattery.energy}
        socialBatteryNextRechargeMs={socialBattery.nextRechargeMs}
        onClose={() => setEaselModalOpen(false)}
        onChooseCollabPaint={handleStartCollabPaintRequest}
        onChooseSoloPaint={handleEncourageSoloPaint}
      />

      <CollaborativeCanvasModal
        isOpen={collabOpen}
        petName={hudStats.name}
        socialBattery={socialBattery.energy}
        socialBatteryNextRechargeMs={socialBattery.nextRechargeMs}
        isSubmitting={collabSubmitting}
        errorMessage={collabError}
        onClose={() => {
          if (!collabSubmitting) setCollabOpen(false);
        }}
        onSubmitSketch={handleSubmitCollabPaint}
        onSubmissionTimeout={handleCollabTimeoutFallback}
      />

      <ArtGalleryModal
        isOpen={galleryOpen}
        initialTab={galleryTab}
        onClose={() => setGalleryOpen(false)}
        artworks={artworks}
        discoveries={discoveries}
        petName={hudStats.name}
        criatividadeLevel={criatividadeLevel}
        onToggleHangArtwork={handleToggleHangArtwork}
        onSellArtwork={handleSellArtwork}
        onDeleteArtwork={(id) => setArtworks((prev) => prev.filter((a) => a.id !== id))}
        onDeleteDiscovery={(id) => setDiscoveries((prev) => prev.filter((d) => d.id !== id))}
      />

      <DiaryModal
        isOpen={diaryModal.open}
        phase={diaryModal.phase}
        petName={hudStats.name}
        affinity={hudStats.affinity}
        entries={diaryEntries}
        onClose={() => setDiaryModal((prev) => ({ ...prev, open: false }))}
        onAskPermission={handleAskDiaryPermission}
        onSneakRead={handleSneakReadDiary}
      />

      {debugModalOpen && (
        <div
          className="fixed inset-0 z-[95] bg-black/45 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setDebugModalOpen(false)}
        >
          <div
            className="w-full max-w-sm bg-[#FAF7F2] border-2 border-[#D9CBB8] rounded-3xl shadow-2xl p-4 space-y-3 text-[#2B2520]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2 border-b border-[#E5DDD0] pb-2.5">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-amber-800">
                  Painel Oculto
                </p>
                <h2 className="font-display font-bold text-base text-[#2B2520]">
                  🛠️ Modo Teste / Debug
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setDebugModalOpen(false)}
                className="px-2.5 py-1 rounded-xl bg-[#EFE8DC] text-[#4A4036] text-xs font-bold hover:bg-[#E5DDD0] cursor-pointer"
              >
                Fechar
              </button>
            </div>

            <div className="bg-[#F3ECE1] rounded-2xl px-3 py-2 text-[11px] text-[#5C5044] flex items-center justify-between">
              <span>
                🪙 <strong>{coins.toLocaleString('pt-BR')}</strong>
              </span>
              <span>
                ⭐ Carreira <strong>Nv. {hudStats.careerLevel}</strong>
              </span>
              <span>
                🏠 Casa <strong>Nv. {houseTier + 1}</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleDebugAddCoins(1000)}
                  className="px-3 py-2.5 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 transition-colors cursor-pointer"
                >
                  🪙 +1.000 Moedas
                </button>
                <button
                  type="button"
                  onClick={() => handleDebugAddCoins(10000)}
                  className="px-3 py-2.5 rounded-xl bg-amber-700 text-white text-xs font-bold hover:bg-amber-800 transition-colors cursor-pointer"
                >
                  💰 +10.000 Moedas
                </button>
              </div>

              <button
                type="button"
                onClick={handleDebugLevelUp}
                className="w-full px-3 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition-colors cursor-pointer"
              >
                ⬆️ +1 Nível do Pet / XP
              </button>

              <button
                type="button"
                onClick={handleDebugRestoreAllNeeds}
                className="w-full px-3 py-2.5 rounded-xl bg-sky-600 text-white text-xs font-bold hover:bg-sky-700 transition-colors cursor-pointer"
              >
                💖 Restaurar Todas as Necessidades (100%)
              </button>

              <button
                type="button"
                onClick={handleDebugAdvanceTimeAndCooldowns}
                className="w-full px-3 py-2.5 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors cursor-pointer"
              >
                ⏩ Avançar Tempo / Resetar Cooldowns
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
