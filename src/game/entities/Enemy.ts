import Phaser from 'phaser';

export type EnemyKind = 'slime' | 'bee';

export class Enemy extends Phaser.Physics.Arcade.Sprite {
  public readonly kind: EnemyKind;
  public defeated = false;
  private startX: number;
  private startY: number;
  private range: number;
  private speed: number;
  private direction = 1;
  private phaseOffset: number;

  constructor(scene: Phaser.Scene, x: number, y: number, kind: EnemyKind, range = 48) {
    super(scene, x, y, kind === 'slime' ? 'enemy-slime' : 'enemy-bee', 0);
    this.kind = kind;
    this.startX = x;
    this.startY = y;
    this.range = range;
    this.speed = kind === 'slime' ? 38 : 48;
    this.phaseOffset = Math.random() * Math.PI * 2;

    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(16);
    const body = this.body as Phaser.Physics.Arcade.Body;
    if (kind === 'slime') {
      body.setSize(16, 12);
      body.setOffset(4, 11);
      body.setCollideWorldBounds(true);
      this.play('slime-move');
    } else {
      body.setAllowGravity(false);
      body.setSize(14, 10);
      body.setOffset(5, 9);
      this.play('bee-fly');
    }
  }

  public updatePatrol(timeMs: number): void {
    if (this.defeated) return;
    const body = this.body as Phaser.Physics.Arcade.Body;

    if (this.kind === 'slime') {
      if (this.x >= this.startX + this.range || body.blocked.right) {
        this.direction = -1;
      } else if (this.x <= this.startX - this.range || body.blocked.left) {
        this.direction = 1;
      }
      body.setVelocityX(this.direction * this.speed);
      this.setFlipX(this.direction < 0);
    } else {
      if (this.x >= this.startX + this.range) this.direction = -1;
      if (this.x <= this.startX - this.range) this.direction = 1;
      body.setVelocityX(this.direction * this.speed);
      this.setFlipX(this.direction > 0);
      this.y = this.startY + Math.sin(timeMs * 0.004 + this.phaseOffset) * 14;
    }
  }

  public squashDefeat(): void {
    if (this.defeated) return;
    this.defeated = true;
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setEnable(false);
    if (this.kind === 'slime') {
      this.play('slime-dead', true);
    } else {
      this.setFlipY(true);
    }
    this.scene.tweens.add({
      targets: this,
      alpha: 0,
      y: this.y + (this.kind === 'bee' ? 28 : 4),
      duration: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => this.destroy(),
    });
  }
}
