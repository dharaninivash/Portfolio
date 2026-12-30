import React from 'react';
import { Play, RotateCcw, Map, Settings, Briefcase, Home } from 'lucide-react';
import { audioManager } from '../../game/systems/AudioManager';

interface PauseMenuProps {
  stageLabel: string;
  onResume: () => void;
  onRestartCheckpoint: () => void;
  onOpenWorldMap: () => void;
  onOpenSettings: () => void;
  onOpenPortfolio: () => void;
  onMainMenu: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({
  stageLabel,
  onResume,
  onRestartCheckpoint,
  onOpenWorldMap,
  onOpenSettings,
  onOpenPortfolio,
  onMainMenu,
}) => {
  const click = (fn: () => void) => {
    audioManager.playMenuClick();
    fn();
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/70 p-4 backdrop-blur-sm">
      <div className="pixel-panel-gold w-full max-w-sm p-6 text-center">
        <h2 className="font-pixel text-lg text-amber-300">PAUSED</h2>
        <p className="mt-1 font-mono-code text-xs text-slate-400">{stageLabel}</p>

        <div className="mt-5 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => click(onResume)}
            className="pixel-btn pixel-btn-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <Play className="h-4 w-4 fill-current" /> Resume
          </button>
          <button
            type="button"
            onClick={() => click(onRestartCheckpoint)}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <RotateCcw className="h-4 w-4 text-cyan-300" /> Restart Checkpoint
          </button>
          <button
            type="button"
            onClick={() => click(onOpenWorldMap)}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <Map className="h-4 w-4 text-emerald-400" /> World Map
          </button>
          <button
            type="button"
            onClick={() => click(onOpenSettings)}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <Settings className="h-4 w-4 text-amber-300" /> Settings
          </button>
          <button
            type="button"
            onClick={() => click(onOpenPortfolio)}
            className="pixel-btn pixel-btn-cyan inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <Briefcase className="h-4 w-4" /> Portfolio Overview
          </button>
          <button
            type="button"
            onClick={() => click(onMainMenu)}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <Home className="h-4 w-4 text-rose-300" /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
