import type { QuickGigId } from '../types/game';

export const QUICK_GIG_CHARGES_STORAGE_KEY = 'cantinho_quick_gig_charges_v1';
export const MAX_QUICK_GIG_CHARGES = 3;
export const QUICK_GIG_RECHARGE_MS = 5 * 60 * 1000; // 1 charge every 5 real minutes

export interface QuickGigChargeState {
  charges: number;
  maxCharges: number;
  lastRechargeAt: number;
  nextRechargeMs: number;
}

interface StoredQuickGigCharges {
  charges: number;
  lastRechargeAt: number;
}

export interface QuickGigDefinition {
  id: QuickGigId;
  emoji: string;
  title: string;
  subtitle: string;
  coinsLabel: string;
  bonusLabel: string;
  energyCost: number;
  requiresComputer: boolean;
}

export const QUICK_GIG_ITEMS: QuickGigDefinition[] = [
  {
    id: 'express_sort',
    emoji: '📦',
    title: 'Separador Express',
    subtitle: 'Organize encomendas numeradas (1 → 2 → 3 → 4) no balcão em 15s.',
    coinsLabel: '+20–30 moedas',
    bonusLabel: '+10 XP Profissional',
    energyCost: 10,
    requiresComputer: false,
  },
  {
    id: 'neighborhood_clean',
    emoji: '🧹',
    title: 'Limpeza da Vizinhança',
    subtitle: 'Varra folhas e manchas da calçada rápido antes do tempo acabar!',
    coinsLabel: '+22–32 moedas',
    bonusLabel: '+12 XP Mecânica · +6% Higiene',
    energyCost: 10,
    requiresComputer: false,
  },
  {
    id: 'digital_freelance',
    emoji: '💻',
    title: 'Freelance Digital',
    subtitle: 'Corrija trechos de código em sequência no terminal em 15s.',
    coinsLabel: '+35–50 moedas',
    bonusLabel: '+12 XP Lógica · +3 Nerd · +14 XP Profissional',
    energyCost: 10,
    requiresComputer: true,
  },
];

function clampCharges(val: unknown): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return MAX_QUICK_GIG_CHARGES;
  return Math.max(0, Math.min(MAX_QUICK_GIG_CHARGES, Math.floor(val)));
}

function writeStoredCharges(data: StoredQuickGigCharges): void {
  try {
    localStorage.setItem(QUICK_GIG_CHARGES_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

export function formatQuickGigChargeTimer(remainingMs: number): string {
  const totalSec = Math.max(0, Math.ceil(remainingMs / 1000));
  const m = Math.floor(totalSec / 60)
    .toString()
    .padStart(2, '0');
  const s = (totalSec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function readQuickGigCharges(now = Date.now()): QuickGigChargeState {
  let stored: StoredQuickGigCharges = {
    charges: MAX_QUICK_GIG_CHARGES,
    lastRechargeAt: now,
  };
  let needsSave = false;

  try {
    const raw = localStorage.getItem(QUICK_GIG_CHARGES_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<StoredQuickGigCharges>;
      const charges = clampCharges(parsed.charges);
      const lastRechargeAt =
        typeof parsed.lastRechargeAt === 'number' &&
        Number.isFinite(parsed.lastRechargeAt) &&
        parsed.lastRechargeAt > 0
          ? Math.min(now, parsed.lastRechargeAt)
          : now;
      stored = { charges, lastRechargeAt };
    } else {
      needsSave = true;
    }
  } catch {
    needsSave = true;
  }

  if (stored.charges < MAX_QUICK_GIG_CHARGES) {
    const elapsed = Math.max(0, now - stored.lastRechargeAt);
    const gained = Math.floor(elapsed / QUICK_GIG_RECHARGE_MS);
    if (gained > 0) {
      const nextCharges = Math.min(MAX_QUICK_GIG_CHARGES, stored.charges + gained);
      const nextLastRechargeAt =
        nextCharges >= MAX_QUICK_GIG_CHARGES
          ? now
          : stored.lastRechargeAt + gained * QUICK_GIG_RECHARGE_MS;
      stored = {
        charges: nextCharges,
        lastRechargeAt: nextLastRechargeAt,
      };
      needsSave = true;
    }
  } else if (stored.lastRechargeAt !== now) {
    stored.lastRechargeAt = now;
  }

  if (needsSave) {
    writeStoredCharges(stored);
  }

  const nextRechargeMs =
    stored.charges >= MAX_QUICK_GIG_CHARGES
      ? 0
      : Math.max(0, QUICK_GIG_RECHARGE_MS - (now - stored.lastRechargeAt));

  return {
    charges: stored.charges,
    maxCharges: MAX_QUICK_GIG_CHARGES,
    lastRechargeAt: stored.lastRechargeAt,
    nextRechargeMs,
  };
}

export function consumeQuickGigCharge(
  now = Date.now()
): { ok: boolean } & QuickGigChargeState {
  const current = readQuickGigCharges(now);
  if (current.charges < 1) {
    return { ok: false, ...current };
  }

  const nextCharges = Math.max(0, current.charges - 1);
  const nextLastRechargeAt =
    current.charges >= MAX_QUICK_GIG_CHARGES ? now : current.lastRechargeAt;

  writeStoredCharges({
    charges: nextCharges,
    lastRechargeAt: nextLastRechargeAt,
  });

  const nextRechargeMs =
    nextCharges >= MAX_QUICK_GIG_CHARGES
      ? 0
      : Math.max(0, QUICK_GIG_RECHARGE_MS - (now - nextLastRechargeAt));

  return {
    ok: true,
    charges: nextCharges,
    maxCharges: MAX_QUICK_GIG_CHARGES,
    lastRechargeAt: nextLastRechargeAt,
    nextRechargeMs,
  };
}

export function resetQuickGigCharges(now = Date.now()): QuickGigChargeState {
  const stored: StoredQuickGigCharges = {
    charges: MAX_QUICK_GIG_CHARGES,
    lastRechargeAt: now,
  };
  writeStoredCharges(stored);
  return {
    charges: MAX_QUICK_GIG_CHARGES,
    maxCharges: MAX_QUICK_GIG_CHARGES,
    lastRechargeAt: now,
    nextRechargeMs: 0,
  };
}
