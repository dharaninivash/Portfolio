import React, { useState } from 'react';
import { X, Settings, Volume2, VolumeX, Trash2, AlertTriangle } from 'lucide-react';
import { audioManager } from '../../game/systems/AudioManager';
import { saveManager, type SaveDataV1 } from '../../game/systems/SaveManager';

interface SettingsModalProps {
  save: SaveDataV1;
  onClose: () => void;
  onResetComplete: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ save, onClose, onResetComplete }) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const updateAudio = (partial: Partial<SaveDataV1['audio']>) => {
    saveManager.updateAudio(partial);
    audioManager.applyVolumes();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="pixel-panel w-full max-w-md p-6">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-amber-300" />
            <h2 className="font-pixel text-sm text-amber-300">SETTINGS</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-700 p-1 text-slate-400 hover:border-rose-400 hover:text-white"
            aria-label="Close settings"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs">
          {/* Audio */}
          <div className="space-y-3 rounded border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="flex items-center justify-between">
              <span className="font-pixel-ui text-[11px] text-cyan-300">AUDIO</span>
              <button
                type="button"
                onClick={() => updateAudio({ muted: !save.audio.muted })}
                className="inline-flex items-center gap-1.5 rounded border border-slate-600 bg-slate-800 px-2.5 py-1 text-[11px] text-slate-100 hover:border-amber-300"
              >
                {save.audio.muted ? <VolumeX className="h-3.5 w-3.5 text-rose-400" /> : <Volume2 className="h-3.5 w-3.5 text-amber-300" />}
                {save.audio.muted ? 'Muted' : 'Enabled'}
              </button>
            </div>

            {[
              { label: 'Master Volume', key: 'masterVolume' as const },
              { label: 'Music Volume', key: 'musicVolume' as const },
              { label: 'SFX Volume', key: 'sfxVolume' as const },
            ].map((item) => (
              <label key={item.key} className="block">
                <div className="mb-1 flex justify-between text-slate-300">
                  <span>{item.label}</span>
                  <span className="font-mono-code text-amber-300">
                    {Math.round(save.audio[item.key] * 100)}%
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={save.audio[item.key]}
                  onChange={(e) => updateAudio({ [item.key]: parseFloat(e.target.value) })}
                  className="w-full accent-amber-400"
                />
              </label>
            ))}
          </div>

          {/* Gameplay */}
          <div className="space-y-3 rounded border border-slate-800 bg-slate-900/70 p-3.5">
            <div className="font-pixel-ui text-[11px] text-emerald-300">DISPLAY &amp; CONTROLS</div>

            <label className="flex cursor-pointer items-center justify-between text-slate-200">
              <span>Screen Shake</span>
              <input
                type="checkbox"
                checked={save.gameplay.screenShake}
                onChange={(e) => saveManager.updateGameplay({ screenShake: e.target.checked })}
                className="h-4 w-4 accent-amber-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between text-slate-200">
              <span>Subtle CRT Scanlines</span>
              <input
                type="checkbox"
                checked={save.gameplay.showScanlines}
                onChange={(e) => saveManager.updateGameplay({ showScanlines: e.target.checked })}
                className="h-4 w-4 accent-amber-400"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between text-slate-200">
              <span>Speedrun Timer</span>
              <input
                type="checkbox"
                checked={save.gameplay.showTimer}
                onChange={(e) => saveManager.updateGameplay({ showTimer: e.target.checked })}
                className="h-4 w-4 accent-amber-400"
              />
            </label>

            <div className="flex items-center justify-between gap-2 text-slate-200">
              <span>Touch Controls</span>
              <select
                value={save.gameplay.showTouchControls}
                onChange={(e) =>
                  saveManager.updateGameplay({
                    showTouchControls: e.target.value as SaveDataV1['gameplay']['showTouchControls'],
                  })
                }
                className="rounded border border-slate-600 bg-slate-800 px-2 py-1 font-mono-code text-[11px] text-white"
              >
                <option value="auto">Auto (Touch)</option>
                <option value="always">Always Show</option>
                <option value="off">Off</option>
              </select>
            </div>
          </div>

          {/* Save Reset */}
          <div className="rounded border border-rose-500/30 bg-rose-950/20 p-3.5">
            {!confirmReset ? (
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="font-pixel-ui text-[10px] text-rose-300">SAVE DATA (v{save.version})</div>
                  <div className="text-[11px] text-slate-400">
                    {save.coins} coins • {save.xp} XP • {save.unlockedAchievements.length} badges
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="inline-flex items-center gap-1 rounded border border-rose-500/60 bg-rose-950/60 px-2.5 py-1.5 text-[11px] font-medium text-rose-200 hover:bg-rose-900"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Reset
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="flex items-start gap-2 text-rose-200">
                  <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
                  <p className="text-[11px]">
                    Reset all coins, XP, checkpoints, quests, and achievements stored in this browser?
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      saveManager.resetAllProgress();
                      audioManager.applyVolumes();
                      setConfirmReset(false);
                      onResetComplete();
                    }}
                    className="flex-1 rounded border border-rose-300 bg-rose-600 px-3 py-1.5 text-[11px] font-semibold text-white hover:bg-rose-500"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                    className="flex-1 rounded border border-slate-600 bg-slate-800 px-3 py-1.5 text-[11px] text-slate-200 hover:bg-slate-700"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary mt-5 w-full py-2.5 text-xs">
          Done
        </button>
      </div>
    </div>
  );
};
