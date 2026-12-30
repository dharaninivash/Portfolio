import React from 'react';
import { X, Award } from 'lucide-react';
import { PERSONAL_PROFILE } from '../../game/data/personal';

interface CreditsModalProps {
  onClose: () => void;
}

export const CreditsModal: React.FC<CreditsModalProps> = ({ onClose }) => {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm">
      <div className="pixel-panel w-full max-w-md p-6 text-center">
        <div className="flex items-center justify-between border-b border-slate-700 pb-3">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-violet-300" />
            <h2 className="font-pixel text-sm text-amber-300">CREDITS</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded border border-slate-700 p-1 text-slate-400 hover:border-rose-400 hover:text-white"
            aria-label="Close credits"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-4 text-xs text-slate-300">
          <div>
            <div className="font-pixel-ui text-sm text-amber-200">{PERSONAL_PROFILE.gameTitle}</div>
            <div className="mt-0.5 text-slate-400">{PERSONAL_PROFILE.subtitle}</div>
          </div>

          <div className="rounded border border-slate-800 bg-slate-900/80 p-3">
            <div className="font-mono-code text-[10px] uppercase tracking-wider text-cyan-300">Developer Profile</div>
            <div className="mt-1 text-sm font-semibold text-white">{PERSONAL_PROFILE.fullName}</div>
            <div className="mt-0.5 text-slate-400">{PERSONAL_PROFILE.headline}</div>
          </div>

          <div className="rounded border border-slate-800 bg-slate-900/80 p-3 text-left leading-relaxed">
            <div className="mb-1 font-mono-code text-[10px] uppercase tracking-wider text-emerald-300">
              Engine &amp; Assets
            </div>
            <p>• Built with React 18, TypeScript, Vite, Tailwind CSS, GSAP, and Phaser 3 Arcade Physics.</p>
            <p>• All sprites, tilesets, props, parallax backdrops, and Web Audio chiptune music are original procedural creations.</p>
            <p>• Both Oracle certificates are preserved directly from the original uploaded PDF documents.</p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="pixel-btn pixel-btn-primary mt-5 w-full py-2.5 text-xs"
        >
          Close
        </button>
      </div>
    </div>
  );
};
