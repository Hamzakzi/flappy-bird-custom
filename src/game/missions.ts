export type CosmeticRewardId =
  | 'trail:rainbow'
  | 'trail:inferno'
  | 'preset:phantom'
  | 'shape:diamond'
  | 'color:cyber'
  | 'color:magenta';

export interface CosmeticRewardMeta {
  id: CosmeticRewardId;
  label: string;
  category: 'Trail' | 'Emblem' | 'Frame' | 'Color';
}

export const COSMETIC_REWARDS: Record<CosmeticRewardId, CosmeticRewardMeta> = {
  'trail:rainbow': {
    id: 'trail:rainbow',
    label: 'Rainbow Trail',
    category: 'Trail',
  },
  'trail:inferno': {
    id: 'trail:inferno',
    label: 'Inferno Trail',
    category: 'Trail',
  },
  'preset:phantom': {
    id: 'preset:phantom',
    label: 'Phantom Crest',
    category: 'Emblem',
  },
  'shape:diamond': {
    id: 'shape:diamond',
    label: 'Diamond Frame',
    category: 'Frame',
  },
  'color:cyber': {
    id: 'color:cyber',
    label: 'Cyber Cyan Badge',
    category: 'Color',
  },
  'color:magenta': {
    id: 'color:magenta',
    label: 'Neon Pink Emblem',
    category: 'Color',
  },
};

export type MissionMetric =
  | 'single_run_pipes'
  | 'endless_run_pipes'
  | 'daily_total_pipes'
  | 'daily_runs'
  | 'daily_level_clears';

export interface MissionTemplate {
  id: string;
  slot: 'sprint' | 'daily' | 'mastery';
  title: string;
  description: string;
  metric: MissionMetric;
  target: number;
  rewardId: CosmeticRewardId;
}

export interface DailyMission extends MissionTemplate {
  progress: number;
  completed: boolean;
}

export interface DailyMissionsState {
  dateKey: string;
  missions: DailyMission[];
}

const MISSIONS_STORAGE_KEY = 'angry_flappy_daily_missions_v1';

export const MISSION_POOL: MissionTemplate[] = [
  {
    id: 'sprint_5',
    slot: 'sprint',
    title: 'Pipe Sprinter',
    description: 'Fly through 5 pipes in a single run',
    metric: 'single_run_pipes',
    target: 5,
    rewardId: 'trail:rainbow',
  },
  {
    id: 'sprint_8',
    slot: 'sprint',
    title: 'Endless Streak',
    description: 'Clear 8 pipes in one Endless Sky run',
    metric: 'endless_run_pipes',
    target: 8,
    rewardId: 'shape:diamond',
  },
  {
    id: 'daily_pipes_18',
    slot: 'daily',
    title: 'Pipe Collector',
    description: 'Fly through 18 total pipes today across any runs',
    metric: 'daily_total_pipes',
    target: 18,
    rewardId: 'color:cyber',
  },
  {
    id: 'daily_runs_3',
    slot: 'daily',
    title: 'Triple Takeoff',
    description: 'Complete 3 flight runs today',
    metric: 'daily_runs',
    target: 3,
    rewardId: 'color:magenta',
  },
  {
    id: 'mastery_12',
    slot: 'mastery',
    title: 'Sky Ace',
    description: 'Fly through 12 pipes in a single run',
    metric: 'single_run_pipes',
    target: 12,
    rewardId: 'trail:inferno',
  },
  {
    id: 'mastery_clear',
    slot: 'mastery',
    title: 'Stage Conqueror',
    description: 'Clear any campaign level (Levels 1–10)',
    metric: 'daily_level_clears',
    target: 1,
    rewardId: 'preset:phantom',
  },
];

