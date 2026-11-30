import { LogoConfig, LogoPreset, PlayerProgress } from './storage';

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  modeLabel: string;
  preset: LogoPreset | 'custom';
  bgColor: string;
  fgColor: string;
  isPlayer: boolean;
  submittedAt: number;
}

export interface LeaderboardState {
  entries: LeaderboardEntry[];
  playerHandle: string;
}

export interface SubmissionValidation {
  ok: boolean;
  cleanName: string;
  error?: string;
}

export interface SubmitScoreResult {
  ok: boolean;
  error?: string;
  state: LeaderboardState;
  rank?: number;
  entry?: LeaderboardEntry;
}

const LEADERBOARD_STORAGE_KEY = 'angry_flappy_global_leaderboard_v1';
const MAX_LEADERBOARD_ENTRIES = 25;

export const SEED_LEADERBOARD: LeaderboardEntry[] = [
  {
    id: 'seed-1',
    playerName: 'SkyAce',
    score: 142,
    modeLabel: 'Endless Sky',
    preset: 'crown',
    bgColor: '#7C3AED',
    fgColor: '#FACC15',
    isPlayer: false,
    submittedAt: 1700000100000,
  },
  {
    id: 'seed-2',
    playerName: 'CrimsonBeak',
    score: 108,
    modeLabel: 'Endless Sky',
    preset: 'angry',
    bgColor: '#DC2626',
    fgColor: '#FACC15',
    isPlayer: false,
    submittedAt: 1700000200000,
  },
  {
    id: 'seed-3',
    playerName: 'TurboWing',
    score: 84,
    modeLabel: 'Endless Sky',
    preset: 'rocket',
    bgColor: '#0F172A',
    fgColor: '#38BDF8',
    isPlayer: false,
    submittedAt: 1700000300000,
  },
  {
    id: 'seed-4',
    playerName: 'VoltFlap',
    score: 61,
    modeLabel: 'Level 10',
    preset: 'bolt',
    bgColor: '#2563EB',
    fgColor: '#FACC15',
    isPlayer: false,
    submittedAt: 1700000400000,
  },
  {
    id: 'seed-5',
    playerName: 'SolarCrest',
    score: 43,
    modeLabel: 'Endless Sky',
    preset: 'flame',
    bgColor: '#EA580C',
    fgColor: '#FFFFFF',
    isPlayer: false,
    submittedAt: 1700000500000,
  },
  {
    id: 'seed-6',
    playerName: 'PixelHawk',
    score: 27,
    modeLabel: 'Level 7',
    preset: 'star',
    bgColor: '#16A34A',
    fgColor: '#FACC15',
    isPlayer: false,
    submittedAt: 1700000600000,
  },
  {
    id: 'seed-7',
    playerName: 'IronShield',
    score: 15,
    modeLabel: 'Endless Sky',
    preset: 'shield',
    bgColor: '#2563EB',
    fgColor: '#FFFFFF',
    isPlayer: false,
    submittedAt: 1700000700000,
  },
  {
    id: 'seed-8',
    playerName: 'DewHopper',
    score: 7,
    modeLabel: 'Level 3',
    preset: 'angry',
    bgColor: '#16A34A',
    fgColor: '#FFFFFF',
    isPlayer: false,
    submittedAt: 1700000800000,
  },
];

export function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.isPlayer !== b.isPlayer) return a.isPlayer ? -1 : 1;
    return a.submittedAt - b.submittedAt;
  });
}

export function getBestSubmittableScore(progress: PlayerProgress): {
  score: number;
  modeLabel: string;
} {
  let bestScore = progress.bestEndlessScore;
  let modeLabel = 'Endless Sky';

  for (const [lvlKey, lvlScore] of Object.entries(progress.bestScores)) {
    if (typeof lvlScore === 'number' && lvlScore > bestScore) {
      bestScore = lvlScore;
      modeLabel = `Level ${lvlKey}`;
    }
  }

  return { score: bestScore, modeLabel };
}

export function validateLeaderboardSubmission(
  playerName: string,
  score: number
): SubmissionValidation {
  const cleanName = playerName.trim().replace(/\s+/g, ' ').slice(0, 16);
  if (cleanName.length < 2) {
    return {
      ok: false,
      cleanName,
      error: 'Enter a player name (at least 2 characters).',
    };
  }
  if (!Number.isFinite(score) || score <= 0) {
    return {
      ok: false,
      cleanName,
      error: 'Clear at least 1 pipe in a run before submitting a score.',
    };
  }
  return { ok: true, cleanName };
}

