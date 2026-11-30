export interface DailyStreakState {
  currentStreak: number;
  longestStreak: number;
  lastLoginDate: string | null; // YYYY-MM-DD
  lastCompletedDate: string | null; // YYYY-MM-DD
  totalDaysCompleted: number;
}

export interface StreakReward {
  daysRequired: number;
  id: 'flame_preset' | 'diamond_preset' | 'gold_badge' | 'teal_emblem';
  title: string;
  description: string;
}

export const STREAK_REWARDS: StreakReward[] = [
  {
    daysRequired: 1,
    id: 'flame_preset',
    title: 'Flame Emblem',
    description: 'Unlocks the Streak Flame icon in Custom Logo',
  },
  {
    daysRequired: 3,
    id: 'diamond_preset',
    title: 'Diamond Crest',
    description: 'Unlocks the Diamond icon in Custom Logo',
  },
  {
    daysRequired: 5,
    id: 'gold_badge',
    title: 'Champion Gold Badge',
    description: 'Unlocks the Gold Foil badge color in Custom Logo',
  },
  {
    daysRequired: 7,
    id: 'teal_emblem',
    title: 'Aurora Cyan Emblem',
    description: 'Unlocks the Aurora Cyan emblem color in Custom Logo',
  },
];

export const DEFAULT_STREAK_STATE: DailyStreakState = {
  currentStreak: 0,
  longestStreak: 0,
  lastLoginDate: null,
  lastCompletedDate: null,
  totalDaysCompleted: 0,
};

export function getLocalDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getPreviousDateKey(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const dt = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
  dt.setUTCDate(dt.getUTCDate() - 1);
  const py = dt.getUTCFullYear();
  const pm = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const pd = String(dt.getUTCDate()).padStart(2, '0');
  return `${py}-${pm}-${pd}`;
}

export function applyDailyCheckIn(
  prev: DailyStreakState,
  todayKey: string = getLocalDateKey()
): DailyStreakState {
  const yesterdayKey = getPreviousDateKey(todayKey);
  const stillAlive =
    prev.lastCompletedDate === todayKey || prev.lastCompletedDate === yesterdayKey;

  return {
    ...prev,
    currentStreak: stillAlive ? prev.currentStreak : 0,
    lastLoginDate: todayKey,
  };
}

export function applyDailyLevelCompletion(
  prev: DailyStreakState,
  todayKey: string = getLocalDateKey()
): { next: DailyStreakState; incremented: boolean } {
  const checked = applyDailyCheckIn(prev, todayKey);
  if (checked.lastCompletedDate === todayKey) {
    return { next: checked, incremented: false };
  }

  const yesterdayKey = getPreviousDateKey(todayKey);
  const nextStreak =
    checked.lastCompletedDate === yesterdayKey ? checked.currentStreak + 1 : 1;

  return {
    incremented: true,
    next: {
      currentStreak: nextStreak,
      longestStreak: Math.max(checked.longestStreak, nextStreak),
      lastLoginDate: todayKey,
      lastCompletedDate: todayKey,
      totalDaysCompleted: checked.totalDaysCompleted + 1,
    },
  };
}

export function isRewardUnlocked(
  streak: DailyStreakState,
  daysRequired: number
): boolean {
  return Math.max(streak.currentStreak, streak.longestStreak) >= daysRequired;
}
