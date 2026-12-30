import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Award,
  Sparkles,
  Volume2,
  Timer,
  Trophy,
  Briefcase,
  FolderKanban,
  Home,
  Github,
  Linkedin,
  Mail,
  FileText,
  Gamepad2,
  Copy,
  Check,
} from 'lucide-react';
import { CHALLENGES_DATA } from '../../game/data/challenges';
import { CERTIFICATIONS_DATA } from '../../game/data/certifications';
import { PERSONAL_PROFILE } from '../../game/data/personal';
import { SKILLS_DATA } from '../../game/data/skills';
import { achievementManager } from '../../game/systems/AchievementManager';
import { audioManager } from '../../game/systems/AudioManager';
import type { MiniGamePayload } from '../../game/systems/EventBus';
import { saveManager } from '../../game/systems/SaveManager';
import { CoreRing } from '../CoreRing/CoreRing';

interface MiniGameModalProps {
  payload: MiniGamePayload;
  onClose: () => void;
  onOpenPortfolioSection: (section: string) => void;
  onReturnToMenu: () => void;
}

const BURN_X_PAIRS = [
  { goal: 'Strength Block', answer: 'Protein + Resistance Training' },
  { goal: 'Cardio Session', answer: 'Hydration + Complex Carbs' },
  { goal: 'Daily Tracking', answer: 'Calories, Macros & Water Log' },
  { goal: 'Recovery Window', answer: 'Mobility + Sleep Insights' },
];

const EQ_BANDS = [
  { label: '60 Hz', freq: 110, target: 4 },
  { label: '230 Hz', freq: 220, target: 2 },
  { label: '910 Hz', freq: 392, target: 3 },
  { label: '3.6 kHz', freq: 659, target: 4 },
  { label: '14 kHz', freq: 988, target: 5 },
];

const GESTURE_PAIRS = [
  { gesture: 'Open palm', action: 'Activate or pause control' },
  { gesture: 'Index finger', action: 'Move cursor' },
  { gesture: 'Thumb + index pinch', action: 'Left click' },
  { gesture: 'Two-finger gesture', action: 'Right click' },
  { gesture: 'Fist', action: 'Scroll or navigate' },
  { gesture: 'Thumbs-up', action: 'Volume control' },
];

export const MiniGameModal: React.FC<MiniGameModalProps> = ({
  payload,
  onClose,
  onOpenPortfolioSection,
  onReturnToMenu,
}) => {
  // Skill cluster codex (W2 vertical book tower — unlock grouped skills cleanly!)
  if (payload.kind === 'skill-group') {
    return (
      <SkillGroupModal
        title={payload.title ?? payload.id}
        skillIds={payload.skillIds ?? []}
        onClose={onClose}
      />
    );
  }

  // Secret Behind-the-Build Dev Room (W5 upper alcove or title Easter egg!)
  if (payload.kind === 'secret-dev-room') {
    return <SecretDevRoomModal onClose={onClose} />;
  }

  // Skill unlock state (proper component with useEffect to stay React StrictMode clean)
  if (payload.kind === 'skill-card') {
    return <SkillCardModal skillId={payload.id} onClose={onClose} />;
  }

  // Oracle Certificate PDF Viewer inside World 5 Hall of Recognition
  if (payload.kind === 'certificate') {
    const cert = CERTIFICATIONS_DATA.find((c) => c.id === payload.id) ?? CERTIFICATIONS_DATA[0];
    return (
      <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-3 sm:p-5 backdrop-blur-sm">
        <div className="pixel-panel-gold flex h-[90vh] w-full max-w-5xl flex-col overflow-hidden">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-amber-500/30 bg-slate-900 px-4 py-3">
            <div>
              <h3 className="font-pixel-ui text-sm font-bold text-amber-300">{cert.title}</h3>
              <p className="font-mono-code text-[10px] text-slate-300">
                {cert.issuer} • {cert.issuedDate} • ID: {cert.certificateId}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <a
                href={cert.pdfPath}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-btn pixel-btn-cyan inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Open Original PDF
              </a>
              <button
                type="button"
                onClick={onClose}
                className="rounded border border-slate-600 p-1.5 text-slate-200 hover:border-rose-400 hover:text-white"
                aria-label="Close certificate"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
          <iframe src={`${cert.pdfPath}#view=Fit`} title={cert.title} className="w-full flex-1 bg-slate-900" />
          <div className="border-t border-slate-800 bg-slate-950 px-4 py-2 text-center font-mono-code text-[10px] text-slate-400">
            Exact untouched original Oracle PDF. Use Open Original PDF above if inline preview is disabled by your browser.
          </div>
        </div>
      </div>
    );
  }

  // Developer Reveal Finale (W7 Explorer Completion Card)
  if (payload.kind === 'developer-reveal') {
    return (
      <DeveloperRevealModal
        onOpenPortfolioSection={onOpenPortfolioSection}
        onReturnToMenu={onReturnToMenu}
      />
    );
  }

  if (payload.kind === 'burn-x') {
    return (
      <BurnXPuzzle
        onClose={onClose}
        onOpenDossier={() => onOpenPortfolioSection('projects')}
      />
    );
  }

  if (payload.kind === 'nirvana-space') {
    return (
      <NirvanaEqPuzzle
        onClose={onClose}
        onOpenDossier={() => onOpenPortfolioSection('projects')}
      />
    );
  }

  if (payload.kind === 'sixthsense') {
    return (
      <SixthSensePuzzle
        onClose={onClose}
        onOpenDossier={() => onOpenPortfolioSection('projects')}
      />
    );
  }

  return <ChallengeQuizModal challengeId={payload.id} onClose={onClose} />;
};

