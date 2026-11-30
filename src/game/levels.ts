export type MedalTier = 'none' | 'bronze' | 'silver' | 'gold' | 'platinum';

export interface LevelPalette {
  skyTop: string;
  skyBottom: string;
  cloudFill: string;
  cloudShade: string;
  cityFill: string;
  cityWindow: string;
  bushFill: string;
  bushHighlight: string;
  pipeBody: string;
  pipeHighlight: string;
  pipeShade: string;
  pipeOutline: string;
  groundTop: string;
  groundStripe: string;
  groundDirt: string;
  starsAlpha: number;
  celestialType: 'sun' | 'sunset' | 'moon';
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  targetPipes: number;
  isEndless?: boolean;
  scrollSpeed: number; // px per second
  pipeGap: number; // vertical gap height in logical px
  pipeSpacing: number; // horizontal distance between pipe centers in logical px
  maxGapDelta: number; // max vertical step between consecutive gaps
  movingPipeChance: number; // 0..1 probability a pipe oscillates vertically
  movingPipeAmplitude: number; // vertical oscillation amplitude in px
  movingPipeSpeed: number; // oscillation angular speed in rad/s
  gravityScale: number; // multiplier on base gravity
  palette: LevelPalette;
}

const DAY_PALETTE: LevelPalette = {
  skyTop: '#4EC0CA',
  skyBottom: '#8DE0E6',
  cloudFill: '#F4FBFC',
  cloudShade: '#D4EEF2',
  cityFill: '#A3E1D8',
  cityWindow: '#CBEFE9',
  bushFill: '#73BF2E',
  bushHighlight: '#9CE659',
  pipeBody: '#73BF2E',
  pipeHighlight: '#9CE659',
  pipeShade: '#558C22',
  pipeOutline: '#2C1E0F',
  groundTop: '#73BF2E',
  groundStripe: '#9CE659',
  groundDirt: '#DED895',
  starsAlpha: 0,
  celestialType: 'sun',
};

const SUNSET_PALETTE: LevelPalette = {
  skyTop: '#D96B43',
  skyBottom: '#F5BA6E',
  cloudFill: '#FFE6C7',
  cloudShade: '#F2B885',
  cityFill: '#9B5B53',
  cityWindow: '#F7C97E',
  bushFill: '#6A8E2B',
  bushHighlight: '#8FB543',
  pipeBody: '#C48A2C',
  pipeHighlight: '#E6B34E',
  pipeShade: '#8F5E17',
  pipeOutline: '#2C1E0F',
  groundTop: '#7E9E31',
  groundStripe: '#A2C24A',
  groundDirt: '#D8C98A',
  starsAlpha: 0.12,
  celestialType: 'sunset',
};

const DUSK_PALETTE: LevelPalette = {
  skyTop: '#24345C',
  skyBottom: '#5A6696',
  cloudFill: '#9AA8CE',
  cloudShade: '#7684AD',
  cityFill: '#2E3B63',
  cityWindow: '#F4D371',
  bushFill: '#336E52',
  bushHighlight: '#4A8E6C',
  pipeBody: '#2F8F83',
  pipeHighlight: '#4CB8AA',
  pipeShade: '#1D6159',
  pipeOutline: '#1A1626',
  groundTop: '#3E7A5C',
  groundStripe: '#569B78',
  groundDirt: '#B7AF7D',
  starsAlpha: 0.65,
  celestialType: 'moon',
};

const MIDNIGHT_PALETTE: LevelPalette = {
  skyTop: '#10182B',
  skyBottom: '#253559',
  cloudFill: '#475982',
  cloudShade: '#314166',
  cityFill: '#18233E',
  cityWindow: '#F7C45F',
  bushFill: '#244F4B',
  bushHighlight: '#366E68',
  pipeBody: '#B8434A',
  pipeHighlight: '#DE686F',
  pipeShade: '#85292F',
  pipeOutline: '#150F18',
  groundTop: '#2B5B55',
  groundStripe: '#3F7A73',
  groundDirt: '#9D966F',
  starsAlpha: 1,
  celestialType: 'moon',
};

