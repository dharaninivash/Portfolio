import type { AchievementDefinition, QuestDefinition, WorldMeta } from './types';

/**
 * Streamlined 7-World / 9-Room Adventure Structure (~6 minutes total, zero filler!).
 * Every room has its own unmistakable content-matched theme, geometry, and obstacles.
 */
export const WORLDS_DATA: WorldMeta[] = [
  {
    id: 1,
    code: 'W1',
    name: 'Origin Village',
    subtitle: 'Sunlit meadow, cottage & secret cave',
    theme: 'Grasslands, drifting chimney smoke, pixel butterflies, crates, ferry & rune cave.',
    purpose: 'Introduces Dharani Nivash, SIMATS education, and developer identity.',
    coreFragmentName: 'Origin Spark',
    accentColor: '#22c55e',
    implementedInPhase: 'Sunlit Meadow • Crates & Cave',
    stages: [
      { id: 'w1', code: 'W1', name: 'Origin Village', sceneKey: 'World1Scene', playable: true, summary: 'Guide Aria, Old Computer Shrine (Education + Identity), crates, moving ferry & secret alcove.' },
    ],
  },
  {
    id: 2,
    code: 'W2',
    name: 'Knowledge Kingdom',
    subtitle: 'Vertical Book & Code Tower',
    theme: 'Giant stacked books, orbiting spellbooks, PY/JAVA/SQL/ML rune banners.',
    purpose: 'Climb 4 tiers unlocking all 14 substantiated technical skills.',
    coreFragmentName: 'Wisdom Crystal',
    accentColor: '#3b82f6',
    implementedInPhase: 'Vertical Tower • Springs & Falling Books',
    stages: [
      { id: 'w2', code: 'W2', name: 'Library Tower', sceneKey: 'StageScene', playable: true, summary: 'Bounce springs, crumbling book shelves, wall-jumps & 4 Skill Codex stations.' },
    ],
  },
  {
    id: 3,
    code: 'W3',
    name: 'Innovation Lab',
    subtitle: '3 Bespoke Project Worlds',
    theme: 'Cyber Fitness Gym (BURN X), Audio Dungeon (NIRVANA SPACE), Vision Matrix (SIXTHSENSE).',
    purpose: 'Showcase strictly the 3 approved projects with content-matched environments & puzzles.',
    coreFragmentName: 'Innovation Prism',
    accentColor: '#06b6d4',
    implementedInPhase: 'Gym • Audio Dungeon • Vision Matrix',
    stages: [
      { id: 'w3-burnx', code: '3A', name: 'BURN X Gym', sceneKey: 'StageScene', playable: true, summary: 'Barbell platforms, treadmill conveyors, medicine-ball springs & ECG monitor.' },
      { id: 'w3-nirvana', code: '3B', name: 'NIRVANA Audio Dungeon', sceneKey: 'StageScene', playable: true, summary: 'Giant pixel headphones, musical symbols (♪ ♫), subwoofer springs, vinyl hazards & EQ lasers.' },
      { id: 'w3-sixthsense', code: '3C', name: 'SIXTHSENSE Vision Matrix', sceneKey: 'StageScene', playable: true, summary: '21-point hand hologram, cursor platforms, webcam lenses & scan gates.' },
    ],
  },
  {
    id: 4,
    code: 'W4',
    name: 'Professional City',
    subtitle: 'Ishaneowep Technology R&D',
    theme: 'Dusk skyline, flying traffic lights, R&D/AI/QA neon signs, steaming coffee.',
    purpose: 'Machine Learning / AI Intern experience at Ishaneowep Technology Pvt. Ltd. (Aug – Dec 2025).',
    coreFragmentName: 'Industry Gear',
    accentColor: '#f59e0b',
    implementedInPhase: 'Rooftops • Glass Elevators & Vents',
    stages: [
      { id: 'w4', code: 'W4', name: 'R&D Rooftops', sceneKey: 'StageScene', playable: true, summary: 'Skyscraper gaps, glass elevators, coffee-steam updraft vents & 3 R&D consoles.' },
    ],
  },
  {
    id: 5,
    code: 'W5',
    name: 'Achievement Castle',
    subtitle: 'Oracle Cathedral Hall + Dev Room',
    theme: 'Stained-glass golden god-rays, red carpet, rotating ember chandeliers.',
    purpose: 'Inspect both original untouched Oracle PDFs + find the hidden Behind-the-Build arcade room.',
    coreFragmentName: 'Emblem of Proof',
    accentColor: '#eab308',
    implementedInPhase: 'God-Rays • Oracle PDFs & Secret Room',
    stages: [
      { id: 'w5', code: 'W5', name: 'Hall of Recognition', sceneKey: 'StageScene', playable: true, summary: 'Press E at both golden frames for original Oracle PDFs, climb left alcove for secret Dev Room.' },
    ],
  },
  {
    id: 6,
    code: 'W6',
    name: 'Challenge Dimension',
    subtitle: 'Magma & Logic Foundry',
    theme: 'Bubbling lava pits, crumbling iron bridges, spinning gears & plasma gates.',
    purpose: '6 optional rapid-fire timed quizzes (Python, SQL, DSA, ML, CV, Problem Solving).',
    coreFragmentName: 'Logic Shard',
    accentColor: '#f43f5e',
    implementedInPhase: 'Lava • Crumbling Bridges & Gears',
    stages: [
      { id: 'w6', code: 'W6', name: 'Magma Gauntlet', sceneKey: 'StageScene', playable: true, summary: 'Optional timed challenge alcoves suspended above glowing magma.' },
    ],
  },
  {
    id: 7,
    code: 'W7',
    name: 'The Final Kingdom',
    subtitle: '2-Phase Boss & Developer Reveal',
    theme: 'Celestial obsidian-and-gold arena beneath the 7-Shard Digital Core Ring.',
    purpose: 'Defeat THE NULL TITAN to restore the Core and reveal Dharani Nivash.',
    coreFragmentName: 'Heart of the Core',
    accentColor: '#8b5cf6',
    implementedInPhase: '2-Phase Boss Battle • Instant Reveal',
    stages: [
      { id: 'w7', code: 'W7', name: 'THE NULL TITAN', sceneKey: 'BossScene', playable: true, summary: 'Direct Boss showdown with Phase 2 Overdrive, bounce springs & in-arena Reveal!' },
    ],
  },
];

