import React from 'react';
import { X, Keyboard, Smartphone } from 'lucide-react';

interface InstructionsModalProps {
  onClose: () => void;
}

const controls = [
  { key: 'A / ←', action: 'Move left' },
  { key: 'D / →', action: 'Move right' },
  { key: 'SPACE / W / ↑', action: 'Jump • Wall-Jump off vertical walls • Double Jump orb' },
  { key: 'SHIFT (ground)', action: 'Sprint faster' },
  { key: 'X / K / mid-air SHIFT', action: 'Mid-Air Dash with cyan afterimages!' },
  { key: 'E', action: 'Interact with NPCs, terminals, Oracle PDFs & Core' },
  { key: 'ESC', action: 'Pause / resume game or close modal' },
];

export const InstructionsModal: React.FC<InstructionsModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="pixel-panel w-full max-w-lg p-6">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Keyboard className="h-5 w-5 text-sky-400" />
            <h2 className="font-pixel text-sm text-amber-300">CONTROLS &amp; GUIDE</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-700 p-1 text-slate-400 hover:border-rose-400 hover:text-white"
            aria-label="Close instructions"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-2">
          {controls.map((c) => (
            <div
              key={c.key}
              className="flex items-center justify-between gap-3 rounded border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs"
            >
              <span className="shrink-0 rounded border border-amber-300/40 bg-amber-400/10 px-2 py-0.5 font-mono-code font-semibold text-amber-200">
                {c.key}
              </span>
              <span className="text-right text-slate-300">{c.action}</span>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded border border-cyan-500/30 bg-cyan-950/30 p-3 text-xs text-cyan-100">
          <Smartphone className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" />
          <p>
            On mobile or touchscreens, virtual directional buttons, Jump, Sprint, and Interact appear automatically. You can also toggle them anytime in Settings.
          </p>
        </div>

        <div className="mt-4 space-y-1 text-xs text-slate-300">
          <p>• Jump directly on purple Glitch Blobs and red Packet Wasps to defeat them (+25 XP).</p>
          <p>• Bump wooden crates from below or stomp them to shatter them (+5 XP).</p>
          <p>• Look for faintly glowing cyan rune stones beneath the cliff ridge in Stage 1-1 for a secret alcove!</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="pixel-btn pixel-btn-primary mt-5 w-full py-2.5 text-xs"
        >
          Got It
        </button>
      </div>
    </div>
  );
};
