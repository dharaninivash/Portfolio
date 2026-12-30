import { QUESTS_DATA } from '../data/worlds';
import { saveManager } from './SaveManager';

class QuestManagerService {
  getWorldQuests(worldId: number) {
    return QUESTS_DATA.filter((q) => q.worldId === worldId);
  }

  getActiveQuest(worldId: number) {
    const save = saveManager.getSnapshot();
    const quests = this.getWorldQuests(worldId);
    const pending = quests.find((q) => !save.completedQuests.includes(q.id));
    return pending ?? quests[quests.length - 1] ?? null;
  }

  isComplete(questId: string): boolean {
    return saveManager.getSnapshot().completedQuests.includes(questId);
  }

  complete(questId: string): boolean {
    const def = QUESTS_DATA.find((q) => q.id === questId);
    if (!def) return false;
    return saveManager.completeQuest(questId, def.rewardXp);
  }

  incrementProgress(questId: string, currentCount: number): boolean {
    const def = QUESTS_DATA.find((q) => q.id === questId);
    if (!def) return false;
    saveManager.setQuestProgress(questId, currentCount);
    if (def.targetCount && currentCount >= def.targetCount) {
      return this.complete(questId);
    }
    return false;
  }

  formatProgress(questId: string): string {
    const def = QUESTS_DATA.find((q) => q.id === questId);
    if (!def) return '';
    if (this.isComplete(questId)) return 'Done';
    if (!def.targetCount) return 'Active';
    const current = saveManager.getSnapshot().questProgress[questId] ?? 0;
    return `${Math.min(current, def.targetCount)}/${def.targetCount}`;
  }
}

export const questManager = new QuestManagerService();
