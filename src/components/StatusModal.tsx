import { ArrowRight, Gift, Grid3X3, Home, Palette, Play, RotateCcw, Trophy } from 'lucide-react';
import { LevelConfig, MedalTier } from '../game/levels';
import { COSMETIC_REWARDS, DailyMission } from '../game/missions';
import { MedalBadge } from './MedalBadge';

interface StatusModalProps {
  mode: 'paused' | 'defeat' | 'victory';
  level: LevelConfig;
  score: number;
  bestScore: number;
  medal: MedalTier;
  clearTimeSec: number;
  newlyCompletedMissions?: DailyMission[];
  onResume?: () => void;
  onRetry: () => void;
  onNextLevel?: () => void;
  onOpenLevels: () => void;
  onOpenLogoCustomizer: () => void;
  onOpenLeaderboard?: () => void;
  onOpenMissions?: () => void;
  onReturnTitle: () => void;
}

export function StatusModal({
  mode,
  level,
  score,
  bestScore,
  medal,
  clearTimeSec,
  newlyCompletedMissions,
  onResume,
  onRetry,
  onNextLevel,
  onOpenLevels,
  onOpenLogoCustomizer,
  onOpenLeaderboard,
  onOpenMissions,
  onReturnTitle,
}: StatusModalProps) {
  const isEndless = Boolean(level.isEndless);
  const isFinalLevel = !isEndless && level.id >= 10;

  const heading =
    mode === 'paused'
      ? 'PAUSED'
      : mode === 'victory'
      ? isFinalLevel
        ? 'CHAMPION!'
        : 'LEVEL CLEAR!'
      : 'GAME OVER';

  const headingColor =
    mode === 'victory'
      ? 'text-[#73BF2E]'
      : mode === 'defeat'
      ? 'text-[#F97316]'
      : 'text-white';

  return (
    <div
      className="fixed inset-0 z-30 flex items-center justify-center px-4 pb-[env(safe-area-inset-bottom)] bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label={heading}
    >
      <div className="w-full max-w-[380px] flex flex-col items-center">
        <h2
          className={`font-display font-extrabold text-4xl sm:text-5xl tracking-tight mb-4 arcade-stroke ${headingColor}`}
        >
          {heading}
        </h2>

        {/* Classic Parchment / Wood Scoreboard Plaque */}
        <div className="w-full bg-[#DED895] border-[4px] border-[#543847] rounded-xl p-5 shadow-[0_6px_0_#543847]">
          <div className="flex items-center justify-between gap-2 pb-3 mb-4 border-b-2 border-[#C3BB76]">
            <span className="font-display font-bold text-base text-[#543847]">
              {isEndless ? 'Endless Sky' : `Level ${level.id} · ${level.name}`}
            </span>
            <span className="font-mono-tabular text-xs font-bold text-[#7A6248]">
              {isEndless ? 'Goal ∞' : `Goal ${level.targetPipes}`}
            </span>
          </div>

          <div className="flex items-center justify-between gap-4">
            {/* Medal Socket */}
            <div className="flex flex-col items-center gap-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#B65D2E]">
                Medal
              </span>
              <MedalBadge medal={mode === 'victory' ? medal : 'none'} size={58} />
            </div>

            {/* Tabular Stat Readouts */}
            <div className="flex-1 grid grid-cols-2 gap-3 text-right">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B65D2E]">
                  Score
                </div>
                <div className="font-display font-extrabold text-3xl text-[#2C1E0F] tabular-nums">
                  {score}
                </div>
              </div>

              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#B65D2E]">
                  Best
                </div>
                <div className="font-display font-extrabold text-3xl text-[#2C1E0F] tabular-nums">
                  {bestScore}
                </div>
              </div>

              {mode === 'victory' ? (
                <div className="col-span-2 pt-1 border-t border-[#C3BB76] flex items-center justify-between text-xs font-bold text-[#543847]">
                  <span>Clear Time</span>
                  <span className="font-mono-tabular">{clearTimeSec.toFixed(1)}s</span>
                </div>
              ) : (
                <div className="col-span-2 pt-1 border-t border-[#C3BB76] flex items-center justify-between text-xs font-bold text-[#543847]">
                  <span>Pipes Cleared</span>
                  <span className="font-mono-tabular">
                    {isEndless ? `${score} / ∞` : `${score} / ${level.targetPipes}`}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Daily Mission Unlock Banner */}
        {newlyCompletedMissions && newlyCompletedMissions.length > 0 && (
          <div className="w-full mt-3 bg-[#FFFBEB] border-[3px] border-[#2C1E0F] rounded-xl px-3.5 py-2.5 shadow-[0_3px_0_#2C1E0F] flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 min-w-0">
              <Gift className="w-5 h-5 text-[#EA580C] shrink-0" aria-hidden="true" />
              <div className="min-w-0">
                <div className="font-display font-extrabold text-xs text-[#15803D]">
                  Daily Mission Complete!
                </div>
                <div className="text-xs font-bold text-[#2C1E0F] truncate">
                  Unlocked:{' '}
                  {newlyCompletedMissions
                    .map((m) => COSMETIC_REWARDS[m.rewardId].label)
                    .join(', ')}
                </div>
              </div>
            </div>
            {onOpenMissions && (
              <button
                type="button"
                onClick={onOpenMissions}
                className="min-h-[36px] px-2.5 bg-[#73BF2E] hover:bg-[#82D139] text-white font-display font-bold text-xs border-2 border-[#2C1E0F] rounded-lg shrink-0 cursor-pointer"
              >
                Equip
              </button>
            )}
          </div>
        )}

        {/* Thumb-Zone Action Buttons */}
        <div className="w-full flex flex-col gap-2.5 mt-5">
          {mode === 'paused' && onResume && (
            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onResume();
              }}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#73BF2E] hover:bg-[#82D139] text-white font-display font-extrabold text-lg border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_4px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Play className="w-5 h-5 fill-current" aria-hidden="true" />
              <span>Resume</span>
            </button>
          )}

          {mode === 'victory' && !isFinalLevel && onNextLevel && (
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onNextLevel();
              }}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#73BF2E] hover:bg-[#82D139] text-white font-display font-extrabold text-lg border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_4px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <span>Next Level (Level {level.id + 1})</span>
              <ArrowRight className="w-5 h-5" aria-hidden="true" />
            </button>
          )}

          {(mode === 'defeat' || (mode === 'victory' && isFinalLevel)) && (
            <button
              type="button"
              data-start="true"
              onClick={(e) => {
                e.currentTarget.blur();
                onRetry();
              }}
              className="w-full min-h-[50px] inline-flex items-center justify-center gap-2 px-6 py-3 bg-[#F97316] hover:bg-[#FB842D] text-white font-display font-extrabold text-lg border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_4px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-5 h-5" aria-hidden="true" />
              <span>{mode === 'victory' ? 'Play Level 10 Again' : 'Try Again'}</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            {mode !== 'defeat' && !(mode === 'victory' && isFinalLevel) && (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onRetry();
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#F8FAFC] hover:bg-white text-[#2C1E0F] font-display font-bold text-sm border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
                <span>Restart</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenLogoCustomizer();
              }}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#FFFBEB] hover:bg-white text-[#2C1E0F] font-display font-bold text-sm border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Palette className="w-4 h-4" aria-hidden="true" />
              <span>Logo</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenLevels();
              }}
              className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#F8FAFC] hover:bg-white text-[#2C1E0F] font-display font-bold text-sm border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap"
            >
              <Grid3X3 className="w-4 h-4" aria-hidden="true" />
              <span>Levels</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.currentTarget.blur();
                onReturnTitle();
              }}
              className={`min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#F8FAFC] hover:bg-white text-[#2C1E0F] font-display font-bold text-sm border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap ${
                mode !== 'defeat' && !(mode === 'victory' && isFinalLevel) && !onOpenLeaderboard
                  ? 'col-span-2'
                  : ''
              }`}
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Title</span>
            </button>

            {onOpenLeaderboard && mode !== 'paused' && (
              <button
                type="button"
                onClick={(e) => {
                  e.currentTarget.blur();
                  onOpenLeaderboard();
                }}
                className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-[#FACC15] hover:bg-[#FDE047] text-[#2C1E0F] font-display font-extrabold text-sm border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] active:translate-y-0.5 cursor-pointer whitespace-nowrap col-span-2"
              >
                <Trophy className="w-4 h-4" aria-hidden="true" />
                <span>{score > 0 ? 'Submit to Leaderboard' : 'Global Leaderboard'}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