const SkillGroupModal: React.FC<{ title: string; skillIds: string[]; onClose: () => void }> = ({
  title,
  skillIds,
  onClose,
}) => {
  const skills = SKILLS_DATA.filter((s) => skillIds.includes(s.id));
  const [newCount, setNewCount] = useState(0);

  useEffect(() => {
    let added = 0;
    skills.forEach((sk) => {
      if (saveManager.unlockSkill(sk.id, 25)) added += 1;
    });
    if (added > 0) {
      setNewCount(added);
      audioManager.playPuzzleCorrect();
      achievementManager.unlock('scholar-unlock');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title]);

  return (
    <ModalShell title={`SKILL CODEX — ${title.toUpperCase()}`} onClose={onClose}>
      <div className="space-y-2.5">
        {skills.map((sk) => (
          <div key={sk.id} className="rounded border border-cyan-500/30 bg-slate-900/90 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="font-pixel-ui text-xs font-bold text-amber-300">{sk.name}</span>
              <span className="font-mono-code text-[9px] text-emerald-300">Unlocked</span>
            </div>
            <p className="mt-1 text-xs text-slate-300">{sk.description}</p>
          </div>
        ))}
      </div>
      {newCount > 0 && (
        <p className="mt-3 text-center font-mono-code text-xs text-emerald-300">
          +{newCount * 25} XP • Added {newCount} skill(s) to Knowledge Codex!
        </p>
      )}
      <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary mt-4 w-full py-2.5 text-xs">
        Continue Climbing
      </button>
    </ModalShell>
  );
};

const SecretDevRoomModal: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  useEffect(() => {
    saveManager.markSecretRoomFound(200);
    achievementManager.unlock('easter-egg');
  }, []);

  return (
    <ModalShell title="SECRET ARCADE — BEHIND THE BUILD" onClose={onClose}>
      <div className="space-y-4 text-xs text-slate-200">
        <div className="flex items-center gap-3 rounded border border-fuchsia-400/40 bg-fuchsia-950/25 p-3.5">
          <Gamepad2 className="h-8 w-8 shrink-0 text-fuchsia-300" />
          <div>
            <div className="font-pixel-ui text-xs font-bold text-fuchsia-200">
              You Found the Hidden Developer Room! (+200 XP)
            </div>
            <p className="mt-0.5 text-slate-300">
              Welcome behind the curtain of The Developer Adventure.
            </p>
          </div>
        </div>
        <div className="space-y-1.5 rounded border border-slate-700 bg-slate-900/80 p-3.5 leading-relaxed">
          <p>• <strong className="text-cyan-300">Zero external sprites/MP3s:</strong> Every character frame, gym treadmill, headphone statue, vinyl disc, glowing hand hologram, and 10 chiptune music loops are generated procedurally in TypeScript + Web Audio API.</p>
          <p>• <strong className="text-amber-300">Physics &amp; Juice:</strong> Phaser 3 Arcade Physics at crisp 640×360 pixel scaling with coyote time, jump buffering, variable jump height, mid-air dash afterimages, wall-slide/wall-jump, squash-and-stretch, and hitstop.</p>
          <p>• <strong className="text-emerald-300">Single Source of Truth:</strong> Game dialogues, skill codices, project showcases, and the Portfolio all read directly from <code className="text-amber-200">src/game/data/</code>.</p>
        </div>
        <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary w-full py-2.5 text-xs">
          Back to Achievement Castle
        </button>
      </div>
    </ModalShell>
  );
};

