import { Check, Gift, Sparkles, Target, X } from 'lucide-react';
import {
  COSMETIC_REWARDS,
  CosmeticRewardId,
  DailyMission,
  DailyMissionsState,
} from '../game/missions';
import { LogoConfig } from '../game/storage';

interface DailyMissionsModalProps {
  missionsState: DailyMissionsState;
  unlockedCosmetics: CosmeticRewardId[];
  currentLogo: LogoConfig;
  onEquipReward: (rewardId: CosmeticRewardId) => void;
  onOpenLogoCustomizer: () => void;
  onClose: () => void;
}

function isRewardEquipped(rewardId: CosmeticRewardId, logo: LogoConfig): boolean {
  switch (rewardId) {
    case 'trail:rainbow':
      return logo.trail === 'rainbow';
    case 'trail:inferno':
      return logo.trail === 'inferno';
    case 'preset:phantom':
      return logo.mode === 'preset' && logo.preset === 'phantom';
    case 'shape:diamond':
      return logo.shape === 'diamond';
    case 'color:cyber':
      return logo.bgColor === '#06B6D4';
    case 'color:magenta':
      return logo.fgColor === '#EC4899';
  }
}

export function DailyMissionsModal({
  missionsState,
  unlockedCosmetics,
  currentLogo,
  onEquipReward,
  onOpenLogoCustomizer,
  onClose,
}: DailyMissionsModalProps) {
  const completedCount = missionsState.missions.filter((m) => m.completed).length;
  const totalRewards = Object.keys(COSMETIC_REWARDS).length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center sm:p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Daily Missions"
    >
      <div className="w-full max-w-[500px] max-h-[90vh] flex flex-col bg-[#DED895] border-t-[4px] sm:border-[4px] border-[#543847] rounded-t-2xl sm:rounded-xl shadow-[0_8px_0_#543847] overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b-[3px] border-[#C3BB76] bg-[#D4CD84]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#73BF2E] border-[3px] border-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] shrink-0">
              <Target className="w-5 h-5 text-white" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1E0F]">
                Daily Missions
              </h2>
              <p className="text-xs font-semibold text-[#543847]">
                {completedCount}/{missionsState.missions.length} completed · Resets daily (
                {missionsState.dateKey})
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close daily missions"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#F8FAFC] hover:bg-white border-[3px] border-[#2C1E0F] rounded-lg text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mission Cards */}
        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-3">
          <div className="flex items-center justify-between px-3 py-2 bg-[#F5F0C6] border-2 border-[#9E9660] rounded-lg text-xs font-bold text-[#543847]">
            <span className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
              <span>Bonus Logo Cosmetics Unlocked</span>
            </span>
            <span className="font-mono-tabular text-[#2C1E0F]">
              {unlockedCosmetics.length} / {totalRewards}
            </span>
          </div>

          <ul className="flex flex-col gap-3" aria-label="Daily mission list">
            {missionsState.missions.map((mission: DailyMission) => {
              const reward = COSMETIC_REWARDS[mission.rewardId];
              const pct = Math.min(100, Math.round((mission.progress / mission.target) * 100));
              const equipped = isRewardEquipped(mission.rewardId, currentLogo);
              const unlocked = mission.completed || unlockedCosmetics.includes(mission.rewardId);

              return (
                <li
                  key={mission.id}
                  className={`rounded-xl border-[3px] p-3.5 flex flex-col gap-2.5 ${
                    mission.completed
                      ? 'bg-[#FFFBEB] border-[#2C1E0F] shadow-[0_3px_0_#2C1E0F]'
                      : 'bg-[#F5F0C6] border-[#543847]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display font-extrabold text-base text-[#2C1E0F]">
                          {mission.title}
                        </h3>
                        {mission.completed && (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 bg-[#73BF2E] text-white text-[10px] font-display font-bold rounded border border-[#2C1E0F]">
                            <Check className="w-3 h-3" aria-hidden="true" />
                            Done
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#543847] mt-0.5">
                        {mission.description}
                      </p>
                    </div>
                    <span className="font-mono-tabular text-xs font-bold text-[#2C1E0F] shrink-0">
                      {mission.progress}/{mission.target}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div
                    className="w-full h-3 bg-[#DED895] border-2 border-[#543847] rounded-md overflow-hidden"
                    role="progressbar"
                    aria-valuenow={mission.progress}
                    aria-valuemin={0}
                    aria-valuemax={mission.target}
                    aria-label={`${mission.title} progress`}
                  >
                    <div
                      className={`h-full transition-all ${
                        mission.completed ? 'bg-[#73BF2E]' : 'bg-[#F97316]'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Cosmetic Reward Row */}
                  <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#C3BB76]">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#3F2D1D]">
                      <Gift className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
                      <span>
                        Reward: {reward.label} ({reward.category})
                      </span>
                    </div>

                    {unlocked && (
                      <button
                        type="button"
                        disabled={equipped}
                        onClick={() => onEquipReward(mission.rewardId)}
                        className={`min-h-[36px] px-3 rounded-lg border-2 font-display font-bold text-xs whitespace-nowrap ${
                          equipped
                            ? 'bg-[#DED895] border-[#9E9660] text-[#543847] cursor-default'
                            : 'bg-[#73BF2E] hover:bg-[#82D139] border-[#2C1E0F] text-white shadow-[0_2px_0_#2C1E0F] cursor-pointer'
                        }`}
                      >
                        {equipped ? 'Equipped' : 'Equip'}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t-[3px] border-[#C3BB76] bg-[#D4CD84] flex items-center gap-2.5">
          <button
            type="button"
            onClick={onOpenLogoCustomizer}
            className="min-h-[46px] px-4 bg-[#FFFBEB] hover:bg-white text-[#2C1E0F] font-display font-bold text-xs sm:text-sm border-[3px] border-[#2C1E0F] rounded-lg shadow-[0_3px_0_#2C1E0F] cursor-pointer whitespace-nowrap"
          >
            Custom Logo
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[46px] px-5 bg-[#73BF2E] hover:bg-[#82D139] text-white font-display font-extrabold text-base border-[3px] border-[#2C1E0F] rounded-lg shadow-[0_3px_0_#2C1E0F] cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
