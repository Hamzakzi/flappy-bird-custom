import {
  GROUND_HEIGHT,
  LOGICAL_HEIGHT,
  PIPE_CAP_HEIGHT,
  PIPE_CAP_OVERHANG,
  PIPE_WIDTH,
  PLAYABLE_HEIGHT,
  PipePair,
  SimulationState,
} from './engine';
import { getEndlessPalette, LevelPalette } from './levels';
import { LogoConfig, LogoShape } from './storage';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  rot: number;
  vRot: number;
}

const POOL_SIZE = 72;
const CLOUD_TILE_W = 420;
const CITY_TILE_W = 320;
const BUSH_TILE_W = 144;

const STAR_COORDS = [
  { x: 0.08, y: 0.11, r: 1.8 },
  { x: 0.16, y: 0.22, r: 1.2 },
  { x: 0.24, y: 0.08, r: 2.0 },
  { x: 0.33, y: 0.19, r: 1.4 },
  { x: 0.42, y: 0.12, r: 1.6 },
  { x: 0.51, y: 0.25, r: 1.3 },
  { x: 0.59, y: 0.09, r: 2.1 },
  { x: 0.67, y: 0.18, r: 1.5 },
  { x: 0.76, y: 0.12, r: 1.7 },
  { x: 0.85, y: 0.24, r: 1.4 },
  { x: 0.92, y: 0.1, r: 1.9 },
  { x: 0.12, y: 0.32, r: 1.3 },
  { x: 0.47, y: 0.31, r: 1.5 },
  { x: 0.72, y: 0.29, r: 1.2 },
  { x: 0.89, y: 0.33, r: 1.6 },
];

const CITY_BUILDINGS = [
  { w: 46, h: 98, winCols: 2 },
  { w: 34, h: 64, winCols: 1 },
  { w: 54, h: 122, winCols: 3 },
  { w: 38, h: 82, winCols: 2 },
  { w: 62, h: 110, winCols: 3 },
  { w: 36, h: 72, winCols: 1 },
  { w: 50, h: 94, winCols: 2 },
];