export function getTodayDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function hashDateKey(dateKey: string): number {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pickFromSlot(
  slot: MissionTemplate['slot'],
  seed: number,
  unlocked: Set<CosmeticRewardId>
): MissionTemplate {
  const candidates = MISSION_POOL.filter((m) => m.slot === slot);
  const lockedCandidates = candidates.filter((m) => !unlocked.has(m.rewardId));
  const pool = lockedCandidates.length > 0 ? lockedCandidates : candidates;
  return pool[seed % pool.length];
}

export function createDailyMissionsState(
  dateKey: string,
  unlockedCosmetics: CosmeticRewardId[] = []
): DailyMissionsState {
  const seed = hashDateKey(dateKey);
  const unlocked = new Set(unlockedCosmetics);

  const chosen: MissionTemplate[] = [
    pickFromSlot('sprint', seed, unlocked),
    pickFromSlot('daily', seed >>> 3, unlocked),
    pickFromSlot('mastery', seed >>> 6, unlocked),
  ];

  return {
    dateKey,
    missions: chosen.map((tpl) => ({
      ...tpl,
      progress: 0,
      completed: false,
    })),
  };
}

export function loadDailyMissions(
  unlockedCosmetics: CosmeticRewardId[] = [],
  now: Date = new Date(),
  storage?: Pick<Storage, 'getItem'>
): DailyMissionsState {
  const today = getTodayDateKey(now);
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) {
    return createDailyMissionsState(today, unlockedCosmetics);
  }

  try {
    const raw = store.getItem(MISSIONS_STORAGE_KEY);
    if (!raw) {
      return createDailyMissionsState(today, unlockedCosmetics);
    }
    const parsed = JSON.parse(raw) as Partial<DailyMissionsState>;
    if (
      parsed.dateKey !== today ||
      !Array.isArray(parsed.missions) ||
      parsed.missions.length === 0
    ) {
      return createDailyMissionsState(today, unlockedCosmetics);
    }

    const sanitized: DailyMission[] = parsed.missions
      .filter(
        (m): m is DailyMission =>
          Boolean(m) &&
          typeof m.id === 'string' &&
          typeof m.title === 'string' &&
          typeof m.target === 'number' &&
          typeof m.rewardId === 'string' &&
          m.rewardId in COSMETIC_REWARDS
      )
      .map((m) => {
        const progress = Math.max(0, Math.min(m.target, Math.floor(Number(m.progress) || 0)));
        return {
          ...m,
          progress,
          completed: Boolean(m.completed) || progress >= m.target,
        };
      });

    if (sanitized.length === 0) {
      return createDailyMissionsState(today, unlockedCosmetics);
    }

    return {
      dateKey: today,
      missions: sanitized,
    };
  } catch {
    return createDailyMissionsState(today, unlockedCosmetics);
  }
}

export function saveDailyMissions(
  state: DailyMissionsState,
  storage?: Pick<Storage, 'setItem'>
): void {
  const store = storage ?? (typeof window !== 'undefined' ? window.localStorage : undefined);
  if (!store) return;
  try {
    store.setItem(MISSIONS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function evaluateRunForMissions(
  state: DailyMissionsState,
  run: { score: number; levelId: number; cleared: boolean }
): { nextState: DailyMissionsState; newlyCompleted: DailyMission[] } {
  const cleanScore = Math.max(0, Math.floor(run.score));
  const newlyCompleted: DailyMission[] = [];

  const nextMissions = state.missions.map((mission) => {
    let nextProgress = mission.progress;

    if (mission.metric === 'single_run_pipes') {
      nextProgress = Math.max(mission.progress, cleanScore);
    } else if (mission.metric === 'endless_run_pipes') {
      if (run.levelId === 0) {
        nextProgress = Math.max(mission.progress, cleanScore);
      }
    } else if (mission.metric === 'daily_total_pipes') {
      nextProgress = mission.progress + cleanScore;
    } else if (mission.metric === 'daily_runs') {
      nextProgress = mission.progress + 1;
    } else if (mission.metric === 'daily_level_clears') {
      if (run.cleared && run.levelId > 0) {
        nextProgress = mission.progress + 1;
      }
    }

    const clamped = Math.min(mission.target, nextProgress);
    const completed = mission.completed || clamped >= mission.target;
    const updated: DailyMission = {
      ...mission,
      progress: clamped,
      completed,
    };

    if (!mission.completed && completed) {
      newlyCompleted.push(updated);
    }
    return updated;
  });

  return {
    nextState: {
      ...state,
      missions: nextMissions,
    },
    newlyCompleted,
  };
}
