import { ChangeEvent, useEffect, useRef, useState } from 'react';
import {
  Angry,
  Circle,
  Crown,
  Diamond,
  Flame,
  Ghost,
  Hexagon,
  Lock,
  Rocket,
  Shield,
  Sparkles,
  Square,
  Star,
  Type,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { CosmeticRewardId } from '../game/missions';
import { drawLogoEmblem } from '../game/renderer';
import {
  DEFAULT_LOGO_CONFIG,
  LogoConfig,
  LogoMode,
  LogoPreset,
  LogoShape,
  LogoTrail,
} from '../game/storage';

interface LogoCustomizerModalProps {
  initialLogo: LogoConfig;
  unlockedCosmetics: CosmeticRewardId[];
  onSave: (logo: LogoConfig) => void;
  onClose: () => void;
}

const BG_SWATCHES: { color: string; label: string; rewardId?: CosmeticRewardId }[] = [
  { color: '#2563EB', label: 'Cobalt' },
  { color: '#DC2626', label: 'Crimson' },
  { color: '#16A34A', label: 'Emerald' },
  { color: '#EA580C', label: 'Tangerine' },
  { color: '#0F172A', label: 'Obsidian' },
  { color: '#7C3AED', label: 'Violet' },
  { color: '#06B6D4', label: 'Cyber Cyan', rewardId: 'color:cyber' },
];

const FG_SWATCHES: { color: string; label: string; rewardId?: CosmeticRewardId }[] = [
  { color: '#FACC15', label: 'Gold' },
  { color: '#FFFFFF', label: 'White' },
  { color: '#38BDF8', label: 'Sky' },
  { color: '#4ADE80', label: 'Mint' },
  { color: '#FB7185', label: 'Rose' },
  { color: '#1E1B18', label: 'Ink' },
  { color: '#EC4899', label: 'Neon Pink', rewardId: 'color:magenta' },
];

const PRESET_OPTIONS: {
  id: LogoPreset;
  label: string;
  icon: typeof Zap;
  rewardId?: CosmeticRewardId;
}[] = [
  { id: 'angry', label: 'Angry', icon: Angry },
  { id: 'bolt', label: 'Bolt', icon: Zap },
  { id: 'crown', label: 'Crown', icon: Crown },
  { id: 'rocket', label: 'Rocket', icon: Rocket },
  { id: 'star', label: 'Star', icon: Star },
  { id: 'flame', label: 'Flame', icon: Flame },
  { id: 'shield', label: 'Shield', icon: Shield },
  { id: 'phantom', label: 'Phantom', icon: Ghost, rewardId: 'preset:phantom' },
];

const SHAPE_OPTIONS: {
  id: LogoShape;
  label: string;
  icon: typeof Circle;
  rewardId?: CosmeticRewardId;
}[] = [
  { id: 'circle', label: 'Circle', icon: Circle },
  { id: 'square', label: 'Rounded', icon: Square },
  { id: 'hex', label: 'Hex', icon: Hexagon },
  { id: 'diamond', label: 'Diamond', icon: Diamond, rewardId: 'shape:diamond' },
];

const TRAIL_OPTIONS: {
  id: LogoTrail;
  label: string;
  rewardId?: CosmeticRewardId;
}[] = [
  { id: 'wings', label: 'Wings' },
  { id: 'sparks', label: 'Sparks' },
  { id: 'none', label: 'Clean' },
  { id: 'rainbow', label: 'Rainbow', rewardId: 'trail:rainbow' },
  { id: 'inferno', label: 'Inferno', rewardId: 'trail:inferno' },
];

export function LogoCustomizerModal({
  initialLogo,
  unlockedCosmetics,
  onSave,
  onClose,
}: LogoCustomizerModalProps) {
  const [draft, setDraft] = useState<LogoConfig>({ ...initialLogo });
  const [uploadError, setUploadError] = useState<string>('');
  const previewCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const loadedImageRef = useRef<HTMLImageElement | null>(null);

  const isUnlocked = (rewardId?: CosmeticRewardId): boolean =>
    !rewardId || unlockedCosmetics.includes(rewardId);

  useEffect(() => {
    if (!draft.imageDataUrl) {
      loadedImageRef.current = null;
      return;
    }
    const img = new Image();
    img.onload = () => {
      loadedImageRef.current = img;
    };
    img.src = draft.imageDataUrl;
  }, [draft.imageDataUrl]);

  useEffect(() => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    const start = performance.now();

    const draw = (now: number) => {
      const t = (now - start) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const size = 96;
      if (canvas.width !== size * dpr) {
        canvas.width = size * dpr;
        canvas.height = size * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, size, size);

      ctx.save();
      ctx.translate(size * 0.54, size * 0.5 + Math.sin(t * 4) * 4);
      ctx.rotate(Math.sin(t * 4) * 0.08);
      drawLogoEmblem(ctx, 27, draft, loadedImageRef.current, t * 5);
      ctx.restore();

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [draft]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 128;
        const offscreen = document.createElement('canvas');
        offscreen.width = size;
        offscreen.height = size;
        const octx = offscreen.getContext('2d');
        if (!octx) return;

        const scale = Math.min(size / img.width, size / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        octx.drawImage(img, (size - dw) * 0.5, (size - dh) * 0.5, dw, dh);
        const compressed = offscreen.toDataURL('image/png');
        setDraft((prev) => ({
          ...prev,
          mode: 'upload',
          imageDataUrl: compressed,
        }));
      };
      img.onerror = () => {
        setUploadError('Could not load that image file.');
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const setMode = (mode: LogoMode) => {
    if (mode === 'upload' && !draft.imageDataUrl) {
      fileInputRef.current?.click();
      return;
    }
    setDraft((prev) => ({ ...prev, mode }));
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center sm:p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Customize Logo"
    >
      <div className="w-full max-w-[480px] max-h-[92vh] flex flex-col bg-[#DED895] border-t-[4px] sm:border-[4px] border-[#543847] rounded-t-2xl sm:rounded-xl shadow-[0_8px_0_#543847] overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b-[3px] border-[#C3BB76] bg-[#D4CD84]">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1E0F]">
              Customize Logo
            </h2>
            <p className="text-xs font-semibold text-[#543847]">
              Complete Daily Missions to unlock bonus crests, frames &amp; trails
            </p>
          </div>
          <button
            type="button"
            aria-label="Close logo customizer"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#F8FAFC] hover:bg-white border-[3px] border-[#2C1E0F] rounded-lg text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-3.5">
          {/* Live Preview & Mode Tabs */}
          <div className="flex items-center gap-3.5 bg-[#8DE0E6] border-[3px] border-[#543847] rounded-xl p-3">
            <canvas
              ref={previewCanvasRef}
              width={96}
              height={96}
              aria-label="Live logo preview"
              className="w-20 h-20 sm:w-24 sm:h-24 shrink-0"
            />
            <div className="flex-1 grid grid-cols-3 gap-1.5">
              <button
                type="button"
                onClick={() => setMode('preset')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg border-2 text-xs font-bold cursor-pointer ${
                  draft.mode === 'preset'
                    ? 'bg-[#2C1E0F] text-white border-[#2C1E0F]'
                    : 'bg-[#FFFBEB] text-[#2C1E0F] border-[#543847]'
                }`}
              >
                <Sparkles className="w-4 h-4" />
                <span>Icon</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('monogram')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg border-2 text-xs font-bold cursor-pointer ${
                  draft.mode === 'monogram'
                    ? 'bg-[#2C1E0F] text-white border-[#2C1E0F]'
                    : 'bg-[#FFFBEB] text-[#2C1E0F] border-[#543847]'
                }`}
              >
                <Type className="w-4 h-4" />
                <span>Text</span>
              </button>
              <button
                type="button"
                onClick={() => setMode('upload')}
                className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-lg border-2 text-xs font-bold cursor-pointer ${
                  draft.mode === 'upload'
                    ? 'bg-[#2C1E0F] text-white border-[#2C1E0F]'
                    : 'bg-[#FFFBEB] text-[#2C1E0F] border-[#543847]'
                }`}
              >
                <Upload className="w-4 h-4" />
                <span>Upload</span>
              </button>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              aria-label="Upload custom logo image"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {uploadError && (
            <p className="text-xs font-bold text-[#DC2626]">{uploadError}</p>
          )}

          {/* Mode-Specific Controls */}
          {draft.mode === 'preset' && (
            <div>
              <div className="text-xs font-bold text-[#543847] mb-1.5">Logo Icon</div>
              <div className="grid grid-cols-4 gap-2">
                {PRESET_OPTIONS.map((opt) => {
                  const Icon = opt.icon;
                  const unlocked = isUnlocked(opt.rewardId);
                  const active = draft.preset === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={!unlocked}
                      aria-label={unlocked ? opt.label : `${opt.label} (Locked Daily Mission reward)`}
                      onClick={() => unlocked && setDraft((prev) => ({ ...prev, preset: opt.id }))}
                      className={`min-h-[46px] flex flex-col items-center justify-center gap-0.5 rounded-lg border-[2.5px] text-xs font-bold ${
                        !unlocked
                          ? 'bg-[#C8C183] border-[#9E9660] text-[#7A7348] opacity-75 cursor-not-allowed'
                          : active
                          ? 'bg-[#FFFBEB] border-[#2C1E0F] text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer'
                          : 'bg-[#F5F0C6] border-[#9E9660] text-[#543847] cursor-pointer'
                      }`}
                    >
                      {unlocked ? (
                        <Icon className="w-4 h-4" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {draft.mode === 'monogram' && (
            <div>
              <label
                htmlFor="logo-monogram-input"
                className="block text-xs font-bold text-[#543847] mb-1.5"
              >
                Logo Letters (up to 3 characters)
              </label>
              <input
                id="logo-monogram-input"
                type="text"
                maxLength={3}
                value={draft.monogram}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    monogram: e.target.value.toUpperCase().slice(0, 3),
                  }))
                }
                placeholder="AF"
                className="w-full min-h-[44px] px-3 bg-[#FFFBEB] border-[3px] border-[#543847] rounded-lg font-display font-extrabold text-lg text-[#2C1E0F] tracking-wider focus:outline-none focus:border-[#2C1E0F]"
              />
            </div>
          )}

          {draft.mode === 'upload' && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-[#F5F0C6] border-2 border-[#9E9660] rounded-lg p-3">
              <button
                type="button"
                onClick={() => setDraft((prev) => ({ ...prev, frameless: !prev.frameless }))}
                className={`min-h-[44px] px-3.5 rounded-lg border-[2.5px] text-xs font-bold cursor-pointer ${
                  draft.frameless
                    ? 'bg-[#2C1E0F] text-white border-[#2C1E0F]'
                    : 'bg-[#FFFBEB] text-[#2C1E0F] border-[#543847]'
                }`}
              >
                {draft.frameless ? 'Frameless: On' : 'Badge Frame: On'}
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] px-3.5 bg-[#FFFBEB] border-[2.5px] border-[#2C1E0F] rounded-lg text-xs font-bold text-[#2C1E0F] cursor-pointer whitespace-nowrap"
              >
                Choose Image
              </button>
            </div>
          )}

          {/* Frame Shape */}
          <div>
            <div className="text-xs font-bold text-[#543847] mb-1.5">Frame Shape</div>
            <div className="grid grid-cols-4 gap-1.5">
              {SHAPE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const unlocked = isUnlocked(opt.rewardId);
                const active = draft.shape === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!unlocked}
                    aria-label={unlocked ? opt.label : `${opt.label} (Locked Daily Mission reward)`}
                    onClick={() => unlocked && setDraft((prev) => ({ ...prev, shape: opt.id }))}
                    className={`min-h-[44px] flex items-center justify-center gap-1 rounded-lg border-[2.5px] text-xs font-bold ${
                      !unlocked
                        ? 'bg-[#C8C183] border-[#9E9660] text-[#7A7348] opacity-75 cursor-not-allowed'
                        : active
                        ? 'bg-[#FFFBEB] border-[#2C1E0F] text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer'
                        : 'bg-[#F5F0C6] border-[#9E9660] text-[#543847] cursor-pointer'
                    }`}
                  >
                    {unlocked ? <Icon className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Motion Trail */}
          <div>
            <div className="text-xs font-bold text-[#543847] mb-1.5">Motion Trail</div>
            <div className="grid grid-cols-5 gap-1.5">
              {TRAIL_OPTIONS.map((opt) => {
                const unlocked = isUnlocked(opt.rewardId);
                const active = draft.trail === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={!unlocked}
                    aria-label={unlocked ? opt.label : `${opt.label} (Locked Daily Mission reward)`}
                    onClick={() => unlocked && setDraft((prev) => ({ ...prev, trail: opt.id }))}
                    className={`min-h-[44px] flex items-center justify-center gap-1 px-1 rounded-lg border-[2.5px] text-[11px] sm:text-xs font-bold ${
                      !unlocked
                        ? 'bg-[#C8C183] border-[#9E9660] text-[#7A7348] opacity-75 cursor-not-allowed'
                        : active
                        ? 'bg-[#FFFBEB] border-[#2C1E0F] text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer'
                        : 'bg-[#F5F0C6] border-[#9E9660] text-[#543847] cursor-pointer'
                    }`}
                  >
                    {!unlocked && <Lock className="w-3 h-3 shrink-0" />}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Colors */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="text-xs font-bold text-[#543847] mb-1.5">Badge Color</div>
              <div className="grid grid-cols-4 gap-1.5">
                {BG_SWATCHES.map((s) => {
                  const unlocked = isUnlocked(s.rewardId);
                  return (
                    <button
                      key={s.color}
                      type="button"
                      disabled={!unlocked}
                      aria-label={
                        unlocked
                          ? `Badge color ${s.label}`
                          : `Badge color ${s.label} (Locked Daily Mission reward)`
                      }
                      onClick={() => unlocked && setDraft((prev) => ({ ...prev, bgColor: s.color }))}
                      className={`min-h-[42px] rounded-lg border-[3px] flex items-center justify-center ${
                        !unlocked
                          ? 'opacity-50 cursor-not-allowed border-[#543847]/40'
                          : draft.bgColor === s.color
                          ? 'border-[#2C1E0F] ring-2 ring-white scale-[1.03] cursor-pointer'
                          : 'border-[#543847]/60 cursor-pointer'
                      }`}
                      style={{ backgroundColor: s.color }}
                    >
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-white drop-shadow" />}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#543847] mb-1.5">Emblem Color</div>
              <div className="grid grid-cols-4 gap-1.5">
                {FG_SWATCHES.map((s) => {
                  const unlocked = isUnlocked(s.rewardId);
                  return (
                    <button
                      key={s.color}
                      type="button"
                      disabled={!unlocked}
                      aria-label={
                        unlocked
                          ? `Emblem color ${s.label}`
                          : `Emblem color ${s.label} (Locked Daily Mission reward)`
                      }
                      onClick={() => unlocked && setDraft((prev) => ({ ...prev, fgColor: s.color }))}
                      className={`min-h-[42px] rounded-lg border-[3px] flex items-center justify-center ${
                        !unlocked
                          ? 'opacity-50 cursor-not-allowed border-[#543847]/40'
                          : draft.fgColor === s.color
                          ? 'border-[#2C1E0F] ring-2 ring-[#2C1E0F]/40 scale-[1.03] cursor-pointer'
                          : 'border-[#543847]/60 cursor-pointer'
                      }`}
                      style={{ backgroundColor: s.color }}
                    >
                      {!unlocked && <Lock className="w-3.5 h-3.5 text-white drop-shadow" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Sticky Bottom Thumb-Zone Actions */}
        <div className="px-4 sm:px-5 py-3 border-t-[3px] border-[#C3BB76] bg-[#D4CD84] flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setDraft({ ...DEFAULT_LOGO_CONFIG })}
            className="min-h-[48px] px-4 bg-[#F8FAFC] hover:bg-white text-[#2C1E0F] font-display font-bold text-sm border-[3px] border-[#2C1E0F] rounded-lg shadow-[0_3px_0_#2C1E0F] cursor-pointer whitespace-nowrap"
          >
            Reset
          </button>
          <button
            type="button"
            onClick={() => onSave(draft)}
            className="flex-1 min-h-[48px] px-6 bg-[#73BF2E] hover:bg-[#82D139] text-white font-display font-extrabold text-base border-[3px] border-[#2C1E0F] rounded-lg shadow-[0_3px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
          >
            Save Logo
          </button>
        </div>
      </div>
    </div>
  );
}
