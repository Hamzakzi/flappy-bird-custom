import {
  getEndlessTuning,
  getLevelById,
  getMedalForAttempts,
  LevelConfig,
  MedalTier,
} from './levels';

export const LOGICAL_HEIGHT = 640;
export const GROUND_HEIGHT = 112;
export const PLAYABLE_HEIGHT = LOGICAL_HEIGHT - GROUND_HEIGHT; // 528

export const BIRD_WIDTH = 38;
export const BIRD_HEIGHT = 38;
export const BIRD_HITBOX_RADIUS = 13; // Fair arcade circular hitbox for flying logo
export const PIPE_WIDTH = 66;
export const PIPE_CAP_HEIGHT = 28;
export const PIPE_CAP_OVERHANG = 4;

export const BASE_GRAVITY = 1520; // px / s^2
export const FLAP_IMPULSE = 445; // px / s upward
export const MAX_FALL_SPEED = 640; // px / s
export const MIN_GAP_MARGIN = 68; // min distance from ceiling or ground to gap center

export type AppScreenState = 'title' | 'playing' | 'paused' | 'gameover';
export type PlayPhase = 'ready' | 'active' | 'dying' | 'cleared';
export type GameOutcome = 'none' | 'defeat' | 'victory';

export interface PipePair {
  id: number;
  x: number;
  baseGapY: number;
  gapY: number;
  gapHeight: number;
  scored: boolean;
  moving: boolean;
  moveAmplitude: number;
  moveSpeed: number;
  movePhase: number;
}

export interface FinishGate {
  x: number;
  crossed: boolean;
}

export interface BirdState {
  x: number;
  y: number;
  vy: number;
  rotation: number; // radians
  wingTimer: number;
  squashX: number;
  squashY: number;
}

export interface SimEvent {
  type: 'flap' | 'score' | 'hit' | 'die' | 'clear';
  x: number;
  y: number;
}

export interface SimulationState {
  level: LevelConfig;
  viewportWidth: number;
  phase: PlayPhase;
  outcome: GameOutcome;
  bird: BirdState;
  pipes: PipePair[];
  pipesSpawned: number;
  score: number;
  finishGate: FinishGate | null;
  groundOffset: number;
  cityOffset: number;
  cloudOffset: number;
  elapsedActive: number;
  readyClock: number;
  hitstopTimer: number;
  flashAlpha: number;
  shakeTrauma: number;
  dyingTimer: number;
  clearedTimer: number;
  lastGapY: number;
  attemptsOnLevel: number;
  earnedMedal: MedalTier;
  rngState: number;
  events: SimEvent[];
}

// Deterministic Mulberry32 PRNG step for reproducible pipe layouts & unit testing
export function nextRand(state: number): { value: number; nextState: number } {
  let t = (state + 0x6d2b79f5) | 0;
  let r = Math.imul(t ^ (t >>> 15), 1 | t);
  r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
  const value = ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  return { value, nextState: t };
}

function computeBirdX(safeWidth: number): number {
  return Math.max(74, Math.min(260, safeWidth * 0.25));
}

export function createInitialSimState(
  levelId: number,
  viewportWidth = 960,
  attemptsOnLevel = 1,
  seed = 1337 + levelId * 97
): SimulationState {
  const level = getLevelById(levelId);
  const safeWidth = Math.max(280, viewportWidth);
  const birdX = computeBirdX(safeWidth);
  const birdStartY = PLAYABLE_HEIGHT * 0.48;

  return {
    level,
    viewportWidth: safeWidth,
    phase: 'ready',
    outcome: 'none',
    bird: {
      x: birdX,
      y: birdStartY,
      vy: 0,
      rotation: 0,
      wingTimer: 0,
      squashX: 1,
      squashY: 1,
    },
    pipes: [],
    pipesSpawned: 0,
    score: 0,
    finishGate: null,
    groundOffset: 0,
    cityOffset: 0,
    cloudOffset: 0,
    elapsedActive: 0,
    readyClock: 0,
    hitstopTimer: 0,
    flashAlpha: 0,
    shakeTrauma: 0,
    dyingTimer: 0,
    clearedTimer: 0,
    lastGapY: PLAYABLE_HEIGHT * 0.5,
    attemptsOnLevel,
    earnedMedal: 'none',
    rngState: seed | 0,
    events: [],
  };
}

