import { Infinity as InfinityIcon, Lock, X } from 'lucide-react';
import { ENDLESS_LEVEL, LEVELS, MedalTier } from '../game/levels';
import { MedalBadge } from './MedalBadge';

interface LevelSelectModalProps {
  currentLevel: number;
  highestUnlocked: number;
  bestScores: Record<number, number>;
  bestEndlessScore: number;
  medals: Record<number, MedalTier>;
  onSelectLevel: (levelId: number) => void;
  onClose: () => void;
}

export function LevelSelectModal({
  currentLevel,
  highestUnlocked,
  bestScores,
  bestEndlessScore,
  medals,
  onSelectLevel,
  onClose,
}: LevelSelectModalProps) {
  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center sm:p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Select Level"
    >
      <div className="w-full max-w-[680px] max-h-[90vh] flex flex-col bg-[#DED895] border-t-[4px] sm:border-[4px] border-[#543847] rounded-t-2xl sm:rounded-xl shadow-[0_8px_0_#543847] overflow-hidden pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b-[3px] border-[#C3BB76] bg-[#D4CD84]">
          <div>
            <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1E0F]">
              Select Mode & Level
            </h2>
            <p className="text-xs font-semibold text-[#543847]">
              Play the unfinishable Endless mode or clear 10 escalating stages
            </p>
          </div>
          <button
            type="button"
            aria-label="Close level selector"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#F8FAFC] hover:bg-white border-[3px] border-[#2C1E0F] rounded-lg text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-3">
          {/* Featured Unfinishable Endless Mode Card */}
          <button
            type="button"
            onClick={() => onSelectLevel(ENDLESS_LEVEL.id)}
            className={`w-full flex items-center justify-between gap-3 p-3.5 rounded-xl border-[3px] text-left transition-transform cursor-pointer ${
              currentLevel === 0
                ? 'bg-[#FFFBEB] border-[#2C1E0F] text-[#2C1E0F] shadow-[0_3px_0_#2C1E0F]'
                : 'bg-[#F5F0C6] border-[#543847] text-[#2C1E0F] shadow-[0_3px_0_#543847] hover:bg-[#FFFBEB]'
            }`}
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <InfinityIcon className="w-5 h-5 text-[#F97316] shrink-0" aria-hidden="true" />
                <span className="font-display font-extrabold text-base sm:text-lg">
                  Endless Sky (Unfinishable)
                </span>
              </div>
              <p className="text-xs font-medium text-[#543847] mt-0.5">
                {ENDLESS_LEVEL.subtitle}
              </p>
              <div className="flex items-center gap-2 mt-1.5 text-[11px] font-bold text-[#6E5338] font-mono-tabular">
                <span>No finish line</span>
                <span aria-hidden="true">·</span>
                <span>Best {bestEndlessScore} pipes</span>
              </div>
            </div>
            <div className="shrink-0 font-display font-extrabold text-sm px-3 py-1.5 bg-[#73BF2E] text-white border-2 border-[#2C1E0F] rounded-lg">
              Play ∞
            </div>
          </button>

          {/* 10 Progressive Levels Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {LEVELS.map((lvl) => {
              const locked = lvl.id > highestUnlocked;
              const isSelected = lvl.id === currentLevel;
              const best = bestScores[lvl.id] ?? 0;
              const medal = medals[lvl.id] ?? 'none';

              return (
                <button
                  key={lvl.id}
                  type="button"
                  disabled={locked}
                  onClick={() => onSelectLevel(lvl.id)}
                  className={`min-h-[76px] flex items-center justify-between gap-3 p-3.5 rounded-lg border-[3px] text-left transition-transform ${
                    locked
                      ? 'bg-[#C8C183] border-[#9E9660] text-[#7A7348] opacity-75 cursor-not-allowed'
                      : isSelected
                      ? 'bg-[#FFFBEB] border-[#2C1E0F] text-[#2C1E0F] shadow-[0_3px_0_#2C1E0F] hover:-translate-y-0.5 cursor-pointer'
                      : 'bg-[#F5F0C6] border-[#543847] text-[#2C1E0F] shadow-[0_3px_0_#543847] hover:bg-[#FFFBEB] hover:-translate-y-0.5 cursor-pointer'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display font-extrabold text-base">
                        {lvl.id}. {lvl.name}
                      </span>
                    </div>
                    <p className="text-xs font-medium text-[#543847] truncate mt-0.5">
                      {lvl.subtitle}
                    </p>
                    <div className="flex items-center gap-2 mt-1.5 text-[11px] font-bold text-[#6E5338] font-mono-tabular">
                      <span>{lvl.targetPipes} pipes</span>
                      <span aria-hidden="true">·</span>
                      <span>Best {best}/{lvl.targetPipes}</span>
                      {lvl.movingPipeChance > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Moving</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="shrink-0">
                    {locked ? (
                      <div className="w-11 h-11 flex items-center justify-center rounded-full bg-[#B5AE71] border-2 border-[#8E8752]">
                        <Lock className="w-5 h-5 text-[#6D663C]" aria-hidden="true" />
                      </div>
                    ) : (
                      <MedalBadge medal={medal} size={44} />
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
