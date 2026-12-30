import React, { useEffect, useState } from 'react';
import { ChevronRight, History, X, Terminal, Compass, User } from 'lucide-react';
import type { DialoguePayload } from '../../game/systems/EventBus';
import { saveManager } from '../../game/systems/SaveManager';

interface DialogueBoxProps {
  payload: DialoguePayload;
  onClose: (action?: DialoguePayload['onCompleteAction']) => void;
}

export const DialogueBox: React.FC<DialogueBoxProps> = ({ payload, onClose }) => {
  const [lineIndex, setLineIndex] = useState(0);
  const [typedLen, setTypedLen] = useState(0);
  const [showHistory, setShowHistory] = useState(false);

  const currentLine = payload.lines[lineIndex];
  const fullText = currentLine?.text ?? '';
  const isTyping = typedLen < fullText.length;

  useEffect(() => {
    setLineIndex(0);
    setTypedLen(0);
    setShowHistory(false);
  }, [payload]);

  useEffect(() => {
    if (!isTyping) return;
    const timer = window.setTimeout(() => {
      setTypedLen((n) => Math.min(fullText.length, n + 2));
    }, 18);
    return () => window.clearTimeout(timer);
  }, [typedLen, isTyping, fullText]);

  const handleAdvance = () => {
    if (isTyping) {
      setTypedLen(fullText.length);
      return;
    }
    if (lineIndex + 1 < payload.lines.length) {
      setLineIndex((i) => i + 1);
      setTypedLen(0);
    } else {
      onClose(payload.onCompleteAction);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'e' || e.key === 'E' || e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        handleAdvance();
      } else if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!currentLine) return null;

  const history = saveManager.getSnapshot().dialogueHistory.slice(-12).reverse();

  const PortraitIcon = () => {
    if (currentLine.portrait === 'terminal') {
      return <Terminal className="h-7 w-7 text-cyan-300" />;
    }
    if (currentLine.portrait === 'guide') {
      return <Compass className="h-7 w-7 text-emerald-300" />;
    }
    return <User className="h-7 w-7 text-amber-300" />;
  };

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex flex-col items-center p-3 sm:p-5">
      {showHistory && (
        <div className="pixel-panel adventure-scroll mb-2.5 max-h-48 w-full max-w-3xl overflow-y-auto p-3">
          <div className="mb-2 flex items-center justify-between border-b border-slate-700 pb-1.5">
            <span className="font-pixel-ui text-[10px] text-cyan-300">DIALOGUE HISTORY</span>
            <button
              type="button"
              onClick={() => setShowHistory(false)}
              className="text-slate-400 hover:text-white"
              aria-label="Close history"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {history.map((h, i) => (
              <div key={i} className="border-l-2 border-slate-700 pl-2">
                <span className="font-mono-code font-semibold text-amber-300">{h.speaker}: </span>
                <span className="text-slate-300">{h.text}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="pixel-panel-gold w-full max-w-3xl p-4 sm:p-5">
        <div className="flex items-start gap-3.5">
          {/* Portrait */}
          <div className="hidden sm:flex h-14 w-14 shrink-0 items-center justify-center rounded border-2 border-slate-600 bg-slate-900">
            <PortraitIcon />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-pixel-ui text-xs text-amber-300 sm:text-sm">
                  {currentLine.speaker}
                </span>
                <span className="rounded bg-slate-800 px-2 py-0.5 font-mono-code text-[10px] text-cyan-300">
                  {currentLine.role}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="font-mono-code text-[10px] text-slate-400">
                  {lineIndex + 1}/{payload.lines.length}
                </span>
                <button
                  type="button"
                  onClick={() => setShowHistory((v) => !v)}
                  className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:border-cyan-400 hover:text-cyan-300"
                  aria-label="Toggle dialogue history"
                >
                  <History className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onClose()}
                  className="rounded border border-slate-700 bg-slate-900 p-1 text-slate-300 hover:border-rose-400 hover:text-rose-300"
                  aria-label="Close dialogue"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            <p className="mt-2 min-h-[3.2rem] text-sm leading-relaxed text-slate-100 sm:text-[15px]">
              {fullText.slice(0, typedLen)}
              {isTyping && <span className="ml-0.5 inline-block h-3.5 w-2 animate-pulse bg-amber-300 align-middle" />}
            </p>

            <div className="mt-3 flex items-center justify-between gap-2">
              <span className="font-mono-code text-[10px] text-slate-400">
                Press E / Space / Enter to continue
              </span>
              <button
                type="button"
                onClick={handleAdvance}
                className="pixel-btn pixel-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs"
              >
                {lineIndex + 1 < payload.lines.length ? 'Next' : payload.onCompleteAction === 'open-about-modal' ? 'Open Profile' : 'Done'}
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