const DeveloperRevealModal: React.FC<{
  onOpenPortfolioSection: (sec: string) => void;
  onReturnToMenu: () => void;
}> = ({ onOpenPortfolioSection, onReturnToMenu }) => {
  const save = saveManager.getSnapshot();
  const [copied, setCopied] = useState(false);

  const fmtTime = (ms: number | null) => {
    if (!ms) return '—';
    const sec = Math.floor(ms / 1000);
    return `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`;
  };

  const copyUrl = () => {
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/90 p-3 sm:p-5 backdrop-blur-md">
      <div className="pixel-panel-gold adventure-scroll max-h-[92vh] w-full max-w-3xl overflow-y-auto p-6 sm:p-8 text-center">
        <div className="flex items-center justify-center gap-5">
          <CoreRing save={save} size={86} />
          <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-amber-300 bg-gradient-to-br from-cyan-500/30 to-amber-500/30 shadow-[0_0_28px_rgba(253,224,71,0.35)]">
            <Trophy className="h-8 w-8 text-amber-300" />
          </div>
        </div>

        <div className="mt-2 font-mono-code text-xs uppercase tracking-widest text-cyan-300">
          Explorer Completion Card • Digital Core Restored
        </div>
        <h2 className="mt-2 font-pixel text-base leading-relaxed text-amber-300 sm:text-xl">
          Every Developer Has a Story.
          <br />
          Thank You for Exploring Mine.
        </h2>

        <div className="mt-4 rounded border border-cyan-500/30 bg-slate-900/90 p-4">
          <h3 className="text-xl font-bold text-white">{PERSONAL_PROFILE.fullName}</h3>
          <p className="mt-1 text-xs font-medium text-cyan-300">{PERSONAL_PROFILE.headline}</p>
          <p className="mx-auto mt-2 max-w-xl text-xs leading-relaxed text-slate-300">
            {PERSONAL_PROFILE.summary}
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
          {[
            { label: 'Total XP', val: `${save.xp}` },
            { label: 'Coins', val: `${save.coins}` },
            { label: 'Skills', val: `${save.unlockedSkills.length}/14` },
            { label: 'Badges', val: `${save.unlockedAchievements.length}` },
            { label: 'Best Time', val: fmtTime(save.speedrunBestMs) },
          ].map((stat) => (
            <div key={stat.label} className="rounded border border-slate-700 bg-slate-950/75 p-2.5">
              <div className="text-[10px] text-slate-400">{stat.label}</div>
              <div className="mt-0.5 font-mono-code text-sm font-bold text-amber-300">{stat.val}</div>
            </div>
          ))}
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 text-[11px]">
          {[
            { label: 'GitHub', icon: <Github className="h-3.5 w-3.5" />, href: PERSONAL_PROFILE.links.github },
            { label: 'LinkedIn', icon: <Linkedin className="h-3.5 w-3.5" />, href: PERSONAL_PROFILE.links.linkedin },
            {
              label: 'Email',
              icon: <Mail className="h-3.5 w-3.5" />,
              href: PERSONAL_PROFILE.links.email ? `mailto:${PERSONAL_PROFILE.links.email}` : null,
            },
            { label: 'Resume PDF', icon: <FileText className="h-3.5 w-3.5" />, href: PERSONAL_PROFILE.links.resumePdf },
          ].map((item) =>
            item.href ? (
              <a
                key={item.label}
                href={item.href}
                target={item.label === 'Email' ? undefined : '_blank'}
                rel={item.label === 'Email' ? undefined : 'noopener noreferrer'}
                className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-1.5 py-2"
              >
                {item.icon} {item.label}
              </a>
            ) : (
              <span
                key={item.label}
                className="inline-flex items-center justify-center gap-1.5 rounded border border-slate-800 bg-slate-950/70 py-2 font-mono-code text-[10px] text-slate-500"
              >
                {item.icon} {item.label} (pending)
              </span>
            )
          )}
        </div>

        <div className="mt-5 grid grid-cols-1 gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={() => onOpenPortfolioSection('projects')}
            className="pixel-btn pixel-btn-cyan inline-flex items-center justify-center gap-1.5 py-2.5 text-xs"
          >
            <FolderKanban className="h-4 w-4" /> View 3 Projects
          </button>
          <button
            type="button"
            onClick={() => onOpenPortfolioSection('certifications')}
            className="pixel-btn pixel-btn-primary inline-flex items-center justify-center gap-1.5 py-2.5 text-xs"
          >
            <Award className="h-4 w-4" /> Oracle PDFs
          </button>
          <button
            type="button"
            onClick={() => onOpenPortfolioSection('home')}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-1.5 py-2.5 text-xs"
          >
            <Briefcase className="h-4 w-4" /> Full Portfolio
          </button>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <button
            type="button"
            onClick={copyUrl}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 py-2 text-xs"
          >
            {copied ? <Check className="h-4 w-4 text-emerald-300" /> : <Copy className="h-4 w-4 text-cyan-300" />}
            {copied ? 'Link Copied!' : 'Copy Adventure Link'}
          </button>
          <button
            type="button"
            onClick={onReturnToMenu}
            className="pixel-btn pixel-btn-secondary inline-flex items-center justify-center gap-2 py-2 text-xs"
          >
            <Home className="h-4 w-4" /> Title Screen
          </button>
        </div>
      </div>
    </div>
  );
};

