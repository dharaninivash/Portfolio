import React, { useEffect, useRef, useState } from 'react';
import { Lightbulb, Award, X } from 'lucide-react';
import {
  destroyPhaserGame,
  launchStageById,
  mountPhaserGame,
  setGameKeyboardEnabled,
  startScene,
} from '../game/phaserGame';
import { audioManager } from '../game/systems/AudioManager';
import { dialogueManager } from '../game/systems/DialogueManager';
import {
  gameEvents,
  type AchievementToast,
  type BossHudState,
  type DialoguePayload,
  type GameScreen,
  type HudSnapshot,
  type InteractPrompt,
  type MiniGamePayload,
  type StageCompletePayload,
} from '../game/systems/EventBus';
import { saveManager, type SaveDataV1 } from '../game/systems/SaveManager';
import { MainMenu } from '../components/MainMenu/MainMenu';
import { GameHUD } from '../components/GameHUD/GameHUD';
import { DialogueBox } from '../components/Dialogue/DialogueBox';
import { PauseMenu } from '../components/PauseMenu/PauseMenu';
import { StageCompleteModal } from '../components/StageComplete/StageCompleteModal';
import { WorldMapModal } from '../components/WorldMap/WorldMapModal';
import { SettingsModal } from '../components/Settings/SettingsModal';
import { InstructionsModal } from '../components/Instructions/InstructionsModal';
import { CreditsModal } from '../components/Credits/CreditsModal';
import { MobileControls } from '../components/MobileControls/MobileControls';
import { MiniGameModal } from '../components/MiniGames/MiniGameModal';
import { PortfolioModal, type PortfolioSection } from '../components/Portfolio/PortfolioModal';

const DEFAULT_HUD: HudSnapshot = {
  worldId: 1,
  worldName: 'Origin Village',
  stageCode: '1-1',
  stageName: 'The Beginning',
  coins: 0,
  knowledgeCoins: 0,
  totalKnowledgeCoins: 3,
  xp: 0,
  health: 3,
  maxHealth: 5,
  shieldActive: false,
  speedBoostActive: false,
  doubleJumpActive: false,
  activeQuestTitle: 'Greet Guide Aria',
  activeQuestProgress: 'Active',
  progressPct: 0,
  checkpointReached: false,
  secretFound: false,
  enemiesDefeated: 0,
};

type ActiveOverlay = 'none' | 'world-map' | 'settings' | 'instructions' | 'credits' | 'portfolio';

