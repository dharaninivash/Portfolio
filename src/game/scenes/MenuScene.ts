import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/gameConfig';
import { audioManager } from '../systems/AudioManager';
import { gameEvents } from '../systems/EventBus';

/**
 * Animated Origin Village panorama behind the React title menu.
 */
export class MenuScene extends Phaser.Scene {
  private clouds!: Phaser.GameObjects.TileSprite;
  private mountains!: Phaser.GameObjects.TileSprite;
  private hills!: Phaser.GameObjects.TileSprite;
  private trees!: Phaser.GameObjects.TileSprite;
  private hero!: Phaser.GameObjects.Sprite;
  private motes: { rect: Phaser.GameObjects.Rectangle; vy: number; sway: number; ox: number }[] = [];

  constructor() {
    super('MenuScene');
  }

  create(): void {
    this.motes = [];
    this.cameras.main.fadeIn(400, 11, 16, 32);

    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-sky').setScrollFactor(0);
    this.clouds = this.add.tileSprite(GAME_WIDTH / 2, 92, GAME_WIDTH, 180, 'bg-clouds');
    this.mountains = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 'bg-mountains');
    this.hills = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 'bg-hills');
    this.trees = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 12, GAME_WIDTH, GAME_HEIGHT, 'bg-trees');

    // Grass strip across bottom for cozy animated village diorama
    for (let x = 0; x < GAME_WIDTH; x += 16) {
      this.add.image(x + 8, GAME_HEIGHT - 40, 'origin-tileset').setCrop(x % 80 === 0 ? 14 * 16 : 0, 0, 16, 16).setDisplaySize(16, 16);
      this.add.rectangle(x + 8, GAME_HEIGHT - 24, 16, 48, 0x63371e);
      this.add.rectangle(x + 8, GAME_HEIGHT - 48, 16, 4, 0x4ade80);
      this.add.rectangle(x + 8, GAME_HEIGHT - 44, 16, 3, 0x22c55e);
    }

    // Cozy village landmarks framing the centered title overlay
    this.add.image(88, GAME_HEIGHT - 48, 'prop-tree-oak').setOrigin(0.5, 1);
    this.add.image(154, GAME_HEIGHT - 48, 'prop-cottage').setOrigin(0.5, 1);
    this.add.image(558, GAME_HEIGHT - 48, 'prop-tree-pine').setOrigin(0.5, 1);
    this.add.sprite(508, GAME_HEIGHT - 48, 'prop-portal').setOrigin(0.5, 1).play('portal-swirl');
    this.add.sprite(244, GAME_HEIGHT - 48, 'prop-computer').setOrigin(0.5, 1).play('computer-glow');
    this.add.sprite(214, GAME_HEIGHT - 48, 'prop-lantern').setOrigin(0.5, 1).play('lantern-flicker');
    this.add.image(442, GAME_HEIGHT - 48, 'prop-bush').setOrigin(0.5, 1);

    // Animated protagonist standing ready on the sunlit path
    this.hero = this.add.sprite(312, GAME_HEIGHT - 48, 'hero', 0).setOrigin(0.5, 1).setScale(1.2);
    this.hero.play('hero-walk');

    // Floating sunlit pollen / digital firefly motes
    for (let i = 0; i < 18; i++) {
      const mx = Phaser.Math.Between(0, GAME_WIDTH);
      const my = Phaser.Math.Between(40, GAME_HEIGHT - 60);
      const col = i % 3 === 0 ? 0x67e8f9 : 0xfef08a;
      const r = this.add.rectangle(mx, my, 2, 2, col, Phaser.Math.FloatBetween(0.4, 0.9));
      this.motes.push({
        rect: r,
        vy: Phaser.Math.FloatBetween(6, 16),
        sway: Phaser.Math.FloatBetween(0, Math.PI * 2),
        ox: mx,
      });
    }

    audioManager.startMusic('menu');
    gameEvents.emit('scene:started', { sceneKey: 'MenuScene', screen: 'menu' });
  }

  override update(time: number, delta: number): void {
    const dt = delta / 1000;
    this.clouds.tilePositionX += 10 * dt;
    this.mountains.tilePositionX += 4 * dt;
    this.hills.tilePositionX += 12 * dt;
    this.trees.tilePositionX += 20 * dt;

    // Gentle protagonist patrol in center meadow
    this.hero.x = 320 + Math.sin(time * 0.00055) * 42;
    this.hero.setFlipX(Math.cos(time * 0.00055) < 0);

    for (const m of this.motes) {
      m.rect.y -= m.vy * dt;
      m.rect.x = m.ox + Math.sin(time * 0.0015 + m.sway) * 14;
      if (m.rect.y < 12) {
        m.rect.y = GAME_HEIGHT - 56;
        m.ox = Phaser.Math.Between(0, GAME_WIDTH);
      }
    }
  }
}
