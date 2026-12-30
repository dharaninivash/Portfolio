import type { DialogueLine } from '../data/types';

export type GameScreen = 'menu' | 'playing';

export interface HudSnapshot {
  worldId: number;
  worldName: string;
  stageCode: string;
  stageName: string;
  coins: number;
  knowledgeCoins: number;
  totalKnowledgeCoins: number;
  xp: number;
  health: number;
  maxHealth: number;
  shieldActive: boolean;
  speedBoostActive: boolean;
  doubleJumpActive: boolean;
  activeQuestTitle: string;
  activeQuestProgress: string;
  progressPct: number;
  checkpointReached: boolean;
  secretFound: boolean;
  enemiesDefeated: number;
}

export interface InteractPrompt {
  visible: boolean;
  label: string;
  keyHint: string;
}

export interface AchievementToast {
  id: string;
  title: string;
  description: string;
  xpReward: number;
}

export interface DialoguePayload {
  lines: DialogueLine[];
  title?: string;
  onCompleteAction?: 'open-about-modal' | 'open-projects' | 'none';
}

export interface BossHudState {
  visible: boolean;
  name: string;
  subtitle: string;
  hp: number;
  maxHp: number;
  phaseLabel: string;
}

export interface MiniGamePayload {
  kind:
    | 'burn-x'
    | 'nirvana-space'
    | 'sixthsense'
    | 'challenge-quiz'
    | 'skill-group'
    | 'skill-card'
    | 'certificate'
    | 'developer-reveal'
    | 'secret-dev-room';
  id: string;
  title?: string;
  skillIds?: string[];
}

export interface StageCompletePayload {
  worldId: number;
  stageId: string;
  stageName: string;
  coins: number;
  knowledgeCoins: number;
  totalKnowledgeCoins: number;
  xpGained: number;
  enemiesDefeated: number;
  secretFound: boolean;
  elapsedSeconds: number;
  nextStageId: string | null;
}

export interface MobileInputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  sprint: boolean;
  interact: boolean;
}

type EventMap = {
  'hud:update': HudSnapshot;
  'boss:hud': BossHudState;
  'interact:prompt': InteractPrompt;
  'hint:show': { visible: boolean; text: string };
  'dialogue:open': DialoguePayload;
  'dialogue:closed': void;
  'minigame:open': MiniGamePayload;
  'minigame:completed': { id: string; kind: MiniGamePayload['kind'] };
  'achievement:unlocked': AchievementToast;
  'pause:toggle': boolean;
  'stage:complete': StageCompletePayload;
  'game:ready': void;
  'scene:started': { sceneKey: string; screen: GameScreen; stageId?: string };
  'mobile:input': Partial<MobileInputState>;
  'portfolio:open-section': string;
  'stage:launch': string;
  'stage:transition': string;
};

type Handler<T> = (payload: T) => void;

class TypedEventBus {
  private listeners = new Map<string, Set<Handler<unknown>>>();

  on<K extends keyof EventMap>(event: K, handler: Handler<EventMap[K]>): () => void {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    const set = this.listeners.get(event)!;
    set.add(handler as Handler<unknown>);
    return () => {
      set.delete(handler as Handler<unknown>);
    };
  }

  emit<K extends keyof EventMap>(event: K, ...args: EventMap[K] extends void ? [] : [EventMap[K]]): void {
    const set = this.listeners.get(event);
    if (!set) return;
    const payload = args[0] as unknown;
    set.forEach((fn) => fn(payload));
  }

  clearAll(): void {
    this.listeners.clear();
  }
}

export const gameEvents = new TypedEventBus();
