import { ACHIEVEMENTS_DATA } from '../data/worlds';
import { audioManager } from './AudioManager';
import { gameEvents } from './EventBus';
import { saveManager } from './SaveManager';

class AchievementManagerService {
  unlock(achievementId: string): boolean {
    const def = ACHIEVEMENTS_DATA.find((a) => a.id === achievementId);
    if (!def) return false;
    const isNew = saveManager.unlockAchievement(achievementId, def.xpReward);
    if (isNew) {
      audioManager.playAchievement();
      gameEvents.emit('achievement:unlocked', {
        id: def.id,
        title: def.title,
        description: def.description,
        xpReward: def.xpReward,
      });
    }
    return isNew;
  }

  getAllWithStatus() {
    const unlocked = new Set(saveManager.getSnapshot().unlockedAchievements);
    return ACHIEVEMENTS_DATA.map((a) => ({
      ...a,
      unlocked: unlocked.has(a.id),
    }));
  }
}

export const achievementManager = new AchievementManagerService();