const SkillCardModal: React.FC<{ skillId: string; onClose: () => void }> = ({ skillId, onClose }) => {
  const skill = SKILLS_DATA.find((s) => s.id === skillId) ?? SKILLS_DATA[0];
  const [newlyUnlocked, setNewlyUnlocked] = useState(false);

  useEffect(() => {
    const unlocked = saveManager.unlockSkill(skill.id, 30);
    if (unlocked) {
      setNewlyUnlocked(true);
      audioManager.playPuzzleCorrect();
      achievementManager.unlock('scholar-unlock');
    }
  }, [skill.id]);

  return (
    <ModalShell title={`SKILL UNLOCKED — ${skill.name.toUpperCase()}`} onClose={onClose}>
      <div className="space-y-4 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border-2 border-cyan-300 bg-cyan-500/20">
          <Sparkles className="h-7 w-7 text-cyan-300" />
        </div>
        <div>
          <span className="rounded border border-amber-300/40 bg-amber-500/10 px-2.5 py-0.5 font-mono-code text-[10px] text-amber-200">
            {skill.category} • {skill.worldStage}
          </span>
          <h3 className="mt-2 font-pixel text-base text-white">{skill.name}</h3>
          <p className="mt-2 text-sm text-slate-300">{skill.description}</p>
        </div>
        {newlyUnlocked && (
          <div className="font-mono-code text-xs text-emerald-300">+30 XP • Saved to Knowledge Codex</div>
        )}
        <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary w-full py-2.5 text-xs">
          Continue Exploring
        </button>
      </div>
    </ModalShell>
  );
};

const ModalShell: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({
  title,
  onClose,
  children,
}) => (
  <div className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/80 p-3 sm:p-5 backdrop-blur-sm">
    <div className="pixel-panel-gold adventure-scroll max-h-[90vh] w-full max-w-2xl overflow-y-auto p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-700 pb-3">
        <h3 className="font-pixel-ui text-sm font-bold text-amber-300">{title}</h3>
        <button
          type="button"
          onClick={onClose}
          className="rounded border border-slate-600 p-1 text-slate-300 hover:border-rose-400 hover:text-white"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {children}
    </div>
  </div>
);

