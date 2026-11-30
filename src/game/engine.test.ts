import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BIRD_HITBOX_RADIUS,
  createInitialSimState,
  FLAP_IMPULSE,
  PIPE_WIDTH,
  PLAYABLE_HEIGHT,
  stepSimulation,
  triggerFlap,
} from './engine';
import { ENDLESS_LEVEL, getEndlessPalette, getEndlessTuning, getMedalForAttempts, LEVELS } from './levels';
import { DEFAULT_LOGO_CONFIG, DEFAULT_PROGRESS, loadProgress, recordRunProgress, saveProgress } from './storage';

test('10 levels exist and escalate monotonically in core difficulty', () => {
  assert.equal(LEVELS.length, 10);
  for (let i = 1; i < LEVELS.length; i++) {
    const prev = LEVELS[i - 1];
    const curr = LEVELS[i];
    assert.equal(curr.id, i + 1);
    assert.ok(curr.scrollSpeed > prev.scrollSpeed, `Level ${curr.id} speed should increase`);
    assert.ok(curr.pipeGap < prev.pipeGap, `Level ${curr.id} gap should tighten`);
    assert.ok(curr.targetPipes > prev.targetPipes, `Level ${curr.id} target pipes should increase`);
    assert.ok(curr.pipeSpacing <= prev.pipeSpacing, `Level ${curr.id} spacing should not get wider`);
  }
  assert.equal(LEVELS[0].movingPipeChance, 0);
  assert.ok(LEVELS[9].movingPipeChance > 0.8);
});

test('endless level is unfinishable and ramps difficulty with score', () => {
  assert.equal(ENDLESS_LEVEL.isEndless, true);
  assert.equal(ENDLESS_LEVEL.targetPipes, Number.POSITIVE_INFINITY);

  const early = getEndlessTuning(0);
  const mid = getEndlessTuning(25);
  const late = getEndlessTuning(60);

  assert.ok(mid.scrollSpeed > early.scrollSpeed);
  assert.ok(late.scrollSpeed > mid.scrollSpeed);
  assert.ok(mid.pipeGap < early.pipeGap);
  assert.ok(late.pipeGap <= mid.pipeGap);
  assert.ok(late.movingPipeChance > early.movingPipeChance);

  const sim = createInitialSimState(0, 296);
  assert.equal(sim.bird.x, 74); // Phone portrait gives generous forward lookahead
  triggerFlap(sim);

  // Simulate passing 35 pipes without ever spawning a finish gate or triggering victory
  for (let i = 0; i < 35; i++) {
    sim.score += 1;
    // Clear existing pipes ahead so new ones continuously spawn
    while (sim.pipes.length > 1) sim.pipes.shift();
    if (sim.pipes[0]) {
      sim.pipes[0].gapY = sim.bird.y;
    }
    sim.bird.vy = 0;
    sim.bird.y = PLAYABLE_HEIGHT * 0.45;
    stepSimulation(sim, 1 / 60);
    assert.equal(sim.finishGate, null);
    assert.notEqual(sim.outcome, 'victory');
  }
  assert.ok(sim.pipes.length >= 1);
});

test('ready phase survives indefinitely without input', () => {
  const sim = createInitialSimState(1, 960);
  for (let i = 0; i < 180; i++) {
    const res = stepSimulation(sim, 1 / 60);
    assert.equal(res.finishedNow, false);
  }
  assert.equal(sim.phase, 'ready');
  assert.equal(sim.outcome, 'none');
  assert.ok(sim.bird.y > 0 && sim.bird.y < PLAYABLE_HEIGHT);
});

test('triggerFlap activates physics, applies upward velocity, and spawns pipes', () => {
  const sim = createInitialSimState(1, 960);
  const flapped = triggerFlap(sim);
  assert.equal(flapped, true);
  assert.equal(sim.phase, 'active');
  assert.equal(sim.bird.vy, -FLAP_IMPULSE);
  assert.ok(sim.pipes.length > 0);
});

test('gravity causes ground collision and defeat when left un-flapped after start', () => {
  const sim = createInitialSimState(1, 960);
  triggerFlap(sim);
  let finished = false;
  for (let i = 0; i < 240; i++) {
    const res = stepSimulation(sim, 1 / 60);
    if (res.finishedNow) {
      finished = true;
      break;
    }
  }
  assert.equal(finished, true);
  assert.equal(sim.phase, 'dying');
  assert.equal(sim.outcome, 'defeat');
  assert.equal(sim.bird.y, PLAYABLE_HEIGHT - BIRD_HITBOX_RADIUS);
});

