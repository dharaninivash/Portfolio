export const SAVE_STORAGE_KEY = 'the_developer_adventure_save';
export const SAVE_VERSION = 1;

export interface AudioSettings {
  muted: boolean;
  masterVolume: number; // 0..1
  musicVolume: number; // 0..1
  sfxVolume: number; // 0..1
}

export interface GameplaySettings {
  showScanlines: boolean;
  showTouchControls: 'auto' | 'always' | 'off';
  screenShake: boolean;
  showTimer: boolean;
}

export interface CheckpointData {
  stageId: string;
  x: number;
  y: number;
}

export interface SaveDataV1 {
  version: typeof SAVE_VERSION;
  createdAt: string;
  updatedAt: string;
  hasStarted: boolean;
  unlockedWorlds: number[];
  completedStages: string[];
  currentWorldId: number;
  currentStageId: string;
  coins: number;
  knowledgeCoins: number;
  xp: number;
  collectedIds: string[];
  defeatedEnemiesCount: number;
  secretBadges: string[];
  unlockedAchievements: string[];
  completedQuests: string[];
  unlockedSkills: string[];
  completedPuzzles: string[];
  bossDefeated: boolean;
  secretRoomFound: boolean;
  speedrunBestMs: number | null;
  questProgress: Record<string, number>;
  checkpoint: CheckpointData | null;
  dialogueHistory: { speaker: string; text: string; timestamp: string }[];
  audio: AudioSettings;
  gameplay: GameplaySettings;
}

export function createDefaultSave(): SaveDataV1 {
  const now = new Date().toISOString();
  return {
    version: SAVE_VERSION,
    createdAt: now,
    updatedAt: now,
    hasStarted: false,
    unlockedWorlds: [1],
    completedStages: [],
    currentWorldId: 1,
    currentStageId: '1-1',
    coins: 0,
    knowledgeCoins: 0,
    xp: 0,
    collectedIds: [],
    defeatedEnemiesCount: 0,
    secretBadges: [],
    unlockedAchievements: [],
    completedQuests: [],
    unlockedSkills: [],
    completedPuzzles: [],
    bossDefeated: false,
    secretRoomFound: false,
    speedrunBestMs: null,
    questProgress: {},
    checkpoint: null,
    dialogueHistory: [],
    audio: {
      muted: false,
      masterVolume: 0.75,
      musicVolume: 0.45,
      sfxVolume: 0.85,
    },
    gameplay: {
      showScanlines: false,
      showTouchControls: 'auto',
      screenShake: true,
      showTimer: true,
    },
  };
}

function clamp01(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || Number.isNaN(val)) return fallback;
  return Math.max(0, Math.min(1, val));
}

function stringArray(val: unknown, fallback: string[]): string[] {
  if (!Array.isArray(val)) return fallback;
  return val.filter((item): item is string => typeof item === 'string');
}

function numberArray(val: unknown, fallback: number[]): number[] {
  if (!Array.isArray(val)) return fallback;
  return val.filter((item): item is number => typeof item === 'number' && Number.isFinite(item));
}

/**
 * Safely validates and migrates any stored save object without corrupting progress.
 */