const BurnXPuzzle: React.FC<{ onClose: () => void; onOpenDossier: () => void }> = ({
  onClose,
  onOpenDossier,
}) => {
  const options = BURN_X_PAIRS.map((p) => p.answer);
  const [picks, setPicks] = useState<string[]>(['', '', '', '']);
  const [solved, setSolved] = useState(false);
  const [error, setError] = useState('');

  const check = () => {
    const ok = BURN_X_PAIRS.every((p, idx) => picks[idx] === p.answer);
    if (ok) {
      setSolved(true);
      setError('');
      saveManager.completePuzzle('burn-x', 120);
      achievementManager.unlock('burn-x-cleared');
      audioManager.playPuzzleCorrect();
    } else {
      setError('One or more fitness modules do not match yet. Check each pairing!');
      audioManager.playPuzzleWrong();
    }
  };

  return (
    <ModalShell title="BURN X — WORKOUT & NUTRITION CONSOLE" onClose={onClose}>
      <p className="mb-4 text-xs text-slate-300">
        Match each proposed BURN X fitness goal with its balanced workout or nutrition module to unlock the project dossier.
      </p>
      <div className="space-y-2.5">
        {BURN_X_PAIRS.map((pair, idx) => (
          <div key={pair.goal} className="flex flex-col gap-2 rounded border border-slate-700 bg-slate-900 p-3 sm:flex-row sm:items-center sm:justify-between">
            <span className="font-mono-code text-xs font-semibold text-emerald-300">{pair.goal}</span>
            <select
              value={picks[idx]}
              onChange={(e) => {
                const next = [...picks];
                next[idx] = e.target.value;
                setPicks(next);
              }}
              className="rounded border border-slate-600 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
            >
              <option value="">Select module…</option>
              {options.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
      {solved ? (
        <div className="mt-4 space-y-3 rounded border border-emerald-400/40 bg-emerald-950/30 p-3 text-center">
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> BURN X Puzzle Complete! (+120 XP)
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={onOpenDossier} className="pixel-btn pixel-btn-cyan px-4 py-2 text-xs">
              Inspect BURN X Dossier
            </button>
            <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary px-4 py-2 text-xs">
              Continue Lab
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={check} className="pixel-btn pixel-btn-primary mt-4 w-full py-2.5 text-xs">
          Verify Fitness Plan
        </button>
      )}
    </ModalShell>
  );
};

const NirvanaEqPuzzle: React.FC<{ onClose: () => void; onOpenDossier: () => void }> = ({
  onClose,
  onOpenDossier,
}) => {
  const [levels, setLevels] = useState<number[]>([2, 4, 1, 2, 3]);
  const [solved, setSolved] = useState(false);

  const updateBand = (idx: number, val: number) => {
    const next = [...levels];
    next[idx] = val;
    setLevels(next);
    audioManager.unlock();
    audioManager.playPreviewBand(EQ_BANDS[idx].freq * (0.85 + val * 0.08));
    if (EQ_BANDS.every((b, i) => Math.abs(next[i] - b.target) <= 0)) {
      setSolved(true);
      saveManager.completePuzzle('nirvana-space', 120);
      achievementManager.unlock('nirvana-cleared');
      audioManager.playPuzzleCorrect();
    }
  };

  return (
    <ModalShell title="NIRVANA SPACE — SOUND STUDIO EQ MATCHER" onClose={onClose}>
      <p className="mb-3 text-xs text-slate-300">
        Adjust the 5 Equalizer APO sliders to match the glowing yellow target markers across all frequency bands.
      </p>
      <div className="grid grid-cols-5 gap-3 rounded border border-purple-500/30 bg-[#120922] p-4">
        {EQ_BANDS.map((band, idx) => {
          const matched = levels[idx] === band.target;
          return (
            <div key={band.label} className="flex flex-col items-center gap-2">
              <div className="relative flex h-28 w-10 items-end justify-center rounded border border-slate-700 bg-slate-950 p-1">
                <div
                  className="w-full rounded-sm transition-all"
                  style={{
                    height: `${(levels[idx] / 5) * 100}%`,
                    backgroundColor: matched ? '#34d399' : '#a855f7',
                  }}
                />
                <div
                  className="absolute inset-x-0 h-1 bg-amber-300 shadow-[0_0_6px_#fde047]"
                  style={{ bottom: `${(band.target / 5) * 100}%` }}
                  title={`Target: ${band.target}`}
                />
              </div>
              <input
                type="range"
                min={1}
                max={5}
                step={1}
                value={levels[idx]}
                onChange={(e) => updateBand(idx, Number(e.target.value))}
                className="w-full accent-purple-400"
              />
              <span className="font-mono-code text-[10px] text-purple-200 flex items-center gap-1">
                <Volume2 className="h-2.5 w-2.5" /> {band.label}
              </span>
              <span className="font-mono-code text-[9px] text-slate-400">
                {levels[idx]}/{band.target}
              </span>
            </div>
          );
        })}
      </div>
      {solved && (
        <div className="mt-4 space-y-3 rounded border border-emerald-400/40 bg-emerald-950/30 p-3 text-center">
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> EQ Profile Matched! (+120 XP)
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={onOpenDossier} className="pixel-btn pixel-btn-cyan px-4 py-2 text-xs">
              Inspect NIRVANA SPACE Dossier
            </button>
            <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary px-4 py-2 text-xs">
              Continue Lab
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
};

const SixthSensePuzzle: React.FC<{ onClose: () => void; onOpenDossier: () => void }> = ({
  onClose,
  onOpenDossier,
}) => {
  const actions = GESTURE_PAIRS.map((g) => g.action);
  const [picks, setPicks] = useState<string[]>(GESTURE_PAIRS.map(() => ''));
  const [solved, setSolved] = useState(false);
  const [error, setError] = useState('');

  const check = () => {
    const ok = GESTURE_PAIRS.every((g, i) => picks[i] === g.action);
    if (ok) {
      setSolved(true);
      setError('');
      saveManager.completePuzzle('sixthsense', 120);
      achievementManager.unlock('sixthsense-cleared');
      audioManager.playPuzzleCorrect();
    } else {
      setError('Some gesture mappings do not match. Check each action carefully!');
      audioManager.playPuzzleWrong();
    }
  };

  return (
    <ModalShell title="SIXTHSENSE — HAND GESTURE MAPPING TERMINAL" onClose={onClose}>
      <p className="mb-3 text-xs text-slate-300">
        Map all 6 configurable MediaPipe hand gestures to their desktop control actions.
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {GESTURE_PAIRS.map((gp, idx) => (
          <div key={gp.gesture} className="rounded border border-cyan-500/30 bg-slate-900 p-2.5 text-xs">
            <div className="mb-1.5 font-mono-code font-semibold text-amber-200">{gp.gesture}</div>
            <select
              value={picks[idx]}
              onChange={(e) => {
                const next = [...picks];
                next[idx] = e.target.value;
                setPicks(next);
              }}
              className="w-full rounded border border-slate-600 bg-slate-950 px-2 py-1 text-xs text-white"
            >
              <option value="">Map action…</option>
              {actions.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {error && <p className="mt-3 text-xs text-rose-300">{error}</p>}
      {solved ? (
        <div className="mt-4 space-y-3 rounded border border-emerald-400/40 bg-emerald-950/30 p-3 text-center">
          <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-300">
            <CheckCircle2 className="h-4 w-4" /> Gesture Calibration Complete! (+120 XP)
          </div>
          <div className="flex flex-wrap justify-center gap-2">
            <button type="button" onClick={onOpenDossier} className="pixel-btn pixel-btn-cyan px-4 py-2 text-xs">
              Inspect SIXTHSENSE Dossier
            </button>
            <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary px-4 py-2 text-xs">
              Continue Lab
            </button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={check} className="pixel-btn pixel-btn-primary mt-4 w-full py-2.5 text-xs">
          Verify Gesture Mappings
        </button>
      )}
    </ModalShell>
  );
};

const ChallengeQuizModal: React.FC<{ challengeId: string; onClose: () => void }> = ({
  challengeId,
  onClose,
}) => {
  const ch = CHALLENGES_DATA.find((c) => c.id === challengeId) ?? CHALLENGES_DATA[0];
  const [selected, setSelected] = useState<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(ch.timeLimitSec);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    if (selected !== null || timedOut) return;
    const t = window.setInterval(() => {
      setTimeLeft((s) => {
        if (s <= 1) {
          setTimedOut(true);
          audioManager.playPuzzleWrong();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [selected, timedOut]);

  const handlePick = (idx: number) => {
    if (selected !== null || timedOut) return;
    setSelected(idx);
    if (idx === ch.correctIndex) {
      saveManager.completePuzzle(ch.id, ch.xpReward);
      achievementManager.unlock('challenge-victor');
      audioManager.playPuzzleCorrect();
    } else {
      audioManager.playPuzzleWrong();
    }
  };

  const handleRetry = () => {
    setSelected(null);
    setTimedOut(false);
    setTimeLeft(ch.timeLimitSec);
  };

  const finished = selected !== null || timedOut;

  return (
    <ModalShell title={`CHALLENGE ${ch.number}: ${ch.title.toUpperCase()}`} onClose={onClose}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="rounded border border-cyan-500/40 bg-cyan-950/50 px-2 py-0.5 font-mono-code text-[10px] text-cyan-200">
            {ch.domain}
          </span>
          <span className="rounded border border-amber-500/40 bg-amber-950/50 px-2 py-0.5 font-mono-code text-[10px] text-amber-200">
            {ch.difficulty} • +{ch.xpReward} XP
          </span>
        </div>
        <span className={`inline-flex items-center gap-1 font-mono-code ${timeLeft <= 8 ? 'text-rose-400' : 'text-slate-300'}`}>
          <Timer className="h-3.5 w-3.5" /> {timedOut ? "Time's up!" : `${timeLeft}s`}
        </span>
      </div>

      <p className="text-sm font-medium text-white">{ch.prompt}</p>
      {ch.codeSnippet && (
        <pre className="mt-3 overflow-x-auto rounded border border-slate-700 bg-slate-950 p-3 font-mono-code text-xs text-cyan-200">
          {ch.codeSnippet}
        </pre>
      )}

      <div className="mt-4 space-y-2">
        {ch.options.map((opt, idx) => {
          const isChosen = selected === idx;
          const isRight = idx === ch.correctIndex;
          const style = !finished
            ? 'border-slate-700 bg-slate-900 hover:border-cyan-400'
            : isRight
            ? 'border-emerald-400 bg-emerald-950/50 text-emerald-100'
            : isChosen
            ? 'border-rose-400 bg-rose-950/50 text-rose-100'
            : 'border-slate-800 bg-slate-950/60 opacity-60';
          return (
            <button
              key={opt}
              type="button"
              disabled={finished}
              onClick={() => handlePick(idx)}
              className={`flex w-full items-center justify-between gap-2 rounded border-2 px-3.5 py-2.5 text-left text-xs transition-colors ${style}`}
            >
              <span>{opt}</span>
              {finished && isRight && <CheckCircle2 className="h-4 w-4 text-emerald-300" />}
              {finished && isChosen && !isRight && <XCircle className="h-4 w-4 text-rose-300" />}
            </button>
          );
        })}
      </div>

      {finished && (
        <div className="mt-4 rounded border border-slate-700 bg-slate-950/80 p-3 text-xs text-slate-200">
          <div className={`mb-1 font-semibold ${selected === ch.correctIndex ? 'text-emerald-300' : 'text-amber-300'}`}>
            {timedOut
              ? "Time's up! Review the answer or retry:"
              : selected === ch.correctIndex
              ? `Correct! +${ch.xpReward} XP earned.`
              : 'Not quite — here is why:'}
          </div>
          <p>{ch.explanation}</p>
          <div className="mt-3 flex gap-2">
            {selected !== ch.correctIndex && (
              <button type="button" onClick={handleRetry} className="pixel-btn pixel-btn-secondary flex-1 py-2 text-xs">
                Retry Quiz
              </button>
            )}
            <button type="button" onClick={onClose} className="pixel-btn pixel-btn-primary flex-1 py-2 text-xs">
              Continue Dimension
            </button>
          </div>
        </div>
      )}
    </ModalShell>
  );
};
