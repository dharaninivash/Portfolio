import type { DialogueLine } from '../data/types';
import type { MiniGamePayload } from '../systems/EventBus';

export type RoomTheme =
  | 'kingdom'
  | 'gym'
  | 'audio'
  | 'vision'
  | 'city'
  | 'castle'
  | 'challenge';

export interface BlueprintPlatform {
  x: number;
  y: number;
  w: number;
  tileId: number;
  oneWay?: boolean;
}

export interface BlueprintWall {
  x: number;
  y: number;
  h: number;
  tileId: number;
}

export interface BlueprintStation {
  id: string;
  x: number;
  y: number; // ground surface pixel y
  sprite: 'prop-terminal-node' | 'prop-cert-frame' | 'prop-digital-core' | 'prop-computer' | 'decor-arcade';
  anim: string;
  label: string;
  dialogue?: DialogueLine[];
  miniGame?: MiniGamePayload;
  achievementId?: string;
}

export interface BlueprintDecor {
  x: number;
  y: number;
  key: string;
  anim?: string;
  originY?: number;
  scale?: number;
  alpha?: number;
}

export interface RoomBlueprint {
  roomId: string;
  worldId: number;
  worldName: string;
  stageCode: string;
  stageName: string;
  theme: RoomTheme;
  music: 'kingdom' | 'gym' | 'audio' | 'vision' | 'city' | 'castle' | 'challenge';
  tilesetKey: string;
  skyKey: string;
  midBgKey?: string;
  nextRoomId: string;
  questText: string;
  widthTiles: number;
  heightTiles: number;
  spawn: { x: number; y: number };
  portal: { x: number; y: number };
  npc: {
    name: string;
    role: string;
    texture: string;
    anim: string;
    x: number;
    y: number;
    dialogue: DialogueLine[];
    achievementId?: string;
  };
  /** Solid floors & ledges (in tile coords). */
  solids: BlueprintPlatform[];
  /** Vertical walls for wall-jumps / boundaries. */
  walls: BlueprintWall[];
  /** Moving platforms (pixel coords). */
  movingPlatforms?: { x: number; y: number; texture: string; dx: number; dy: number; duration: number }[];
  /** Crumbling/falling platforms (pixel coords). */
  fallingPlatforms?: { x: number; y: number; texture: string }[];
  /** Treadmill / conveyor belts (pixel coords). */
  conveyors?: { x: number; y: number; speed: number }[];
  /** Springs / subwoofers / med-balls / vents / pinch orbs (pixel coords, bottom Y). */
  springs?: { x: number; y: number; kind: 'classic' | 'medball' | 'subwoofer' | 'pinch' | 'vent'; vy?: number }[];
  /** Timed laser/sonic/scan gates (pixel coords). */
  lasers?: { x: number; topY: number; bottomY: number; color: number; offset: number }[];
  /** Rotating hazards (pixel coords). */
  rotators?: { x: number; y: number; radius: number; texture: 'hazard-vinyl' | 'hazard-ember' | 'hazard-gear'; speed: number; phase?: number }[];
  /** Lava pools (pixel coords). */
  lava?: { x: number; y: number; tilesWide: number }[];
  /** Enemies. */
  enemies?: { x: number; y: number; kind: 'slime' | 'bee'; range: number }[];
  /** Interactive stations. */
  stations: BlueprintStation[];
  /** Decorative content-themed props. */
  decor: BlueprintDecor[];
  /** Gold coin positions (pixel coords). */
  coins: [number, number][];
  /** Contextual stuck hints shown automatically if player hasn't progressed for ~12s. */
  hints?: string[];
}

export const ROOM_ORDER: string[] = [
  'w1',
  'w2',
  'w3-burnx',
  'w3-nirvana',
  'w3-sixthsense',
  'w4',
  'w5',
  'w6',
  'w7',
];