export const ENDLESS_LEVEL: LevelConfig = {
  id: 0,
  name: 'Endless Sky',
  subtitle: 'Unfinishable run · difficulty ramps forever',
  targetPipes: Number.POSITIVE_INFINITY,
  isEndless: true,
  scrollSpeed: 162,
  pipeGap: 150,
  pipeSpacing: 248,
  maxGapDelta: 115,
  movingPipeChance: 0.12,
  movingPipeAmplitude: 24,
  movingPipeSpeed: 1.5,
  gravityScale: 0.98,
  palette: DAY_PALETTE,
};

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Morning Meadow',
    subtitle: 'Wide gaps and steady pace',
    targetPipes: 6,
    scrollSpeed: 150,
    pipeGap: 158,
    pipeSpacing: 265,
    maxGapDelta: 90,
    movingPipeChance: 0,
    movingPipeAmplitude: 0,
    movingPipeSpeed: 0,
    gravityScale: 0.94,
    palette: DAY_PALETTE,
  },
  {
    id: 2,
    name: 'Breezy Suburbs',
    subtitle: 'Faster glide with varied heights',
    targetPipes: 8,
    scrollSpeed: 164,
    pipeGap: 150,
    pipeSpacing: 255,
    maxGapDelta: 115,
    movingPipeChance: 0,
    movingPipeAmplitude: 0,
    movingPipeSpeed: 0,
    gravityScale: 0.97,
    palette: DAY_PALETTE,
  },
  {
    id: 3,
    name: 'City Skyline',
    subtitle: 'Classic Flappy arcade cadence',
    targetPipes: 10,
    scrollSpeed: 178,
    pipeGap: 142,
    pipeSpacing: 245,
    maxGapDelta: 135,
    movingPipeChance: 0,
    movingPipeAmplitude: 0,
    movingPipeSpeed: 0,
    gravityScale: 1.0,
    palette: DAY_PALETTE,
  },
  {
    id: 4,
    name: 'Sunset Ridge',
    subtitle: 'Introduces gently drifting pipes',
    targetPipes: 12,
    scrollSpeed: 188,
    pipeGap: 138,
    pipeSpacing: 242,
    maxGapDelta: 140,
    movingPipeChance: 0.35,
    movingPipeAmplitude: 28,
    movingPipeSpeed: 1.6,
    gravityScale: 1.0,
    palette: SUNSET_PALETTE,
  },
  {
    id: 5,
    name: 'Golden Gust',
    subtitle: 'Tighter gaps and brisker rhythm',
    targetPipes: 14,
    scrollSpeed: 198,
    pipeGap: 132,
    pipeSpacing: 234,
    maxGapDelta: 155,
    movingPipeChance: 0.45,
    movingPipeAmplitude: 34,
    movingPipeSpeed: 1.85,
    gravityScale: 1.02,
    palette: SUNSET_PALETTE,
  },
  {
    id: 6,
    name: 'Copper Canyon',
    subtitle: 'Oscillating towers in warm dusk',
    targetPipes: 15,
    scrollSpeed: 208,
    pipeGap: 126,
    pipeSpacing: 228,
    maxGapDelta: 165,
    movingPipeChance: 0.55,
    movingPipeAmplitude: 42,
    movingPipeSpeed: 2.05,
    gravityScale: 1.04,
    palette: SUNSET_PALETTE,
  },
  {
    id: 7,
    name: 'Twilight Run',
    subtitle: 'High-speed nightfall precision',
    targetPipes: 16,
    scrollSpeed: 218,
    pipeGap: 122,
    pipeSpacing: 224,
    maxGapDelta: 175,
    movingPipeChance: 0.65,
    movingPipeAmplitude: 46,
    movingPipeSpeed: 2.25,
    gravityScale: 1.06,
    palette: DUSK_PALETTE,
  },
  {
    id: 8,
    name: 'Dusk Gauntlet',
    subtitle: 'Rapid pipe cadence and shifting gaps',
    targetPipes: 18,
    scrollSpeed: 228,
    pipeGap: 118,
    pipeSpacing: 218,
    maxGapDelta: 185,
    movingPipeChance: 0.75,
    movingPipeAmplitude: 50,
    movingPipeSpeed: 2.45,
    gravityScale: 1.08,
    palette: DUSK_PALETTE,
  },
  {
    id: 9,
    name: 'Starfall Crossing',
    subtitle: 'Steep climbs through narrow gates',
    targetPipes: 20,
    scrollSpeed: 238,
    pipeGap: 114,
    pipeSpacing: 212,
    maxGapDelta: 195,
    movingPipeChance: 0.85,
    movingPipeAmplitude: 54,
    movingPipeSpeed: 2.65,
    gravityScale: 1.1,
    palette: DUSK_PALETTE,
  },
  {
    id: 10,
    name: 'Midnight Finale',
    subtitle: 'The ultimate 25-pipe mastery trial',
    targetPipes: 25,
    scrollSpeed: 248,
    pipeGap: 110,
    pipeSpacing: 206,
    maxGapDelta: 205,
    movingPipeChance: 0.92,
    movingPipeAmplitude: 58,
    movingPipeSpeed: 2.85,
    gravityScale: 1.12,
    palette: MIDNIGHT_PALETTE,
  },
];

