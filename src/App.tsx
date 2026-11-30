import { useCallback, useEffect, useRef, useState } from 'react';
import { GameHud } from './components/GameHud';
import { DailyMissionsModal } from './components/DailyMissionsModal';
import { LeaderboardModal } from './components/LeaderboardModal';
import { LevelSelectModal } from './components/LevelSelectModal';
import { LogoCustomizerModal } from './components/LogoCustomizerModal';
import { MobileGuideModal } from './components/MobileGuideModal';
import { StatusModal } from './components/StatusModal';
import { TitleOverlay } from './components/TitleOverlay';
import { soundEngine } from './game/audio';
import {
  getBestSubmittableScore,
  LeaderboardState,
  loadLeaderboard,
  resetLeaderboardState,
  saveLeaderboard,
  submitLeaderboardScore,
} from './game/leaderboard';
import {
  CosmeticRewardId,
  DailyMission,
  DailyMissionsState,
  evaluateRunForMissions,
  loadDailyMissions,
  saveDailyMissions,
} from './game/missions';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { usePWAInstall } from './hooks/usePWAInstall';
import {
  AppScreenState,
  createInitialSimState,
  LOGICAL_HEIGHT,
  PlayPhase,
  resizeSimViewport,
  SimulationState,
  stepBackgroundOnly,
  stepSimulation,
  triggerFlap,
} from './game/engine';
import { getLevelById, MedalTier } from './game/levels';
import { FlappyRenderer } from './game/renderer';
import {
  loadProgress,
  LogoConfig,
  PlayerProgress,
  recordRunProgress,
  saveProgress,
} from './game/storage';

interface RunSnapshot {
  outcome: 'defeat' | 'victory';
  levelId: number;
  score: number;
  bestScore: number;
  medal: MedalTier;
  clearTimeSec: number;
  newlyCompletedMissions: DailyMission[];
}

