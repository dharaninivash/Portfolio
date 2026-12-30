import Phaser from 'phaser';
import { saveManager } from './SaveManager';

export const PHYSICS_CONSTANTS = {
  TILE_SIZE: 16,
  GRAVITY: 760,
  MOVE_SPEED: 132,
  SPRINT_SPEED: 186,
  GROUND_ACCEL: 980,
  AIR_ACCEL: 680,
  GROUND_DECEL: 1120,
  AIR_DECEL: 260,
  JUMP_VELOCITY: -292,
  DOUBLE_JUMP_VELOCITY: -272,
  JUMP_CUT_MULTIPLIER: 0.48,
  MAX_FALL_SPEED: 380,
  COYOTE_TIME_MS: 115,
  JUMP_BUFFER_MS: 125,
  STOMP_BOUNCE_VELOCITY: -235,
  INVULN_DURATION_MS: 1200,
} as const;

export function spawnDustBurst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  count = 6,
  tint = 0xe2e8f0
): void {
  for (let i = 0; i < count; i++) {
    const px = scene.add.rectangle(
      x + Phaser.Math.Between(-5, 5),
      y + Phaser.Math.Between(-2, 2),
      Phaser.Math.Between(2, 3),
      Phaser.Math.Between(2, 3),
      tint,
      0.85
    );
    px.setDepth(25);
    const vx = Phaser.Math.Between(-36, 36);
    const vy = Phaser.Math.Between(-32, -8);
    scene.tweens.add({
      targets: px,
      x: px.x + vx * 0.45,
      y: px.y + vy * 0.45,
      alpha: 0,
      scaleX: 0.3,
      scaleY: 0.3,
      duration: Phaser.Math.Between(220, 360),
      ease: 'Cubic.easeOut',
      onComplete: () => px.destroy(),
    });
  }
}

export function spawnSparkleBurst(
  scene: Phaser.Scene,
  x: number,
  y: number,
  color = 0xfde047,
  count = 8
): void {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
    const dist = Phaser.Math.Between(12, 26);
    const star = scene.add.rectangle(x, y, 2, 2, color, 1);
    star.setDepth(30);
    scene.tweens.add({
      targets: star,
      x: x + Math.cos(angle) * dist,
      y: y + Math.sin(angle) * dist,
      alpha: 0,
      scale: 0.2,
      duration: 360,
      ease: 'Quad.easeOut',
      onComplete: () => star.destroy(),
    });
  }
}

export function cameraShakeIfEnabled(scene: Phaser.Scene, duration = 120, intensity = 0.008): void {
  if (!saveManager.getSnapshot().gameplay.screenShake) return;
  scene.cameras.main.shake(duration, intensity);
}