function sanitizeSave(raw: unknown): SaveDataV1 {
  const base = createDefaultSave();
  if (!raw || typeof raw !== 'object') return base;

  const obj = raw as Record<string, unknown>;
  const audioRaw = (obj.audio && typeof obj.audio === 'object' ? obj.audio : {}) as Record<string, unknown>;
  const gameRaw = (obj.gameplay && typeof obj.gameplay === 'object' ? obj.gameplay : {}) as Record<string, unknown>;

  let checkpoint: CheckpointData | null = null;
  if (obj.checkpoint && typeof obj.checkpoint === 'object') {
    const cp = obj.checkpoint as Record<string, unknown>;
    if (typeof cp.stageId === 'string' && typeof cp.x === 'number' && typeof cp.y === 'number') {
      checkpoint = { stageId: cp.stageId, x: cp.x, y: cp.y };
    }
  }

  const touchRaw = gameRaw.showTouchControls;
  const showTouchControls: GameplaySettings['showTouchControls'] =
    touchRaw === 'always' || touchRaw === 'off' || touchRaw === 'auto' ? touchRaw : 'auto';

  const questProgress: Record<string, number> = {};
  if (obj.questProgress && typeof obj.questProgress === 'object') {
    for (const [k, v] of Object.entries(obj.questProgress as Record<string, unknown>)) {
      if (typeof v === 'number' && Number.isFinite(v)) questProgress[k] = v;
    }
  }

  const dialogueHistory: SaveDataV1['dialogueHistory'] = Array.isArray(obj.dialogueHistory)
    ? obj.dialogueHistory
        .filter(
          (entry): entry is { speaker: string; text: string; timestamp: string } =>
            !!entry &&
            typeof entry === 'object' &&
            typeof (entry as Record<string, unknown>).speaker === 'string' &&
            typeof (entry as Record<string, unknown>).text === 'string' &&
            typeof (entry as Record<string, unknown>).timestamp === 'string'
        )
        .slice(-50)
    : [];

  return {
    version: SAVE_VERSION,
    createdAt: typeof obj.createdAt === 'string' ? obj.createdAt : base.createdAt,
    updatedAt: typeof obj.updatedAt === 'string' ? obj.updatedAt : base.updatedAt,
    hasStarted: Boolean(obj.hasStarted),
    unlockedWorlds: Array.from(new Set([1, ...numberArray(obj.unlockedWorlds, [1])])).sort((a, b) => a - b),
    completedStages: Array.from(new Set(stringArray(obj.completedStages, []))),
    currentWorldId: typeof obj.currentWorldId === 'number' ? obj.currentWorldId : 1,
    currentStageId: typeof obj.currentStageId === 'string' ? obj.currentStageId : '1-1',
    coins: typeof obj.coins === 'number' && obj.coins >= 0 ? Math.floor(obj.coins) : 0,
    knowledgeCoins: typeof obj.knowledgeCoins === 'number' && obj.knowledgeCoins >= 0 ? Math.floor(obj.knowledgeCoins) : 0,
    xp: typeof obj.xp === 'number' && obj.xp >= 0 ? Math.floor(obj.xp) : 0,
    collectedIds: Array.from(new Set(stringArray(obj.collectedIds, []))),
    defeatedEnemiesCount:
      typeof obj.defeatedEnemiesCount === 'number' && obj.defeatedEnemiesCount >= 0
        ? Math.floor(obj.defeatedEnemiesCount)
        : 0,
    secretBadges: Array.from(new Set(stringArray(obj.secretBadges, []))),
    unlockedAchievements: Array.from(new Set(stringArray(obj.unlockedAchievements, []))),
    completedQuests: Array.from(new Set(stringArray(obj.completedQuests, []))),
    unlockedSkills: Array.from(new Set(stringArray(obj.unlockedSkills, []))),
    completedPuzzles: Array.from(new Set(stringArray(obj.completedPuzzles, []))),
    bossDefeated: Boolean(obj.bossDefeated),
    secretRoomFound: Boolean(obj.secretRoomFound),
    speedrunBestMs: typeof obj.speedrunBestMs === 'number' && obj.speedrunBestMs > 0 ? obj.speedrunBestMs : null,
    questProgress,
    checkpoint,
    dialogueHistory,
    audio: {
      muted: Boolean(audioRaw.muted),
      masterVolume: clamp01(audioRaw.masterVolume, base.audio.masterVolume),
      musicVolume: clamp01(audioRaw.musicVolume, base.audio.musicVolume),
      sfxVolume: clamp01(audioRaw.sfxVolume, base.audio.sfxVolume),
    },
    gameplay: {
      showScanlines: Boolean(gameRaw.showScanlines),
      showTouchControls,
      screenShake: typeof gameRaw.screenShake === 'boolean' ? gameRaw.screenShake : true,
      showTimer: typeof gameRaw.showTimer === 'boolean' ? gameRaw.showTimer : true,
    },
  };
}

class SaveManagerService {
  private state: SaveDataV1;
  private subscribers = new Set<(save: SaveDataV1) => void>();

  constructor() {
    this.state = this.loadFromStorage();
  }

  private loadFromStorage(): SaveDataV1 {
    try {
      const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
      if (!raw) return createDefaultSave();
      const parsed: unknown = JSON.parse(raw);
      return sanitizeSave(parsed);
    } catch {
      // Recover gracefully without crashing if storage is unavailable or corrupted
      return createDefaultSave();
    }
  }

