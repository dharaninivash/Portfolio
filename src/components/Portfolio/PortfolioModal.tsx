import React, { useState } from 'react';
import {
  X,
  Home,
  User,
  GraduationCap,
  Code2,
  FolderKanban,
  Briefcase,
  Award,
  FileText,
  Mail,
  Github,
  Linkedin,
  MapPin,
  Calendar,
  Gamepad2,
  CheckCircle2,
  BookOpen,
  Instagram,
  Share2,
} from 'lucide-react';
import { IEEE_PUBLICATION, PERSONAL_PROFILE } from '../../game/data/personal';
import { EDUCATION_DATA } from '../../game/data/education';
import { EXPERIENCE_DATA } from '../../game/data/experience';
import { SKILLS_DATA } from '../../game/data/skills';
import { CERTIFICATIONS_DATA } from '../../game/data/certifications';
import { ProjectShowcase } from '../ProjectShowcase/ProjectShowcase';
import { CertificateGallery } from '../CertificateGallery/CertificateGallery';
import type { SkillCategory } from '../../game/data/types';

export type PortfolioSection =
  | 'home'
  | 'about'
  | 'education'
  | 'skills'
  | 'projects'
  | 'experience'
  | 'certifications'
  | 'resume'
  | 'contact';

interface PortfolioModalProps {
  initialSection?: PortfolioSection;
  onClose: () => void;
  onPlayGame: () => void;
}

const NAV_ITEMS: { id: PortfolioSection; label: string; icon: React.ReactNode }[] = [
  { id: 'home', label: 'Home', icon: <Home className="h-3.5 w-3.5" /> },
  { id: 'about', label: 'About Me', icon: <User className="h-3.5 w-3.5" /> },
  { id: 'education', label: 'Education', icon: <GraduationCap className="h-3.5 w-3.5" /> },
  { id: 'skills', label: 'Technical Skills', icon: <Code2 className="h-3.5 w-3.5" /> },
  { id: 'projects', label: 'Projects', icon: <FolderKanban className="h-3.5 w-3.5" /> },
  { id: 'experience', label: 'Experience', icon: <Briefcase className="h-3.5 w-3.5" /> },
  { id: 'certifications', label: 'Certifications', icon: <Award className="h-3.5 w-3.5" /> },
  { id: 'resume', label: 'Resume', icon: <FileText className="h-3.5 w-3.5" /> },
  { id: 'contact', label: 'Contact', icon: <Mail className="h-3.5 w-3.5" /> },
];

const SKILL_CATEGORIES: SkillCategory[] = [
  'Languages',
  'Data & Databases',
  'AI & Machine Learning',
  'Computer Vision',
];

