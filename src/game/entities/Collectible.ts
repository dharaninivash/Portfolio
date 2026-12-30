import Phaser from 'phaser';

export type CollectibleKind =
  | 'coin-gold'
  | 'coin-knowledge'
  | 'powerup-speed'
  | 'powerup-shield'
  | 'powerup-jump'
  | 'powerup-heart'
  | 'secret-badge';

export class Collectible extends Phaser.Physics.Arcade.Sprite {
  public readonly itemId: string;
  public readonly kind: CollectibleKind;
  public collected = false;

  constructor(scene: Phaser.Scene, x: number, y: number, itemId: string, kind: CollectibleKind) {
    super(scene, x, y, kind, 0);
    this.itemId = itemId;
    this.kind = kind;

    scene.add.existing(this);
    scene.physics.add.existing(this, true);
    this.setDepth(14);
    this.play(`${kind}-spin`);

    // Subtle floating bob without desyncing static hitbox heavily
    scene.tweens.add({
      targets: this,
      y: y - 3,
      duration: kind === 'coin-gold' ? 750 : 900,
      delay: (x * 3) % 500,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }
}