export function getLevelById(id: number): LevelConfig {
  if (id === 0) return ENDLESS_LEVEL;
  const clamped = Math.max(1, Math.min(LEVELS.length, Math.floor(id)));
  return LEVELS[clamped - 1];
}

export interface EndlessTuning {
  scrollSpeed: number;
  pipeGap: number;
  pipeSpacing: number;
  maxGapDelta: number;
  movingPipeChance: number;
  movingPipeAmplitude: number;
  movingPipeSpeed: number;
}

export function getEndlessPalette(score: number): { paletteKey: number; palette: LevelPalette } {
  const tier = Math.floor(Math.max(0, score) / 10) % 4;
  if (tier === 0) return { paletteKey: 100, palette: DAY_PALETTE };
  if (tier === 1) return { paletteKey: 101, palette: SUNSET_PALETTE };
  if (tier === 2) return { paletteKey: 102, palette: DUSK_PALETTE };
  return { paletteKey: 103, palette: MIDNIGHT_PALETTE };
}

export function getEndlessTuning(score: number): EndlessTuning {
  const step = Math.max(0, Math.floor(score));
  const ramp = Math.min(1, step / 60);
  return {
    scrollSpeed: Math.min(285, ENDLESS_LEVEL.scrollSpeed + step * 1.9),
    pipeGap: Math.max(104, ENDLESS_LEVEL.pipeGap - step * 0.8),
    pipeSpacing: Math.max(196, ENDLESS_LEVEL.pipeSpacing - step * 0.9),
    maxGapDelta: Math.min(210, ENDLESS_LEVEL.maxGapDelta + step * 1.6),
    movingPipeChance: Math.min(0.95, ENDLESS_LEVEL.movingPipeChance + ramp * 0.8),
    movingPipeAmplitude: Math.min(62, ENDLESS_LEVEL.movingPipeAmplitude + ramp * 36),
    movingPipeSpeed: Math.min(3.1, ENDLESS_LEVEL.movingPipeSpeed + ramp * 1.5),
  };
}

export function getMedalForAttempts(attemptsOnLevel: number): MedalTier {
  if (attemptsOnLevel <= 1) return 'platinum';
  if (attemptsOnLevel <= 2) return 'gold';
  if (attemptsOnLevel <= 5) return 'silver';
  return 'bronze';
}

export function medalRank(medal: MedalTier): number {
  switch (medal) {
    case 'platinum':
      return 4;
    case 'gold':
      return 3;
    case 'silver':
      return 2;
    case 'bronze':
      return 1;
    default:
      return 0;
  }
}
