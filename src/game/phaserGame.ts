import Phaser from 'phaser';
import { createGameConfig } from './config/gameConfig';
import { BootScene } from './scenes/BootScene';
import { PreloadScene } from './scenes/PreloadScene';
import { MenuScene } from './scenes/MenuScene';
import { World1Scene } from './scenes/World1Scene';
import { StageScene } from './scenes/StageScene';
import { BossScene } from './scenes/BossScene';

let gameInstance: Phaser.Game | null = null;

export function mountPhaserGame(parent: HTMLElement): Phaser.Game {
  if (gameInstance) return gameInstance;
  const config = createGameConfig(parent, [
    BootScene,
    PreloadScene,
    MenuScene,
    World1Scene,
    StageScene,
    BossScene,
  ]);
  gameInstance = new Phaser.Game(config);
  return gameInstance;
}

export function getPhaserGame(): Phaser.Game | null {
  return gameInstance;
}

export function destroyPhaserGame(): void {
  if (gameInstance) {
    gameInstance.destroy(true);
    gameInstance = null;
  }
}

export function startScene(sceneKey: string, data?: Record<string, unknown>): void {
  if (!gameInstance) return;
  const active = gameInstance.scene.getScenes(true);
  active.forEach((s) => {
    if (s.scene.key !== sceneKey) gameInstance!.scene.stop(s.scene.key);
  });
  gameInstance.scene.start(sceneKey, data);
}

/**
 * Unified room launcher for the streamlined 7-World / 9-Room adventure.
 */
export function launchStageById(roomId: string): void {
  if (roomId === 'w1' || roomId === '1-1') {
    startScene('World1Scene');
  } else if (roomId === 'w7' || roomId === '7-2') {
    startScene('BossScene');
  } else {
    startScene('StageScene', { stageId: roomId });
  }
}

/**
 * Enable or disable Phaser's keyboard listener cleanly so React modals, inputs,
 * and textareas (e.g. Contact form A/W/D/Space/E keys) receive all keystrokes!
 */
export function setGameKeyboardEnabled(enabled: boolean): void {
  if (!gameInstance) return;
  const activeScenes = gameInstance.scene.getScenes(true);
  for (const s of activeScenes) {
    const kb = s.input?.keyboard;
    if (!kb) continue;
    kb.enabled = enabled;
    if (!enabled) {
      kb.resetKeys();
      kb.clearCaptures();
    } else {
      kb.disableGlobalCapture();
    }
  }
  if (gameInstance.input?.keyboard) {
    gameInstance.input.keyboard.enabled = enabled;
    if (!enabled) {
      gameInstance.input.keyboard.clearCaptures?.();
    }
  }
}
