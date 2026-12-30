import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import {
  Play,
  RotateCcw,
  Briefcase,
  BookOpen,
  Settings,
  Award,
  Map,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PERSONAL_PROFILE } from '../../game/data/personal';
import { audioManager } from '../../game/systems/AudioManager';
import { saveManager } from '../../game/systems/SaveManager';
import { CoreRing } from '../CoreRing/CoreRing';

interface MainMenuProps {
  hasSave: boolean;
  muted: boolean;
  onStartNew: () => void;
  onContinue: () => void;
  onOpenPortfolio: (section?: string) => void;
  onOpenWorldMap: () => void;
  onOpenInstructions: () => void;
  onOpenSettings: () => void;
  onOpenCredits: () => void;
  onToggleMute: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  hasSave,
  muted,
  onStartNew,
  onContinue,
  onOpenPortfolio,
  onOpenWorldMap,
  onOpenInstructions,
  onOpenSettings,
  onOpenCredits,
  onToggleMute,
}) => {
  const heroRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!heroRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.menu-reveal', {
        y: 18,
        opacity: 0,
        duration: 0.65,
        stagger: 0.08,
        ease: 'power3.out',
      });
    }, heroRef);
    return () => ctx.revert();
  }, []);

  const handleClick = (fn: () => void) => {
    audioManager.unlock();
    audioManager.playMenuClick();
    fn();
  };

  return (
    <div
      ref={heroRef}
      className="pointer-events-none fixed inset-0 z-20 flex flex-col items-center justify-between p-4 sm:p-6"
    >
      {/* Top bar */}
      <div className="pointer-events-auto flex w-full max-w-6xl items-center justify-between gap-3">
        <div className="menu-reveal inline-flex items-center gap-2 rounded border-2 border-slate-700/80 bg-slate-950/75 px-3 py-1.5 backdrop-blur-sm [@media(max-height:500px)]:hidden">
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          <span className="font-pixel-ui text-[10px] tracking-wider text-slate-200 sm:text-xs">
            7 THEMED WORLDS • DASH &amp; WALL-JUMP
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center rounded border border-slate-700/80 bg-slate-950/75 px-2 py-1">
            <CoreRing save={saveManager.getSnapshot()} size={36} showLabel={false} />
          </div>
          <button
            type="button"
            onClick={() => handleClick(onToggleMute)}
            className="pixel-btn pixel-btn-secondary inline-flex items-center gap-2 px-3 py-1.5 text-xs"
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="h-4 w-4 text-rose-400" /> : <Volume2 className="h-4 w-4 text-amber-300" />}
            <span className="hidden sm:inline">{muted ? 'Muted' : 'Sound On'}</span>
          </button>
        </div>
      </div>

      {/* Center Logo + Actions */}
      <div className="flex w-full max-w-2xl flex-col items-center text-center -mt-4 sm:-mt-8">
        <header className="flex flex-col items-center">
          <div className="menu-reveal mb-2 inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5 rounded-full border border-cyan-300/40 bg-slate-950/65 px-3.5 py-1 backdrop-blur-sm">
            <span className="font-mono-code text-[11px] font-semibold tracking-wider text-cyan-300">
              {PERSONAL_PROFILE.fullName.toUpperCase()}
            </span>
            <span className="text-slate-500" aria-hidden="true">•</span>
            <span className="font-mono-code text-[11px] text-amber-200">
              AI &amp; DATA SCIENCE DEVELOPER
            </span>
          </div>

          <h1 className="menu-reveal font-pixel pixel-text-shadow text-2xl leading-tight tracking-wide text-amber-300 sm:text-4xl md:text-[2.6rem]">
            {PERSONAL_PROFILE.gameTitle}
          </h1>

          <p className="menu-reveal pixel-text-shadow mt-3 font-pixel-ui text-sm text-sky-100 sm:text-base">
            {PERSONAL_PROFILE.subtitle}
          </p>
        </header>

        {/* Action Cluster */}
        <div className="menu-reveal pointer-events-auto mt-6 flex w-full max-w-md flex-col gap-2.5 sm:mt-7">
          {hasSave ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => handleClick(onContinue)}
                className="pixel-btn pixel-btn-primary inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm"
              >
                <Play className="h-4 w-4 fill-current" />
                Continue
              </button>
              <button
                type="button"
                onClick={() => handleClick(onStartNew)}
                className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 px-5 py-3 text-xs sm:text-sm"
              >
                <RotateCcw className="h-4 w-4" />
                New Game
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => handleClick(onStartNew)}
              className="pixel-btn pixel-btn-primary inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm sm:text-base"
            >
              <Play className="h-4 w-4 fill-current" />
              Start Adventure
            </button>
          )}

          <button
            type="button"
            onClick={() => handleClick(() => onOpenPortfolio('home'))}
            className="pixel-btn pixel-btn-cyan inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs sm:text-sm"
          >
            <Briefcase className="h-4 w-4" />
            Portfolio Overview
          </button>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => handleClick(onOpenWorldMap)}
              className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-2 py-2 text-[10px]"
            >
              <Map className="h-3.5 w-3.5 shrink-0 text-emerald-400" />
              Map
            </button>
            <button
              type="button"
              onClick={() => handleClick(onOpenInstructions)}
              className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-2 py-2 text-[10px]"
            >
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              Controls
            </button>
            <button
              type="button"
              onClick={() => handleClick(onOpenSettings)}
              className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-2 py-2 text-[10px]"
            >
              <Settings className="h-3.5 w-3.5 shrink-0 text-amber-300" />
              Settings
            </button>
            <button
              type="button"
              onClick={() => handleClick(onOpenCredits)}
              className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-1.5 whitespace-nowrap px-2 py-2 text-[10px]"
            >
              <Award className="h-3.5 w-3.5 shrink-0 text-violet-300" />
              Credits
            </button>
          </div>
        </div>
      </div>

      {/* Footer spacer */}
      <div className="h-2" />
    </div>
  );
};