export const PortfolioModal: React.FC<PortfolioModalProps> = ({
  initialSection = 'home',
  onClose,
  onPlayGame,
}) => {
  const [section, setSection] = useState<PortfolioSection>(initialSection);

  const renderSection = () => {
    switch (section) {
      case 'home':
        return (
          <div className="space-y-6">
            <div className="rounded border-2 border-cyan-500/30 bg-gradient-to-br from-slate-900 via-slate-900 to-cyan-950/35 p-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-300/40 bg-amber-400/10 px-3 py-1 font-mono-code text-[11px] text-amber-200">
                <span>{PERSONAL_PROFILE.subtitle}</span>
              </div>
              <h2 className="mt-3 text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {PERSONAL_PROFILE.fullName}
              </h2>
              <p className="mt-1 text-sm font-medium text-cyan-300">{PERSONAL_PROFILE.headline}</p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300">
                {PERSONAL_PROFILE.summary}
              </p>

              <div className="mt-5 flex flex-wrap gap-2.5">
                <button
                  type="button"
                  onClick={() => setSection('projects')}
                  className="pixel-btn pixel-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs"
                >
                  <FolderKanban className="h-4 w-4" /> Explore 3 Projects
                </button>
                <button
                  type="button"
                  onClick={() => setSection('certifications')}
                  className="pixel-btn pixel-btn-cyan inline-flex items-center gap-2 px-4 py-2 text-xs"
                >
                  <Award className="h-4 w-4" /> View Oracle Certificates
                </button>
                <button
                  type="button"
                  onClick={onPlayGame}
                  className="pixel-btn pixel-btn-secondary inline-flex items-center gap-2 px-4 py-2 text-xs"
                >
                  <Gamepad2 className="h-4 w-4 text-emerald-400" /> Play Stage 1-1
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="rounded border border-slate-700 bg-slate-900/80 p-4">
                <div className="font-mono-code text-[10px] text-emerald-300">EDUCATION</div>
                <div className="mt-1 text-sm font-semibold text-white">B.Tech AI &amp; Data Science</div>
                <div className="mt-0.5 text-xs text-slate-400">SIMATS, Chennai</div>
              </div>
              <div className="rounded border border-slate-700 bg-slate-900/80 p-4">
                <div className="font-mono-code text-[10px] text-amber-300">EXPERIENCE</div>
                <div className="mt-1 text-sm font-semibold text-white">ML / AI Intern</div>
                <div className="mt-0.5 text-xs text-slate-400">Ishaneowep Technology</div>
              </div>
              <div className="rounded border border-slate-700 bg-slate-900/80 p-4">
                <div className="font-mono-code text-[10px] text-cyan-300">CREDENTIALS</div>
                <div className="mt-1 text-sm font-semibold text-white">
                  {CERTIFICATIONS_DATA.length} Oracle Certifications
                </div>
                <div className="mt-0.5 text-xs text-slate-400">Java SE 11 &amp; Database SQL</div>
              </div>
            </div>
          </div>
        );

      case 'about':
        return (
          <div className="space-y-5">
            <div>
              <h2 className="font-pixel-ui text-base font-bold text-white">About Me</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-300">{PERSONAL_PROFILE.summary}</p>
            </div>
            <div className="rounded border border-slate-700 bg-slate-900/80 p-4">
              <h3 className="mb-2.5 font-pixel-ui text-xs text-cyan-300">Career Interests</h3>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {PERSONAL_PROFILE.careerInterests.map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-slate-200">
                    <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded border border-cyan-500/30 bg-cyan-950/20 p-4">
              <h3 className="mb-1.5 font-pixel-ui text-xs text-cyan-300">IEEE Research Publication</h3>
              <p className="text-sm font-medium text-white">{IEEE_PUBLICATION.title}</p>
              <a
                href={IEEE_PUBLICATION.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Read IEEE Xplore publication: ${IEEE_PUBLICATION.title}`}
                className="mt-2 inline-flex items-center gap-1.5 font-mono-code text-xs text-cyan-300 hover:underline"
              >
                {IEEE_PUBLICATION.url}
              </a>
            </div>
            <div className="rounded border border-amber-500/30 bg-amber-950/20 p-4">
              <h3 className="mb-2 font-pixel-ui text-xs text-amber-300">The Story Framing</h3>
              <div className="space-y-1.5 text-xs leading-relaxed text-amber-100/90">
                {PERSONAL_PROFILE.storyIntro.map((line, i) => (
                  <p key={i}>{line}</p>
                ))}
              </div>
            </div>
          </div>
        );

      case 'education':
        return (
          <div className="space-y-4">
            <h2 className="font-pixel-ui text-base font-bold text-white">Education</h2>
            {EDUCATION_DATA.map((edu) => (
              <div key={edu.id} className="rounded border-2 border-slate-700 bg-slate-900/85 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-amber-300">{edu.degree}</h3>
                    <p className="text-sm font-medium text-white">{edu.institution}</p>
                    <p className="text-xs text-slate-400">{edu.university}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded border border-slate-700 bg-slate-950 px-2.5 py-1 text-xs text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-cyan-300" /> {edu.location}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-300">{edu.description}</p>
                <ul className="mt-3 space-y-1.5 text-xs text-slate-300">
                  {edu.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );

      case 'skills':
        return (
          <div className="space-y-4">
            <div>
              <h2 className="font-pixel-ui text-base font-bold text-white">
                Technical Skills ({SKILLS_DATA.length})
              </h2>
              <p className="text-xs text-slate-400">
                Substantiated technical foundations mapped to the Knowledge Kingdom (World 2).
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {SKILL_CATEGORIES.map((cat) => {
                const items = SKILLS_DATA.filter((s) => s.category === cat);
                return (
                  <div key={cat} className="rounded border border-slate-700 bg-slate-900/80 p-4">
                    <h3 className="mb-3 font-pixel-ui text-xs text-cyan-300">{cat}</h3>
                    <div className="space-y-2.5">
                      {items.map((skill) => (
                        <div key={skill.id} className="rounded border border-slate-800 bg-slate-950/60 p-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-white">{skill.name}</span>
                            <span className="font-mono-code text-[9px] text-amber-200/80">
                              {skill.worldStage}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-slate-400">{skill.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );

      case 'projects':
        return <ProjectShowcase />;

      case 'experience':
        return (
          <div className="space-y-4">
            <h2 className="font-pixel-ui text-base font-bold text-white">Professional Experience</h2>
            {EXPERIENCE_DATA.map((exp) => (
              <div key={exp.id} className="rounded border-2 border-slate-700 bg-slate-900/85 p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h3 className="text-base font-bold text-amber-300">{exp.role}</h3>
                    <p className="text-sm font-semibold text-white">{exp.company}</p>
                    <p className="text-xs text-cyan-300">{exp.department}</p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-slate-950 px-2.5 py-1 font-mono-code text-[11px] text-slate-200">
                    <Calendar className="h-3.5 w-3.5 text-amber-300" /> {exp.duration}
                  </span>
                </div>
                <p className="mt-3 text-sm text-slate-300">{exp.summary}</p>
                <ul className="mt-3 space-y-2 text-sm text-slate-200">
                  {exp.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        );

      case 'certifications':
        return <CertificateGallery />;

      case 'resume':
        return (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-pixel-ui text-base font-bold text-white">Resume</h2>
              {PERSONAL_PROFILE.links.resumePdf && (
                <div className="flex items-center gap-2">
                  <a
                    href={PERSONAL_PROFILE.links.resumePdf}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pixel-btn pixel-btn-primary inline-flex items-center gap-2 px-4 py-2 text-xs"
                  >
                    <FileText className="h-3.5 w-3.5" /> Open / Download PDF
                  </a>
                </div>
              )}
            </div>
            {PERSONAL_PROFILE.links.resumePdf && (
              <div className="overflow-hidden rounded border-2 border-amber-400/50 bg-slate-900">
                <iframe
                  src={`${PERSONAL_PROFILE.links.resumePdf}#view=FitH`}
                  title="Dharani Nivash A Resume PDF"
                  className="h-[68vh] w-full bg-white"
                />
              </div>
            )}
          </div>
        );

      case 'contact':
        return <ContactSection />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 p-2 sm:p-5 backdrop-blur-sm">
      <div className="pixel-panel flex h-[94vh] w-full max-w-6xl flex-col overflow-hidden">
        {/* Header */}
        <header className="flex flex-wrap items-center justify-between gap-3 border-b-2 border-slate-700 bg-slate-900 px-4 py-3 sm:px-5">
          <div>
            <p className="font-pixel text-xs text-amber-300 sm:text-sm">
              {PERSONAL_PROFILE.fullName.toUpperCase()} — PORTFOLIO
            </p>
            <p className="text-[11px] text-slate-400">
              Portfolio Mode • Synchronized with Game Data
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onPlayGame}
              className="pixel-btn pixel-btn-primary inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px]"
            >
              <Gamepad2 className="h-3.5 w-3.5" /> Play Game
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded border border-slate-600 p-1.5 text-slate-300 hover:border-rose-400 hover:text-white"
              aria-label="Close portfolio"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Body */}
        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          {/* Sidebar Nav */}
          <nav className="adventure-scroll flex shrink-0 gap-1 overflow-x-auto border-b border-slate-800 bg-slate-950/80 p-2 md:w-52 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r md:p-3">
            {NAV_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex shrink-0 items-center gap-2 rounded border px-3 py-2 text-left text-xs font-medium transition-colors ${
                    active
                      ? 'border-amber-300/70 bg-amber-500/15 text-amber-200'
                      : 'border-transparent text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }`}
                >
                  <span className={active ? 'text-amber-300' : 'text-slate-400'}>{item.icon}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Content */}
          <main className="adventure-scroll flex-1 overflow-y-auto p-4 sm:p-6">
            {renderSection()}
          </main>
        </div>
      </div>
    </div>
  );
};