test('pipe collision triggers hitstop, flash, and defeat', () => {
  const sim = createInitialSimState(1, 960);
  triggerFlap(sim);
  sim.pipes[0].x = sim.bird.x - PIPE_WIDTH * 0.5;
  sim.pipes[0].gapY = PLAYABLE_HEIGHT - 80;
  sim.bird.y = 80;

  stepSimulation(sim, 1 / 60);
  assert.equal(sim.phase, 'dying');
  assert.ok(sim.flashAlpha > 0.5);
  assert.ok(sim.hitstopTimer > 0);
});

test('passing a pipe center increments score once', () => {
  const sim = createInitialSimState(1, 960);
  triggerFlap(sim);
  const p = sim.pipes[0];
  p.gapY = sim.bird.y;
  p.x = sim.bird.x - PIPE_WIDTH * 0.5 - 2;

  stepSimulation(sim, 1 / 60);
  assert.equal(sim.score, 1);
  assert.equal(p.scored, true);
  stepSimulation(sim, 1 / 60);
  assert.equal(sim.score, 1);
});

test('crossing finish gate after clearing all target pipes triggers level victory and medal', () => {
  const sim = createInitialSimState(1, 960, 1);
  triggerFlap(sim);
  sim.pipes = [];
  sim.pipesSpawned = sim.level.targetPipes;
  sim.score = sim.level.targetPipes;
  sim.finishGate = { x: sim.bird.x + 1, crossed: false };
  sim.bird.vy = 0;

  let finished = false;
  for (let i = 0; i < 120; i++) {
    if (sim.phase === 'active') sim.bird.vy = 0;
    const res = stepSimulation(sim, 1 / 60);
    if (res.finishedNow) {
      finished = true;
      break;
    }
  }
  assert.equal(finished, true);
  assert.equal(sim.phase, 'cleared');
  assert.equal(sim.outcome, 'victory');
  assert.equal(sim.earnedMedal, 'platinum');
});

test('progress persistence unlocks levels, tracks endless high score, and preserves custom logo', () => {
  assert.equal(getMedalForAttempts(1), 'platinum');
  assert.equal(getMedalForAttempts(2), 'gold');
  assert.equal(getMedalForAttempts(4), 'silver');
  assert.equal(getMedalForAttempts(9), 'bronze');

  const afterClear = recordRunProgress(DEFAULT_PROGRESS, 1, 6, true, 'gold');
  assert.equal(afterClear.highestUnlockedLevel, 2);
  assert.equal(afterClear.bestScores[1], 6);
  assert.equal(afterClear.medals[1], 'gold');

  const afterEndless = recordRunProgress(afterClear, 0, 42, false, 'none');
  assert.equal(afterEndless.bestEndlessScore, 42);

  const memoryMap = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => memoryMap.get(k) ?? null,
    setItem: (k: string, v: string) => {
      memoryMap.set(k, v);
    },
  };

  const p0 = getEndlessPalette(0);
  const p10 = getEndlessPalette(10);
  const p20 = getEndlessPalette(20);
  const p30 = getEndlessPalette(30);
  assert.notEqual(p0.paletteKey, p10.paletteKey);
  assert.notEqual(p10.paletteKey, p20.paletteKey);
  assert.notEqual(p20.paletteKey, p30.paletteKey);

  const customState = {
    ...afterEndless,
    logo: {
      ...DEFAULT_LOGO_CONFIG,
      mode: 'monogram' as const,
      shape: 'hex' as const,
      trail: 'sparks' as const,
      frameless: true,
      monogram: 'hq',
      bgColor: '#DC2626',
    },
  };
  saveProgress(customState, mockStorage);
  const reloaded = loadProgress(mockStorage);
  assert.equal(DEFAULT_LOGO_CONFIG.preset, 'angry');
  assert.equal(reloaded.bestEndlessScore, 42);
  assert.equal(reloaded.logo.mode, 'monogram');
  assert.equal(reloaded.logo.shape, 'hex');
  assert.equal(reloaded.logo.trail, 'sparks');
  assert.equal(reloaded.logo.frameless, true);
  assert.equal(reloaded.logo.monogram, 'HQ');
  assert.equal(reloaded.logo.bgColor, '#DC2626');
});
