import React, { useState } from 'react';
import {
  Activity,
  Headphones,
  Hand,
  Cpu,
  Layers,
  CheckCircle2,
  Info,
  Github,
  ExternalLink,
  Sparkles,
} from 'lucide-react';
import { PROJECTS_DATA } from '../../game/data/projects';
import type { FeatureStatus, ProjectItem } from '../../game/data/types';

function statusBadge(status: FeatureStatus) {
  switch (status) {
    case 'implemented':
      return (
        <span className="inline-flex items-center gap-1 rounded border border-emerald-500/40 bg-emerald-950/60 px-1.5 py-0.5 font-mono-code text-[9px] text-emerald-300">
          <CheckCircle2 className="h-2.5 w-2.5" /> Implemented
        </span>
      );
    case 'windows-audio':
      return (
        <span className="inline-flex items-center gap-1 rounded border border-sky-500/40 bg-sky-950/60 px-1.5 py-0.5 font-mono-code text-[9px] text-sky-300">
          <Info className="h-2.5 w-2.5" /> Windows Audio
        </span>
      );
    case 'experimental':
    case 'unsupported':
    case 'recommended-scope':
    case 'target-feature':
      return (
        <span className="inline-flex items-center gap-1 rounded border border-cyan-500/40 bg-cyan-950/50 px-1.5 py-0.5 font-mono-code text-[9px] text-cyan-200">
          Module
        </span>
      );
  }
}

/**
 * Clean conceptual pixel-style lab preview SVGs (explicitly labeled as concept schematics, NOT fake screenshots).
 */
