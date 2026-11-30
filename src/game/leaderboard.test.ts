import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getBestSubmittableScore,
  loadLeaderboard,
  resetLeaderboardState,
  saveLeaderboard,
  SEED_LEADERBOARD,
  submitLeaderboardScore,
  validateLeaderboardSubmission,
} from './leaderboard';
import { DEFAULT_LOGO_CONFIG, DEFAULT_PROGRESS } from './storage';

test('leaderboard loads seeded global entries sorted descending', () => {
  const memoryMap = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => memoryMap.get(k) ?? null,
    setItem: (k: string, v: string) => {
      memoryMap.set(k, v);
    },
  };

  const initial = loadLeaderboard(mockStorage);
  assert.equal(initial.entries.length, SEED_LEADERBOARD.length);
  for (let i = 1; i < initial.entries.length; i++) {
    assert.ok(initial.entries[i - 1].score >= initial.entries[i].score);
  }
});

test('validateLeaderboardSubmission rejects empty names and zero scores', () => {
  assert.equal(validateLeaderboardSubmission('', 10).ok, false);
  assert.equal(validateLeaderboardSubmission('A', 10).ok, false);
  assert.equal(validateLeaderboardSubmission('Ace', 0).ok, false);
  assert.equal(validateLeaderboardSubmission('Ace', -4).ok, false);

  const valid = validateLeaderboardSubmission('  AngryAce  ', 32);
  assert.equal(valid.ok, true);
  assert.equal(valid.cleanName, 'AngryAce');
});

test('submitLeaderboardScore inserts, ranks, updates higher scores, and persists', () => {
  const memoryMap = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => memoryMap.get(k) ?? null,
    setItem: (k: string, v: string) => {
      memoryMap.set(k, v);
    },
  };

  const initial = loadLeaderboard(mockStorage);
  const first = submitLeaderboardScore(initial, {
    playerName: 'FlappyHero',
    score: 50,
    modeLabel: 'Endless Sky',
    logo: DEFAULT_LOGO_CONFIG,
    now: 1800000000000,
  });

  assert.equal(first.ok, true);
  assert.equal(first.rank, 5); // Above 43, below 61
  assert.equal(first.state.playerHandle, 'FlappyHero');

  // Submitting higher score under same handle replaces/upgrades cleanly without duplicate
  const upgrade = submitLeaderboardScore(first.state, {
    playerName: 'FlappyHero',
    score: 120,
    modeLabel: 'Endless Sky',
    logo: DEFAULT_LOGO_CONFIG,
    now: 1800000005000,
  });

  assert.equal(upgrade.ok, true);
  assert.equal(upgrade.rank, 2); // Above 108, below 142
  assert.equal(
    upgrade.state.entries.filter((e) => e.playerName === 'FlappyHero').length,
    1
  );

  saveLeaderboard(upgrade.state, mockStorage);
  const reloaded = loadLeaderboard(mockStorage);
  assert.equal(reloaded.playerHandle, 'FlappyHero');
  assert.equal(reloaded.entries[1].playerName, 'FlappyHero');
  assert.equal(reloaded.entries[1].score, 120);
  assert.equal(reloaded.entries[1].isPlayer, true);

  const reset = resetLeaderboardState();
  assert.equal(reset.entries.every((e) => !e.isPlayer), true);
});

test('getBestSubmittableScore picks highest score across endless and campaign levels', () => {
  const fromEndless = getBestSubmittableScore({
    ...DEFAULT_PROGRESS,
    bestEndlessScore: 29,
    bestScores: { 1: 5, 2: 12 },
  });
  assert.deepEqual(fromEndless, { score: 29, modeLabel: 'Endless Sky' });

  const fromLevel = getBestSubmittableScore({
    ...DEFAULT_PROGRESS,
    bestEndlessScore: 8,
    bestScores: { 1: 5, 6: 22 },
  });
  assert.deepEqual(fromLevel, { score: 22, modeLabel: 'Level 6' });
});
