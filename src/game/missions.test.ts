import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDailyMissionsState,
  evaluateRunForMissions,
  getTodayDateKey,
  loadDailyMissions,
  saveDailyMissions,
} from './missions';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './storage';

test('createDailyMissionsState generates 3 distinct daily tasks including a single-run pipe mission', () => {
  const state = createDailyMissionsState('2026-11-27');
  assert.equal(state.dateKey, '2026-11-27');
  assert.equal(state.missions.length, 3);
  assert.ok(
    state.missions.some(
      (m) => m.metric === 'single_run_pipes' || m.metric === 'endless_run_pipes'
    )
  );
  const rewardIds = new Set(state.missions.map((m) => m.rewardId));
  assert.equal(rewardIds.size, 3);
});

test('evaluateRunForMissions updates single-run, cumulative, and clear missions and detects new completions', () => {
  const initial = createDailyMissionsState('2026-11-27');

  // Run 1: clear 5 pipes in Endless Sky
  const r1 = evaluateRunForMissions(initial, { score: 5, levelId: 0, cleared: false });
  assert.ok(r1.newlyCompleted.length >= 1 || r1.nextState.missions[0].progress === 5);

  // Run 2: clear 15 pipes in Level 1 (clears single-run, daily total, and level clear if present)
  const r2 = evaluateRunForMissions(r1.nextState, { score: 15, levelId: 1, cleared: true });
  const totalAfter = r1.newlyCompleted.length + r2.newlyCompleted.length;
  assert.ok(totalAfter >= 1);

  // Already completed missions should not fire again on subsequent runs
  const r3 = evaluateRunForMissions(r2.nextState, { score: 15, levelId: 1, cleared: true });
  for (const prevDone of [...r1.newlyCompleted, ...r2.newlyCompleted]) {
    assert.equal(
      r3.newlyCompleted.some((m) => m.id === prevDone.id),
      false
    );
  }
});

test('daily missions persist for same day and reset on a new calendar day while unlocked cosmetics remain', () => {
  const memoryMap = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => memoryMap.get(k) ?? null,
    setItem: (k: string, v: string) => {
      memoryMap.set(k, v);
    },
  };

  const day1 = new Date(2026, 10, 27, 10, 0, 0);
  const day2 = new Date(2026, 10, 28, 9, 0, 0);

  const initial = loadDailyMissions([], day1, mockStorage);
  const updated = evaluateRunForMissions(initial, { score: 12, levelId: 0, cleared: false });
  saveDailyMissions(updated.nextState, mockStorage);

  const sameDayReload = loadDailyMissions([], day1, mockStorage);
  assert.equal(sameDayReload.dateKey, getTodayDateKey(day1));
  assert.equal(sameDayReload.missions[0].progress, updated.nextState.missions[0].progress);

  // Save unlocked cosmetic reward into PlayerProgress
  saveProgress(
    {
      ...DEFAULT_PROGRESS,
      unlockedCosmetics: ['trail:rainbow', 'preset:phantom'],
    },
    mockStorage
  );
  const reloadedProgress = loadProgress(mockStorage);
  assert.deepEqual(reloadedProgress.unlockedCosmetics, ['trail:rainbow', 'preset:phantom']);

  // Next day resets mission progress cleanly
  const nextDay = loadDailyMissions(reloadedProgress.unlockedCosmetics, day2, mockStorage);
  assert.equal(nextDay.dateKey, getTodayDateKey(day2));
  assert.equal(
    nextDay.missions.every((m) => m.progress === 0 && !m.completed),
    true
  );
});
