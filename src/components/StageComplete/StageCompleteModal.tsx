import React from 'react';
import { Trophy, Coins, Gem, Sparkles, Shield, Star, RotateCcw, Map, FolderKanban, Home, Clock, ArrowRight } from 'lucide-react';
import type { StageCompletePayload } from '../../game/systems/EventBus';

interface StageCompleteModalProps {
  data: StageCompletePayload;
  onNextStage: (nextStageId: string) => void;
  onReplay: () => void;
  onOpenWorldMap: () => void;
  onOpenProjects: () => void;
  onMainMenu: () => void;
}

export const StageCompleteModal: React.FC<StageCompleteModalProps> = ({
  data,
  onNextStage,
  onReplay,
  onOpenWorldMap,
  onOpenProjects,
  onMainMenu,
}) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="pixel-panel-gold w-full max-w-lg p-6 text-center">
        <div className="mx-auto mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full border-2 border-amber-300 bg-amber-500/20">
          <Trophy className="h-7 w-7 text-amber-300" />
        </div>
        <h2 className="font-pixel text-lg text-amber-300 sm:text-xl">STAGE {data.stageId} CLEAR!</h2>
        <p className="mt-1 font-pixel-ui text-xs text-cyan-200">{data.stageName} — Origin Village</p>

        <div className="mt-5 grid grid-cols-2 gap-2.5 text-left sm:grid-cols-3">
          <div className="rounded border border-slate-700 bg-slate-900/90 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <Coins className="h-3.5 w-3.5 text-amber-300" /> Gold Coins
            </div>
            <div className="mt-1 font-mono-code text-base font-bold text-amber-300">{data.coins}</div>
          </div>
          <div className="rounded border border-slate-700 bg-slate-900/90 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <Gem className="h-3.5 w-3.5 text-cyan-300" /> Knowledge
            </div>
            <div className="mt-1 font-mono-code text-base font-bold text-cyan-300">
              {data.knowledgeCoins}/{data.totalKnowledgeCoins}
            </div>
          </div>
          <div className="rounded border border-slate-700 bg-slate-900/90 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <Sparkles className="h-3.5 w-3.5 text-violet-300" /> XP Gained
            </div>
            <div className="mt-1 font-mono-code text-base font-bold text-violet-300">+{data.xpGained}</div>
          </div>
          <div className="rounded border border-slate-700 bg-slate-900/90 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <Shield className="h-3.5 w-3.5 text-emerald-300" /> Bugs Cleared
            </div>
            <div className="mt-1 font-mono-code text-base font-bold text-emerald-300">{data.enemiesDefeated}</div>
          </div>
          <div className="rounded border border-slate-700 bg-slate-900/90 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <Star className="h-3.5 w-3.5 text-fuchsia-300" /> Secret Badge
            </div>
            <div className="mt-1 font-mono-code text-sm font-bold text-fuchsia-300">
              {data.secretFound ? 'Found!' : 'Hidden'}
            </div>
          </div>
          <div className="rounded border border-slate-700 bg-slate-900/90 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
              <Clock className="h-3.5 w-3.5 text-sky-300" /> Time
            </div>
            <div className="mt-1 font-mono-code text-base font-bold text-sky-300">{data.elapsedSeconds}s</div>
          </div>
        </div>

        <p className="mt-4 rounded border border-cyan-500/30 bg-cyan-950/30 p-2.5 text-xs text-cyan-100">
          Progress saved locally! Ready for the next stage in your adventure, or open Portfolio Mode anytime.
        </p>

        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {data.nextStageId && (
            <button
              type="button"
              onClick={() => onNextStage(data.nextStageId!)}
              className="pixel-btn pixel-btn-primary sm:col-span-2 inline-flex items-center justify-center gap-2 px-4 py-3 text-xs"
            >
              Next Stage ({data.nextStageId}) <ArrowRight className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onOpenProjects}
            className="pixel-btn pixel-btn-cyan inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <FolderKanban className="h-4 w-4" /> Explore 3 Projects
          </button>
          <button
            type="button"
            onClick={onOpenWorldMap}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <Map className="h-4 w-4" /> World Map
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <RotateCcw className="h-4 w-4" /> Replay Stage {data.stageId}
          </button>
          <button
            type="button"
            onClick={onMainMenu}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs"
          >
            <Home className="h-4 w-4" /> Main Menu
          </button>
        </div>
      </div>
    </div>
  );
};
