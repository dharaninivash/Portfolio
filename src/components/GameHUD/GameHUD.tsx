import React from 'react';
import {
  Heart,
  Coins,
  Gem,
  Sparkles,
  Pause,
  Map,
  Volume2,
  VolumeX,
  Shield,
  Zap,
  Feather,
  Compass,
} from 'lucide-react';
import type { BossHudState, HudSnapshot, InteractPrompt } from '../../game/systems/EventBus';

interface GameHUDProps {
  hud: HudSnapshot;
  bossHud?: BossHudState | null;
  prompt: InteractPrompt;
  muted: boolean;
  onPause: () => void;
  onOpenWorldMap: () => void;
  onToggleMute: () => void;
}

export const GameHUD: React.FC<GameHUDProps> = ({
  hud,
  bossHud,
  prompt,
  muted,
  onPause,
  onOpenWorldMap,
  onToggleMute,
}) => {
  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-2.5 sm:p-4">
      {/* Top HUD Bar */}
      <div className="flex flex-wrap items-start justify-between gap-2">
        {/* Left: Health + Counters */}
        <div className="flex flex-col gap-1.5">
          <div className="pixel-panel flex items-center gap-2.5 px-2.5 py-1.5 sm:gap-3 sm:px-3">
            {/* Hearts */}
            <div className="flex items-center gap-1" aria-label={`Health ${hud.health} of ${hud.maxHealth}`}>
              {Array.from({ length: Math.max(3, hud.health) }).map((_, i) => (
                <Heart
                  key={i}
                  className={`h-4 w-4 ${
                    i < hud.health
                      ? 'fill-rose-500 text-rose-300 drop-shadow-[0_0_4px_rgba(244,63,94,0.7)]'
                      : 'fill-slate-800 text-slate-600'
                  }`}
                />
              ))}
            </div>

            <div className="h-4 w-px bg-slate-700" />

            {/* Gold Coins */}
            <div className="flex items-center gap-1.5 font-mono-code text-xs font-bold text-amber-300">
              <Coins className="h-3.5 w-3.5" />
              <span>{hud.coins}</span>
            </div>

            {/* Knowledge Coins */}
            <div className="flex items-center gap-1.5 font-mono-code text-xs font-bold text-cyan-300">
              <Gem className="h-3.5 w-3.5" />
              <span>
                {hud.knowledgeCoins}/{hud.totalKnowledgeCoins}
              </span>
            </div>

            {/* XP */}
            <div className="flex items-center gap-1.5 font-mono-code text-xs font-bold text-violet-300">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{hud.xp} XP</span>
            </div>
          </div>

          {/* Compact Quest Chip on narrow viewports (< lg) */}
          <div className="flex lg:hidden items-center gap-1.5 rounded border border-slate-700/80 bg-slate-950/85 px-2.5 py-1 text-[10px]">
            <Compass className="h-3 w-3 shrink-0 text-amber-300" />
            <span className="font-mono-code text-emerald-300">W{hud.worldId} {hud.stageCode}</span>
            <span className="text-slate-500">•</span>
            <span className="truncate max-w-[160px] text-amber-100">{hud.activeQuestTitle}</span>
            <span className="font-mono-code text-cyan-300">{hud.progressPct}%</span>
          </div>

          {/* Active power-ups */}
          {(hud.shieldActive || hud.speedBoostActive || hud.doubleJumpActive) && (
            <div className="flex items-center gap-1.5">
              {hud.shieldActive && (
                <span className="inline-flex items-center gap-1 rounded border border-sky-400/60 bg-slate-950/85 px-2 py-0.5 font-pixel-ui text-[9px] text-sky-300">
                  <Shield className="h-3 w-3" /> Shield
                </span>
              )}
              {hud.speedBoostActive && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-400/60 bg-slate-950/85 px-2 py-0.5 font-pixel-ui text-[9px] text-amber-300">
                  <Zap className="h-3 w-3" /> Boost
                </span>
              )}
              {hud.doubleJumpActive && (
                <span className="inline-flex items-center gap-1 rounded border border-emerald-400/60 bg-slate-950/85 px-2 py-0.5 font-pixel-ui text-[9px] text-emerald-300">
                  <Feather className="h-3 w-3" /> 2x Jump
                </span>
              )}
            </div>
          )}
        </div>

        {/* Center: World / Stage / Quest */}
        <div className="hidden lg:flex flex-col items-center">
          <div className="pixel-panel flex items-center gap-3 px-3.5 py-1.5">
            <div>
              <div className="font-pixel-ui text-[10px] text-emerald-300">
                WORLD {hud.worldId}: {hud.worldName.toUpperCase()}
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-300">
                <span className="font-mono-code font-semibold text-white">
                  Stage {hud.stageCode} — {hud.stageName}
                </span>
              </div>
            </div>
            <div className="h-6 w-px bg-slate-700" />
            <div className="flex items-center gap-1.5 text-[11px]">
              <Compass className="h-3.5 w-3.5 text-amber-300" />
              <span className="font-medium text-amber-100">{hud.activeQuestTitle}</span>
              {hud.activeQuestProgress && (
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono-code text-[10px] text-cyan-300">
                  {hud.activeQuestProgress}
                </span>
              )}
            </div>
          </div>

          {/* Stage progress bar */}
          <div className="mt-1 flex w-64 items-center gap-2 rounded bg-slate-950/75 px-2 py-0.5 border border-slate-700/70">
            <div className="h-1.5 flex-1 overflow-hidden rounded bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300 transition-all duration-200"
                style={{ width: `${hud.progressPct}%` }}
              />
            </div>
            <span className="font-mono-code text-[10px] text-slate-300">{hud.progressPct}%</span>
          </div>
        </div>

        {/* Right: Quick buttons */}
        <div className="pointer-events-auto flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={onOpenWorldMap}
            className="pixel-btn pixel-btn-secondary inline-flex h-8 w-8 items-center justify-center sm:h-9 sm:w-auto sm:px-2.5 sm:gap-1.5 text-[10px]"
            aria-label="Open World Map"
          >
            <Map className="h-3.5 w-3.5 text-emerald-400" />
            <span className="hidden sm:inline">Map</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            className="pixel-btn pixel-btn-secondary inline-flex h-8 w-8 items-center justify-center sm:h-9 sm:w-9"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-amber-300" />}
          </button>
          <button
            type="button"
            onClick={onPause}
            className="pixel-btn pixel-btn-secondary inline-flex h-8 w-8 items-center justify-center sm:h-9 sm:w-auto sm:px-2.5 sm:gap-1.5 text-[10px]"
            aria-label="Pause game"
          >
            <Pause className="h-3.5 w-3.5 text-amber-300" />
            <span className="hidden sm:inline">Pause</span>
          </button>
        </div>
      </div>

      {/* Boss Health Bar — anchored cleanly at bottom edge so arena center stays clear */}
      {bossHud?.visible && (
        <div className="pointer-events-none fixed inset-x-0 bottom-3 z-20 flex justify-center px-3">
          <div className="pixel-panel-gold w-full max-w-md px-4 py-2 text-center">
            <div className="flex items-center justify-between gap-2 text-[10px]">
              <span className="font-pixel text-rose-400">{bossHud.name}</span>
              <span className="font-mono-code text-amber-200">{bossHud.phaseLabel}</span>
            </div>
            <div className="mt-1.5 h-3 w-full overflow-hidden rounded border border-rose-400/50 bg-slate-950">
              <div
                className="h-full bg-gradient-to-r from-rose-600 via-amber-500 to-yellow-300 transition-all duration-200"
                style={{ width: `${(bossHud.hp / Math.max(1, bossHud.maxHp)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Bottom Center Interact Prompt */}
      <div className="flex flex-col items-center pb-14 sm:pb-3">
        {prompt.visible && (
          <div className="pixel-panel-gold animate-bounce flex items-center gap-2.5 px-4 py-2">
            <span className="inline-flex h-6 w-6 items-center justify-center rounded border border-amber-200 bg-amber-400 font-pixel text-[10px] text-slate-950">
              {prompt.keyHint}
            </span>
            <span className="font-pixel-ui text-xs text-amber-100">{prompt.label}</span>
          </div>
        )}
      </div>
    </div>
  );
};