export function resizeSimViewport(sim: SimulationState, viewportWidth: number): void {
  const safeWidth = Math.max(280, viewportWidth);
  const prevBirdX = sim.bird.x;
  const nextBirdX = computeBirdX(safeWidth);
  const deltaX = nextBirdX - prevBirdX;
  sim.viewportWidth = safeWidth;
  sim.bird.x = nextBirdX;
  for (const pipe of sim.pipes) {
    pipe.x += deltaX;
  }
  if (sim.finishGate) {
    sim.finishGate.x += deltaX;
  }
}

export function computeNextGapY(
  lastGapY: number,
  gapHeight: number,
  maxDelta: number,
  moveAmp: number,
  rngState: number
): { gapY: number; nextRngState: number } {
  const halfGap = gapHeight * 0.5;
  const minCenter = Math.max(MIN_GAP_MARGIN + halfGap + moveAmp, halfGap + 36);
  const maxCenter = Math.min(
    PLAYABLE_HEIGHT - MIN_GAP_MARGIN - halfGap - moveAmp,
    PLAYABLE_HEIGHT - halfGap - 36
  );

  const clampedMin = Math.min(minCenter, PLAYABLE_HEIGHT * 0.5);
  const clampedMax = Math.max(maxCenter, PLAYABLE_HEIGHT * 0.5);

  const r = nextRand(rngState);
  const low = Math.max(clampedMin, lastGapY - maxDelta);
  const high = Math.min(clampedMax, lastGapY + maxDelta);
  const gapY = low + r.value * Math.max(1, high - low);
  return { gapY, nextRngState: r.nextState };
}

export function getActiveTuning(sim: SimulationState) {
  if (sim.level.isEndless) {
    return getEndlessTuning(sim.score);
  }
  return {
    scrollSpeed: sim.level.scrollSpeed,
    pipeGap: sim.level.pipeGap,
    pipeSpacing: sim.level.pipeSpacing,
    maxGapDelta: sim.level.maxGapDelta,
    movingPipeChance: sim.level.movingPipeChance,
    movingPipeAmplitude: sim.level.movingPipeAmplitude,
    movingPipeSpeed: sim.level.movingPipeSpeed,
  };
}

function spawnNextPipe(sim: SimulationState, x: number): void {
  const tuning = getActiveTuning(sim);
  sim.pipesSpawned += 1;

  const rMove = nextRand(sim.rngState);
  sim.rngState = rMove.nextState;
  const moving = rMove.value < tuning.movingPipeChance;
  const amp = moving ? tuning.movingPipeAmplitude : 0;

  const { gapY, nextRngState } = computeNextGapY(
    sim.lastGapY,
    tuning.pipeGap,
    tuning.maxGapDelta,
    amp,
    sim.rngState
  );
  sim.rngState = nextRngState;
  sim.lastGapY = gapY;

  const rPhase = nextRand(sim.rngState);
  sim.rngState = rPhase.nextState;

  sim.pipes.push({
    id: sim.pipesSpawned,
    x,
    baseGapY: gapY,
    gapY,
    gapHeight: tuning.pipeGap,
    scored: false,
    moving,
    moveAmplitude: amp,
    moveSpeed: tuning.movingPipeSpeed,
    movePhase: rPhase.value * Math.PI * 2,
  });
}

function seedInitialPipes(sim: SimulationState): void {
  const tuning = getActiveTuning(sim);
  const firstPipeX = Math.max(sim.bird.x + 250, sim.viewportWidth * 0.85);
  let cursorX = firstPipeX;
  const horizon = sim.viewportWidth + tuning.pipeSpacing * 2;
  while (sim.pipesSpawned < sim.level.targetPipes && cursorX <= horizon) {
    spawnNextPipe(sim, cursorX);
    cursorX += tuning.pipeSpacing;
  }
  if (!sim.level.isEndless && sim.pipesSpawned >= sim.level.targetPipes && !sim.finishGate) {
    const lastPipe = sim.pipes[sim.pipes.length - 1];
    sim.finishGate = {
      x: (lastPipe ? lastPipe.x : firstPipeX) + tuning.pipeSpacing * 0.75,
      crossed: false,
    };
  }
}

