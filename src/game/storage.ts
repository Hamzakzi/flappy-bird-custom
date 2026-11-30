import { MedalTier, medalRank } from './levels';
import { COSMETIC_REWARDS, CosmeticRewardId } from './missions';

export type LogoMode = 'preset' | 'monogram' | 'upload';
export type LogoPreset =
  | 'angry'
  | 'bolt'
  | 'crown'
  | 'rocket'
  | 'star'
  | 'flame'
  | 'shield'
  | 'phantom';
export type LogoShape = 'circle' | 'square' | 'hex' | 'diamond';
export type LogoTrail = 'wings' | 'sparks' | 'rainbow' | 'inferno' | 'none';

export interface LogoConfig {
  mode: LogoMode;
  preset: LogoPreset;
  shape: LogoShape;
  trail: LogoTrail;
  frameless: boolean;
  bgColor: string;
  fgColor: string;
  borderColor: string;
  monogram: string;
  imageDataUrl: string | null;
}

export const DEFAULT_LOGO_CONFIG: LogoConfig = {
  mode: 'preset',
  preset: 'angry',
  shape: 'circle',
  trail: 'wings',
  frameless: false,
  bgColor: '#2563EB',
  fgColor: '#FACC15',
  borderColor: '#1E1B18',
  monogram: 'AF',
  imageDataUrl: null,
};

export interface PlayerProgress {
  highestUnlockedLevel: number;
  bestScores: Record<number, number>;
  bestEndlessScore: number;
  medals: Record<number, MedalTier>;
  muted: boolean;
  logo: LogoConfig;
  unlockedCosmetics: CosmeticRewardId[];
}

const STORAGE_KEY = 'flappy_10_levels_progress_v1';

export const DEFAULT_PROGRESS: PlayerProgress = {
  highestUnlockedLevel: 1,
  bestScores: {},
  bestEndlessScore: 0,
  medals: {},
  muted: false,
  logo: { ...DEFAULT_LOGO_CONFIG },
  unlockedCosmetics: [],
};

function sanitizeLogoConfig(raw: Partial<LogoConfig> | undefined): LogoConfig {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_LOGO_CONFIG };
  const mode: LogoMode =
    raw.mode === 'monogram' || raw.mode === 'upload' ? raw.mode : 'preset';
  const preset: LogoPreset =
    raw.preset === 'angry' ||
    raw.preset === 'bolt' ||
    raw.preset === 'crown' ||
    raw.preset === 'rocket' ||
    raw.preset === 'star' ||
    raw.preset === 'flame' ||
    raw.preset === 'shield' ||
    raw.preset === 'phantom'
      ? raw.preset
      : 'angry';
  const shape: LogoShape =
    raw.shape === 'square' || raw.shape === 'hex' || raw.shape === 'diamond'
      ? raw.shape
      : 'circle';
  const trail: LogoTrail =
    raw.trail === 'sparks' ||
    raw.trail === 'rainbow' ||
    raw.trail === 'inferno' ||
    raw.trail === 'none'
      ? raw.trail
      : 'wings';
  const monogram =
    typeof raw.monogram === 'string' && raw.monogram.trim().length > 0
      ? raw.monogram.trim().toUpperCase().slice(0, 3)
      : 'AF';

  return {
    mode: mode === 'upload' && !raw.imageDataUrl ? 'preset' : mode,
    preset,
    shape,
    trail,
    frameless: Boolean(raw.frameless),
    bgColor: typeof raw.bgColor === 'string' ? raw.bgColor : DEFAULT_LOGO_CONFIG.bgColor,
    fgColor: typeof raw.fgColor === 'string' ? raw.fgColor : DEFAULT_LOGO_CONFIG.fgColor,
    borderColor:
      typeof raw.borderColor === 'string' ? raw.borderColor : DEFAULT_LOGO_CONFIG.borderColor,
    monogram,
    imageDataUrl: typeof raw.imageDataUrl === 'string' ? raw.imageDataUrl : null,
  };
}

function sanitizeUnlockedCosmetics(raw: unknown): CosmeticRewardId[] {
  if (!Array.isArray(raw)) return [];
  const valid = new Set<CosmeticRewardId>();
  for (const item of raw) {
    if (typeof item === 'string' && item in COSMETIC_REWARDS) {
      valid.add(item as CosmeticRewardId);
    }
  }
  return Array.from(valid);
}

export function loadProgress(storage?: Pick<Storage, 'getItem'>): PlayerProgress {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) {
    return {
      ...DEFAULT_PROGRESS,
      bestScores: {},
      medals: {},
      logo: { ...DEFAULT_LOGO_CONFIG },
      unlockedCosmetics: [],
    };
  }
  try {
    const raw = store.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        ...DEFAULT_PROGRESS,
        bestScores: {},
        medals: {},
        logo: { ...DEFAULT_LOGO_CONFIG },
        unlockedCosmetics: [],
      };
    }
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      highestUnlockedLevel: Math.max(1, Math.min(10, Number(parsed.highestUnlockedLevel) || 1)),
      bestScores:
        parsed.bestScores && typeof parsed.bestScores === 'object' ? { ...parsed.bestScores } : {},
      bestEndlessScore: Math.max(0, Number(parsed.bestEndlessScore) || 0),
      medals: parsed.medals && typeof parsed.medals === 'object' ? { ...parsed.medals } : {},
      muted: Boolean(parsed.muted),
      logo: sanitizeLogoConfig(parsed.logo),
      unlockedCosmetics: sanitizeUnlockedCosmetics(parsed.unlockedCosmetics),
    };
  } catch {
    return {
      ...DEFAULT_PROGRESS,
      bestScores: {},
      medals: {},
      logo: { ...DEFAULT_LOGO_CONFIG },
      unlockedCosmetics: [],
    };
  }
}

export function saveProgress(
  progress: PlayerProgress,
  storage?: Pick<Storage, 'setItem'>
): void {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore quota or storage restriction errors
  }
}

export function recordRunProgress(
  prev: PlayerProgress,
  levelId: number,
  score: number,
  cleared: boolean,
  medal: MedalTier
): PlayerProgress {
  if (levelId === 0) {
    return {
      ...prev,
      bestEndlessScore: Math.max(prev.bestEndlessScore, score),
    };
  }

  const prevBest = prev.bestScores[levelId] ?? 0;
  const prevMedal = prev.medals[levelId] ?? 'none';
  const nextBestScores = {
    ...prev.bestScores,
    [levelId]: Math.max(prevBest, score),
  };
  const nextMedals = {
    ...prev.medals,
    [levelId]: medalRank(medal) > medalRank(prevMedal) ? medal : prevMedal,
  };
  const nextHighest = cleared
    ? Math.max(prev.highestUnlockedLevel, Math.min(10, levelId + 1))
    : prev.highestUnlockedLevel;

  return {
    ...prev,
    highestUnlockedLevel: nextHighest,
    bestScores: nextBestScores,
    medals: nextMedals,
  };
}