export const QUESTS_DATA: QuestDefinition[] = [
  { id: 'w1-meet-guide', worldId: 1, title: 'Greet Guide Aria', description: 'Press E near Guide Aria in Origin Village.', rewardXp: 50 },
  { id: 'w1-activate-terminal', worldId: 1, title: 'Inspect Old Computer', description: 'Examine the glowing shrine for Education & Identity.', rewardXp: 75 },
  { id: 'w1-collect-knowledge', worldId: 1, title: 'Gather Knowledge Coins', description: 'Collect 3 sapphire Knowledge Coins in Origin Village.', targetCount: 3, rewardXp: 100 },
  { id: 'w1-reach-portal', worldId: 1, title: 'Enter the Digital Portal', description: 'Reach the eastern portal to enter Knowledge Kingdom.', rewardXp: 150 },
];

export const ACHIEVEMENTS_DATA: AchievementDefinition[] = [
  { id: 'first-steps', title: 'First Keystroke', description: 'Greeted Guide Aria in Origin Village.', icon: 'compass', xpReward: 50 },
  { id: 'terminal-awakened', title: 'Boot Sequence', description: 'Awakened the forgotten computer shrine.', icon: 'terminal', xpReward: 75 },
  { id: 'knowledge-seeker', title: 'Knowledge Seeker', description: 'Collected all 3 sapphire Knowledge Coins.', icon: 'book', xpReward: 100 },
  { id: 'bug-squasher', title: 'First Debug', description: 'Stomped a patrolling enemy.', icon: 'shield', xpReward: 60 },
  { id: 'secret-alcove', title: 'Hidden Branch', description: 'Discovered the underground rune alcove badge.', icon: 'star', xpReward: 150 },
  { id: 'origin-complete', title: 'Portal Walker', description: 'Completed Origin Village.', icon: 'portal', xpReward: 150 },
  { id: 'scholar-unlock', title: 'Wisdom Gatherer', description: 'Unlocked a Skill Codex in Knowledge Kingdom.', icon: 'book', xpReward: 60 },
  { id: 'burn-x-cleared', title: 'Fitness Architect', description: 'Cleared the BURN X Cyber Gym puzzle.', icon: 'star', xpReward: 120 },
  { id: 'nirvana-cleared', title: 'Frequency Master', description: 'Matched the 5-band EQ inside the Audio Dungeon.', icon: 'star', xpReward: 120 },
  { id: 'sixthsense-cleared', title: 'Gesture Weaver', description: 'Mapped all 6 gestures in the Vision Matrix.', icon: 'star', xpReward: 120 },
  { id: 'intern-chronicle', title: 'R&D Contributor', description: 'Explored Dharani’s AI Intern experience at Neowep.', icon: 'compass', xpReward: 100 },
  { id: 'oracle-inspector', title: 'Proof of Mastery', description: 'Inspected an original Oracle PDF in Achievement Castle.', icon: 'shield', xpReward: 100 },
  { id: 'easter-egg', title: 'Behind the Build', description: 'Found the secret retro arcade Dev Room!', icon: 'star', xpReward: 200 },
  { id: 'challenge-victor', title: 'Logic Challenger', description: 'Solved a timed challenge in the Magma Foundry.', icon: 'terminal', xpReward: 100 },
  { id: 'core-restorer', title: 'Core Restorer', description: 'Defeated THE NULL TITAN & restored the Digital Core!', icon: 'portal', xpReward: 500 },
];