export function triggerFlap(sim: SimulationState): boolean {
  if (sim.phase === 'dying' || sim.phase === 'cleared') {
    return false;
  }
  if (sim.phase === 'ready') {
    sim.phase = 'active';
    seedInitialPipes(sim);
  }
  sim.bird.vy = -FLAP_IMPULSE;
  sim.bird.rotation = -0.44;
  sim.bird.wingTimer = 0.22;
  sim.bird.squashX = 0.88;
  sim.bird.squashY = 1.14;
  sim.events.push({ type: 'flap', x: sim.bird.x, y: sim.bird.y });
  return true;
}

export function circleRectIntersects(
  cx: number,
  cy: number,
  radius: number,
  rx: number,
  ry: number,
  rw: number,
  rh: number
): boolean {
  const closestX = Math.max(rx, Math.min(cx, rx + rw));
  const closestY = Math.max(ry, Math.min(cy, ry + rh));
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < radius * radius;
}

function checkPipeCollision(bird: BirdState, pipe: PipePair): boolean {
  const halfGap = pipe.gapHeight * 0.5;
  const topPipeBottom = pipe.gapY - halfGap;
  const bottomPipeTop = pipe.gapY + halfGap;

  if (
    circleRectIntersects(
      bird.x,
      bird.y,
      BIRD_HITBOX_RADIUS,
      pipe.x,
      -200,
      PIPE_WIDTH,
      topPipeBottom + 200 - PIPE_CAP_HEIGHT
    )
  ) {
    return true;
  }
  if (
    circleRectIntersects(
      bird.x,
      bird.y,
      BIRD_HITBOX_RADIUS,
      pipe.x - PIPE_CAP_OVERHANG,
      topPipeBottom - PIPE_CAP_HEIGHT,
      PIPE_WIDTH + PIPE_CAP_OVERHANG * 2,
      PIPE_CAP_HEIGHT
    )
  ) {
    return true;
  }
  if (
    circleRectIntersects(
      bird.x,
      bird.y,
      BIRD_HITBOX_RADIUS,
      pipe.x - PIPE_CAP_OVERHANG,
      bottomPipeTop,
      PIPE_WIDTH + PIPE_CAP_OVERHANG * 2,
      PIPE_CAP_HEIGHT
    )
  ) {
    return true;
  }
  if (
    circleRectIntersects(
      bird.x,
      bird.y,
      BIRD_HITBOX_RADIUS,
      pipe.x,
      bottomPipeTop + PIPE_CAP_HEIGHT,
      PIPE_WIDTH,
      PLAYABLE_HEIGHT - (bottomPipeTop + PIPE_CAP_HEIGHT)
    )
  ) {
    return true;
  }
  return false;
}

function enterDying(sim: SimulationState, hitGroundDirectly: boolean): void {
  if (sim.phase === 'dying' || sim.phase === 'cleared') return;
  sim.phase = 'dying';
  sim.hitstopTimer = hitGroundDirectly ? 0.035 : 0.055;
  sim.flashAlpha = 0.85;
  sim.shakeTrauma = 0.75;
  sim.dyingTimer = 0;
  if (!hitGroundDirectly && sim.bird.vy < 0) {
    sim.bird.vy = 60;
  }
  sim.events.push({ type: 'hit', x: sim.bird.x, y: sim.bird.y });
  if (!hitGroundDirectly) {
    sim.events.push({ type: 'die', x: sim.bird.x, y: sim.bird.y });
  }
}

