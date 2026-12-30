export interface PersonalProfile {
  fullName: string;
  gameTitle: string;
  subtitle: string;
  roles: string[];
  headline: string;
  summary: string;
  location: string;
  careerInterests: string[];
  storyIntro: string[];
  endingMessage: string[];
  /**
   * Central editable external links.
   * Keep null until verified URLs/files are provided — never fabricate links.
   */
  links: {
    github: string | null;
    linkedin: string | null;
    ieee: string | null;
    /** Optional placeholder slots — keep null until verified public URLs are provided. */
    instagram: string | null;
    twitter: string | null;
    email: string | null;
    resumePdf: string | null;
  };
}

export interface EducationItem {
  id: string;
  degree: string;
  institution: string;
  university: string;
  location: string;
  description: string;
  highlights: string[];
}

export interface ExperienceItem {
  id: string;
  company: string;
  role: string;
  department: string;
  duration: string;
  locationNote?: string;
  summary: string;
  highlights: string[];
}

export type SkillCategory = 'Languages' | 'Data & Databases' | 'AI & Machine Learning' | 'Computer Vision';

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  worldStage: string;
  description: string;
}

export interface CertificateItem {
  id: string;
  title: string;
  shortTitle: string;
  badgeTier: 'Professional' | 'Specialist';
  issuer: string;
  issuedDate: string;
  certificateId: string;
  signatory: string;
  signatoryTitle: string;
  pdfPath: string;
  description: string;
}

export type FeatureStatus =
  | 'recommended-scope'
  | 'implemented'
  | 'windows-audio'
  | 'experimental'
  | 'unsupported'
  | 'target-feature';

export interface ProjectFeature {
  name: string;
  status: FeatureStatus;
  note?: string;
}

export interface ProjectTechGroup {
  group: string;
  statusLabel: string;
  items: string[];
}

export interface GestureMapping {
  gesture: string;
  action: string;
  configurable: boolean;
}

export interface ProjectItem {
  id: 'burn-x' | 'nirvana-space' | 'sixthsense';
  title: string;
  category: string;
  platform: string;
  environmentName: string;
  environmentTheme: 'fitness-lab' | 'sound-studio' | 'vision-lab';
  accentColor: string;
  developmentStatus: string;
  statusNotice?: string;
  description: string;
  techStack: ProjectTechGroup[];
  architectureModules: string[];
  features: ProjectFeature[];
  gestureMappings?: GestureMapping[];
  performanceGoals?: {
    hardware: string[];
    disclaimer: string;
    targets: { metric: string; goal: string }[];
  };
  interactivePuzzle: {
    title: string;
    npcName: string;
    npcRole: string;
    prompt: string;
    completedSummary: string;
  };
  /** Set to real URLs/paths only when verified. */
  githubUrl: string | null;
  liveDemoUrl: string | null;
  screenshotPaths: string[];
}

export interface StageMeta {
  id: string;
  code: string;
  name: string;
  sceneKey: string | null;
  playable: boolean;
  summary: string;
}

export interface WorldMeta {
  id: number;
  code: string;
  name: string;
  subtitle: string;
  theme: string;
  purpose: string;
  coreFragmentName: string;
  accentColor: string;
  implementedInPhase: string;
  stages: StageMeta[];
}

export interface DialogueLine {
  speaker: string;
  role: string;
  text: string;
  portrait?: 'guide' | 'hero' | 'terminal' | 'researcher' | 'audio' | 'mentor' | 'guardian';
}

export interface QuestDefinition {
  id: string;
  worldId: number;
  title: string;
  description: string;
  targetCount?: number;
  rewardXp: number;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: 'compass' | 'coin' | 'terminal' | 'shield' | 'star' | 'portal' | 'book';
  xpReward: number;
}
