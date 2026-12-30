import Phaser from 'phaser';
import type { Player } from '../entities/Player';
import { audioManager } from './AudioManager';
import { cameraShakeIfEnabled, spawnDustBurst, spawnSparkleBurst } from './PhysicsSystem';

export interface ObstacleCallbacks {
  onDamage: (fromX: number, reason: 'laser' | 'rotator' | 'lava') => void;
}

interface MovingEntry {
  sprite: Phaser.Physics.Arcade.Image;
  prevX: number;
  prevY: number;
  halfW: number;
}

interface FallingEntry {
  sprite: Phaser.Physics.Arcade.Image;
  originX: number;
  originY: number;
  state: 'idle' | 'shaking' | 'fallen';
  timer: number;
}

interface LaserEntry {
  x: number;
  topY: number;
  bottomY: number;
  beam: Phaser.GameObjects.Rectangle;
  phaseOffset: number;
  activeColor: number;
  isOn: boolean;
}

interface RotatorEntry {
  hubX: number;
  hubY: number;
  radius: number;
  speed: number;
  phase: number;
  orb: Phaser.GameObjects.Image;
  arm: Phaser.GameObjects.Line;
}

interface ConveyorEntry {
  sprite: Phaser.Physics.Arcade.Sprite;
  speed: number;
  halfW: number;
}

interface SpringEntry {
  sprite: Phaser.GameObjects.Sprite;
  kind: 'classic' | 'medball' | 'subwoofer' | 'pinch' | 'vent';
  cooldown: number;
  bounceVy: number;
}

