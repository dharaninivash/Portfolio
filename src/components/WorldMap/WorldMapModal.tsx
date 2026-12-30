import React from 'react';
import { X, Map as MapIcon, Lock, Play, CheckCircle2, ArrowRight, Sparkles } from 'lucide-react';
import { WORLDS_DATA } from '../../game/data/worlds';
import { levelManager } from '../../game/systems/LevelManager';
import type { SaveDataV1 } from '../../game/systems/SaveManager';
import { CoreRing } from '../CoreRing/CoreRing';

interface WorldMapModalProps {
  save: SaveDataV1;
  onPlayStage: (stageId: string) => void;
  onOpenPortfolioSection: (section: string) => void;
  onClose: () => void;
}

export const WorldMapModal: React.FC<WorldMapModalProps> = ({
  save,
  onPlayStage,
  onOpenPortfolioSection,
  onClose,
}) => {
  const completionPct = levelManager.getCompletionPercentage();

  const worldShortcut = (worldId: number): { label: string; section: string } | null => {
    if (worldId === 2) return { label: 'Preview Skills', section: 'skills' };
    if (worldId === 3) return { label: 'Open 3 Projects', section: 'projects' };
    if (worldId === 4) return { label: 'Preview Experience', section: 'experience' };
    if (worldId === 5) return { label: 'Inspect Oracle PDFs', section: 'certifications' };
    if (worldId === 7) return { label: 'Resume & Contact', section: 'resume' };
    return null;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-3 sm:p-6 backdrop-blur-sm">
      <div className="pixel-panel flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-700 bg-slate-900/90 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded border-2 border-emerald-400/60 bg-emerald-950/60">
              <MapIcon className="h-5 w-5 text-emerald-300" />
            </div>
            <div>
              <h2 className="font-pixel text-sm text-amber-300 sm:text-base">DIGITAL KINGDOM MAP</h2>
              <p className="text-xs text-slate-400">
                7 Worlds • {save.completedStages.length} Stage(s) Completed • {completionPct}% Restored
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <CoreRing save={save} size={52} showLabel={false} />
            <div className="hidden sm:flex items-center gap-1.5 rounded border border-violet-400/40 bg-violet-950/40 px-2.5 py-1 font-mono-code text-xs text-violet-200">
              <Sparkles className="h-3.5 w-3.5" /> {save.xp} XP
            </div>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-slate-600 p-1.5 text-slate-300 hover:border-rose-400 hover:text-white"
              aria-label="Close world map"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Completion bar */}
        <div className="border-b border-slate-800 bg-slate-950/70 px-5 py-2">
          <div className="flex items-center gap-3">
            <span className="font-mono-code text-[10px] text-slate-400">CORE RESTORATION</span>
            <div className="h-2 flex-1 overflow-hidden rounded bg-slate-800">
              <div
                className="h-full bg-gradient-to-r from-emerald-400 via-cyan-400 to-amber-300 transition-all duration-300"
                style={{ width: `${completionPct}%` }}
              />
            </div>
            <span className="font-mono-code text-[10px] text-amber-300">{completionPct}%</span>
          </div>
        </div>

        {/* Worlds Grid */}
        <div className="adventure-scroll flex-1 overflow-y-auto p-4 sm:p-5">
          <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
            {WORLDS_DATA.map((world) => {
              const unlocked = save.unlockedWorlds.includes(world.id);
              const hasPlayable = world.stages.some((s) => s.playable);
              const hasCompletedStage = world.stages.some((s) => save.completedStages.includes(s.id));
              const shortcut = worldShortcut(world.id);

              return (
                <div
                  key={world.id}
                  className={`rounded border-2 p-4 transition-colors ${
                    unlocked || hasPlayable
                      ? 'border-slate-600 bg-slate-900/90 hover:border-amber-300/70'
                      : 'border-slate-800 bg-slate-950/70 opacity-85'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span
                        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded font-pixel text-[10px] text-slate-950"
                        style={{ backgroundColor: world.accentColor }}
                      >
                        {world.code}
                      </span>
                      <div>
                        <h3 className="font-pixel-ui text-sm font-bold text-white">{world.name}</h3>
                        <p className="text-[11px] text-slate-400">{world.subtitle}</p>
                      </div>
                    </div>

                    {hasCompletedStage ? (
                      <span className="inline-flex items-center gap-1 rounded border border-emerald-400/50 bg-emerald-950/60 px-2 py-0.5 font-mono-code text-[10px] text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" /> Cleared
                      </span>
                    ) : unlocked ? (
                      <span className="inline-flex items-center gap-1 rounded border border-cyan-400/50 bg-cyan-950/50 px-2 py-0.5 font-mono-code text-[10px] text-cyan-200">
                        Unlocked
                      </span>
                    ) : hasPlayable ? (
                      <span className="inline-flex items-center gap-1 rounded border border-amber-400/50 bg-amber-950/50 px-2 py-0.5 font-mono-code text-[10px] text-amber-200">
                        Playable
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono-code text-[10px] text-slate-400">
                        <Lock className="h-3 w-3" /> Planned
                      </span>
                    )}
                  </div>

                  <p className="mt-2.5 text-xs leading-relaxed text-slate-300">{world.purpose}</p>

                  {/* Stage pills (clickable to launch any stage directly!) */}
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {world.stages.map((st) => {
                      const done = save.completedStages.includes(st.id);
                      return (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() => onPlayStage(st.id)}
                          className={`inline-flex items-center gap-1 rounded px-2 py-1 font-mono-code text-[10px] transition-colors hover:brightness-125 ${
                            done
                              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/40'
                              : st.id === '7-2'
                              ? 'bg-rose-500/25 text-rose-200 border border-rose-400/60'
                              : 'bg-amber-500/20 text-amber-200 border border-amber-400/50'
                          }`}
                        >
                          {done && <CheckCircle2 className="h-2.5 w-2.5" />}
                          {st.code}: {st.name}
                        </button>
                      );
                    })}
                  </div>

                  {/* Footer action */}
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3">
                    <span className="font-mono-code text-[10px] text-slate-400">
                      {world.implementedInPhase}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onPlayStage(world.stages[0].id)}
                        className={`pixel-btn inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] ${
                          world.id === 7 ? 'bg-rose-600 text-white border-rose-300' : 'pixel-btn-primary'
                        }`}
                      >
                        <Play className="h-3 w-3 fill-current" /> Play {world.stages[0].code}
                      </button>
                      {shortcut && (
                        <button
                          type="button"
                          onClick={() => onOpenPortfolioSection(shortcut.section)}
                          className="pixel-btn pixel-btn-cyan inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px]"
                        >
                          {shortcut.label} <ArrowRight className="h-3 w-3" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
