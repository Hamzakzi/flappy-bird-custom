import { Grid3X3, HelpCircle, Infinity as InfinityIcon, Palette, Play, Target, Trophy } from 'lucide-react';
import { getLevelById } from '../game/levels';
import { PWAInstallButton } from './PWAInstallButton';

interface TitleOverlayProps {
  selectedLevel: number;
  highestUnlocked: number;
  bestEndlessScore: number;
  completedMissionsCount: number;
  totalMissionsCount: number;
  isInstallable: boolean;
  isInstalled: boolean;
  isIOS: boolean;
  onInstall: () => Promise<boolean>;
  onOpenMobileGuide: () => void;
  onOpenLeaderboard: () => void;
  onOpenMissions: () => void;
  onStart: () => void;
  onOpenLevels: () => void;
  onOpenLogoCustomizer: () => void;
}

export function TitleOverlay({
  selectedLevel,
  highestUnlocked,
  bestEndlessScore,
  completedMissionsCount,
  totalMissionsCount,
  isInstallable,
  isInstalled,
  isIOS,
  onInstall,
  onOpenMobileGuide,
  onOpenLeaderboard,
  onOpenMissions,
  onStart,
  onOpenLevels,
  onOpenLogoCustomizer,
}: TitleOverlayProps) {
  const level = getLevelById(selectedLevel);
  const isEndless = Boolean(level.isEndless);

  return (
    <div
      className="fixed inset-0 z-20 flex flex-col items-center justify-between px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] pointer-events-none"
      role="dialog"
      aria-label="Angry Flappy Title Screen"
    >
      {/* Top App / Mobile Setup Bar + Title Lockup */}
      <div className="w-full max-w-[460px] flex flex-col items-center select-none">
        <div className="w-full flex items-center justify-end gap-2 pointer-events-auto">
          <PWAInstallButton
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            isIOS={isIOS}
            onInstall={onInstall}
            onOpenMobileGuide={onOpenMobileGuide}
          />
          {(isInstallable || isInstalled) && (
            <button
              type="button"
              aria-label="How to play on mobile"
              onClick={(e) => {
                e.currentTarget.blur();
                onOpenMobileGuide();
              }}
              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center bg-[#FFFBEB] hover:bg-white active:translate-y-0.5 text-[#2C1E0F] border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] cursor-pointer"
            >
              <HelpCircle className="w-5 h-5" aria-hidden="true" />
            </button>
          )}
        </div>

        <svg
          viewBox="0 0 470 118"
          className="w-[292px] sm:w-[440px] h-auto mt-1 drop-shadow-[0_6px_0_rgba(44,30,15,0.85)]"
          aria-label="Angry Flappy"
          role="img"
        >
          {/* Angry Flappy crest emblem left */}
          <g transform="translate(38 52)">
            <circle cx="0" cy="0" r="23" fill="#2563EB" stroke="#2C1E0F" strokeWidth="4" />
            <path
              d="M-5 -14 L-9 -21 L0 -17 L4 -23 L7 -14 Z"
              fill="#EF4444"
              stroke="#2C1E0F"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
            <circle cx="0" cy="2" r="15" fill="#FACC15" stroke="#2C1E0F" strokeWidth="3" />
            <circle cx="5" cy="-2" r="5" fill="#FFFFFF" stroke="#2C1E0F" strokeWidth="2.2" />
            <circle cx="6.5" cy="-1.5" r="2" fill="#1E1B18" />
            <path d="M-2 -8.5 L12 -4.5 L10 -1 L-3 -4.5 Z" fill="#2C1E0F" />
            <path
              d="M7 2.5 L17 4.5 L7 8 Z"
              fill="#F97316"
              stroke="#2C1E0F"
              strokeWidth="2.2"
              strokeLinejoin="round"
            />
          </g>

          {/* Main Display Lockup */}
          <text
            x="252"
            y="70"
            textAnchor="middle"
            fontFamily="Bricolage Grotesque, system-ui, sans-serif"
            fontWeight="800"
            fontSize="54"
            letterSpacing="-1"
            fill="#FFFFFF"
            stroke="#2C1E0F"
            strokeWidth="10"
            paintOrder="stroke fill"
          >
            ANGRY FLAPPY
          </text>

          {/* Sub-plaque */}
          <rect
            x="96"
            y="84"
            width="312"
            height="28"
            rx="6"
            fill="#F97316"
            stroke="#2C1E0F"
            strokeWidth="3.5"
          />
          <text
            x="252"
            y="103"
            textAnchor="middle"
            fontFamily="Plus Jakarta Sans, system-ui, sans-serif"
            fontWeight="700"
            fontSize="13.5"
            letterSpacing="1.3"
            fill="#FFFFFF"
          >
            ENDLESS &amp; 10-LEVEL ARCADE
          </text>
        </svg>
      </div>

      {/* Center spacer kept clear so the live bobbing Angry Flappy logo remains focal */}
      <div className="flex-1" />

      {/* Bottom Thumb-Zone Action Cluster */}
      <div className="w-full max-w-[380px] flex flex-col items-center gap-2.5 pointer-events-auto">
        <div className="w-full text-center text-xs sm:text-sm font-bold text-[#2C1E0F] bg-[#DED895] border-[3px] border-[#543847] rounded-lg px-3.5 py-1.5 shadow-[0_3px_0_#543847] flex items-center justify-center gap-1.5">
          {isEndless ? (
            <>
              <InfinityIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Endless Sky · Unfinishable · Best {bestEndlessScore}</span>
            </>
          ) : (
            <span>
              Level {level.id} of 10 · {level.name} · {level.targetPipes} Pipes
            </span>
          )}
        </div>

        <button
          type="button"
          data-start="true"
          onClick={(e) => {
            e.currentTarget.blur();
            onStart();
          }}
          className="w-full min-h-[52px] inline-flex items-center justify-center gap-2.5 px-6 py-3 bg-[#73BF2E] hover:bg-[#82D139] active:translate-y-0.5 text-white font-display font-extrabold text-xl tracking-tight border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_4px_0_#2C1E0F] transition-transform cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-white"
        >
          <Play className="w-5 h-5 fill-current" aria-hidden="true" />
          <span>{isEndless ? 'Play Endless Mode' : `Play Level ${level.id}`}</span>
        </button>

        <div className="w-full grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenLogoCustomizer();
            }}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#FFFBEB] hover:bg-white active:translate-y-0.5 text-[#2C1E0F] font-display font-bold text-sm sm:text-base border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] transition-transform cursor-pointer whitespace-nowrap"
          >
            <Palette className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Custom Logo</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenLevels();
            }}
            className="min-h-[46px] inline-flex items-center justify-center gap-2 px-3 py-2.5 bg-[#F8FAFC] hover:bg-white active:translate-y-0.5 text-[#2C1E0F] font-display font-bold text-sm sm:text-base border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] transition-transform cursor-pointer whitespace-nowrap"
          >
            <Grid3X3 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Levels ({highestUnlocked}/10)</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenMissions();
            }}
            className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#FFEDD5] hover:bg-[#FFF7ED] active:translate-y-0.5 text-[#2C1E0F] font-display font-bold text-sm sm:text-base border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] transition-transform cursor-pointer whitespace-nowrap"
          >
            <Target className="w-4 h-4 text-[#EA580C] shrink-0" aria-hidden="true" />
            <span>
              Missions ({completedMissionsCount}/{totalMissionsCount})
            </span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.currentTarget.blur();
              onOpenLeaderboard();
            }}
            className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3 py-2.5 bg-[#FACC15] hover:bg-[#FDE047] active:translate-y-0.5 text-[#2C1E0F] font-display font-extrabold text-sm sm:text-base border-[3px] border-[#2C1E0F] rounded-xl shadow-[0_3px_0_#2C1E0F] transition-transform cursor-pointer whitespace-nowrap"
          >
            <Trophy className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Leaderboard</span>
          </button>
        </div>

        <p className="text-xs font-semibold text-[#2C1E0F] tracking-wide text-center whitespace-nowrap">
          Tap Screen or Space to Flap · P Pause · M Mute
        </p>
      </div>
    </div>
  );
}
