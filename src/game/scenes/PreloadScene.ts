import Phaser from 'phaser';
import { generateAllPixelAssets } from '../assets/pixelArtGenerator';
import { generateAllBiomeAssets } from '../assets/biomeAssets';
import { generateAllThemeProps } from '../assets/themeProps';
import { registerGameAnimations } from '../config/animations';
import { gameEvents } from '../systems/EventBus';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super('PreloadScene');
  }

  create(): void {
    // Generate cohesive procedural pixel-art sprite sheets, tilesets, content-themed props & parallax layers
    generateAllPixelAssets(this);
    generateAllBiomeAssets(this);
    generateAllThemeProps(this);
    registerGameAnimations(this);
    gameEvents.emit('game:ready');
    this.scene.start('MenuScene');
  }
}