export class ObstacleSystem {
  private scene: Phaser.Scene;
  private moving: MovingEntry[] = [];
  private falling: FallingEntry[] = [];
  private lasers: LaserEntry[] = [];
  private rotators: RotatorEntry[] = [];
  private conveyors: ConveyorEntry[] = [];
  private springs: SpringEntry[] = [];
  private lavaZones: { x: number; y: number; w: number; h: number }[] = [];

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  public addMovingPlatform(
    player: Player,
    x: number,
    y: number,
    texture: string,
    dx: number,
    dy: number,
    duration: number
  ): void {
    const plat = this.scene.physics.add.image(x, y, texture).setDepth(10);
    const body = plat.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;

    this.scene.tweens.add({
      targets: plat,
      x: x + dx,
      y: y + dy,
      duration,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    this.moving.push({ sprite: plat, prevX: plat.x, prevY: plat.y, halfW: plat.width / 2 });
    this.scene.physics.add.collider(player, plat);
  }

  public addFallingPlatform(player: Player, x: number, y: number, texture: string): void {
    const plat = this.scene.physics.add.image(x, y, texture).setDepth(10);
    const body = plat.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    body.checkCollision.down = false;
    body.checkCollision.left = false;
    body.checkCollision.right = false;

    const entry: FallingEntry = { sprite: plat, originX: x, originY: y, state: 'idle', timer: 0 };
    this.falling.push(entry);

    this.scene.physics.add.collider(player, plat, () => {
      const pBody = player.body as Phaser.Physics.Arcade.Body;
      if (entry.state === 'idle' && pBody.bottom <= plat.y + 2) {
        entry.state = 'shaking';
        entry.timer = 550;
        audioManager.playPlatformCrumble();
        spawnDustBurst(this.scene, x, y + 6, 4, 0xfde047);
      }
    });
  }

  public addConveyor(player: Player, x: number, y: number, speed = 82): void {
    const belt = this.scene.physics.add.sprite(x, y, 'prop-treadmill', 0).setDepth(9);
    const body = belt.body as Phaser.Physics.Arcade.Body;
    body.setAllowGravity(false);
    body.setImmovable(true);
    belt.play('treadmill-roll');
    if (speed < 0) belt.setFlipX(true);
    this.conveyors.push({ sprite: belt, speed, halfW: belt.width / 2 });
    this.scene.physics.add.collider(player, belt);
  }

  public addSpring(
    player: Player,
    x: number,
    y: number,
    kind: SpringEntry['kind'],
    bounceVy = -410
  ): void {
    const key =
      kind === 'medball'
        ? 'spring-medball'
        : kind === 'subwoofer'
        ? 'spring-subwoofer'
        : kind === 'pinch'
        ? 'spring-pinch'
        : kind === 'vent'
        ? 'spring-vent'
        : 'spring-classic';
    const sp = this.scene.add.sprite(x, y, key, 0).setOrigin(0.5, 1).setDepth(11);
    if (kind === 'vent') sp.play('vent-blow');
    if (kind === 'subwoofer') sp.play('subwoofer-pulse');

    const entry: SpringEntry = { sprite: sp, kind, cooldown: 0, bounceVy };
    this.springs.push(entry);

    // Subtle pulsing upward arrow cue so players immediately spot bounce springs
    const arrow = this.scene.add
      .text(x, y - 30, '▲', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: kind === 'medball' ? '#34d399' : kind === 'subwoofer' ? '#e879f9' : kind === 'pinch' ? '#67e8f9' : '#fde047',
        stroke: '#0b1020',
        strokeThickness: 2,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);
    this.scene.tweens.add({
      targets: arrow,
      y: y - 38,
      alpha: 0.45,
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    const zone = this.scene.add.zone(x, y - 10, 26, 18);
    this.scene.physics.add.existing(zone, true);
    this.scene.physics.add.overlap(player, zone, () => {
      if (entry.cooldown > 0 || player.isDead) return;
      entry.cooldown = 220;
      player.bounceFromSpring(bounceVy);
      if (kind === 'subwoofer') {
        audioManager.playSubwooferBump();
        cameraShakeIfEnabled(this.scene, 95, 0.008);
        spawnSparkleBurst(this.scene, x, y - 10, 0xe879f9, 10);
      } else {
        audioManager.playSpring();
        spawnSparkleBurst(
          this.scene,
          x,
          y - 10,
          kind === 'medball' ? 0x34d399 : kind === 'pinch' ? 0x67e8f9 : 0xfde047,
          8
        );
      }
      if (kind !== 'vent' && kind !== 'subwoofer') {
        sp.setFrame(1);
        this.scene.time.delayedCall(150, () => {
          if (sp.active) sp.setFrame(0);
        });
      }
    });
  }

  public addLaserGate(
    x: number,
    topY: number,
    bottomY: number,
    color = 0x22d3ee,
    phaseOffset = 0
  ): void {
    const h = Math.max(16, bottomY - topY);
    // Emitter caps
    this.scene.add.rectangle(x, topY, 12, 6, 0x1e293b).setDepth(12);
    this.scene.add.rectangle(x, topY + 2, 8, 2, color).setDepth(13);
    this.scene.add.rectangle(x, bottomY, 12, 6, 0x1e293b).setDepth(12);
    const beam = this.scene.add.rectangle(x, topY + h / 2, 5, h, color, 0.9).setDepth(11);
    this.lasers.push({ x, topY, bottomY, beam, phaseOffset, activeColor: color, isOn: false });
  }

  public addRotatingHazard(
    hubX: number,
    hubY: number,
    radius: number,
    texture: 'hazard-vinyl' | 'hazard-ember' | 'hazard-gear',
    speed = 2.0,
    phase = 0
  ): void {
    this.scene.add.circle(hubX, hubY, 4, 0x94a3b8).setDepth(10);
    const arm = this.scene.add.line(0, 0, hubX, hubY, hubX + radius, hubY, 0x64748b, 0.6).setDepth(9);
    const orb = this.scene.add.image(hubX + radius, hubY, texture).setDepth(13);
    this.rotators.push({ hubX, hubY, radius, speed, phase, orb, arm });
  }

  public addLavaPool(startX: number, surfaceY: number, tilesWide: number): void {
    for (let i = 0; i < tilesWide; i++) {
      const sp = this.scene.add.sprite(startX + i * 32 + 16, surfaceY + 8, 'hazard-lava', 0).setDepth(12);
      sp.play('lava-bubble');
    }
    this.lavaZones.push({ x: startX, y: surfaceY, w: tilesWide * 32, h: 28 });
  }

  public update(timeMs: number, deltaMs: number, player: Player, cb: ObstacleCallbacks): void {
    const pBody = player.body as Phaser.Physics.Arcade.Body;
    const onGround = pBody.blocked.down || pBody.touching.down;

    // 1. Moving platforms carry rider cleanly
    for (const mp of this.moving) {
      const dx = mp.sprite.x - mp.prevX;
      const dy = mp.sprite.y - mp.prevY;
      mp.prevX = mp.sprite.x;
      mp.prevY = mp.sprite.y;
      if (onGround) {
        const over = pBody.right > mp.sprite.x - mp.halfW && pBody.left < mp.sprite.x + mp.halfW;
        const standing = Math.abs(pBody.bottom - (mp.sprite.y - 7)) < 8;
        if (over && standing) {
          player.x += dx;
          player.y += dy;
        }
      }
    }

    // 2. Falling/crumbling platforms
    for (const fp of this.falling) {
      if (fp.state === 'shaking') {
        fp.timer -= deltaMs;
        fp.sprite.x = fp.originX + Math.sin(timeMs * 0.08) * 1.8;
        if (fp.timer <= 0) {
          fp.state = 'fallen';
          fp.timer = 2700;
          fp.sprite.setAlpha(0.25);
          (fp.sprite.body as Phaser.Physics.Arcade.Body).setEnable(false);
          spawnDustBurst(this.scene, fp.originX, fp.originY, 7, 0xd6d3d1);
        }
      } else if (fp.state === 'fallen') {
        fp.timer -= deltaMs;
        if (fp.timer <= 0) {
          fp.state = 'idle';
          fp.sprite.setPosition(fp.originX, fp.originY);
          fp.sprite.setAlpha(1);
          (fp.sprite.body as Phaser.Physics.Arcade.Body).setEnable(true);
          spawnSparkleBurst(this.scene, fp.originX, fp.originY, 0x38bdf8, 5);
        }
      }
    }

    // 3. Conveyors / Treadmills
    if (onGround) {
      for (const c of this.conveyors) {
        const over = pBody.right > c.sprite.x - c.halfW && pBody.left < c.sprite.x + c.halfW;
        const standing = Math.abs(pBody.bottom - (c.sprite.y - 7)) < 6;
        if (over && standing) {
          player.addConveyorVelocity(c.speed);
        }
      }
    }

    // 4. Springs cooldown
    for (const s of this.springs) {
      if (s.cooldown > 0) s.cooldown = Math.max(0, s.cooldown - deltaMs);
    }

    // 5. Timed Laser / Sonic / Scan Gates (1.7s safe -> 0.6s warn -> 1.3s active)
    const cycle = 3600;
    for (const lg of this.lasers) {
      const t = (timeMs + lg.phaseOffset) % cycle;
      if (t < 1700) {
        lg.isOn = false;
        lg.beam.setVisible(false);
      } else if (t < 2300) {
        lg.isOn = false;
        lg.beam.setVisible(Math.floor(t / 90) % 2 === 0);
        lg.beam.setFillStyle(0xfbbf24, 0.55);
        lg.beam.setSize(2, lg.bottomY - lg.topY);
      } else {
        lg.isOn = true;
        lg.beam.setVisible(true);
        lg.beam.setFillStyle(lg.activeColor, 0.92);
        lg.beam.setSize(6, lg.bottomY - lg.topY);

        if (
          !player.isDead &&
          pBody.right > lg.x - 3 &&
          pBody.left < lg.x + 3 &&
          pBody.bottom > lg.topY &&
          pBody.top < lg.bottomY
        ) {
          cb.onDamage(lg.x, 'laser');
        }
      }
    }

    // 6. Rotating Hazards
    for (const rot of this.rotators) {
      const ang = (timeMs / 1000) * rot.speed + rot.phase;
      const ox = rot.hubX + Math.cos(ang) * rot.radius;
      const oy = rot.hubY + Math.sin(ang) * rot.radius;
      rot.orb.setPosition(ox, oy);
      rot.orb.rotation += 0.08 * (deltaMs / 16);
      rot.arm.setTo(rot.hubX, rot.hubY, ox, oy);
      if (!player.isDead && Phaser.Math.Distance.Between(pBody.center.x, pBody.center.y, ox, oy) < 13) {
        cb.onDamage(ox, 'rotator');
      }
    }

    // 7. Bubbling Lava Pools
    for (const lv of this.lavaZones) {
      if (
        !player.isDead &&
        pBody.right > lv.x + 2 &&
        pBody.left < lv.x + lv.w - 2 &&
        pBody.bottom > lv.y + 4
      ) {
        cb.onDamage(pBody.center.x, 'lava');
        player.bounceFromSpring(-330);
      }
    }
  }
}
