import React from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Zap, Hand } from 'lucide-react';
import { gameEvents } from '../../game/systems/EventBus';

interface MobileControlsProps {
  visible: boolean;
}

export const MobileControls: React.FC<MobileControlsProps> = ({ visible }) => {
  if (!visible) return null;

  const setKey = (field: 'left' | 'right' | 'jump' | 'sprint' | 'interact', value: boolean) => {
    gameEvents.emit('mobile:input', { [field]: value });
  };

  const btnBase =
    'flex h-12 w-12 select-none items-center justify-center rounded-full border-2 border-slate-400/60 bg-slate-900/75 text-white shadow-lg backdrop-blur-sm active:scale-95 active:border-amber-300 active:bg-amber-500/40 touch-none';

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-3 z-30 flex items-end justify-between px-4">
      {/* Movement Pad */}
      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          className={btnBase}
          aria-label="Move left"
          onPointerDown={() => setKey('left', true)}
          onPointerUp={() => setKey('left', false)}
          onPointerLeave={() => setKey('left', false)}
          onPointerCancel={() => setKey('left', false)}
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          className={btnBase}
          aria-label="Move right"
          onPointerDown={() => setKey('right', true)}
          onPointerUp={() => setKey('right', false)}
          onPointerLeave={() => setKey('right', false)}
          onPointerCancel={() => setKey('right', false)}
        >
          <ArrowRight className="h-5 w-5" />
        </button>
      </div>

      {/* Action Buttons */}
      <div className="pointer-events-auto flex items-center gap-2.5">
        <button
          type="button"
          className={`${btnBase} border-cyan-300/70`}
          aria-label="Interact"
          onPointerDown={() => setKey('interact', true)}
          onPointerUp={() => setKey('interact', false)}
          onPointerLeave={() => setKey('interact', false)}
          onPointerCancel={() => setKey('interact', false)}
        >
          <Hand className="h-5 w-5 text-cyan-300" />
        </button>
        <button
          type="button"
          className={`${btnBase} border-amber-300/70`}
          aria-label="Sprint"
          onPointerDown={() => setKey('sprint', true)}
          onPointerUp={() => setKey('sprint', false)}
          onPointerLeave={() => setKey('sprint', false)}
          onPointerCancel={() => setKey('sprint', false)}
        >
          <Zap className="h-5 w-5 text-amber-300" />
        </button>
        <button
          type="button"
          className={`${btnBase} h-14 w-14 border-emerald-300/80 bg-emerald-950/70`}
          aria-label="Jump"
          onPointerDown={() => setKey('jump', true)}
          onPointerUp={() => setKey('jump', false)}
          onPointerLeave={() => setKey('jump', false)}
          onPointerCancel={() => setKey('jump', false)}
        >
          <ArrowUp className="h-6 w-6 text-emerald-300" />
        </button>
      </div>
    </div>
  );
};