export function stepBackgroundOnly(sim: SimulationState, rawDt: number): void {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  sim.readyClock += dt;
  const speed = sim.level.scrollSpeed * 0.55;
  sim.groundOffset = (sim.groundOffset + speed * dt) % 24;
  sim.cityOffset = (sim.cityOffset + speed * 0.22 * dt) % 320;
  sim.cloudOffset = (sim.cloudOffset + speed * 0.1 * dt) % 420;
  sim.bird.y = PLAYABLE_HEIGHT * 0.45 + Math.sin(sim.readyClock * 4.5) * 9;
  sim.bird.wingTimer += dt * 4.5;
  sim.bird.rotation = Math.sin(sim.readyClock * 4.5) * 0.08;
}

export function stepSimulation(
  sim: SimulationState,
  rawDt: number
): { finishedNow: boolean } {
  const dt = Math.min(Math.max(rawDt, 0), 0.05);
  sim.events.length = 0;

  sim.flashAlpha = Math.max(0, sim.flashAlpha - dt * 3.8);
  sim.shakeTrauma = Math.max(0, sim.shakeTrauma - dt * 2.4);
  sim.bird.squashX += (1 - sim.bird.squashX) * Math.min(1, dt * 14);
  sim.bird.squashY += (1 - sim.bird.squashY) * Math.min(1, dt * 14);

  if (sim.hitstopTimer > 0) {
    sim.hitstopTimer = Math.max(0, sim.hitstopTimer - dt);
    return { finishedNow: false };
  }

  const tuning = getActiveTuning(sim);

  if (sim.phase === 'ready') {
    sim.readyClock += dt;
    const speed = tuning.scrollSpeed * 0.8;
    sim.groundOffset = (sim.groundOffset + speed * dt) % 24;
    sim.cityOffset = (sim.cityOffset + speed * 0.22 * dt) % 320;
    sim.cloudOffset = (sim.cloudOffset + speed * 0.1 * dt) % 420;
    sim.bird.y = PLAYABLE_HEIGHT * 0.48 + Math.sin(sim.readyClock * 5) * 8;
    sim.bird.wingTimer += dt * 5;
    sim.bird.rotation = 0;
    return { finishedNow: false };
  }

  if (sim.phase === 'active') {
    sim.elapsedActive += dt;
    const { level, bird } = sim;

    sim.groundOffset = (sim.groundOffset + tuning.scrollSpeed * dt) % 24;
    sim.cityOffset = (sim.cityOffset + tuning.scrollSpeed * 0.22 * dt) % 320;
    sim.cloudOffset = (sim.cloudOffset + tuning.scrollSpeed * 0.1 * dt) % 420;

    const gravity = BASE_GRAVITY * level.gravityScale;
    bird.vy = Math.min(MAX_FALL_SPEED, bird.vy + gravity * dt);
    bird.y += bird.vy * dt;

    bird.wingTimer += dt * (bird.vy < 120 ? 14 : 6);

    if (bird.vy < 110) {
      bird.rotation = Math.max(-0.44, bird.rotation - dt * 2.5);
    } else {
      const targetRot = Math.min(
        Math.PI * 0.5,
        ((bird.vy - 110) / (MAX_FALL_SPEED - 110)) * (Math.PI * 0.5)
      );
      bird.rotation = Math.min(
        Math.PI * 0.5,
        bird.rotation + (targetRot - bird.rotation) * Math.min(1, dt * 8.5)
      );
    }

    if (bird.y < BIRD_HITBOX_RADIUS + 4) {
      bird.y = BIRD_HITBOX_RADIUS + 4;
      if (bird.vy < 0) bird.vy = 0;
    }

    for (const pipe of sim.pipes) {
      pipe.x -= tuning.scrollSpeed * dt;
      if (pipe.moving) {
        pipe.gapY =
          pipe.baseGapY +
          Math.sin(sim.elapsedActive * pipe.moveSpeed + pipe.movePhase) * pipe.moveAmplitude;
      }

      if (!pipe.scored && pipe.x + PIPE_WIDTH * 0.5 < bird.x) {
        pipe.scored = true;
        sim.score += 1;
        sim.events.push({ type: 'score', x: bird.x, y: bird.y - 24 });
      }
    }

    while (sim.pipes.length > 0 && sim.pipes[0].x + PIPE_WIDTH + 40 < 0) {
      sim.pipes.shift();
    }

    const lastPipe = sim.pipes[sim.pipes.length - 1];
    let rightmostX = lastPipe ? lastPipe.x : sim.bird.x + 220;
    while (sim.pipesSpawned < level.targetPipes && rightmostX < sim.viewportWidth + tuning.pipeSpacing) {
      rightmostX += tuning.pipeSpacing;
      spawnNextPipe(sim, rightmostX);
    }

    if (!level.isEndless && sim.pipesSpawned >= level.targetPipes && !sim.finishGate) {
      const tailX = sim.pipes.length > 0 ? sim.pipes[sim.pipes.length - 1].x : sim.bird.x + 220;
      sim.finishGate = {
        x: tailX + tuning.pipeSpacing * 0.72,
        crossed: false,
      };
    }

    if (sim.finishGate) {
      sim.finishGate.x -= tuning.scrollSpeed * dt;
    }

    for (const pipe of sim.pipes) {
      if (checkPipeCollision(bird, pipe)) {
        enterDying(sim, false);
        return { finishedNow: false };
      }
    }

    if (bird.y + BIRD_HITBOX_RADIUS >= PLAYABLE_HEIGHT) {
      bird.y = PLAYABLE_HEIGHT - BIRD_HITBOX_RADIUS;
      bird.vy = 0;
      enterDying(sim, true);
      return { finishedNow: false };
    }

    if (
      !level.isEndless &&
      sim.finishGate &&
      !sim.finishGate.crossed &&
      sim.score >= level.targetPipes &&
      bird.x >= sim.finishGate.x
    ) {
      sim.finishGate.crossed = true;
      sim.phase = 'cleared';
      sim.clearedTimer = 0;
      sim.earnedMedal = getMedalForAttempts(sim.attemptsOnLevel);
      sim.events.push({ type: 'clear', x: bird.x, y: bird.y });
      return { finishedNow: false };
    }

    return { finishedNow: false };
  }

  if (sim.phase === 'dying') {
    sim.dyingTimer += dt;
    const { bird } = sim;
    if (bird.y + BIRD_HITBOX_RADIUS < PLAYABLE_HEIGHT) {
      bird.vy = Math.min(MAX_FALL_SPEED * 1.25, bird.vy + BASE_GRAVITY * 1.35 * dt);
      bird.y = Math.min(PLAYABLE_HEIGHT - BIRD_HITBOX_RADIUS, bird.y + bird.vy * dt);
      bird.rotation = Math.min(Math.PI * 0.5, bird.rotation + dt * 9);
    } else {
      bird.y = PLAYABLE_HEIGHT - BIRD_HITBOX_RADIUS;
      bird.rotation = Math.PI * 0.5;
    }

    if (sim.dyingTimer >= 0.55 && bird.y + BIRD_HITBOX_RADIUS >= PLAYABLE_HEIGHT - 1) {
      sim.outcome = 'defeat';
      return { finishedNow: true };
    }
    return { finishedNow: false };
  }

  if (sim.phase === 'cleared') {
    sim.clearedTimer += dt;
    const { bird, level } = sim;
    sim.groundOffset = (sim.groundOffset + level.scrollSpeed * 0.55 * dt) % 24;
    sim.cityOffset = (sim.cityOffset + level.scrollSpeed * 0.12 * dt) % 320;
    sim.cloudOffset = (sim.cloudOffset + level.scrollSpeed * 0.06 * dt) % 420;
    bird.wingTimer += dt * 10;
    bird.rotation = Math.sin(sim.clearedTimer * 6) * 0.08 - 0.05;
    bird.y += (PLAYABLE_HEIGHT * 0.44 - bird.y) * Math.min(1, dt * 4);

    if (sim.clearedTimer >= 0.75) {
      sim.outcome = 'victory';
      return { finishedNow: true };
    }
    return { finishedNow: false };
  }

  return { finishedNow: false };
}
