import Phaser from 'phaser';
import { PHYSICS_CONSTANTS } from '../systems/PhysicsSystem';

export const GAME_WIDTH = 640;
export const GAME_HEIGHT = 360;

export function createGameConfig(
  parent: HTMLElement,
  scenes: Phaser.Types.Scenes.SceneType[]
): Phaser.Types.Core.GameConfig {
  return {
    type: Phaser.AUTO,
    parent,
    width: GAME_WIDTH,
    height: GAME_HEIGHT,
    backgroundColor: '#0b1020',
    pixelArt: true,
    antialias: false,
    roundPixels: true,
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { x: 0, y: PHYSICS_CONSTANTS.GRAVITY },
        debug: false,
      },
    },
    scene: scenes,
    render: {
      pixelArt: true,
      antialias: false,
      roundPixels: true,
    },
  };
}