const LabEnvironmentPreview: React.FC<{ project: ProjectItem }> = ({ project }) => {
  if (project.environmentTheme === 'fitness-lab') {
    return (
      <div className="relative overflow-hidden rounded border-2 border-emerald-500/40 bg-[#061816] p-4">
        <div className="mb-2 flex items-center justify-between text-[10px] font-mono-code text-emerald-300">
          <span>WORLD 3-1 CONCEPT PREVIEW • FITNESS LAB</span>
          <span className="opacity-75">Schematic</span>
        </div>
        <svg
          viewBox="0 0 360 110"
          className="h-28 w-full"
          role="img"
          aria-label="BURN X Fitness Lab conceptual schematic showing digital workout screen, AI recommendation terminal, and nutrition bars"
        >
          <rect width="360" height="110" fill="#071e1b" />
          {/* Grid lines */}
          {Array.from({ length: 12 }).map((_, i) => (
            <line key={i} x1={i * 32} y1={0} x2={i * 32} y2={110} stroke="#0f3d37" strokeWidth="1" />
          ))}
          {/* Floor */}
          <rect x="0" y="92" width="360" height="18" fill="#0f766e" />
          <rect x="0" y="92" width="360" height="3" fill="#34d399" />
          {/* Digital workout screen */}
          <rect x="30" y="22" width="94" height="54" rx="3" fill="#0f172a" stroke="#10b981" strokeWidth="2" />
          <polyline points="40,56 54,48 68,52 82,34 96,42 114,30" fill="none" stroke="#34d399" strokeWidth="2.5" />
          <rect x="40" y="64" width="38" height="4" fill="#6ee7b7" />
          {/* AI recommendation terminal */}
          <rect x="150" y="34" width="58" height="58" rx="2" fill="#1e293b" stroke="#2dd4bf" strokeWidth="2" />
          <rect x="158" y="42" width="42" height="24" fill="#022c22" />
          <rect x="162" y="48" width="20" height="3" fill="#34d399" />
          <rect x="162" y="55" width="30" height="3" fill="#fde047" />
          {/* Nutrition station bars */}
          <rect x="236" y="22" width="96" height="54" rx="3" fill="#0f172a" stroke="#34d399" strokeWidth="2" />
          <rect x="252" y="52" width="12" height="18" fill="#34d399" />
          <rect x="272" y="38" width="12" height="32" fill="#2dd4bf" />
          <rect x="292" y="46" width="12" height="24" fill="#fbbf24" />
          <rect x="312" y="34" width="12" height="36" fill="#38bdf8" />
        </svg>
      </div>
    );
  }

  if (project.environmentTheme === 'sound-studio') {
    const bars = [26, 42, 58, 36, 62, 48, 32, 54, 40, 28];
    return (
      <div className="relative overflow-hidden rounded border-2 border-purple-500/40 bg-[#120922] p-4">
        <div className="mb-2 flex items-center justify-between text-[10px] font-mono-code text-purple-300">
          <span>WORLD 3-2 CONCEPT PREVIEW • SOUND STUDIO</span>
          <span className="opacity-75">Schematic</span>
        </div>
        <svg
          viewBox="0 0 360 110"
          className="h-28 w-full"
          role="img"
          aria-label="NIRVANA SPACE Sound Studio conceptual schematic showing a floating 10-band equalizer display"
        >
          <rect width="360" height="110" fill="#160a2b" />
          <rect x="0" y="92" width="360" height="18" fill="#581c87" />
          <rect x="0" y="92" width="360" height="3" fill="#c084fc" />
          {/* Floating 10-band EQ display */}
          <rect x="40" y="14" width="280" height="66" rx="4" fill="#0f172a" stroke="#a855f7" strokeWidth="2" />
          {bars.map((bh, idx) => (
            <g key={idx}>
              <rect x={64 + idx * 24} y={70 - bh} width={14} height={bh} fill={idx % 2 === 0 ? '#a855f7' : '#38bdf8'} rx="1" />
              <rect x={64 + idx * 24} y={70 - bh - 5} width={14} height={3} fill="#fde047" />
            </g>
          ))}
        </svg>
      </div>
    );
  }

  // Vision Research Lab
  const landmarks: [number, number][] = [
    [180, 76], [166, 68], [156, 56], [148, 44], [144, 34],
    [170, 52], [168, 36], [168, 25], [168, 17],
    [180, 49], [180, 32], [180, 20], [180, 12],
    [190, 52], [192, 36], [194, 25], [195, 17],
    [200, 58], [206, 46], [210, 38], [214, 30],
  ];
  const bones: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [0, 9], [9, 10], [10, 11], [11, 12],
    [0, 13], [13, 14], [14, 15], [15, 16],
    [0, 17], [17, 18], [18, 19], [19, 20],
    [5, 9], [9, 13], [13, 17],
  ];
  return (
    <div className="relative overflow-hidden rounded border-2 border-cyan-500/40 bg-[#051424] p-4">
      <div className="mb-2 flex items-center justify-between text-[10px] font-mono-code text-cyan-300">
        <span>WORLD 3-3 CONCEPT PREVIEW • VISION RESEARCH LAB</span>
        <span className="opacity-75">21-Landmark Schematic</span>
      </div>
      <svg
        viewBox="0 0 360 110"
        className="h-28 w-full"
        role="img"
        aria-label="SIXTHSENSE Vision Research Lab conceptual schematic showing 21-point hand landmark tracking and gesture mappings"
      >
        <rect width="360" height="110" fill="#06182c" />
        <rect x="0" y="92" width="360" height="18" fill="#0e7490" />
        <rect x="0" y="92" width="360" height="3" fill="#22d3ee" />
        {/* Side HUD panels */}
        <rect x="20" y="20" width="90" height="58" rx="3" fill="#0f172a" stroke="#06b6d4" strokeWidth="1.5" />
        <text x="30" y="38" fill="#67e8f9" fontSize="8" fontFamily="monospace">HAND: DETECTED</text>
        <text x="30" y="52" fill="#a5f3fc" fontSize="8" fontFamily="monospace">POINTS: 21</text>
        <text x="30" y="66" fill="#fde047" fontSize="8" fontFamily="monospace">MAP: CURSOR</text>

        <rect x="250" y="20" width="90" height="58" rx="3" fill="#0f172a" stroke="#06b6d4" strokeWidth="1.5" />
        <text x="260" y="38" fill="#67e8f9" fontSize="8" fontFamily="monospace">PINCH → CLICK</text>
        <text x="260" y="52" fill="#a5f3fc" fontSize="8" fontFamily="monospace">PALM → PAUSE</text>
        <text x="260" y="66" fill="#fde047" fontSize="8" fontFamily="monospace">FIST → SCROLL</text>

        {/* Hand bones & landmarks */}
        {bones.map(([a, b], idx) => (
          <line
            key={idx}
            x1={landmarks[a][0]}
            y1={landmarks[a][1]}
            x2={landmarks[b][0]}
            y2={landmarks[b][1]}
            stroke="#06b6d4"
            strokeWidth="2"
          />
        ))}
        {landmarks.map(([lx, ly], idx) => (
          <circle key={idx} cx={lx} cy={ly} r={idx === 0 ? 3.5 : 2.5} fill="#fde047" />
        ))}
      </svg>
    </div>
  );
};