function buildShapePath(ctx: CanvasRenderingContext2D, shape: LogoShape, radius: number): void {
  ctx.beginPath();
  if (shape === 'circle') {
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
  } else if (shape === 'square') {
    const s = radius * 1.84;
    ctx.roundRect(-s * 0.5, -s * 0.5, s, s, radius * 0.42);
  } else if (shape === 'diamond') {
    const d = radius * 1.16;
    ctx.moveTo(0, -d);
    ctx.quadraticCurveTo(d * 0.55, -d * 0.55, d, 0);
    ctx.quadraticCurveTo(d * 0.55, d * 0.55, 0, d);
    ctx.quadraticCurveTo(-d * 0.55, d * 0.55, -d, 0);
    ctx.quadraticCurveTo(-d * 0.55, -d * 0.55, 0, -d);
    ctx.closePath();
  } else {
    for (let i = 0; i < 6; i++) {
      const a = (Math.PI / 3) * i - Math.PI / 6;
      const px = Math.cos(a) * radius * 1.05;
      const py = Math.sin(a) * radius * 1.05;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
  }
}

export function drawLogoEmblem(
  ctx: CanvasRenderingContext2D,
  radius: number,
  logo: LogoConfig,
  uploadedImg: HTMLImageElement | null,
  wingPhase = 0
): void {
  ctx.save();

  // Optional animated trail / wings behind logo
  if (logo.trail === 'wings') {
    const finPulse = Math.sin(wingPhase * 2.4);
    ctx.save();
    ctx.translate(-radius * 0.85, finPulse * 2.5);
    ctx.rotate(finPulse * 0.28);
    ctx.fillStyle = logo.fgColor;
    ctx.strokeStyle = logo.borderColor;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(0, 0, radius * 0.45, radius * 0.28, -0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  } else if (logo.trail === 'sparks') {
    const pulse = 0.65 + 0.35 * Math.sin(wingPhase * 3);
    ctx.fillStyle = logo.fgColor;
    ctx.globalAlpha = 0.75 * pulse;
    ctx.beginPath();
    ctx.arc(-radius * 1.15, -3, radius * 0.22, 0, Math.PI * 2);
    ctx.arc(-radius * 1.45, 4, radius * 0.14, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  } else if (logo.trail === 'rainbow') {
    const bands = ['#EF4444', '#FACC15', '#22C55E', '#38BDF8', '#A855F7'];
    const wave = Math.sin(wingPhase * 2.2) * 2.2;
    ctx.save();
    for (let i = 0; i < bands.length; i++) {
      ctx.fillStyle = bands[i];
      ctx.globalAlpha = 0.86;
      const y = (i - 2) * (radius * 0.22) + wave * ((i % 2 === 0 ? 1 : -1) * 0.4);
      ctx.beginPath();
      ctx.roundRect(-radius * 1.65, y - radius * 0.1, radius * 1.05, radius * 0.2, radius * 0.1);
      ctx.fill();
    }
    ctx.restore();
  } else if (logo.trail === 'inferno') {
    const flicker = 0.8 + 0.25 * Math.sin(wingPhase * 4.5);
    ctx.save();
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.75, -radius * 0.42);
    ctx.quadraticCurveTo(-radius * 1.8 * flicker, 0, -radius * 0.75, radius * 0.42);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.moveTo(-radius * 0.72, -radius * 0.22);
    ctx.quadraticCurveTo(-radius * 1.38 * flicker, 0, -radius * 0.72, radius * 0.22);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Frameless uploaded logo mode (supports transparent PNGs cleanly)
  if (
    logo.mode === 'upload' &&
    logo.frameless &&
    uploadedImg &&
    uploadedImg.complete &&
    uploadedImg.naturalWidth > 0
  ) {
    const target = radius * 2.15;
    const aspect = uploadedImg.naturalWidth / uploadedImg.naturalHeight;
    const dw = aspect >= 1 ? target : target * aspect;
    const dh = aspect >= 1 ? target / aspect : target;
    ctx.drawImage(uploadedImg, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
    return;
  }

  // Base emblem shape
  buildShapePath(ctx, logo.shape, radius);
  ctx.fillStyle = logo.bgColor;
  ctx.fill();

  if (logo.mode === 'upload' && uploadedImg && uploadedImg.complete && uploadedImg.naturalWidth > 0) {
    ctx.save();
    buildShapePath(ctx, logo.shape, radius - 1.5);
    ctx.clip();
    const imgSize = radius * 2;
    const aspect = uploadedImg.naturalWidth / uploadedImg.naturalHeight;
    let dw = imgSize;
    let dh = imgSize;
    if (aspect > 1) {
      dw = imgSize * aspect;
    } else {
      dh = imgSize / aspect;
    }
    ctx.drawImage(uploadedImg, -dw * 0.5, -dh * 0.5, dw, dh);
    ctx.restore();
  } else if (logo.mode === 'monogram') {
    ctx.save();
    buildShapePath(ctx, logo.shape, radius - 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(-radius, -radius, radius * 2, radius * 0.72);
    ctx.restore();

    const text = (logo.monogram || 'FB').slice(0, 3);
    const fontSize = text.length === 1 ? radius * 1.1 : text.length === 2 ? radius * 0.84 : radius * 0.66;
    ctx.fillStyle = logo.fgColor;
    ctx.font = `800 ${Math.round(fontSize)}px "Bricolage Grotesque", system-ui, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, 0, 1.5);
  } else {
    ctx.save();
    buildShapePath(ctx, logo.shape, radius - 2);
    ctx.clip();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.fillRect(-radius, -radius, radius * 2, radius * 0.72);
    ctx.restore();

    ctx.fillStyle = logo.fgColor;
    ctx.strokeStyle = logo.borderColor;
    ctx.lineWidth = 1.6;
    ctx.lineJoin = 'round';

    const s = radius * 0.62;
    if (logo.preset === 'angry') {
      const br = radius * 0.68;
      // Red crest tufts
      ctx.fillStyle = '#EF4444';
      ctx.strokeStyle = logo.borderColor;
      ctx.lineWidth = Math.max(1.5, radius * 0.09);
      ctx.beginPath();
      ctx.moveTo(-br * 0.28, -br * 0.88);
      ctx.lineTo(-br * 0.45, -br * 1.28);
      ctx.lineTo(-br * 0.05, -br * 1.08);
      ctx.lineTo(br * 0.16, -br * 1.35);
      ctx.lineTo(br * 0.28, -br * 0.92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Bird head/body
      ctx.fillStyle = logo.fgColor;
      ctx.lineWidth = Math.max(1.8, radius * 0.11);
      ctx.beginPath();
      ctx.arc(0, br * 0.06, br * 0.92, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Fiery cheek blush
      ctx.fillStyle = 'rgba(239, 68, 68, 0.72)';
      ctx.beginPath();
      ctx.arc(-br * 0.36, br * 0.36, br * 0.19, 0, Math.PI * 2);
      ctx.fill();

      // Angry eye
      ctx.fillStyle = '#FFFFFF';
      ctx.lineWidth = Math.max(1.4, radius * 0.08);
      ctx.beginPath();
      ctx.arc(br * 0.34, -br * 0.1, br * 0.3, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Pupil & glint
      ctx.fillStyle = logo.borderColor;
      ctx.beginPath();
      ctx.arc(br * 0.43, -br * 0.08, br * 0.12, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(br * 0.47, -br * 0.14, br * 0.045, 0, Math.PI * 2);
      ctx.fill();

      // Heavy furrowed angry eyebrow
      ctx.fillStyle = logo.borderColor;
      ctx.beginPath();
      ctx.moveTo(-br * 0.08, -br * 0.48);
      ctx.lineTo(br * 0.72, -br * 0.24);
      ctx.lineTo(br * 0.64, -br * 0.06);
      ctx.lineTo(-br * 0.12, -br * 0.28);
      ctx.closePath();
      ctx.fill();

      // Scowling beak (upper & lower)
      ctx.lineWidth = Math.max(1.4, radius * 0.08);
      ctx.fillStyle = '#F97316';
      ctx.beginPath();
      ctx.moveTo(br * 0.44, br * 0.14);
      ctx.lineTo(br * 1.06, br * 0.25);
      ctx.lineTo(br * 0.44, br * 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#EA580C';
      ctx.beginPath();
      ctx.moveTo(br * 0.44, br * 0.38);
      ctx.lineTo(br * 0.92, br * 0.44);
      ctx.lineTo(br * 0.44, br * 0.6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (logo.preset === 'bolt') {
      ctx.beginPath();
      ctx.moveTo(s * 0.18, -s);
      ctx.lineTo(-s * 0.52, s * 0.08);
      ctx.lineTo(s * 0.04, s * 0.08);
      ctx.lineTo(-s * 0.18, s);
      ctx.lineTo(s * 0.54, -s * 0.1);
      ctx.lineTo(-s * 0.02, -s * 0.1);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (logo.preset === 'crown') {
      ctx.beginPath();
      ctx.moveTo(-s * 0.82, s * 0.56);
      ctx.lineTo(-s * 0.82, -s * 0.36);
      ctx.lineTo(-s * 0.35, s * 0.06);
      ctx.lineTo(0, -s * 0.66);
      ctx.lineTo(s * 0.35, s * 0.06);
      ctx.lineTo(s * 0.82, -s * 0.36);
      ctx.lineTo(s * 0.82, s * 0.56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (logo.preset === 'rocket') {
      ctx.save();
      ctx.rotate(Math.PI * 0.25);
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.95);
      ctx.quadraticCurveTo(s * 0.55, -s * 0.25, s * 0.38, s * 0.55);
      ctx.lineTo(-s * 0.38, s * 0.55);
      ctx.quadraticCurveTo(-s * 0.55, -s * 0.25, 0, -s * 0.95);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = logo.bgColor;
      ctx.beginPath();
      ctx.arc(0, -s * 0.12, s * 0.22, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    } else if (logo.preset === 'flame') {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.98);
      ctx.bezierCurveTo(s * 0.85, -s * 0.2, s * 0.78, s * 0.75, 0, s * 0.9);
      ctx.bezierCurveTo(-s * 0.78, s * 0.75, -s * 0.85, -s * 0.2, 0, -s * 0.98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (logo.preset === 'shield') {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.9);
      ctx.lineTo(s * 0.78, -s * 0.54);
      ctx.quadraticCurveTo(s * 0.75, s * 0.38, 0, s * 0.94);
      ctx.quadraticCurveTo(-s * 0.75, s * 0.38, -s * 0.78, -s * 0.54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    } else if (logo.preset === 'phantom') {
      // Horned cyber-phantom mask crest
      ctx.beginPath();
      ctx.moveTo(-s * 0.78, -s * 0.92);
      ctx.lineTo(-s * 0.24, -s * 0.5);
      ctx.lineTo(s * 0.24, -s * 0.5);
      ctx.lineTo(s * 0.78, -s * 0.92);
      ctx.lineTo(s * 0.8, s * 0.25);
      ctx.lineTo(0, s * 0.92);
      ctx.lineTo(-s * 0.8, s * 0.25);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = logo.borderColor;
      ctx.beginPath();
      ctx.moveTo(-s * 0.48, -s * 0.12);
      ctx.lineTo(-s * 0.12, s * 0.05);
      ctx.lineTo(-s * 0.45, s * 0.2);
      ctx.closePath();
      ctx.moveTo(s * 0.48, -s * 0.12);
      ctx.lineTo(s * 0.12, s * 0.05);
      ctx.lineTo(s * 0.45, s * 0.2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? s * 0.96 : s * 0.44;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  }

  // Crisp outer arcade border
  buildShapePath(ctx, logo.shape, radius);
  ctx.strokeStyle = logo.borderColor;
  ctx.lineWidth = 2.8;
  ctx.stroke();

  ctx.restore();
}

export class FlappyRenderer {
  private particles: Particle[] = [];
  private poolCursor = 0;

  private cachedPaletteKey = -1;
  private cachedSkyGrad: CanvasGradient | null = null;
  private cloudTileCanvas: HTMLCanvasElement | null = null;
  private cityTileCanvas: HTMLCanvasElement | null = null;
  private bushTileCanvas: HTMLCanvasElement | null = null;

  private loadedImgUrl: string | null = null;
  private loadedImg: HTMLImageElement | null = null;
  private onImageLoaded?: () => void;

  constructor(onImageLoaded?: () => void) {
    this.onImageLoaded = onImageLoaded;
    for (let i = 0; i < POOL_SIZE; i++) {
      this.particles.push({
        active: false,
        x: 0,
        y: 0,
        vx: 0,
        vy: 0,
        life: 0,
        maxLife: 1,
        size: 4,
        color: '#F8D44C',
        gravity: 400,
        rot: 0,
        vRot: 0,
      });
    }
  }

  private ensureUploadedImage(url: string | null): void {
    if (url === this.loadedImgUrl) return;
    this.loadedImgUrl = url;
    if (!url) {
      this.loadedImg = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      this.onImageLoaded?.();
    };
    img.src = url;
    this.loadedImg = img;
  }

  clearParticles(): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      this.particles[i].active = false;
    }
  }

  emitBurst(
    x: number,
    y: number,
    count: number,
    colors: string[],
    speedMin: number,
    speedMax: number,
    gravity = 420
  ): void {
    for (let i = 0; i < count; i++) {
      const p = this.particles[this.poolCursor];
      this.poolCursor = (this.poolCursor + 1) % POOL_SIZE;
      const angle = Math.random() * Math.PI * 2;
      const speed = speedMin + Math.random() * (speedMax - speedMin);
      p.active = true;
      p.x = x;
      p.y = y;
      p.vx = Math.cos(angle) * speed;
      p.vy = Math.sin(angle) * speed - 60;
      p.maxLife = 0.45 + Math.random() * 0.45;
      p.life = p.maxLife;
      p.size = 3.5 + Math.random() * 4;
      p.color = colors[i % colors.length];
      p.gravity = gravity;
      p.rot = Math.random() * Math.PI * 2;
      p.vRot = (Math.random() - 0.5) * 10;
    }
  }

  processEvents(sim: SimulationState, logo: LogoConfig): void {
    for (const ev of sim.events) {
      if (ev.type === 'flap') {
        this.emitBurst(ev.x - 14, ev.y + 4, 4, [logo.fgColor, '#FFFFFF'], 30, 80, 180);
      } else if (ev.type === 'score') {
        this.emitBurst(ev.x, ev.y, 7, ['#FDE047', '#FFFFFF', logo.fgColor], 40, 110, 120);
      } else if (ev.type === 'hit') {
        this.emitBurst(ev.x, ev.y, 18, [logo.bgColor, logo.fgColor, '#FFFFFF'], 80, 260, 520);
      } else if (ev.type === 'clear') {
        this.emitBurst(
          ev.x,
          ev.y - 20,
          28,
          ['#FDE047', '#34D399', '#60A5FA', '#FB7185', '#FFFFFF'],
          100,
          300,
          260
        );
      }
    }
  }

  stepParticles(dt: number): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        continue;
      }
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.rot += p.vRot * dt;
    }
  }

  private resolvePalette(sim: SimulationState): { key: number; palette: LevelPalette } {
    if (sim.level.isEndless) {
      const ep = getEndlessPalette(sim.score);
      return { key: ep.paletteKey, palette: ep.palette };
    }
    return { key: sim.level.id, palette: sim.level.palette };
  }

  private ensureLevelCaches(ctx: CanvasRenderingContext2D, key: number, palette: LevelPalette): void {
    if (this.cachedPaletteKey === key && this.cachedSkyGrad) return;
    this.cachedPaletteKey = key;

    const grad = ctx.createLinearGradient(0, 0, 0, PLAYABLE_HEIGHT);
    grad.addColorStop(0, palette.skyTop);
    grad.addColorStop(1, palette.skyBottom);
    this.cachedSkyGrad = grad;

    const cloudCanvas = document.createElement('canvas');
    cloudCanvas.width = CLOUD_TILE_W;
    cloudCanvas.height = 120;
    const cctx = cloudCanvas.getContext('2d');
    if (cctx) {
      this.drawCloudCluster(cctx, 52, 62, 1.0, palette.cloudFill, palette.cloudShade);
      this.drawCloudCluster(cctx, 215, 34, 0.86, palette.cloudFill, palette.cloudShade);
      this.drawCloudCluster(cctx, 336, 68, 0.72, palette.cloudFill, palette.cloudShade);
    }
    this.cloudTileCanvas = cloudCanvas;

    const cityCanvas = document.createElement('canvas');
    cityCanvas.width = CITY_TILE_W;
    cityCanvas.height = 150;
    const bctx = cityCanvas.getContext('2d');
    if (bctx) {
      const baseY = 150;
      let cursor = 0;
      for (let i = 0; i < CITY_BUILDINGS.length; i++) {
        const b = CITY_BUILDINGS[i];
        const bx = cursor;
        const by = baseY - b.h;
        bctx.fillStyle = palette.cityFill;
        bctx.fillRect(bx, by, b.w - 3, b.h);

        bctx.fillStyle = palette.cityWindow;
        const winW = 7;
        const winH = 10;
        const padX = (b.w - 3 - b.winCols * winW) / (b.winCols + 1);
        for (let wy = by + 10; wy < baseY - 22; wy += 18) {
          for (let col = 0; col < b.winCols; col++) {
            const wx = bx + padX + col * (winW + padX);
            bctx.fillRect(wx, wy, winW, winH);
          }
        }
        cursor += b.w;
      }
    }
    this.cityTileCanvas = cityCanvas;

    const bushCanvas = document.createElement('canvas');
    bushCanvas.width = BUSH_TILE_W + 2;
    bushCanvas.height = 56;
    const hctx = bushCanvas.getContext('2d');
    if (hctx) {
      const baseY = 56;
      hctx.fillStyle = palette.bushFill;
      hctx.fillRect(0, baseY - 22, BUSH_TILE_W + 2, 22);
      for (let x = -48; x <= BUSH_TILE_W + 48; x += 48) {
        hctx.fillStyle = palette.bushHighlight;
        hctx.beginPath();
        hctx.arc(x, baseY - 22, 22, Math.PI, 0);
        hctx.arc(x + 24, baseY - 26, 26, Math.PI, 0);
        hctx.fill();

        hctx.fillStyle = palette.bushFill;
        hctx.beginPath();
        hctx.arc(x, baseY - 17, 20, Math.PI, 0);
        hctx.arc(x + 24, baseY - 21, 24, Math.PI, 0);
        hctx.fill();
      }
    }
    this.bushTileCanvas = bushCanvas;
  }

  render(
    ctx: CanvasRenderingContext2D,
    sim: SimulationState,
    cssWidth: number,
    cssHeight: number,
    logo: LogoConfig
  ): void {
    const { key, palette } = this.resolvePalette(sim);
    this.ensureLevelCaches(ctx, key, palette);
    this.ensureUploadedImage(logo.imageDataUrl);
    const scale = cssHeight / LOGICAL_HEIGHT;
    const logicalWidth = cssWidth / scale;

    ctx.save();
    ctx.scale(scale, scale);

    if (sim.shakeTrauma > 0.01) {
      const mag = sim.shakeTrauma * sim.shakeTrauma * 11;
      const sx = (Math.random() - 0.5) * 2 * mag;
      const sy = (Math.random() - 0.5) * 2 * mag;
      ctx.translate(sx, sy);
    }

    this.drawSkyAndCelestial(ctx, sim, palette, logicalWidth);
    this.drawCachedStrip(ctx, this.cloudTileCanvas, -sim.cloudOffset, PLAYABLE_HEIGHT - 172, CLOUD_TILE_W, logicalWidth);
    this.drawCachedStrip(ctx, this.cityTileCanvas, -sim.cityOffset, PLAYABLE_HEIGHT - 150, CITY_TILE_W, logicalWidth);
    this.drawCachedStrip(
      ctx,
      this.bushTileCanvas,
      -((sim.cityOffset * 1.45) % BUSH_TILE_W),
      PLAYABLE_HEIGHT - 56,
      BUSH_TILE_W,
      logicalWidth
    );

    for (const pipe of sim.pipes) {
      this.drawPipePair(ctx, pipe, palette);
    }

    if (sim.finishGate) {
      this.drawFinishGate(ctx, sim.finishGate.x);
    }

    this.drawGround(ctx, sim, palette, logicalWidth);
    this.drawFlyingLogo(ctx, sim, logo);
    this.drawParticles(ctx);

    if (sim.flashAlpha > 0.01) {
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.min(0.85, sim.flashAlpha)})`;
      ctx.fillRect(-20, -20, logicalWidth + 40, LOGICAL_HEIGHT + 40);
    }

    ctx.restore();
  }

  private drawCachedStrip(
    ctx: CanvasRenderingContext2D,
    tile: HTMLCanvasElement | null,
    startX: number,
    y: number,
    tileW: number,
    logicalWidth: number
  ): void {
    if (!tile) return;
    for (let x = startX; x < logicalWidth + tileW; x += tileW) {
      ctx.drawImage(tile, Math.floor(x), y);
    }
  }

  private drawSkyAndCelestial(
    ctx: CanvasRenderingContext2D,
    sim: SimulationState,
    palette: LevelPalette,
    logicalWidth: number
  ): void {
    if (this.cachedSkyGrad) {
      ctx.fillStyle = this.cachedSkyGrad;
      ctx.fillRect(-20, -20, logicalWidth + 40, PLAYABLE_HEIGHT + 30);
    }

    if (palette.starsAlpha > 0) {
      for (let i = 0; i < STAR_COORDS.length; i++) {
        const s = STAR_COORDS[i];
        const twinkle = 0.65 + 0.35 * Math.sin(sim.readyClock * 3 + i * 1.7);
        ctx.fillStyle = `rgba(255, 250, 220, ${palette.starsAlpha * twinkle})`;
        ctx.beginPath();
        ctx.arc(s.x * logicalWidth, s.y * PLAYABLE_HEIGHT, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    const cx = logicalWidth * 0.78;
    const cy = palette.celestialType === 'sunset' ? PLAYABLE_HEIGHT * 0.42 : PLAYABLE_HEIGHT * 0.2;
    if (palette.celestialType === 'moon') {
      ctx.fillStyle = 'rgba(254, 249, 195, 0.16)';
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.arc(cx, cy, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = palette.skyTop;
      ctx.beginPath();
      ctx.arc(cx + 9, cy - 6, 22, 0, Math.PI * 2);
      ctx.fill();
    } else if (palette.celestialType === 'sunset') {
      ctx.fillStyle = 'rgba(255, 220, 130, 0.24)';
      ctx.beginPath();
      ctx.arc(cx, cy, 56, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.beginPath();
      ctx.arc(cx, cy, 34, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillStyle = 'rgba(255, 255, 230, 0.22)';
      ctx.beginPath();
      ctx.arc(cx, cy, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#FEF9C3';
      ctx.beginPath();
      ctx.arc(cx, cy, 28, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  private drawCloudCluster(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    s: number,
    fill: string,
    shade: string
  ): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = shade;
    ctx.beginPath();
    ctx.arc(0, 14, 24, 0, Math.PI * 2);
    ctx.arc(28, 8, 30, 0, Math.PI * 2);
    ctx.arc(60, 14, 24, 0, Math.PI * 2);
    ctx.arc(84, 19, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(0, 8, 22, 0, Math.PI * 2);
    ctx.arc(28, 1, 28, 0, Math.PI * 2);
    ctx.arc(58, 8, 22, 0, Math.PI * 2);
    ctx.arc(82, 13, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  private drawPipePair(
    ctx: CanvasRenderingContext2D,
    pipe: PipePair,
    palette: LevelPalette
  ): void {
    const halfGap = pipe.gapHeight * 0.5;
    const topBottom = pipe.gapY - halfGap;
    const bottomTop = pipe.gapY + halfGap;

    if (topBottom > 0) {
      this.drawPipeSegment(
        ctx,
        pipe.x,
        -20,
        PIPE_WIDTH,
        topBottom + 20 - PIPE_CAP_HEIGHT,
        palette
      );
      this.drawPipeSegment(
        ctx,
        pipe.x - PIPE_CAP_OVERHANG,
        topBottom - PIPE_CAP_HEIGHT,
        PIPE_WIDTH + PIPE_CAP_OVERHANG * 2,
        PIPE_CAP_HEIGHT,
        palette
      );
    }

    if (bottomTop < PLAYABLE_HEIGHT) {
      this.drawPipeSegment(
        ctx,
        pipe.x - PIPE_CAP_OVERHANG,
        bottomTop,
        PIPE_WIDTH + PIPE_CAP_OVERHANG * 2,
        PIPE_CAP_HEIGHT,
        palette
      );
      this.drawPipeSegment(
        ctx,
        pipe.x,
        bottomTop + PIPE_CAP_HEIGHT,
        PIPE_WIDTH,
        PLAYABLE_HEIGHT - (bottomTop + PIPE_CAP_HEIGHT),
        palette
      );
    }

    if (pipe.moving) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      const midX = pipe.x + PIPE_WIDTH * 0.5;
      this.drawVerticalChevron(ctx, midX, topBottom - PIPE_CAP_HEIGHT * 0.5 - 3, -1);
      this.drawVerticalChevron(ctx, midX, bottomTop + PIPE_CAP_HEIGHT * 0.5 + 3, 1);
    }
  }

  private drawVerticalChevron(
    ctx: CanvasRenderingContext2D,
    cx: number,
    cy: number,
    dir: number
  ): void {
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy - dir * 3);
    ctx.lineTo(cx, cy + dir * 4);
    ctx.lineTo(cx + 6, cy - dir * 3);
    ctx.closePath();
    ctx.fill();
  }

  private drawPipeSegment(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    palette: LevelPalette
  ): void {
    if (h <= 0) return;
    ctx.fillStyle = palette.pipeBody;
    ctx.fillRect(x, y, w, h);

    ctx.fillStyle = palette.pipeHighlight;
    ctx.fillRect(x + 5, y, 10, h);
    ctx.fillRect(x + 19, y, 4, h);

    ctx.fillStyle = palette.pipeShade;
    ctx.fillRect(x + w - 13, y, 11, h);

    ctx.strokeStyle = palette.pipeOutline;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, w, h);
  }

  private drawFinishGate(ctx: CanvasRenderingContext2D, x: number): void {
    ctx.save();
    ctx.fillStyle = '#3F2D1D';
    ctx.fillRect(x - 4, 28, 8, PLAYABLE_HEIGHT - 28);

    const cols = 3;
    const rows = 18;
    const cell = 12;
    const startX = x - cols * cell * 0.5;
    const startY = 48;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        ctx.fillStyle = (r + c) % 2 === 0 ? '#FFFFFF' : '#1E293B';
        ctx.fillRect(startX + c * cell, startY + r * cell, cell, cell);
      }
    }
    ctx.strokeStyle = '#2C1E0F';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(startX, startY, cols * cell, rows * cell);

    ctx.fillStyle = '#FACC15';
    ctx.beginPath();
    ctx.arc(x, 26, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  private drawGround(
    ctx: CanvasRenderingContext2D,
    sim: SimulationState,
    palette: LevelPalette,
    logicalWidth: number
  ): void {
    const y = PLAYABLE_HEIGHT;

    ctx.fillStyle = palette.groundDirt;
    ctx.fillRect(-20, y, logicalWidth + 40, GROUND_HEIGHT + 20);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.08)';
    for (let px = -sim.groundOffset * 2; px < logicalWidth + 40; px += 48) {
      ctx.fillRect(px + 8, y + 36, 10, 5);
      ctx.fillRect(px + 28, y + 62, 14, 6);
    }

    const turfH = 22;
    ctx.fillStyle = palette.groundTop;
    ctx.fillRect(-20, y, logicalWidth + 40, turfH);

    ctx.save();
    ctx.beginPath();
    ctx.rect(-20, y, logicalWidth + 40, turfH);
    ctx.clip();
    ctx.fillStyle = palette.groundStripe;
    for (let sx = -sim.groundOffset - 24; sx < logicalWidth + 48; sx += 24) {
      ctx.beginPath();
      ctx.moveTo(sx, y + turfH);
      ctx.lineTo(sx + 12, y);
      ctx.lineTo(sx + 22, y);
      ctx.lineTo(sx + 10, y + turfH);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();

    ctx.fillStyle = palette.pipeOutline;
    ctx.fillRect(-20, y - 2, logicalWidth + 40, 3);
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.fillRect(-20, y + turfH, logicalWidth + 40, 3);
  }

  private drawFlyingLogo(ctx: CanvasRenderingContext2D, sim: SimulationState, logo: LogoConfig): void {
    const { bird } = sim;
    ctx.save();
    ctx.translate(bird.x, bird.y);
    ctx.rotate(bird.rotation);
    ctx.scale(bird.squashX, bird.squashY);
    drawLogoEmblem(ctx, 18, logo, this.loadedImg, sim.phase === 'dying' ? 0 : bird.wingTimer);
    ctx.restore();
  }

  private drawParticles(ctx: CanvasRenderingContext2D): void {
    for (let i = 0; i < POOL_SIZE; i++) {
      const p = this.particles[i];
      if (!p.active) continue;
      const alpha = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size * 0.5, -p.size * 0.5, p.size, p.size * 0.75);
      ctx.restore();
    }
  }
}