export const App: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [screen, setScreen] = useState<GameScreen>('menu');
  const [currentStageId, setCurrentStageId] = useState<string>('w1');
  const [save, setSave] = useState<SaveDataV1>(() => saveManager.getSnapshot());
  const [sessionElapsedMs, setSessionElapsedMs] = useState(0);
  const runStartRef = useRef<number | null>(null);
  const [hud, setHud] = useState<HudSnapshot>(DEFAULT_HUD);
  const [bossHud, setBossHud] = useState<BossHudState | null>(null);
  const [prompt, setPrompt] = useState<InteractPrompt>({ visible: false, label: '', keyHint: 'E' });
  const [hint, setHint] = useState<{ visible: boolean; text: string }>({ visible: false, text: '' });
  const [dialogue, setDialogue] = useState<DialoguePayload | null>(null);
  const [miniGame, setMiniGame] = useState<MiniGamePayload | null>(null);
  const [paused, setPaused] = useState(false);
  const [stageComplete, setStageComplete] = useState<StageCompletePayload | null>(null);
  const [overlay, setOverlay] = useState<ActiveOverlay>('none');
  const [portfolioSection, setPortfolioSection] = useState<PortfolioSection>('home');
  const [toast, setToast] = useState<AchievementToast | null>(null);
  const [isTouchDevice, setIsTouchDevice] = useState(false);

  useEffect(() => {
    setIsTouchDevice(window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);
  }, []);

  const focusCanvas = () => {
    const canvas = mountRef.current?.querySelector('canvas');
    if (canvas) {
      canvas.setAttribute('tabindex', '0');
      canvas.focus({ preventScroll: true });
    }
  };

  useEffect(() => {
    const unsubSave = saveManager.subscribe((next) => setSave(next));
    const offs = [
      gameEvents.on('scene:started', ({ screen: nextScreen, stageId }) => {
        setScreen(nextScreen);
        if (stageId) setCurrentStageId(stageId);
        setPaused(false);
        setStageComplete(null);
        setMiniGame(null);
        if (nextScreen === 'menu') setBossHud(null);
      }),
      gameEvents.on('hud:update', (snap) => setHud(snap)),
      gameEvents.on('boss:hud', (bh) => setBossHud(bh.visible ? bh : null)),
      gameEvents.on('interact:prompt', (p) => setPrompt(p)),
      gameEvents.on('hint:show', (h) => setHint(h)),
      gameEvents.on('dialogue:open', (d) => setDialogue(d)),
      gameEvents.on('minigame:open', (mg) => {
        if (mg.kind === 'developer-reveal' && runStartRef.current !== null) {
          saveManager.recordSpeedrunTime(Date.now() - runStartRef.current);
        }
        setMiniGame(mg);
        gameEvents.emit('pause:toggle', true);
      }),
      gameEvents.on('stage:transition', (nextId) => {
        setCurrentStageId(nextId);
        launchStageById(nextId);
      }),
      gameEvents.on('pause:toggle', (p) => setPaused(p)),
      gameEvents.on('stage:complete', (s) => setStageComplete(s)),
      gameEvents.on('achievement:unlocked', (t) => {
        setToast(t);
        window.setTimeout(() => {
          setToast((cur) => (cur?.id === t.id ? null : cur));
        }, 3800);
      }),
    ];

    if (mountRef.current) {
      mountPhaserGame(mountRef.current);
    }

    return () => {
      unsubSave();
      offs.forEach((off) => off());
      audioManager.stopMusic();
      destroyPhaserGame();
    };
  }, []);

  // Release Phaser keyboard capture whenever any overlay, dialogue, mini-game, or menu is active
  // so typing A/W/D/E/X/K/Space in React inputs (like the Contact form) works 100% natively!
  useEffect(() => {
    const activePlay =
      screen === 'playing' &&
      !paused &&
      overlay === 'none' &&
      !dialogue &&
      !miniGame &&
      !stageComplete;
    setGameKeyboardEnabled(activePlay);
  }, [screen, paused, overlay, dialogue, miniGame, stageComplete]);

  // Global Escape handler so Pause & Modals respond reliably regardless of canvas focus
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (miniGame) {
        setMiniGame(null);
        gameEvents.emit('pause:toggle', false);
        window.setTimeout(focusCanvas, 20);
        return;
      }
      if (overlay !== 'none') {
        setOverlay('none');
        return;
      }
      if (dialogue) return;
      if (screen === 'playing' && !stageComplete) {
        e.preventDefault();
        gameEvents.emit('pause:toggle', !paused);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [miniGame, overlay, dialogue, screen, stageComplete, paused]);

  const handleToggleMute = () => {
    audioManager.unlock();
    saveManager.updateAudio({ muted: !save.audio.muted });
    audioManager.applyVolumes();
  };

  const handlePlayStage = (stageId: string) => {
    audioManager.unlock();
    setOverlay('none');
    setStageComplete(null);
    setDialogue(null);
    setMiniGame(null);
    setBossHud(null);
    setCurrentStageId(stageId);
    launchStageById(stageId);
    window.setTimeout(focusCanvas, 40);
  };

  // Speedrun timer loop during active play (clean interval without resetting every tick)
  useEffect(() => {
    if (screen !== 'playing' || paused || !save.gameplay.showTimer) return;
    if (runStartRef.current === null) runStartRef.current = Date.now();
    const id = window.setInterval(() => {
      if (runStartRef.current !== null) setSessionElapsedMs(Date.now() - runStartRef.current);
    }, 250);
    return () => window.clearInterval(id);
  }, [screen, paused, save.gameplay.showTimer]);

  const handleStartNewGame = () => {
    audioManager.unlock();
    saveManager.startNewGame();
    runStartRef.current = Date.now();
    setSessionElapsedMs(0);
    handlePlayStage('w1');
  };

  const handleContinueGame = () => {
    audioManager.unlock();
    if (screen === 'playing' && paused && !miniGame && !stageComplete) {
      setOverlay('none');
      gameEvents.emit('pause:toggle', false);
      window.setTimeout(focusCanvas, 20);
      return;
    }
    handlePlayStage(save.currentStageId || '1-1');
  };

  const handleOpenPortfolio = (sec: string = 'home') => {
    if (screen === 'playing' && !paused) {
      gameEvents.emit('pause:toggle', true);
    }
    setMiniGame(null);
    setPortfolioSection(sec as PortfolioSection);
    setOverlay('portfolio');
  };

  const handleDialogueClose = (action?: DialoguePayload['onCompleteAction']) => {
    setDialogue(null);
    dialogueManager.notifyClosed();
    if (action === 'open-about-modal') {
      handleOpenPortfolio('about');
    } else if (action === 'open-projects') {
      handleOpenPortfolio('projects');
    } else {
      window.setTimeout(focusCanvas, 20);
    }
  };

  const handleMiniGameClose = () => {
    setMiniGame(null);
    gameEvents.emit('pause:toggle', false);
    window.setTimeout(focusCanvas, 20);
  };

  const handleReturnToMenu = () => {
    setOverlay('none');
    setPaused(false);
    setMiniGame(null);
    setBossHud(null);
    setStageComplete(null);
    setDialogue(null);
    dialogueManager.notifyClosed();
    startScene('MenuScene');
  };

  const showTouch =
    screen === 'playing' &&
    !paused &&
    !dialogue &&
    !miniGame &&
    !stageComplete &&
    overlay === 'none' &&
    (save.gameplay.showTouchControls === 'always' ||
      (save.gameplay.showTouchControls === 'auto' && isTouchDevice));

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#0b1020]">
      <div ref={mountRef} className="h-full w-full" />

      {save.gameplay.showScanlines && <div className="crt-scanlines fixed inset-0 z-10" />}

      {screen === 'menu' && overlay === 'none' && (
        <MainMenu
          hasSave={saveManager.hasSaveProgress()}
          muted={save.audio.muted}
          onStartNew={handleStartNewGame}
          onContinue={handleContinueGame}
          onOpenPortfolio={handleOpenPortfolio}
          onOpenWorldMap={() => setOverlay('world-map')}
          onOpenInstructions={() => setOverlay('instructions')}
          onOpenSettings={() => setOverlay('settings')}
          onOpenCredits={() => setOverlay('credits')}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'playing' && !stageComplete && (
        <>
          <GameHUD
            hud={hud}
            bossHud={bossHud}
            prompt={dialogue || miniGame ? { visible: false, label: '', keyHint: 'E' } : prompt}
            muted={save.audio.muted}
            onPause={() => gameEvents.emit('pause:toggle', true)}
            onOpenWorldMap={() => {
              gameEvents.emit('pause:toggle', true);
              setOverlay('world-map');
            }}
            onToggleMute={handleToggleMute}
          />
          {save.gameplay.showTimer && (
            <div className="pointer-events-none fixed left-3 bottom-3 z-20 hidden sm:flex items-center gap-1.5 rounded border border-slate-700/80 bg-slate-950/80 px-2.5 py-1 font-mono-code text-[10px] text-cyan-200">
              <span>{Math.floor(sessionElapsedMs / 60000)}:{String(Math.floor((sessionElapsedMs / 1000) % 60)).padStart(2, '0')}</span>
            </div>
          )}
        </>
      )}

      <MobileControls visible={showTouch} />

      {dialogue && <DialogueBox payload={dialogue} onClose={handleDialogueClose} />}

      {miniGame && (
        <MiniGameModal
          payload={miniGame}
          onClose={handleMiniGameClose}
          onOpenPortfolioSection={(sec) => handleOpenPortfolio(sec)}
          onReturnToMenu={handleReturnToMenu}
        />
      )}

      {screen === 'playing' && paused && !miniGame && overlay === 'none' && !stageComplete && (
        <PauseMenu
          stageLabel={`World ${hud.worldId} — Stage ${hud.stageCode}: ${hud.stageName}`}
          onResume={() => {
            gameEvents.emit('pause:toggle', false);
            window.setTimeout(focusCanvas, 20);
          }}
          onRestartCheckpoint={() => handlePlayStage(currentStageId)}
          onOpenWorldMap={() => setOverlay('world-map')}
          onOpenSettings={() => setOverlay('settings')}
          onOpenPortfolio={() => handleOpenPortfolio('home')}
          onMainMenu={handleReturnToMenu}
        />
      )}

      {stageComplete && overlay === 'none' && (
        <StageCompleteModal
          data={stageComplete}
          onNextStage={(nextId) => handlePlayStage(nextId)}
          onReplay={() => handlePlayStage(stageComplete.stageId)}
          onOpenWorldMap={() => setOverlay('world-map')}
          onOpenProjects={() => handleOpenPortfolio('projects')}
          onMainMenu={handleReturnToMenu}
        />
      )}

      {overlay === 'world-map' && (
        <WorldMapModal
          save={save}
          onPlayStage={handlePlayStage}
          onOpenPortfolioSection={handleOpenPortfolio}
          onClose={() => setOverlay('none')}
        />
      )}

      {overlay === 'settings' && (
        <SettingsModal
          save={save}
          onClose={() => setOverlay('none')}
          onResetComplete={() => {
            if (screen === 'playing') handleReturnToMenu();
          }}
        />
      )}

      {overlay === 'instructions' && <InstructionsModal onClose={() => setOverlay('none')} />}
      {overlay === 'credits' && <CreditsModal onClose={() => setOverlay('none')} />}

      {overlay === 'portfolio' && (
        <PortfolioModal
          initialSection={portfolioSection}
          onClose={() => setOverlay('none')}
          onPlayGame={handleContinueGame}
        />
      )}

      {screen === 'playing' && !paused && !dialogue && !miniGame && !stageComplete && hint.visible && (
        <div className="pointer-events-none fixed inset-x-0 top-16 z-30 flex justify-center px-3">
          <div className="pixel-panel-gold pointer-events-auto flex max-w-lg items-start gap-2.5 px-3.5 py-2.5 text-xs text-amber-100">
            <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
            <div className="min-w-0 flex-1">
              <span className="font-pixel-ui text-[10px] text-amber-300">HINT: </span>
              <span>{hint.text}</span>
            </div>
            <button
              type="button"
              onClick={() => setHint({ visible: false, text: '' })}
              className="rounded p-0.5 text-slate-400 hover:text-white"
              aria-label="Dismiss hint"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}

      {toast && (
        <div className="pointer-events-none fixed right-3 top-24 z-30 max-w-xs sm:right-5">
          <div className="pixel-panel-gold flex items-start gap-2.5 px-3.5 py-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-amber-300/70 bg-amber-500/20">
              <Award className="h-4 w-4 text-amber-300" />
            </div>
            <div>
              <div className="font-mono-code text-[9px] uppercase tracking-wider text-amber-300">
                Achievement Unlocked • +{toast.xpReward} XP
              </div>
              <div className="font-pixel-ui text-xs font-bold text-white">{toast.title}</div>
              <div className="text-[11px] text-slate-300">{toast.description}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
