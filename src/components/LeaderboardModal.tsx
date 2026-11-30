import { FormEvent, useState } from 'react';
import { Award, CheckCircle2, RotateCcw, Trophy, X } from 'lucide-react';
import { LeaderboardEntry } from '../game/leaderboard';

interface LeaderboardModalProps {
  entries: LeaderboardEntry[];
  savedHandle: string;
  submittableScore: number;
  submittableModeLabel: string;
  onSubmitScore: (playerName: string) => {
    ok: boolean;
    error?: string;
    rank?: number;
  };
  onResetBoard: () => void;
  onClose: () => void;
}

function getRankBadgeStyle(rank: number): string {
  if (rank === 1) return 'bg-[#FACC15] text-[#2C1E0F] border-[#2C1E0F]';
  if (rank === 2) return 'bg-[#E2E8F0] text-[#2C1E0F] border-[#2C1E0F]';
  if (rank === 3) return 'bg-[#FDBA74] text-[#2C1E0F] border-[#2C1E0F]';
  return 'bg-[#DED895] text-[#543847] border-[#9E9660]';
}

export function LeaderboardModal({
  entries,
  savedHandle,
  submittableScore,
  submittableModeLabel,
  onSubmitScore,
  onResetBoard,
  onClose,
}: LeaderboardModalProps) {
  const [playerName, setPlayerName] = useState<string>(savedHandle);
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [confirmReset, setConfirmReset] = useState<boolean>(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    const result = onSubmitScore(playerName);
    if (!result.ok) {
      setErrorMsg(result.error ?? 'Could not submit score.');
      return;
    }
    setConfirmReset(false);
    setSuccessMsg(
      result.rank
        ? `Score posted! You are ranked #${result.rank} on the leaderboard.`
        : 'Score posted to the leaderboard!'
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 flex items-end sm:items-center justify-center sm:p-4 bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-label="Global Leaderboard"
    >
      <div className="w-full max-w-[500px] max-h-[90vh] flex flex-col bg-[#DED895] border-t-[4px] sm:border-[4px] border-[#543847] rounded-t-2xl sm:rounded-xl shadow-[0_8px_0_#543847] overflow-hidden pb-[env(safe-area-inset-bottom)]">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-5 py-3 border-b-[3px] border-[#C3BB76] bg-[#D4CD84]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 flex items-center justify-center rounded-xl bg-[#FACC15] border-[3px] border-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] shrink-0">
              <Trophy className="w-5 h-5 text-[#2C1E0F]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display font-extrabold text-xl sm:text-2xl text-[#2C1E0F]">
                Global Leaderboard
              </h2>
              <p className="text-xs font-semibold text-[#543847]">
                Top flyers · Saved locally in this browser
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close leaderboard"
            onClick={onClose}
            className="min-w-[44px] min-h-[44px] flex items-center justify-center bg-[#F8FAFC] hover:bg-white border-[3px] border-[#2C1E0F] rounded-lg text-[#2C1E0F] shadow-[0_2px_0_#2C1E0F] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5 overflow-y-auto flex flex-col gap-3.5">
          {/* Submit High Score Form */}
          <form
            onSubmit={handleSubmit}
            className="bg-[#FFFBEB] border-[3px] border-[#543847] rounded-xl p-3.5 flex flex-col gap-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-extrabold text-sm text-[#2C1E0F] flex items-center gap-1.5">
                <Award className="w-4 h-4 text-[#EA580C]" aria-hidden="true" />
                <span>Submit High Score</span>
              </span>
              <span className="font-mono-tabular text-xs font-bold text-[#543847]">
                {submittableScore > 0
                  ? `Best: ${submittableScore} (${submittableModeLabel})`
                  : 'Best: 0 pipes'}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <label htmlFor="leaderboard-player-name" className="sr-only">
                  Player Name
                </label>
                <input
                  id="leaderboard-player-name"
                  type="text"
                  maxLength={16}
                  value={playerName}
                  onChange={(e) => {
                    setPlayerName(e.target.value);
                    if (errorMsg) setErrorMsg('');
                  }}
                  placeholder="Enter player name"
                  className="w-full min-h-[44px] px-3 bg-white border-[3px] border-[#543847] rounded-lg font-display font-bold text-sm text-[#2C1E0F] placeholder:text-[#9E9660] focus:outline-none focus:border-[#2C1E0F]"
                />
              </div>
              <button
                type="submit"
                className="min-h-[44px] px-4 bg-[#73BF2E] hover:bg-[#82D139] active:translate-y-0.5 text-white font-display font-extrabold text-sm border-[3px] border-[#2C1E0F] rounded-lg shadow-[0_3px_0_#2C1E0F] cursor-pointer whitespace-nowrap"
              >
                Submit Score
              </button>
            </div>

            {errorMsg && (
              <p role="alert" className="text-xs font-bold text-[#DC2626]">
                {errorMsg}
              </p>
            )}

            {successMsg && (
              <p
                role="status"
                className="text-xs font-bold text-[#15803D] flex items-center gap-1.5"
              >
                <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{successMsg}</span>
              </p>
            )}
          </form>

          {/* Ranked Entries List */}
          <div>
            <div className="flex items-center justify-between px-1 mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#543847]">
              <span>Rank &amp; Flyer</span>
              <span>Pipes</span>
            </div>
            <ol className="flex flex-col gap-2" aria-label="Leaderboard rankings">
              {entries.map((entry, idx) => {
                const rank = idx + 1;
                return (
                  <li
                    key={entry.id}
                    className={`flex items-center justify-between gap-3 px-3 py-2.5 rounded-xl border-[3px] ${
                      entry.isPlayer
                        ? 'bg-[#FFFBEB] border-[#2C1E0F] shadow-[0_3px_0_#2C1E0F]'
                        : 'bg-[#F5F0C6] border-[#9E9660]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-8 h-8 flex items-center justify-center rounded-lg border-2 font-display font-extrabold text-xs shrink-0 tabular-nums ${getRankBadgeStyle(
                          rank
                        )}`}
                      >
                        #{rank}
                      </span>

                      <span
                        aria-hidden="true"
                        className="w-7 h-7 rounded-full border-2 border-[#2C1E0F] flex items-center justify-center font-display font-extrabold text-[11px] shrink-0"
                        style={{
                          backgroundColor: entry.bgColor,
                          color: entry.fgColor,
                        }}
                      >
                        {entry.playerName.slice(0, 1).toUpperCase()}
                      </span>

                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="font-display font-extrabold text-sm text-[#2C1E0F] truncate">
                            {entry.playerName}
                          </span>
                          {entry.isPlayer && (
                            <span className="px-1.5 py-0.5 bg-[#2563EB] text-white font-display font-bold text-[10px] rounded border border-[#2C1E0F] shrink-0">
                              YOU
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-semibold text-[#6E5338] truncate">
                          {entry.modeLabel}
                        </div>
                      </div>
                    </div>

                    <div className="font-display font-extrabold text-lg text-[#2C1E0F] tabular-nums shrink-0">
                      {entry.score}
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 sm:px-5 py-3 border-t-[3px] border-[#C3BB76] bg-[#D4CD84] flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (!confirmReset) {
                setConfirmReset(true);
                return;
              }
              onResetBoard();
              setConfirmReset(false);
              setSuccessMsg('');
              setErrorMsg('');
            }}
            className="min-h-[46px] inline-flex items-center justify-center gap-1.5 px-3.5 bg-[#F8FAFC] hover:bg-white text-[#2C1E0F] font-display font-bold text-xs sm:text-sm border-[3px] border-[#2C1E0F] rounded-lg shadow-[0_3px_0_#2C1E0F] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span>{confirmReset ? 'Confirm Reset?' : 'Reset Board'}</span>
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