export default function App() {
  const initialProgress = loadProgress();
  const initialAutostart =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [progress, setProgress] = useState<PlayerProgress>(initialProgress);
  const [leaderboard, setLeaderboard] = useState<LeaderboardState>(() => loadLeaderboard());
  const [dailyMissions, setDailyMissions] = useState<DailyMissionsState>(() =>
    loadDailyMissions(initialProgress.unlockedCosmetics)
  );
  const [screenState, setScreenState] = useState<AppScreenState>(
    initialAutostart ? 'playing' : 'title'
  );
  // Default to Endless Sky (id: 0) — the unfinishable phone-first level
  const [selectedLevelId, setSelectedLevelId] = useState<number>(0);
  const [hudScore, setHudScore] = useState<number>(0);
  const [hudPhase, setHudPhase] = useState<PlayPhase>('ready');
  const [showLevelSelect, setShowLevelSelect] = useState<boolean>(false);
  const [showLogoCustomizer, setShowLogoCustomizer] = useState<boolean>(false);
  const [showMobileGuide, setShowMobileGuide] = useState<boolean>(false);
  const [showLeaderboard, setShowLeaderboard] = useState<boolean>(false);
  const [showDailyMissions, setShowDailyMissions] = useState<boolean>(false);
  const [runSnapshot, setRunSnapshot] = useState<RunSnapshot | null>(null);
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const isOnline = useOnlineStatus();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rendererRef = useRef<FlappyRenderer | null>(null);
  const simRef = useRef<SimulationState>(createInitialSimState(0, 390, 1));
  const attemptsByLevelRef = useRef<Record<number, number>>({});
  const screenStateRef = useRef<AppScreenState>(screenState);
  const modalOpenRef = useRef<boolean>(false);
  const needsRenderRef = useRef<boolean>(true);
  const progressRef = useRef<PlayerProgress>(progress);
  const dailyMissionsRef = useRef<DailyMissionsState>(dailyMissions);
  const selectedLevelRef = useRef<number>(selectedLevelId);
  const sizeRef = useRef<{ width: number; height: number; dpr: number }>({
    width: typeof window !== 'undefined' ? window.innerWidth : 390,
    height: typeof window !== 'undefined' ? window.innerHeight : 844,
    dpr: typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1,
  });

  useEffect(() => {
    screenStateRef.current = screenState;
    needsRenderRef.current = true;
    document.body.dataset.state = screenState;
  }, [screenState]);

  useEffect(() => {
    modalOpenRef.current =
      showLevelSelect ||
      showLogoCustomizer ||
      showMobileGuide ||
      showLeaderboard ||
      showDailyMissions;
    needsRenderRef.current = true;
  }, [showLevelSelect, showLogoCustomizer, showMobileGuide, showLeaderboard, showDailyMissions]);

  useEffect(() => {
    saveLeaderboard(leaderboard);
  }, [leaderboard]);

  useEffect(() => {
    dailyMissionsRef.current = dailyMissions;
    saveDailyMissions(dailyMissions);
  }, [dailyMissions]);

  useEffect(() => {
    progressRef.current = progress;
    needsRenderRef.current = true;
    soundEngine.setMuted(progress.muted);
    saveProgress(progress);
  }, [progress]);

  useEffect(() => {
    selectedLevelRef.current = selectedLevelId;
    document.body.dataset.level = String(selectedLevelId);
  }, [selectedLevelId]);

  useEffect(() => {
    document.body.dataset.score = String(hudScore);
    document.body.dataset.phase = hudPhase;
  }, [hudScore, hudPhase]);

  const computeLogicalWidth = useCallback(() => {
    const { width, height } = sizeRef.current;
    const scale = Math.max(0.2, height / LOGICAL_HEIGHT);
    return Math.max(280, width / scale);
  }, []);

  const startLevel = useCallback(
    (levelId: number, resetAttempts = false) => {
      const targetId = levelId === 0 ? 0 : Math.max(1, Math.min(10, levelId));
      const nextAttempt = resetAttempts ? 1 : (attemptsByLevelRef.current[targetId] ?? 0) + 1;
      attemptsByLevelRef.current[targetId] = nextAttempt;

      const logicalWidth = computeLogicalWidth();
      const seed = Date.now() ^ ((targetId + 11) * 7919) ^ (nextAttempt * 101);
      simRef.current = createInitialSimState(targetId, logicalWidth, nextAttempt, seed);
      rendererRef.current?.clearParticles();

      setSelectedLevelId(targetId);
      selectedLevelRef.current = targetId;
      setHudScore(0);
      setHudPhase('ready');
      setRunSnapshot(null);
      setShowLevelSelect(false);
      setShowLogoCustomizer(false);
      setScreenState('playing');
      screenStateRef.current = 'playing';
      needsRenderRef.current = true;
      document.body.dataset.state = 'playing';
    },
    [computeLogicalWidth]
  );

  const returnToTitle = useCallback(() => {
    const logicalWidth = computeLogicalWidth();
    const lvl = selectedLevelRef.current;
    simRef.current = createInitialSimState(lvl, logicalWidth, 1);
    rendererRef.current?.clearParticles();
    setHudScore(0);
    setHudPhase('ready');
    setRunSnapshot(null);
    setShowLevelSelect(false);
    setShowLogoCustomizer(false);
    setShowMobileGuide(false);
    setShowLeaderboard(false);
    setShowDailyMissions(false);
    setScreenState('title');
    screenStateRef.current = 'title';
    needsRenderRef.current = true;
    document.body.dataset.state = 'title';
  }, [computeLogicalWidth]);

  const toggleMute = useCallback(() => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  }, []);

  const handleSaveLogo = useCallback((logo: LogoConfig) => {
    setProgress((prev) => ({ ...prev, logo }));
    setShowLogoCustomizer(false);
  }, []);

  const handlePauseToggle = useCallback(() => {
    const curr = screenStateRef.current;
    if (curr === 'playing') {
      const sim = simRef.current;
      if (sim.phase === 'dying' || sim.phase === 'cleared') return;
      setScreenState('paused');
      screenStateRef.current = 'paused';
      document.body.dataset.state = 'paused';
    } else if (curr === 'paused') {
      setScreenState('playing');
      screenStateRef.current = 'playing';
      document.body.dataset.state = 'playing';
    }
  }, []);

  const performFlap = useCallback(() => {
    if (screenStateRef.current !== 'playing' || modalOpenRef.current) return;
    const sim = simRef.current;
    const prevPhase = sim.phase;
    if (triggerFlap(sim)) {
      soundEngine.playFlap();
      if (prevPhase !== sim.phase) {
        setHudPhase(sim.phase);
      }
    }
  }, []);

  // Mount canvas, ResizeObserver, and 60fps simulation loop once
  useEffect(() => {
    soundEngine.setMuted(progressRef.current.muted);
    const renderer = new FlappyRenderer();
    rendererRef.current = renderer;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const updateCanvasSize = () => {
      const w = Math.max(280, window.innerWidth);
      const h = Math.max(320, window.innerHeight);
      const rawDpr = window.devicePixelRatio || 1;
      const dpr = w * h > 900000 ? 1 : Math.min(rawDpr, 1.5);
      sizeRef.current = { width: w, height: h, dpr };
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;

      const logicalWidth = Math.max(280, w / (h / LOGICAL_HEIGHT));
      resizeSimViewport(simRef.current, logicalWidth);
      needsRenderRef.current = true;
    };

    updateCanvasSize();
    const ro = new ResizeObserver(updateCanvasSize);
    ro.observe(document.documentElement);

    resizeSimViewport(simRef.current, computeLogicalWidth());
    if (initialAutostart) {
      attemptsByLevelRef.current[simRef.current.level.id] = 1;
      document.body.dataset.state = 'playing';
    } else {
      document.body.dataset.state = 'title';
    }

    let rafId = 0;
    let lastTime = performance.now();

    const frame = (now: number) => {
      const rawDt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      const sim = simRef.current;
      const mode = screenStateRef.current;
      const logo = progressRef.current.logo;

      if (mode === 'title' && !modalOpenRef.current) {
        stepBackgroundOnly(sim, rawDt);
      } else if (mode === 'playing' && !modalOpenRef.current) {
        const prevScore = sim.score;
        const prevPhase = sim.phase;
        const { finishedNow } = stepSimulation(sim, rawDt);

        renderer.processEvents(sim, logo);
        renderer.stepParticles(rawDt);

        for (const ev of sim.events) {
          if (ev.type === 'score') soundEngine.playScore();
          else if (ev.type === 'hit') soundEngine.playHit();
          else if (ev.type === 'die') soundEngine.playDie();
          else if (ev.type === 'clear') soundEngine.playClear();
        }

        if (sim.score !== prevScore) {
          setHudScore(sim.score);
        }
        if (sim.phase !== prevPhase) {
          setHudPhase(sim.phase);
        }

        if (finishedNow && (sim.outcome === 'defeat' || sim.outcome === 'victory')) {
          const cleared = sim.outcome === 'victory';
          const levelId = sim.level.id;

          const missionEval = evaluateRunForMissions(dailyMissionsRef.current, {
            score: sim.score,
            levelId,
            cleared,
          });
          dailyMissionsRef.current = missionEval.nextState;
          setDailyMissions(missionEval.nextState);

          const newlyUnlockedIds = missionEval.newlyCompleted.map((m) => m.rewardId);
          const recorded = recordRunProgress(
            progressRef.current,
            levelId,
            sim.score,
            cleared,
            sim.earnedMedal
          );
          const mergedUnlocks = Array.from(
            new Set([...recorded.unlockedCosmetics, ...newlyUnlockedIds])
          );
          const updated: PlayerProgress = {
            ...recorded,
            unlockedCosmetics: mergedUnlocks,
          };

          progressRef.current = updated;
          setProgress(updated);

          if (cleared) {
            attemptsByLevelRef.current[levelId] = 0;
          }

          setRunSnapshot({
            outcome: sim.outcome,
            levelId,
            score: sim.score,
            bestScore:
              levelId === 0
                ? updated.bestEndlessScore
                : updated.bestScores[levelId] ?? sim.score,
            medal: sim.earnedMedal,
            clearTimeSec: sim.elapsedActive,
            newlyCompletedMissions: missionEval.newlyCompleted,
          });
          setScreenState('gameover');
          screenStateRef.current = 'gameover';
          document.body.dataset.state = 'gameover';
        }
      } else {
        renderer.stepParticles(rawDt * 0.25);
      }

      const { width, height, dpr } = sizeRef.current;
      const shouldDraw =
        needsRenderRef.current ||
        (!modalOpenRef.current && (mode === 'title' || mode === 'playing' || sim.flashAlpha > 0.01));
      if (shouldDraw) {
        needsRenderRef.current = false;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        renderer.render(ctx, sim, width, height, logo);
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, [computeLogicalWidth, initialAutostart]);

  // Unified keyboard & focus-loss handling
  useEffect(() => {
    const heldKeys = new Set<string>();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      heldKeys.add(e.code);

      if (modalOpenRef.current) {
        if (e.code === 'Escape') {
          e.preventDefault();
          setShowLevelSelect(false);
          setShowLogoCustomizer(false);
          setShowMobileGuide(false);
          setShowLeaderboard(false);
          setShowDailyMissions(false);
        }
        return;
      }

      if (e.code === 'KeyM') {
        e.preventDefault();
        toggleMute();
        return;
      }

      const mode = screenStateRef.current;

      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (mode === 'playing' || mode === 'paused') {
          e.preventDefault();
          handlePauseToggle();
        }
        return;
      }

      if (mode === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          startLevel(selectedLevelRef.current, true);
        }
        return;
      }

      if (mode === 'playing') {
        if (e.code === 'Space' || e.code === 'ArrowUp' || e.code === 'KeyW') {
          e.preventDefault();
          performFlap();
        }
        return;
      }

      if (mode === 'gameover') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          const snap = simRef.current;
          if (!snap.level.isEndless && snap.outcome === 'victory' && snap.level.id < 10) {
            startLevel(snap.level.id + 1, true);
          } else {
            startLevel(snap.level.id, false);
          }
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      heldKeys.delete(e.code);
    };

    const clearKeys = () => {
      heldKeys.clear();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', clearKeys);
    document.addEventListener('visibilitychange', clearKeys);

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', clearKeys);
      document.removeEventListener('visibilitychange', clearKeys);
    };
  }, [handlePauseToggle, performFlap, startLevel, toggleMute]);

  const activeLevel = getLevelById(selectedLevelId);
  const bestSubmittable = getBestSubmittableScore(progress);
  const activeRunLabel =
    runSnapshot && runSnapshot.score > 0
      ? runSnapshot.levelId === 0
        ? 'Endless Sky'
        : `Level ${runSnapshot.levelId}`
      : bestSubmittable.modeLabel;
  const submittableScore =
    runSnapshot && runSnapshot.score > bestSubmittable.score
      ? runSnapshot.score
      : bestSubmittable.score;
  const submittableModeLabel =
    runSnapshot && runSnapshot.score > bestSubmittable.score
      ? activeRunLabel
      : bestSubmittable.modeLabel;

  const handleSubmitLeaderboardScore = useCallback(
    (playerName: string) => {
      const result = submitLeaderboardScore(leaderboard, {
        playerName,
        score: submittableScore,
        modeLabel: submittableModeLabel,
        logo: progress.logo,
      });
      if (result.ok) {
        setLeaderboard(result.state);
      }
      return {
        ok: result.ok,
        error: result.error,
        rank: result.rank,
      };
    },
    [leaderboard, progress.logo, submittableModeLabel, submittableScore]
  );

  const handleEquipCosmeticReward = useCallback((rewardId: CosmeticRewardId) => {
    setProgress((prev) => {
      const nextLogo = { ...prev.logo };
      if (rewardId === 'trail:rainbow') nextLogo.trail = 'rainbow';
      else if (rewardId === 'trail:inferno') nextLogo.trail = 'inferno';
      else if (rewardId === 'preset:phantom') {
        nextLogo.mode = 'preset';
        nextLogo.preset = 'phantom';
      } else if (rewardId === 'shape:diamond') nextLogo.shape = 'diamond';
      else if (rewardId === 'color:cyber') nextLogo.bgColor = '#06B6D4';
      else if (rewardId === 'color:magenta') nextLogo.fgColor = '#EC4899';
      return {
        ...prev,
        logo: nextLogo,
      };
    });
  }, []);

  const completedMissionsCount = dailyMissions.missions.filter((m) => m.completed).length;

  return (
    <main className="relative w-screen h-screen overflow-hidden select-none">
      {/* Isolated Canvas Mount */}
      <div className="fixed inset-0 z-0">
        <canvas
          ref={canvasRef}
          data-testid="game-canvas"
          onPointerDown={(e) => {
            if (e.button !== 0 && e.pointerType === 'mouse') return;
            performFlap();
          }}
          className="block w-full h-full cursor-pointer touch-none"
        />
      </div>

      {/* Title Screen */}
      {screenState === 'title' && (
        <TitleOverlay
          selectedLevel={selectedLevelId}
          highestUnlocked={progress.highestUnlockedLevel}
          bestEndlessScore={progress.bestEndlessScore}
          completedMissionsCount={completedMissionsCount}
          totalMissionsCount={dailyMissions.missions.length}
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          onInstall={install}
          onOpenMobileGuide={() => setShowMobileGuide(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenMissions={() => setShowDailyMissions(true)}
          onStart={() => startLevel(selectedLevelId, true)}
          onOpenLevels={() => setShowLevelSelect(true)}
          onOpenLogoCustomizer={() => setShowLogoCustomizer(true)}
        />
      )}

      {/* Active Playing HUD */}
      {screenState === 'playing' && (
        <GameHud
          level={activeLevel}
          score={hudScore}
          bestEndlessScore={progress.bestEndlessScore}
          phase={hudPhase}
          muted={progress.muted}
          onToggleMute={toggleMute}
          onPause={handlePauseToggle}
        />
      )}

      {/* Paused Modal */}
      {screenState === 'paused' && (
        <StatusModal
          mode="paused"
          level={activeLevel}
          score={hudScore}
          bestScore={
            activeLevel.isEndless
              ? Math.max(hudScore, progress.bestEndlessScore)
              : progress.bestScores[activeLevel.id] ?? hudScore
          }
          medal={activeLevel.isEndless ? 'none' : progress.medals[activeLevel.id] ?? 'none'}
          clearTimeSec={simRef.current.elapsedActive}
          onResume={handlePauseToggle}
          onRetry={() => startLevel(activeLevel.id, false)}
          onOpenLevels={() => setShowLevelSelect(true)}
          onOpenLogoCustomizer={() => setShowLogoCustomizer(true)}
          onReturnTitle={returnToTitle}
        />
      )}

      {/* Victory / Game Over Modal */}
      {screenState === 'gameover' && runSnapshot && (
        <StatusModal
          mode={runSnapshot.outcome}
          level={getLevelById(runSnapshot.levelId)}
          score={runSnapshot.score}
          bestScore={runSnapshot.bestScore}
          medal={runSnapshot.medal}
          clearTimeSec={runSnapshot.clearTimeSec}
          newlyCompletedMissions={runSnapshot.newlyCompletedMissions}
          onRetry={() => startLevel(runSnapshot.levelId, runSnapshot.outcome === 'victory')}
          onNextLevel={
            runSnapshot.outcome === 'victory' && runSnapshot.levelId > 0 && runSnapshot.levelId < 10
              ? () => startLevel(runSnapshot.levelId + 1, true)
              : undefined
          }
          onOpenLevels={() => setShowLevelSelect(true)}
          onOpenLogoCustomizer={() => setShowLogoCustomizer(true)}
          onOpenLeaderboard={() => setShowLeaderboard(true)}
          onOpenMissions={() => setShowDailyMissions(true)}
          onReturnTitle={returnToTitle}
        />
      )}

      {/* Mode & 10-Level Selector Modal */}
      {showLevelSelect && (
        <LevelSelectModal
          currentLevel={selectedLevelId}
          highestUnlocked={progress.highestUnlockedLevel}
          bestScores={progress.bestScores}
          bestEndlessScore={progress.bestEndlessScore}
          medals={progress.medals}
          onSelectLevel={(lvlId) => startLevel(lvlId, true)}
          onClose={() => setShowLevelSelect(false)}
        />
      )}

      {/* Custom Logo Editor Modal */}
      {showLogoCustomizer && (
        <LogoCustomizerModal
          initialLogo={progress.logo}
          unlockedCosmetics={progress.unlockedCosmetics}
          onSave={handleSaveLogo}
          onClose={() => setShowLogoCustomizer(false)}
        />
      )}

      {/* Daily Missions Modal */}
      {showDailyMissions && (
        <DailyMissionsModal
          missionsState={dailyMissions}
          unlockedCosmetics={progress.unlockedCosmetics}
          currentLogo={progress.logo}
          onEquipReward={handleEquipCosmeticReward}
          onOpenLogoCustomizer={() => {
            setShowDailyMissions(false);
            setShowLogoCustomizer(true);
          }}
          onClose={() => setShowDailyMissions(false)}
        />
      )}

      {/* Mobile App & Play Store Guide Modal */}
      {showMobileGuide && (
        <MobileGuideModal
          isInstallable={isInstallable}
          isInstalled={isInstalled}
          isIOS={isIOS}
          onInstall={install}
          onClose={() => setShowMobileGuide(false)}
        />
      )}

      {/* Simulated Global Leaderboard Modal */}
      {showLeaderboard && (
        <LeaderboardModal
          entries={leaderboard.entries}
          savedHandle={leaderboard.playerHandle}
          submittableScore={submittableScore}
          submittableModeLabel={submittableModeLabel}
          onSubmitScore={handleSubmitLeaderboardScore}
          onResetBoard={() => setLeaderboard(resetLeaderboardState())}
          onClose={() => setShowLeaderboard(false)}
        />
      )}

      {/* Non-intrusive Offline Notice */}
      {!isOnline && (
        <div
          role="status"
          className="fixed top-[max(0.75rem,env(safe-area-inset-top))] left-4 z-50 px-3 py-1.5 bg-[#F59E0B] text-[#2C1E0F] font-display font-bold text-xs border-2 border-[#2C1E0F] rounded-lg shadow-[0_2px_0_#2C1E0F] pointer-events-none"
        >
          Offline Mode · Playable Offline
        </div>
      )}
    </main>
  );
}
