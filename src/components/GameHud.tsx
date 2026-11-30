import { Pause, Volume2, VolumeX } from 'lucide-react';
import { getEndlessTuning, LevelConfig } from '../game/levels';
import { PlayPhase } from '../game/engine';

interface GameHudProps {
  level: LevelConfig;
  score: number;
  bestEndlessScore: number;
  phase: PlayPhase;
  muted: boolean;
  onToggleMute: () => void;
  onPause: () => void;
}

export function GameHud({
  level,
  score,
  bestEndlessScore,
  phase,
  muted,
  onToggleMute,
  onPause,
}: GameHudProps) {
  const isEndless = Boolean(level.isEndless);
  const progressPct = isEndless
    ? 100
    : Math.min(100, Math.round((score / level.targetPipes) * 100));

  const speedMultiplier = isEndless
    ? (getEndlessTuning(score).scrollSpeed / level.scrollSpeed).toFixed(1)
    : null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none flex flex-col justify-between px-3.5 sm:px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))]">
      {/* Top Bar: Compact Level Meter (left) + Hero Score (center) + Utility Buttons (right) */}
      <div className="flex items-start justify-between gap-2 sm:gap-4 w-full">
        {/* Left: Compact Level & Goal Plaque */}
        <div className="bg-[#DED895]/95 border-[3px] border-[#543847] rounded-lg px-2.5 sm:px-3 py-1.5 shadow-[0_3px_0_#543847] min-w-[106px] sm:min-w-[184px] max-w-[144px] sm:max-w-[236px]">
          {isEndless ? (
            <>
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#543847]">
                <span className="truncate">ENDLESS</span>
                <span className="font-mono-tabular shrink-0" data-testid="hud-goal">
                  ∞
                </span>
              </div>
              <div className="mt-0.5 flex items-center justify-between gap-2 text-[11px] font-bold text-[#6E5338] font-mono-tabular">
                <span>Best {Math.max(score, bestEndlessScore)}</span>
                <span>{speedMultiplier}x</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 text-xs font-bold text-[#543847]">
                <span className="truncate hidden sm:inline">LV {level.id} · {level.name}</span>
                <span className="truncate sm:hidden">LV {level.id}</span>
                <span className="font-mono-tabular shrink-0" data-testid="hud-goal">
                  {Math.min(score, level.targetPipes)}/{level.targetPipes}
                </span>
              </div>
              <div className="mt-1 h-2 w-full bg-[#B9B070] border border-[#543847] rounded-sm overflow-hidden">
                <div
                  className="h-full bg-[#73BF2E] transition-[width] duration-150"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </>
          )}
        </div>

        {/* Center: Hero Arcade Score */}
        <div className="flex flex-col items-center">
          <div
            data-testid="hud-score"
            aria-label={`Score ${score}`}
            className="font-display font-extrabold text-5xl sm:text-6xl text-white arcade-stroke tabular-nums leading-none select-none"
          >
            {score}
          </div>
        </div>

        {/* Right: Utility Square Icon Buttons (>= 44px touch targets) */}
        <div className="flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            tabIndex={-1}
            aria-label={muted ? 'Unmute audio (M)' : 'Mute audio (M)'}
            title={muted ? 'Unmute (M)' : 'Mute (M)'}
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onToggleMute();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="w-11 h-11 flex items-center justify-center bg-[#DED895] hover:bg-[#EAE4A8] border-[3px] border-[#543847] rounded-lg text-[#543847] shadow-[0_3px_0_#543847] active:translate-y-0.5 cursor-pointer"
          >
            {muted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
          </button>

          <button
            type="button"
            tabIndex={-1}
            aria-label="Pause game (P)"
            title="Pause (P)"
            onClick={(e) => {
              e.stopPropagation();
              e.currentTarget.blur();
              onPause();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            className="w-11 h-11 flex items-center justify-center bg-[#DED895] hover:bg-[#EAE4A8] border-[3px] border-[#543847] rounded-lg text-[#543847] shadow-[0_3px_0_#543847] active:translate-y-0.5 cursor-pointer"
          >
            <Pause className="w-5 h-5 fill-current" />
          </button>
        </div>
      </div>

      {/* Ready Phase Guidance (non-blocking, clears immediately on first tap/flap) */}
      {phase === 'ready' && (
        <div className="flex flex-col items-center justify-center mb-16 sm:mb-20 select-none">
          <div className="font-display font-extrabold text-3xl sm:text-4xl text-[#73BF2E] arcade-stroke tracking-tight">
            {isEndless ? 'ENDLESS RUN!' : 'GET READY!'}
          </div>
          <div className="mt-3 bg-[#DED895] border-[3px] border-[#543847] rounded-lg px-4 py-1.5 text-xs sm:text-sm font-bold text-[#543847] shadow-[0_3px_0_#543847]">
            {isEndless ? 'No Finish Line · Tap Anywhere to Flap' : 'Tap Anywhere or Press Space to Flap'}
          </div>
        </div>
      )}

      <div />
    </div>
  );
}