  private persist(): void {
    this.state.updatedAt = new Date().toISOString();
    try {
      window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(this.state));
    } catch {
      // Ignore quota / private-browsing storage errors
    }
    this.subscribers.forEach((cb) => cb(this.getSnapshot()));
  }

  subscribe(cb: (save: SaveDataV1) => void): () => void {
    this.subscribers.add(cb);
    return () => this.subscribers.delete(cb);
  }

  getSnapshot(): SaveDataV1 {
    return {
      ...this.state,
      unlockedWorlds: [...this.state.unlockedWorlds],
      completedStages: [...this.state.completedStages],
      collectedIds: [...this.state.collectedIds],
      secretBadges: [...this.state.secretBadges],
      unlockedAchievements: [...this.state.unlockedAchievements],
      completedQuests: [...this.state.completedQuests],
      unlockedSkills: [...this.state.unlockedSkills],
      completedPuzzles: [...this.state.completedPuzzles],
      bossDefeated: this.state.bossDefeated,
      secretRoomFound: this.state.secretRoomFound,
      speedrunBestMs: this.state.speedrunBestMs,
      questProgress: { ...this.state.questProgress },
      dialogueHistory: [...this.state.dialogueHistory],
      audio: { ...this.state.audio },
      gameplay: { ...this.state.gameplay },
      checkpoint: this.state.checkpoint ? { ...this.state.checkpoint } : null,
    };
  }

  hasSaveProgress(): boolean {
    return this.state.hasStarted || this.state.completedStages.length > 0 || this.state.xp > 0;
  }

  markStarted(): void {
    if (!this.state.hasStarted) {
      this.state.hasStarted = true;
      this.persist();
    }
  }

  startNewGame(): void {
    const keepAudio = { ...this.state.audio };
    const keepGameplay = { ...this.state.gameplay };
    this.state = createDefaultSave();
    this.state.hasStarted = true;
    this.state.audio = keepAudio;
    this.state.gameplay = keepGameplay;
    this.persist();
  }

  resetAllProgress(): void {
    this.state = createDefaultSave();
    this.persist();
  }

  updateAudio(partial: Partial<AudioSettings>): void {
    this.state.audio = { ...this.state.audio, ...partial };
    this.persist();
  }

  updateGameplay(partial: Partial<GameplaySettings>): void {
    this.state.gameplay = { ...this.state.gameplay, ...partial };
    this.persist();
  }

  recordCoin(id: string, kind: 'gold' | 'knowledge', xpGain: number): boolean {
    if (this.state.collectedIds.includes(id)) return false;
    this.state.collectedIds.push(id);
    if (kind === 'gold') {
      this.state.coins += 1;
    } else {
      this.state.knowledgeCoins += 1;
    }
    this.state.xp += xpGain;
    this.persist();
    return true;
  }

  recordSecretBadge(badgeId: string, xpGain: number): boolean {
    if (this.state.secretBadges.includes(badgeId)) return false;
    this.state.secretBadges.push(badgeId);
    this.state.xp += xpGain;
    this.persist();
    return true;
  }

  recordEnemyDefeated(xpGain: number): void {
    this.state.defeatedEnemiesCount += 1;
    this.state.xp += xpGain;
    this.persist();
  }

  addXp(amount: number): void {
    if (amount <= 0) return;
    this.state.xp += Math.floor(amount);
    this.persist();
  }

  setCheckpoint(stageId: string, x: number, y: number): void {
    this.state.checkpoint = { stageId, x, y };
    this.persist();
  }

  clearCheckpoint(): void {
    this.state.checkpoint = null;
    this.persist();
  }

  completeStage(stageId: string, worldId: number): void {
    if (!this.state.completedStages.includes(stageId)) {
      this.state.completedStages.push(stageId);
    }
    this.state.currentWorldId = worldId;
    this.state.currentStageId = stageId;
    if (!this.state.unlockedWorlds.includes(worldId + 1) && worldId < 7) {
      this.state.unlockedWorlds.push(worldId + 1);
      this.state.unlockedWorlds.sort((a, b) => a - b);
    }
    this.persist();
  }

  unlockSkill(skillId: string, xpReward = 25): boolean {
    if (this.state.unlockedSkills.includes(skillId)) return false;
    this.state.unlockedSkills.push(skillId);
    this.state.xp += xpReward;
    this.persist();
    return true;
  }

  completePuzzle(puzzleId: string, xpReward = 100): boolean {
    if (this.state.completedPuzzles.includes(puzzleId)) return false;
    this.state.completedPuzzles.push(puzzleId);
    this.state.xp += xpReward;
    this.persist();
    return true;
  }

  markBossDefeated(xpReward = 500): boolean {
    if (this.state.bossDefeated) return false;
    this.state.bossDefeated = true;
    this.state.xp += xpReward;
    this.persist();
    return true;
  }

  markSecretRoomFound(xpReward = 200): boolean {
    if (this.state.secretRoomFound) return false;
    this.state.secretRoomFound = true;
    this.state.xp += xpReward;
    this.persist();
    return true;
  }

  recordSpeedrunTime(ms: number): void {
    if (ms <= 0) return;
    if (this.state.speedrunBestMs === null || ms < this.state.speedrunBestMs) {
      this.state.speedrunBestMs = Math.round(ms);
      this.persist();
    }
  }

  setCurrentStage(worldId: number, stageId: string): void {
    this.state.currentWorldId = worldId;
    this.state.currentStageId = stageId;
    if (!this.state.unlockedWorlds.includes(worldId)) {
      this.state.unlockedWorlds.push(worldId);
      this.state.unlockedWorlds.sort((a, b) => a - b);
    }
    this.persist();
  }

  unlockAchievement(achievementId: string, xpReward: number): boolean {
    if (this.state.unlockedAchievements.includes(achievementId)) return false;
    this.state.unlockedAchievements.push(achievementId);
    this.state.xp += xpReward;
    this.persist();
    return true;
  }

  setQuestProgress(questId: string, count: number): void {
    this.state.questProgress[questId] = count;
    this.persist();
  }

  completeQuest(questId: string, xpReward: number): boolean {
    if (this.state.completedQuests.includes(questId)) return false;
    this.state.completedQuests.push(questId);
    this.state.xp += xpReward;
    this.persist();
    return true;
  }

  appendDialogueHistory(speaker: string, text: string): void {
    this.state.dialogueHistory.push({
      speaker,
      text,
      timestamp: new Date().toISOString(),
    });
    if (this.state.dialogueHistory.length > 50) {
      this.state.dialogueHistory = this.state.dialogueHistory.slice(-50);
    }
    this.persist();
  }
}

export const saveManager = new SaveManagerService();