export function loadLeaderboard(storage?: Pick<Storage, 'getItem'>): LeaderboardState {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  const fallback: LeaderboardState = {
    entries: sortLeaderboard(SEED_LEADERBOARD),
    playerHandle: '',
  };
  if (!store) return fallback;

  try {
    const raw = store.getItem(LEADERBOARD_STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<LeaderboardState>;
    if (!Array.isArray(parsed.entries) || parsed.entries.length === 0) {
      return fallback;
    }
    const sanitized: LeaderboardEntry[] = parsed.entries
      .filter(
        (e): e is LeaderboardEntry =>
          Boolean(e) &&
          typeof e.id === 'string' &&
          typeof e.playerName === 'string' &&
          typeof e.score === 'number' &&
          Number.isFinite(e.score)
      )
      .map((e) => ({
        ...e,
        playerName: e.playerName.slice(0, 16),
        score: Math.max(0, Math.floor(e.score)),
        modeLabel: typeof e.modeLabel === 'string' ? e.modeLabel : 'Endless Sky',
        preset: e.preset ?? 'angry',
        bgColor: typeof e.bgColor === 'string' ? e.bgColor : '#2563EB',
        fgColor: typeof e.fgColor === 'string' ? e.fgColor : '#FACC15',
        isPlayer: Boolean(e.isPlayer),
        submittedAt: typeof e.submittedAt === 'number' ? e.submittedAt : 0,
      }));

    if (sanitized.length === 0) return fallback;

    return {
      entries: sortLeaderboard(sanitized).slice(0, MAX_LEADERBOARD_ENTRIES),
      playerHandle:
        typeof parsed.playerHandle === 'string' ? parsed.playerHandle.slice(0, 16) : '',
    };
  } catch {
    return fallback;
  }
}

export function saveLeaderboard(
  state: LeaderboardState,
  storage?: Pick<Storage, 'setItem'>
): void {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(LEADERBOARD_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function submitLeaderboardScore(
  prevState: LeaderboardState,
  params: {
    playerName: string;
    score: number;
    modeLabel: string;
    logo: LogoConfig;
    now?: number;
  }
): SubmitScoreResult {
  const cleanScore = Math.floor(params.score);
  const validation = validateLeaderboardSubmission(params.playerName, cleanScore);
  if (!validation.ok) {
    return {
      ok: false,
      error: validation.error,
      state: prevState,
    };
  }

  const now = params.now ?? Date.now();
  const normalizedName = validation.cleanName.toLowerCase();
  const existingIdx = prevState.entries.findIndex(
    (e) => e.isPlayer && e.playerName.toLowerCase() === normalizedName
  );

  const entry: LeaderboardEntry = {
    id:
      existingIdx >= 0
        ? prevState.entries[existingIdx].id
        : `player-${now}-${Math.random().toString(36).slice(2, 7)}`,
    playerName: validation.cleanName,
    score:
      existingIdx >= 0
        ? Math.max(prevState.entries[existingIdx].score, cleanScore)
        : cleanScore,
    modeLabel:
      existingIdx >= 0 && prevState.entries[existingIdx].score > cleanScore
        ? prevState.entries[existingIdx].modeLabel
        : params.modeLabel,
    preset: params.logo.mode === 'preset' ? params.logo.preset : 'custom',
    bgColor: params.logo.bgColor,
    fgColor: params.logo.fgColor,
    isPlayer: true,
    submittedAt: now,
  };

  const nextEntries = [...prevState.entries];
  if (existingIdx >= 0) {
    nextEntries[existingIdx] = entry;
  } else {
    nextEntries.push(entry);
  }

  const sorted = sortLeaderboard(nextEntries).slice(0, MAX_LEADERBOARD_ENTRIES);
  const rank = sorted.findIndex((e) => e.id === entry.id) + 1;

  return {
    ok: true,
    state: {
      entries: sorted,
      playerHandle: validation.cleanName,
    },
    rank: rank > 0 ? rank : undefined,
    entry,
  };
}

export function resetLeaderboardState(): LeaderboardState {
  return {
    entries: sortLeaderboard(SEED_LEADERBOARD),
    playerHandle: '',
  };
}