export const WORLD_BLUEPRINTS: Record<string, RoomBlueprint> = {
  // ==========================================================
  // W2 — KNOWLEDGE KINGDOM (Vertical Ascending Book Tower!)
  // ==========================================================
  w2: {
    roomId: 'w2',
    worldId: 2,
    worldName: 'Knowledge Kingdom',
    stageCode: 'W2',
    stageName: 'Book & Code Tower',
    theme: 'kingdom',
    music: 'kingdom',
    tilesetKey: 'tiles-kingdom',
    skyKey: 'bg-sky-kingdom',
    midBgKey: 'bg-mid-kingdom',
    nextRoomId: 'w3-burnx',
    questText: 'Climb the Tower • Unlock 14 Skills',
    widthTiles: 44,
    heightTiles: 30,
    spawn: { x: 84, y: 416 },
    portal: { x: 560, y: 128 },
    npc: {
      name: 'Prof. Lumen',
      role: 'Knowledge Keeper',
      texture: 'npc-professor',
      anim: 'professor-idle',
      x: 152,
      y: 448,
      dialogue: [
        { speaker: 'Prof. Lumen', role: 'Knowledge Kingdom', portrait: 'guide', text: 'Welcome to the Vertical Book Tower! Use the golden bounce springs, wall-jump off bookshelves, and watch out for crumbling book ledges!' },
        { speaker: 'Prof. Lumen', role: 'Knowledge Kingdom', portrait: 'guide', text: 'Inspect all 4 Skill Codex consoles on your climb to unlock Dharani’s 14 substantiated technical skills.' },
      ],
    },
    solids: [
      // Tier 1 (bottom floor y=28 -> 448px)
      { x: 0, y: 28, w: 44, tileId: 1 },
      { x: 0, y: 29, w: 44, tileId: 2 },
      // Tier 2, 3, 4 are ONE-WAY book ledges so players soar smoothly UP through them on Bounce Springs!
      { x: 18, y: 22, w: 22, tileId: 6, oneWay: true },
      { x: 4, y: 16, w: 19, tileId: 6, oneWay: true },
      { x: 24, y: 8, w: 18, tileId: 6, oneWay: true },
      // Extra gentle mid-step bridge so climbing feels super fluid even without hitting exact spring apex
      { x: 38, y: 18, w: 4, tileId: 6, oneWay: true },
      { x: 20, y: 12, w: 4, tileId: 6, oneWay: true },
    ],
    walls: [
      { x: 0, y: 0, h: 28, tileId: 3 },
      { x: 43, y: 0, h: 28, tileId: 3 },
    ],
    springs: [
      { x: 540, y: 448, kind: 'classic', vy: -435 },
      { x: 296, y: 352, kind: 'classic', vy: -430 },
      { x: 332, y: 256, kind: 'classic', vy: -465 },
    ],
    hints: [
      'Walk right to the glowing golden Bounce Spring (▲) — it launches you UP through the wooden book ledge onto Tier 2!',
      'On Tier 2, head left to the middle Bounce Spring (▲) to launch up to Tier 3 — or hop up the side ledges!',
      'On Tier 3, step on the right Bounce Spring (▲) to soar straight up to Tier 4 and enter the Digital Portal!',
    ],
    fallingPlatforms: [
      { x: 360, y: 292, texture: 'plat-book-fall' },
      { x: 435, y: 220, texture: 'plat-book-fall' },
      { x: 345, y: 162, texture: 'plat-book-fall' },
    ],
    stations: [
      {
        id: 'codex-lang',
        x: 280,
        y: 448,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'Languages Codex',
        miniGame: { kind: 'skill-group', id: 'Languages', title: 'Languages (Python, Java, C)', skillIds: ['python', 'java', 'c'] },
        achievementId: 'scholar-unlock',
      },
      {
        id: 'codex-data',
        x: 495,
        y: 352,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'Data & SQL Codex',
        miniGame: { kind: 'skill-group', id: 'Data & Databases', title: 'Data & Databases', skillIds: ['sql', 'data-science', 'numpy', 'pandas'] },
      },
      {
        id: 'codex-ml',
        x: 160,
        y: 256,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'AI / ML Codex',
        miniGame: { kind: 'skill-group', id: 'AI & ML', title: 'AI & Machine Learning', skillIds: ['machine-learning', 'scikit-learn', 'deep-learning', 'tensorflow', 'pytorch'] },
      },
      {
        id: 'codex-cv',
        x: 430,
        y: 128,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'Vision Codex',
        miniGame: { kind: 'skill-group', id: 'Computer Vision', title: 'Computer Vision', skillIds: ['opencv', 'mediapipe'] },
      },
    ],
    decor: [
      { x: 64, y: 448, key: 'decor-bookshelf' },
      { x: 372, y: 448, key: 'decor-bookshelf' },
      { x: 560, y: 352, key: 'decor-bookshelf' },
      { x: 96, y: 256, key: 'decor-bookshelf' },
      { x: 490, y: 128, key: 'decor-bookshelf' },
    ],
    coins: [
      [215, 420], [450, 420], [540, 382],
      [410, 326], [300, 326], [240, 290],
      [115, 228], [235, 228], [310, 196],
      [405, 100], [500, 100],
    ],
  },

  // ==========================================================
  // W3A — BURN X (CYBER FITNESS GYM!)
  // ==========================================================
  'w3-burnx': {
    roomId: 'w3-burnx',
    worldId: 3,
    worldName: 'Innovation Lab • 3A',
    stageCode: '3A',
    stageName: 'BURN X Fitness Gym',
    theme: 'gym',
    music: 'gym',
    tilesetKey: 'tiles-gym',
    skyKey: 'bg-sky-gym',
    nextRoomId: 'w3-nirvana',
    questText: 'Run the Gym • Solve BURN X',
    widthTiles: 68,
    heightTiles: 22,
    spawn: { x: 74, y: 240 },
    portal: { x: 992, y: 256 },
    npc: {
      name: 'Dr. Vitalis',
      role: 'Fitness Scientist',
      texture: 'npc-vitalis',
      anim: 'vitalis-idle',
      x: 150,
      y: 272,
      dialogue: [
        { speaker: 'Dr. Vitalis', role: 'BURN X Cyber Gym', portrait: 'researcher', text: 'Welcome to the BURN X Fitness Gym! Sprint across the treadmill conveyors, bounce on medicine balls, and hop the barbell ledges!' },
        { speaker: 'Dr. Vitalis', role: 'BURN X Platform', portrait: 'researcher', text: 'Built with React.js, Supabase, PostgreSQL, Google OAuth, LiveKit video consultations, and Razorpay payments. Solve the pairing console ahead!' },
      ],
    },
    solids: [
      { x: 0, y: 17, w: 18, tileId: 1 },
      { x: 0, y: 18, w: 18, tileId: 2 },
      // Mid gym floor after treadmill gap
      { x: 25, y: 17, w: 16, tileId: 1 },
      { x: 25, y: 18, w: 16, tileId: 2 },
      // Upper nutrition loft
      { x: 38, y: 12, w: 14, tileId: 6, oneWay: true },
      // Finish floor
      { x: 52, y: 16, w: 16, tileId: 1 },
      { x: 52, y: 17, w: 16, tileId: 2 },
    ],
    walls: [
      { x: 0, y: 0, h: 17, tileId: 3 },
      { x: 67, y: 0, h: 16, tileId: 3 },
    ],
    conveyors: [
      { x: 332, y: 266, speed: 95 },
      { x: 452, y: 266, speed: 95 },
    ],
    movingPlatforms: [
      { x: 344, y: 252, texture: 'plat-barbell', dx: 48, dy: 0, duration: 2200 },
      { x: 760, y: 218, texture: 'plat-barbell', dx: 46, dy: -22, duration: 2000 },
    ],
    springs: [
      { x: 610, y: 272, kind: 'medball', vy: -415 },
    ],
    stations: [
      {
        id: 'lab-burn-x',
        x: 716,
        y: 192,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'BURN X Puzzle Console',
        miniGame: { kind: 'burn-x', id: 'burn-x', title: 'BURN X Fitness Lab Puzzle' },
      },
    ],
    decor: [
      { x: 86, y: 272, key: 'decor-gym-rack' },
      { x: 220, y: 230, key: 'decor-gym-screen', originY: 1 },
      { x: 510, y: 272, key: 'decor-gym-rack' },
      { x: 910, y: 256, key: 'decor-gym-screen', originY: 1 },
      { x: 940, y: 256, key: 'decor-gym-rack' },
    ],
    coins: [
      [215, 240], [320, 224], [360, 212], [450, 232],
      [540, 240], [610, 210], [660, 168], [860, 226], [910, 226],
    ],
    hints: [
      'Hop onto the moving barbell platform to cross the gap, then sprint forward on the treadmill belts!',
      'Bounce on the glowing green medicine ball (▲) to launch up to the BURN X Console and reach the Portal.',
    ],
  },

  // ==========================================================
  // W3B — NIRVANA SPACE (AUDIO DUNGEON: Headphones, Notes & Vinyls!)
  // ==========================================================
  'w3-nirvana': {
    roomId: 'w3-nirvana',
    worldId: 3,
    worldName: 'Innovation Lab • 3B',
    stageCode: '3B',
    stageName: 'NIRVANA Audio Dungeon',
    theme: 'audio',
    music: 'audio',
    tilesetKey: 'tiles-audio',
    skyKey: 'bg-sky-audio',
    nextRoomId: 'w3-sixthsense',
    questText: 'Bounce the Bass • Match 5-Band EQ',
    widthTiles: 70,
    heightTiles: 22,
    spawn: { x: 74, y: 240 },
    portal: { x: 1020, y: 256 },
    npc: {
      name: 'Kora Pulse',
      role: 'Audio Engineer',
      texture: 'npc-kora',
      anim: 'kora-idle',
      x: 152,
      y: 272,
      dialogue: [
        { speaker: 'Kora Pulse', role: 'Audio Dungeon', portrait: 'audio', text: 'Welcome to the NIRVANA SPACE Audio Dungeon! Ride pulsing subwoofers, dodge spinning vinyl records, and dash past sonic-wave gates!' },
        { speaker: 'Kora Pulse', role: 'Nirvana Control', portrait: 'audio', text: 'Powered by Python, PySide6, Bleak, WinRT, Airoha RACE, Scikit-learn, PyTorch, Librosa, and Equalizer APO. Match the 5-band EQ ahead!' },
      ],
    },
    solids: [
      { x: 0, y: 17, w: 16, tileId: 1 },
      { x: 0, y: 18, w: 16, tileId: 2 },
      // Acoustic vault island 1
      { x: 20, y: 16, w: 14, tileId: 1 },
      { x: 20, y: 17, w: 14, tileId: 2 },
      // High studio deck
      { x: 35, y: 11, w: 14, tileId: 6, oneWay: true },
      // Sound console island
      { x: 52, y: 16, w: 18, tileId: 1 },
      { x: 52, y: 17, w: 18, tileId: 2 },
    ],
    walls: [
      { x: 0, y: 0, h: 17, tileId: 3 },
      { x: 69, y: 0, h: 16, tileId: 3 },
    ],
    springs: [
      { x: 486, y: 256, kind: 'subwoofer', vy: -425 },
      { x: 870, y: 256, kind: 'subwoofer', vy: -390 },
    ],
    movingPlatforms: [
      { x: 288, y: 254, texture: 'plat-music', dx: 0, dy: -36, duration: 1900 },
      { x: 790, y: 222, texture: 'plat-music', dx: 52, dy: 0, duration: 2200 },
    ],
    rotators: [
      { x: 416, y: 206, radius: 38, texture: 'hazard-vinyl', speed: 2.1 },
      { x: 672, y: 138, radius: 34, texture: 'hazard-vinyl', speed: -2.4 },
    ],
    lasers: [
      { x: 600, topY: 110, bottomY: 176, color: 0xe879f9, offset: 0 },
      { x: 925, topY: 186, bottomY: 256, color: 0x38bdf8, offset: 1400 },
    ],
    stations: [
      {
        id: 'lab-nirvana',
        x: 720,
        y: 176,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: '5-Band EQ Studio',
        miniGame: { kind: 'nirvana-space', id: 'nirvana-space', title: 'NIRVANA SPACE EQ Matcher' },
      },
    ],
    decor: [
      { x: 76, y: 272, key: 'decor-headphones' },
      { x: 225, y: 192, key: 'decor-note' },
      { x: 356, y: 256, key: 'decor-earbuds' },
      { x: 520, y: 120, key: 'decor-notes-double' },
      { x: 620, y: 176, key: 'decor-headphones', scale: 0.9 },
      { x: 890, y: 130, key: 'decor-note' },
      { x: 960, y: 256, key: 'decor-earbuds' },
    ],
    coins: [
      [210, 240], [288, 212], [356, 224], [486, 180],
      [620, 146], [690, 146], [870, 198], [965, 224],
    ],
    hints: [
      'Jump onto the pulsing Subwoofer speaker (▲) to soar up onto the upper Sound Studio deck!',
      'Wait for the blinking amber warning before dashing (X / mid-air SHIFT) through sonic-wave lasers to the Portal.',
    ],
  },

  // ==========================================================
  // W3C — SIXTHSENSE (Holographic 21-Point Vision Matrix!)
  // ==========================================================
  'w3-sixthsense': {
    roomId: 'w3-sixthsense',
    worldId: 3,
    worldName: 'Innovation Lab • 3C',
    stageCode: '3C',
    stageName: 'SIXTHSENSE Vision Matrix',
    theme: 'vision',
    music: 'vision',
    tilesetKey: 'tiles-vision',
    skyKey: 'bg-sky-vision',
    nextRoomId: 'w4',
    questText: 'Glide Cursors • Map 6 Gestures',
    widthTiles: 68,
    heightTiles: 22,
    spawn: { x: 74, y: 240 },
    portal: { x: 992, y: 256 },
    npc: {
      name: 'Dr. Iris',
      role: 'AI Researcher',
      texture: 'npc-iris',
      anim: 'iris-idle',
      x: 152,
      y: 272,
      dialogue: [
        { speaker: 'Dr. Iris', role: 'Vision Research Lab', portrait: 'researcher', text: 'Welcome to the SIXTHSENSE Vision Matrix! Ride floating mouse-cursor platforms past webcam scan gates and pinch-node bounce orbs!' },
        { speaker: 'Dr. Iris', role: 'Computer Vision HCI', portrait: 'researcher', text: 'Powered by Python, OpenCV, MediaPipe 21-point hand tracking, PySide6, NumPy, and Windows APIs. Map the 6 gestures ahead!' },
      ],
    },
    solids: [
      { x: 0, y: 17, w: 16, tileId: 1 },
      { x: 0, y: 18, w: 16, tileId: 2 },
      { x: 24, y: 14, w: 11, tileId: 6, oneWay: true },
      { x: 42, y: 14, w: 12, tileId: 1 },
      { x: 42, y: 15, w: 12, tileId: 2 },
      { x: 56, y: 16, w: 12, tileId: 1 },
      { x: 56, y: 17, w: 12, tileId: 2 },
    ],
    walls: [
      { x: 0, y: 0, h: 17, tileId: 3 },
      { x: 67, y: 0, h: 16, tileId: 3 },
    ],
    movingPlatforms: [
      { x: 286, y: 244, texture: 'plat-cursor', dx: 64, dy: -16, duration: 2200 },
      { x: 584, y: 228, texture: 'plat-cursor', dx: 68, dy: 0, duration: 2000 },
    ],
    springs: [
      { x: 460, y: 224, kind: 'pinch', vy: -375 },
    ],
    lasers: [
      { x: 515, topY: 148, bottomY: 224, color: 0x22d3ee, offset: 500 },
      { x: 755, topY: 148, bottomY: 224, color: 0x22d3ee, offset: 1800 },
    ],
    stations: [
      {
        id: 'lab-sixthsense',
        x: 800,
        y: 224,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: '6-Gesture Calibration',
        miniGame: { kind: 'sixthsense', id: 'sixthsense', title: 'SIXTHSENSE Gesture Studio' },
      },
    ],
    decor: [
      { x: 96, y: 272, key: 'decor-webcam', anim: 'webcam-blink' },
      { x: 420, y: 224, key: 'decor-webcam', anim: 'webcam-blink' },
      { x: 924, y: 256, key: 'decor-webcam', anim: 'webcam-blink' },
    ],
    coins: [
      [210, 236], [310, 200], [410, 196], [490, 178],
      [615, 196], [710, 196], [855, 218], [935, 224],
    ],
    hints: [
      'Hop on the gliding mouse-cursor platforms to cross gaps — press SHIFT in mid-air or X to Air-Dash!',
      'Time your run through the cyan scan gates when they turn off, then enter the Portal on the right.',
    ],
  },

  // ==========================================================
  // W4 — PROFESSIONAL CITY (Neowep R&D Office Rooftops!)
  // ==========================================================
  w4: {
    roomId: 'w4',
    worldId: 4,
    worldName: 'Professional City',
    stageCode: 'W4',
    stageName: 'Neowep R&D Rooftops',
    theme: 'city',
    music: 'city',
    tilesetKey: 'tiles-city',
    skyKey: 'bg-sky-city',
    midBgKey: 'bg-mid-city',
    nextRoomId: 'w5',
    questText: 'Ride Elevators • Inspect 3 R&D Logs',
    widthTiles: 68,
    heightTiles: 24,
    spawn: { x: 74, y: 240 },
    portal: { x: 992, y: 224 },
    npc: {
      name: 'R&D Mentor',
      role: 'Ishaneowep Technology',
      texture: 'npc-mentor',
      anim: 'mentor-idle',
      x: 156,
      y: 272,
      achievementId: 'intern-chronicle',
      dialogue: [
        { speaker: 'R&D Mentor', role: 'Ishaneowep Technology • Aug–Dec 2025', portrait: 'mentor', text: 'Welcome to the R&D rooftops! Ride the glass elevators and coffee-steam updraft vents between towers!' },
        { speaker: 'R&D Mentor', role: 'Machine Learning / AI Intern', portrait: 'mentor', text: 'Dharani contributed to employee management app development, OpenCV weapon/intrusion security detection, AI workflows, and testing.' },
      ],
    },
    solids: [
      // Tower 1 roof
      { x: 0, y: 17, w: 15, tileId: 1 },
      { x: 0, y: 18, w: 15, tileId: 2 },
      // Tower 2 roof (higher!)
      { x: 22, y: 15, w: 14, tileId: 1 },
      { x: 22, y: 16, w: 14, tileId: 2 },
      // Tower 3 roof (even higher!)
      { x: 43, y: 14, w: 25, tileId: 1 },
      { x: 43, y: 15, w: 25, tileId: 2 },
    ],
    walls: [
      { x: 0, y: 0, h: 17, tileId: 3 },
      { x: 67, y: 0, h: 14, tileId: 3 },
    ],
    movingPlatforms: [
      { x: 280, y: 258, texture: 'plat-elevator', dx: 48, dy: -22, duration: 2100 },
      { x: 616, y: 242, texture: 'plat-elevator', dx: 42, dy: -36, duration: 1900 },
    ],
    springs: [
      { x: 525, y: 240, kind: 'vent', vy: -395 },
    ],
    stations: [
      {
        id: 'neowep-m1',
        x: 416,
        y: 240,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'Mission 1: Employee App',
        dialogue: [{ speaker: 'R&D Log #1', role: 'Ishaneowep Technology', portrait: 'terminal', text: 'Contributed to the development of an employee management application, implementing features and cross-module integration (Aug – Dec 2025).' }],
      },
      {
        id: 'neowep-m2',
        x: 752,
        y: 224,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'Mission 2: OpenCV Security',
        dialogue: [{ speaker: 'R&D Log #2', role: 'Computer Vision & AI', portrait: 'terminal', text: 'Developed an OpenCV-based security threat detection application to identify potential weapons and unauthorised intrusions, integrated into workflows.' }],
      },
      {
        id: 'neowep-m3',
        x: 868,
        y: 224,
        sprite: 'prop-terminal-node',
        anim: 'terminal-node-pulse',
        label: 'Mission 3: QA & Delivery',
        dialogue: [{ speaker: 'R&D Log #3', role: 'Testing & Implementation', portrait: 'terminal', text: 'Participated in application development, testing and implementation alongside the team.' }],
      },
    ],
    decor: [
      { x: 112, y: 272, key: 'decor-coffee', anim: 'coffee-steam' },
      { x: 376, y: 240, key: 'decor-coffee', anim: 'coffee-steam' },
    ],
    coins: [
      [212, 232], [295, 212], [460, 212], [525, 168],
      [620, 186], [798, 196], [925, 196],
    ],
    hints: [
      'Ride the blue glass elevators across skyscraper gaps — or bounce on the steaming vent (▲)!',
      'Press E at each glowing R&D mission terminal, then step into the rooftop Portal on the right.',
    ],
  },

  // ==========================================================
  // W5 — ACHIEVEMENT CASTLE (Cathedral Hall + Secret Dev Room!)
  // ==========================================================
  w5: {
    roomId: 'w5',
    worldId: 5,
    worldName: 'Achievement Castle',
    stageCode: 'W5',
    stageName: 'Hall of Recognition',
    theme: 'castle',
    music: 'castle',
    tilesetKey: 'tiles-castle',
    skyKey: 'bg-sky-castle',
    midBgKey: 'bg-mid-castle',
    nextRoomId: 'w6',
    questText: 'Inspect Both Oracle PDFs (E)',
    widthTiles: 56,
    heightTiles: 22,
    spawn: { x: 114, y: 240 },
    portal: { x: 816, y: 272 },
    npc: {
      name: 'Guardian Aurel',
      role: 'Hall of Recognition',
      texture: 'npc-guardian',
      anim: 'guardian-idle',
      x: 152,
      y: 272,
      dialogue: [
        { speaker: 'Guardian Aurel', role: 'Achievement Castle', portrait: 'guardian', text: 'These golden frames hold Dharani’s exact original Oracle University PDF certificates. Press E to inspect either one full-size!' },
        { speaker: 'Guardian Aurel', role: 'Whispered Secret', portrait: 'guardian', text: 'Psst… use the golden bounce spring on the left to reach the hidden arcade Dev Room above the stained glass!' },
      ],
    },
    solids: [
      // Main grand red-carpet floor
      { x: 0, y: 17, w: 56, tileId: 1 },
      { x: 0, y: 18, w: 56, tileId: 2 },
      // Optional upper Crown Vault + Secret Behind-the-Build alcove!
      { x: 4, y: 10, w: 12, tileId: 6, oneWay: true },
      { x: 22, y: 10, w: 14, tileId: 6, oneWay: true },
    ],
    walls: [
      { x: 0, y: 0, h: 17, tileId: 3 },
      { x: 55, y: 0, h: 17, tileId: 3 },
    ],
    springs: [
      { x: 54, y: 272, kind: 'classic', vy: -425 },
    ],
    rotators: [
      // Guarding ONLY the optional upper Crown Vault bonus coins!
      { x: 460, y: 148, radius: 34, texture: 'hazard-ember', speed: 2.0 },
    ],
    stations: [
      {
        id: 'dev-secret-arcade',
        x: 152,
        y: 160,
        sprite: 'decor-arcade',
        anim: 'arcade-glow',
        label: 'Behind the Build (Secret!)',
        miniGame: { kind: 'secret-dev-room', id: 'dev-room', title: 'Behind the Build — Dev Room' },
        achievementId: 'easter-egg',
      },
      {
        id: 'cert-java-se11',
        x: 340,
        y: 272,
        sprite: 'prop-cert-frame',
        anim: 'cert-frame-glow',
        label: 'Oracle Java SE 11 PDF',
        miniGame: { kind: 'certificate', id: 'oracle-java-se11', title: 'Oracle Certified Professional: Java SE 11 Developer' },
        achievementId: 'oracle-inspector',
      },
      {
        id: 'cert-db-sql',
        x: 560,
        y: 272,
        sprite: 'prop-cert-frame',
        anim: 'cert-frame-glow',
        label: 'Oracle Database SQL PDF',
        miniGame: { kind: 'certificate', id: 'oracle-database-sql', title: 'Oracle Database SQL Certified Specialist' },
        achievementId: 'oracle-inspector',
      },
    ],
    decor: [],
    coins: [
      [112, 134], [260, 240], [450, 240], [670, 240],
      [390, 134], [460, 134], [520, 134],
    ],
    hints: [
      'Press E at both golden frames to open the original Oracle PDFs. Walk right to the Portal when ready!',
      'Bonus: jump onto the far-left Bounce Spring (▲) to discover the hidden Behind-the-Build Arcade room.',
    ],
  },

  // ==========================================================
  // W6 — CHALLENGE DIMENSION (Magma & Logic Foundry!)
  // ==========================================================
  w6: {
    roomId: 'w6',
    worldId: 6,
    worldName: 'Challenge Dimension',
    stageCode: 'W6',
    stageName: 'Magma & Logic Foundry',
    theme: 'challenge',
    music: 'challenge',
    tilesetKey: 'tiles-challenge',
    skyKey: 'bg-sky-challenge',
    midBgKey: 'bg-mid-challenge',
    nextRoomId: 'w7',
    questText: 'Brave the Lava • 6 Optional Quizzes',
    widthTiles: 78,
    heightTiles: 22,
    spawn: { x: 74, y: 224 },
    portal: { x: 1168, y: 256 },
    npc: {
      name: 'Logic Warden',
      role: 'Challenge Dimension',
      texture: 'npc-iris',
      anim: 'iris-idle',
      x: 148,
      y: 256,
      dialogue: [
        { speaker: 'Logic Warden', role: 'Magma Foundry', portrait: 'terminal', text: 'Dash over crumbling iron bridges, avoid spinning gears and bubbling lava, and sample any of the 6 optional timed tech quizzes!' },
      ],
    },
    solids: [
      { x: 0, y: 16, w: 15, tileId: 1 },
      { x: 0, y: 17, w: 15, tileId: 2 },
      // Alcove 1 (Python & SQL)
      { x: 22, y: 16, w: 12, tileId: 1 },
      { x: 22, y: 17, w: 12, tileId: 2 },
      // Alcove 2 (DSA & ML)
      { x: 42, y: 16, w: 12, tileId: 1 },
      { x: 42, y: 17, w: 12, tileId: 2 },
      // Alcove 3 (CV & Systems)
      { x: 62, y: 16, w: 16, tileId: 1 },
      { x: 62, y: 17, w: 16, tileId: 2 },
    ],
    walls: [
      { x: 0, y: 0, h: 16, tileId: 3 },
      { x: 77, y: 0, h: 16, tileId: 3 },
    ],
    fallingPlatforms: [
      { x: 288, y: 258, texture: 'plat-iron-fall' },
      { x: 604, y: 258, texture: 'plat-iron-fall' },
      { x: 924, y: 258, texture: 'plat-iron-fall' },
    ],
    lava: [
      { x: 240, y: 316, tilesWide: 4 },
      { x: 544, y: 316, tilesWide: 4 },
      { x: 864, y: 316, tilesWide: 4 },
    ],
    rotators: [
      { x: 590, y: 196, radius: 30, texture: 'hazard-gear', speed: 2.5 },
    ],
    lasers: [
      { x: 930, topY: 176, bottomY: 256, color: 0xf43f5e, offset: 400 },
    ],
    stations: [
      { id: 'ch-1', x: 386, y: 256, sprite: 'prop-terminal-node', anim: 'terminal-node-pulse', label: '1: Python', miniGame: { kind: 'challenge-quiz', id: 'ch-python' } },
      { id: 'ch-2', x: 492, y: 256, sprite: 'prop-terminal-node', anim: 'terminal-node-pulse', label: '2: SQL', miniGame: { kind: 'challenge-quiz', id: 'ch-sql' } },
      { id: 'ch-3', x: 706, y: 256, sprite: 'prop-terminal-node', anim: 'terminal-node-pulse', label: '3: DSA', miniGame: { kind: 'challenge-quiz', id: 'ch-dsa' } },
      { id: 'ch-4', x: 812, y: 256, sprite: 'prop-terminal-node', anim: 'terminal-node-pulse', label: '4: ML', miniGame: { kind: 'challenge-quiz', id: 'ch-ml' } },
      { id: 'ch-5', x: 1024, y: 256, sprite: 'prop-terminal-node', anim: 'terminal-node-pulse', label: '5: Vision', miniGame: { kind: 'challenge-quiz', id: 'ch-cv' } },
      { id: 'ch-6', x: 1106, y: 256, sprite: 'prop-terminal-node', anim: 'terminal-node-pulse', label: '6: Systems', miniGame: { kind: 'challenge-quiz', id: 'ch-ps' } },
    ],
    decor: [],
    coins: [
      [288, 224], [440, 224], [604, 220], [760, 224], [924, 220], [1065, 224],
    ],
    hints: [
      'Keep moving on the crumbling iron bridges — they shake and drop shortly after you land!',
      'Jump or Air-Dash (X / mid-air SHIFT) across lava gaps. Quizzes are optional — enter the far-right Portal for the Final Boss!',
    ],
  },
};