const ContactSection: React.FC = () => {
  const recipient = PERSONAL_PROFILE.links.email ?? '';
  const items = [
    {
      label: 'GitHub',
      ariaLabel: 'Visit Dharani Nivash A on GitHub',
      icon: <Github className="h-5 w-5 text-white" aria-hidden="true" />,
      value: PERSONAL_PROFILE.links.github,
      display: 'github.com/dharaninivash',
      external: true,
    },
    {
      label: 'LinkedIn',
      ariaLabel: 'Visit Dharani Nivash A on LinkedIn',
      icon: <Linkedin className="h-5 w-5 text-sky-400" aria-hidden="true" />,
      value: PERSONAL_PROFILE.links.linkedin,
      display: 'Dharani Nivash A',
      external: true,
    },
    {
      label: 'IEEE Xplore',
      ariaLabel: 'Read IEEE Xplore publication by Dharani Nivash A',
      icon: <BookOpen className="h-5 w-5 text-cyan-300" aria-hidden="true" />,
      value: PERSONAL_PROFILE.links.ieee,
      display: 'IEEE Publication',
      external: true,
    },
    {
      label: 'Instagram',
      ariaLabel: 'Visit Dharani Nivash A on Instagram',
      icon: <Instagram className="h-5 w-5 text-pink-400" aria-hidden="true" />,
      value: PERSONAL_PROFILE.links.instagram,
      display: 'Instagram',
      external: true,
    },
    {
      label: 'X (Twitter)',
      ariaLabel: 'Visit Dharani Nivash A on X (Twitter)',
      icon: <Share2 className="h-5 w-5 text-slate-200" aria-hidden="true" />,
      value: PERSONAL_PROFILE.links.twitter,
      display: 'X (Twitter)',
      external: true,
    },
    {
      label: 'Email',
      ariaLabel: `Send email to ${recipient}`,
      icon: <Mail className="h-5 w-5 text-amber-300" aria-hidden="true" />,
      value: recipient ? `mailto:${recipient}` : null,
      display: recipient,
      external: false,
    },
  ].filter((item) => Boolean(item.value));

  return (
    <div className="space-y-4">
      <h2 className="font-pixel-ui text-base font-bold text-white">Contact &amp; Profiles</h2>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <div key={item.label} className="rounded border border-slate-700 bg-slate-900/85 p-4 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded border border-slate-700 bg-slate-950">
              {item.icon}
            </div>
            <h3 className="mt-2 font-pixel-ui text-xs text-white">{item.label}</h3>
            {item.value && (
              <a
                href={item.value}
                target={item.external ? '_blank' : undefined}
                rel={item.external ? 'noopener noreferrer' : undefined}
                aria-label={item.ariaLabel}
                className="mt-2 inline-flex items-center justify-center break-all text-[11px] text-cyan-300 hover:underline sm:whitespace-nowrap"
              >
                {item.display}
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
