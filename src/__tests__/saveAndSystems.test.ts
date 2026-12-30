import { beforeEach, describe, expect, it } from 'vitest';
import { SAVE_STORAGE_KEY, saveManager } from '../game/systems/SaveManager';
import { questManager } from '../game/systems/QuestManager';
import { achievementManager } from '../game/systems/AchievementManager';
import { levelManager } from '../game/systems/LevelManager';

describe('SaveManager & Game Progression Systems', () => {
  beforeEach(() => {
    window.localStorage.clear();
    saveManager.resetAllProgress();
  });

  it('starts a clean new game and preserves audio/gameplay settings', () => {
    saveManager.updateAudio({ muted: true, masterVolume: 0.4 });
    saveManager.updateGameplay({ showTimer: false });
    saveManager.startNewGame();
    const snap = saveManager.getSnapshot();
    expect(snap.hasStarted).toBe(true);
    expect(snap.coins).toBe(0);
    expect(snap.xp).toBe(0);
    expect(snap.audio.muted).toBe(true);
    expect(snap.audio.masterVolume).toBe(0.4);
    expect(snap.gameplay.showTimer).toBe(false);
  });

  it('deduplicates coin collection and accumulates XP accurately', () => {
    expect(saveManager.recordCoin('c1', 'gold', 10)).toBe(true);
    expect(saveManager.recordCoin('c1', 'gold', 10)).toBe(false);
    expect(saveManager.recordCoin('k1', 'knowledge', 35)).toBe(true);
    const snap = saveManager.getSnapshot();
    expect(snap.coins).toBe(1);
    expect(snap.knowledgeCoins).toBe(1);
    expect(snap.xp).toBe(45);
  });

  it('tracks skill unlocks, puzzle completions, secret room and boss defeat idempotently', () => {
    expect(saveManager.unlockSkill('python', 25)).toBe(true);
    expect(saveManager.unlockSkill('python', 25)).toBe(false);
    expect(saveManager.completePuzzle('burn-x', 120)).toBe(true);
    expect(saveManager.completePuzzle('burn-x', 120)).toBe(false);
    expect(saveManager.markSecretRoomFound(200)).toBe(true);
    expect(saveManager.markSecretRoomFound(200)).toBe(false);
    expect(saveManager.markBossDefeated(500)).toBe(true);
    expect(saveManager.markBossDefeated(500)).toBe(false);
    const snap = saveManager.getSnapshot();
    expect(snap.xp).toBe(845);
    expect(snap.bossDefeated).toBe(true);
    expect(snap.secretRoomFound).toBe(true);
  });

  it('persists and clears checkpoints safely', () => {
    saveManager.setCheckpoint('1-1', 1208, 202);
    expect(saveManager.getSnapshot().checkpoint).toEqual({ stageId: '1-1', x: 1208, y: 202 });
    saveManager.clearCheckpoint();
    expect(saveManager.getSnapshot().checkpoint).toBeNull();
  });

  it('unlocks quests & achievements once and prevents double rewards', () => {
    expect(questManager.complete('w1-meet-guide')).toBe(true);
    expect(questManager.complete('w1-meet-guide')).toBe(false);
    expect(achievementManager.unlock('first-steps')).toBe(true);
    expect(achievementManager.unlock('first-steps')).toBe(false);
    expect(saveManager.getSnapshot().xp).toBe(100);
  });

  it('caps LevelManager completion percentage strictly using valid stage IDs (no >100% legacy inflation)', () => {
    saveManager.completeStage('1-1', 1); // legacy ID
    saveManager.completeStage('w1', 1);
    expect(levelManager.getCompletionPercentage()).toBe(Math.round((1 / 9) * 100));
    ['w2', 'w3-burnx', 'w3-nirvana', 'w3-sixthsense', 'w4', 'w5', 'w6', 'w7'].forEach((id, i) =>
      saveManager.completeStage(id, Math.min(7, i + 2))
    );
    expect(levelManager.getCompletionPercentage()).toBe(100);
  });

  it('recovers gracefully when localStorage contains corrupted JSON', () => {
    window.localStorage.setItem(SAVE_STORAGE_KEY, '{not-valid-json');
    expect(() => saveManager.getSnapshot()).not.toThrow();
    expect(saveManager.getSnapshot().version).toBe(1);
  });

  it('resets progress cleanly when confirmed', () => {
    saveManager.recordCoin('c9', 'gold', 50);
    saveManager.resetAllProgress();
    const snap = saveManager.getSnapshot();
    expect(snap.coins).toBe(0);
    expect(snap.xp).toBe(0);
    expect(snap.hasStarted).toBe(false);
  });
});