interface ProjectShowcaseProps {
  initialProjectId?: ProjectItem['id'];
}

export const ProjectShowcase: React.FC<ProjectShowcaseProps> = ({ initialProjectId = 'burn-x' }) => {
  const [selectedId, setSelectedId] = useState<ProjectItem['id']>(initialProjectId);
  const project = PROJECTS_DATA.find((p) => p.id === selectedId) ?? PROJECTS_DATA[0];

  const getIcon = (id: ProjectItem['id']) => {
    if (id === 'burn-x') return <Activity className="h-4 w-4 text-emerald-300" />;
    if (id === 'nirvana-space') return <Headphones className="h-4 w-4 text-purple-300" />;
    return <Hand className="h-4 w-4 text-cyan-300" />;
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="font-pixel-ui text-base font-bold text-white">Approved Projects (3 / 3)</h2>
          <p className="text-xs text-slate-400">
            Strictly verified portfolio scope: BURN X, NIRVANA SPACE, and SIXTHSENSE.
          </p>
        </div>
      </div>

      {/* Selector Tabs */}
      <div className="grid grid-cols-1 gap-2.5 xl:grid-cols-3">
        {PROJECTS_DATA.map((p) => {
          const active = p.id === project.id;
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => setSelectedId(p.id)}
              className={`flex items-center gap-2.5 rounded border-2 px-3 py-2.5 text-left transition-all ${
                active
                  ? 'border-amber-300 bg-slate-800/95 shadow-[0_0_16px_rgba(245,158,11,0.15)]'
                  : 'border-slate-700 bg-slate-900/70 hover:border-slate-500'
              }`}
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded border border-slate-600 bg-slate-950">
                {getIcon(p.id)}
              </div>
              <div className="min-w-0 flex-1">
                <div className="font-pixel-ui text-[11px] font-bold leading-snug text-white xl:text-xs">
                  {p.title}
                </div>
                <div className="text-[10px] leading-snug text-slate-400">
                  {p.id === 'burn-x'
                    ? 'AI Fitness (Web & Mobile)'
                    : p.id === 'nirvana-space'
                    ? 'Windows BT Audio Companion'
                    : 'CV Gesture PC Control'}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Active Project Dossier */}
      <div className="rounded border-2 border-slate-700 bg-slate-900/90 p-4 sm:p-5 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-pixel text-base text-amber-300 sm:text-lg">{project.title}</h3>
              <span
                className="rounded border px-2 py-0.5 font-mono-code text-[10px]"
                style={{
                  borderColor: `${project.accentColor}88`,
                  color: project.accentColor,
                  backgroundColor: `${project.accentColor}15`,
                }}
              >
                {project.developmentStatus}
              </span>
            </div>
            <p className="mt-1 text-xs font-medium text-slate-300">{project.category}</p>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">{project.description}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {project.githubUrl ? (
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-btn pixel-btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
              >
                <Github className="h-3.5 w-3.5" /> GitHub
              </a>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-950/70 px-2.5 py-1.5 font-mono-code text-[10px] text-slate-400"
                title="Configure githubUrl in src/game/data/projects.ts once published"
              >
                <Github className="h-3.5 w-3.5" /> GitHub link pending
              </span>
            )}
            {project.liveDemoUrl ? (
              <a
                href={project.liveDemoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pixel-btn pixel-btn-cyan inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
              >
                <ExternalLink className="h-3.5 w-3.5" /> Live Demo
              </a>
            ) : null}
          </div>
        </div>

        {/* Concept preview */}
        <LabEnvironmentPreview project={project} />

        {/* Tech Stack + Architecture */}
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="mb-2.5 flex items-center gap-2 font-pixel-ui text-xs text-cyan-300">
              <Cpu className="h-4 w-4" /> Technology Stack
            </div>
            <div className="space-y-3">
              {project.techStack.map((grp) => (
                <div key={grp.group}>
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-1 text-[11px]">
                    <span className="font-semibold text-slate-200">{grp.group}</span>
                    <span className="font-mono-code text-[9px] text-slate-400">{grp.statusLabel}</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {grp.items.map((tech) => (
                      <span
                        key={tech}
                        className="rounded border border-slate-700 bg-slate-900 px-2 py-0.5 font-mono-code text-[10px] text-slate-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded border border-slate-800 bg-slate-950/60 p-3.5">
            <div className="mb-2.5 flex items-center gap-2 font-pixel-ui text-xs text-emerald-300">
              <Layers className="h-4 w-4" /> Architecture Modules
            </div>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {project.architectureModules.map((mod) => (
                <li key={mod} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" style={{ backgroundColor: project.accentColor }} />
                  <span>{mod}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* SIXTHSENSE gesture mappings */}
        {project.gestureMappings && (
          <div className="rounded border border-cyan-500/30 bg-cyan-950/15 p-3.5">
            <div className="mb-2.5 font-pixel-ui text-xs text-cyan-300">Configurable Gesture Mappings</div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {project.gestureMappings.map((gm) => (
                <div key={gm.gesture} className="rounded border border-slate-800 bg-slate-950/70 p-2.5 text-xs">
                  <div className="font-mono-code font-semibold text-amber-200">{gm.gesture}</div>
                  <div className="mt-0.5 text-slate-300">{gm.action}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* SIXTHSENSE performance goals */}
        {project.performanceGoals && (
          <div className="rounded border border-slate-700 bg-slate-950/65 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-pixel-ui text-xs text-amber-300">Target Hardware &amp; Optimization Goals</span>
              <span className="font-mono-code text-[10px] text-slate-400">
                {project.performanceGoals.hardware.join(' • ')}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {project.performanceGoals.targets.map((t) => (
                <div key={t.metric} className="rounded border border-slate-800 bg-slate-900 p-2 text-center">
                  <div className="text-[10px] text-slate-400">{t.metric}</div>
                  <div className="mt-0.5 font-mono-code text-[11px] font-semibold text-cyan-200">{t.goal}</div>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">{project.performanceGoals.disclaimer}</p>
          </div>
        )}

        {/* Features list */}
        <div className="rounded border border-slate-800 bg-slate-950/60 p-3.5">
          <div className="mb-2.5 font-pixel-ui text-xs text-slate-200">
            Key Features &amp; Modules ({project.features.length})
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {project.features.map((feat) => (
              <div
                key={feat.name}
                className="flex items-start justify-between gap-2 rounded border border-slate-800/90 bg-slate-900/70 px-2.5 py-2 text-xs"
              >
                <div className="min-w-0">
                  <span className="text-slate-200">{feat.name}</span>
                  {feat.note && <div className="mt-0.5 text-[10px] text-slate-400">{feat.note}</div>}
                </div>
                <div className="shrink-0">{statusBadge(feat.status)}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Innovation Lab puzzle teaser */}
        <div className="flex items-start gap-2.5 rounded border border-violet-500/30 bg-violet-950/20 p-3 text-xs text-violet-100">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-violet-300" />
          <div>
            <span className="font-semibold text-violet-200">
              In-Game Lab Mission ({project.interactivePuzzle.npcName} — {project.interactivePuzzle.npcRole}):
            </span>{' '}
            {project.interactivePuzzle.prompt} <span className="text-violet-300/80">({project.interactivePuzzle.completedSummary})</span>
          </div>
        </div>
      </div>
    </div>
  );
};
