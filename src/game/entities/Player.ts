import Phaser from 'phaser';
import { audioManager } from '../systems/AudioManager';
import { PHYSICS_CONSTANTS, spawnDustBurst } from '../systems/PhysicsSystem';

export interface PlayerInputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpJustPressed: boolean;
  jumpJustReleased: boolean;
  sprint: boolean;
  dashJustPressed?: boolean;
}

export class Player extends Phaser.Physics.Arcade.Sprite {
  public health = 3;
  public readonly maxHealth = 5;
  public shieldActive = false;
  public speedBoostUntil = 0;
  public doubleJumpUnlocked = false;
  public isDead = false;
  public isInteracting = false;
  public isCelebrating = false;

  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private wasOnGround = true;
  private landSquashTimer = 0;
  private invulnUntil = 0;
  private hasDoubleJumpCharge = false;
  private shieldAura: Phaser.GameObjects.Arc | null = null;
  private stepDustTimer = 0;

  // Air-Dash & Wall-Jump juice!
  private dashTimer = 0;
  private dashCooldown = 0;
  private canAirDash = true;
  private dashDir = 1;
  private afterimageTimer = 0;
  private wallJumpLockTimer = 0;
  private conveyorPushX = 0;
  private facing = 1;

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y, 'hero', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);

    this.setDepth(20);
    this.setCollideWorldBounds(true);

    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setSize(12, 23);
    body.setOffset(10, 8);
    body.setMaxVelocity(290, PHYSICS_CONSTANTS.MAX_FALL_SPEED);

    this.shieldAura = scene.add.circle(x, y, 16, 0x38bdf8, 0.16);
    this.shieldAura.setStrokeStyle(1.5, 0x7dd3fc, 0.85);
    this.shieldAura.setDepth(19);
    this.shieldAura.setVisible(false);

    this.play('hero-idle');
  }

  public isInvulnerable(now: number): boolean {
    return now < this.invulnUntil;
  }

  public grantSpeedBoost(now: number, durationMs = 10000): void {
    this.speedBoostUntil = now + durationMs;
  }

  public grantShield(): void {
    this.shieldActive = true;
    this.shieldAura?.setVisible(true);
  }

  public grantDoubleJump(): void {
    this.doubleJumpUnlocked = true;
    this.hasDoubleJumpCharge = true;
  }

  public addConveyorVelocity(vx: number): void {
    this.conveyorPushX = vx;
  }

  public bounceFromSpring(velY = -408): void {
    const body = this.body as Phaser.Physics.Arcade.Body;
    body.setVelocityY(velY);
    this.hasDoubleJumpCharge = this.doubleJumpUnlocked;
    this.canAirDash = true;
    this.dashTimer = 0;
    this.playStretch();
  }

  public heal(amount = 1): void {
    this.health = Math.min(this.maxHealth, this.health + amount);
  }

  private playSquash(): void {
    this.scene.tweens.killTweensOf(this);
    this.setScale(1.18, 0.84);
    this.scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: 120, ease: 'Back.easeOut' });
  }

  private playStretch(): void {
    this.scene.tweens.killTweensOf(this);
    this.setScale(0.84, 1.18);
    this.scene.tweens.add({ targets: this, scaleX: 1, scaleY: 1, duration: 140, ease: 'Cubic.easeOut' });
  }

  private spawnAfterimage(): void {
    const ghost = this.scene.add
      .sprite(this.x, this.y, 'hero', Number(this.frame.name) || 10)
      .setFlipX(this.flipX)
      .setTint(0x38bdf8)
      .setAlpha(0.55)
      .setDepth(18);
    this.scene.tweens.add({
      targets: ghost,
      alpha: 0,
      duration: 180,
      onComplete: () => ghost.destroy(),
    });
  }

  public takeDamage(now: number, knockFromX: number): boolean {
    if (this.isDead || this.isInvulnerable(now) || this.isCelebrating) return false;

    if (this.shieldActive) {
      this.shieldActive = false;
      this.shieldAura?.setVisible(false);
      this.invulnUntil = now + 900;
      audioManager.playEnemyStomp();
      const dir = this.x >= knockFromX ? 1 : -1;
      this.setVelocity(dir * 125, -165);
      return false;
    }

    this.health = Math.max(0, this.health - 1);
    this.invulnUntil = now + PHYSICS_CONSTANTS.INVULN_DURATION_MS;
    audioManager.playHurt();

    const dir = this.x >= knockFromX ? 1 : -1;
    this.dashTimer = 0;
    this.setVelocity(dir * 140, -190);
    this.play('hero-hurt', true);

    if (this.health <= 0) {
      this.isDead = true;
      this.play('hero-death', true);
    }
    return true;
  }

  public triggerInteractAnim(): void {
    this.isInteracting = true;
    this.play('hero-interact', true);
    this.scene.time.delayedCall(360, () => {
      this.isInteracting = false;
    });
  }

  public triggerVictory(): void {
    this.isCelebrating = true;
    this.setVelocityX(0);
    this.play('hero-victory', true);
  }

  public respawnAt(x: number, y: number, now: number): void {
    this.isDead = false;
    this.health = 3;
    this.invulnUntil = now + 900;
    this.dashTimer = 0;
    this.canAirDash = true;
    this.setPosition(x, y);
    this.setVelocity(0, 0);
    this.setScale(1, 1);
    this.setAlpha(1);
    this.play('hero-idle', true);
  }

  public updateMovement(deltaMs: number, now: number, input: PlayerInputState): void {
    if (this.shieldAura) {
      this.shieldAura.setPosition(this.x, this.y + 2);
      this.shieldAura.setVisible(this.shieldActive);
      if (this.shieldActive) this.shieldAura.setScale(1 + Math.sin(now * 0.008) * 0.08);
    }

    const push = this.conveyorPushX;
    this.conveyorPushX = 0;

    if (this.isDead || this.isCelebrating) {
      if (this.isDead) this.setVelocityX(this.body!.velocity.x * 0.85);
      return;
    }

    const body = this.body as Phaser.Physics.Arcade.Body;
    const onGround = body.blocked.down || body.touching.down;
    const touchingWall = !onGround && (body.blocked.left || body.blocked.right);
    const wallDir = body.blocked.left ? -1 : body.blocked.right ? 1 : 0;
    const dt = deltaMs / 1000;

    if (this.isInvulnerable(now)) {
      this.setAlpha(Math.floor(now / 80) % 2 === 0 ? 0.45 : 1);
    } else if (this.alpha !== 1) {
      this.setAlpha(1);
    }

    this.dashCooldown = Math.max(0, this.dashCooldown - deltaMs);
    this.wallJumpLockTimer = Math.max(0, this.wallJumpLockTimer - deltaMs);

    if (onGround) {
      this.coyoteTimer = PHYSICS_CONSTANTS.COYOTE_TIME_MS;
      this.hasDoubleJumpCharge = this.doubleJumpUnlocked;
      this.canAirDash = true;
      if (!this.wasOnGround && body.velocity.y >= 0) {
        this.landSquashTimer = 110;
        audioManager.playLand();
        this.playSquash();
        spawnDustBurst(this.scene, this.x, body.bottom - 2, 5, 0xf1f5f9);
      }
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - deltaMs);
    }
    this.wasOnGround = onGround;

    if (input.jumpJustPressed) this.jumpBufferTimer = PHYSICS_CONSTANTS.JUMP_BUFFER_MS;
    else this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - deltaMs);

    const dir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (dir !== 0) {
      this.facing = dir;
      this.setFlipX(dir < 0);
    }

    // Air-Dash trigger (X / K / mid-air SHIFT!)
    if (input.dashJustPressed && this.dashCooldown <= 0 && (onGround || this.canAirDash) && this.dashTimer <= 0) {
      this.dashDir = dir !== 0 ? dir : this.facing;
      this.dashTimer = 155;
      this.dashCooldown = 620;
      if (!onGround) this.canAirDash = false;
      body.setAllowGravity(false);
      body.setVelocity(this.dashDir * 285, 0);
      audioManager.playDash();
      this.playStretch();
      this.spawnAfterimage();
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= deltaMs;
      this.afterimageTimer += deltaMs;
      if (this.afterimageTimer >= 38) {
        this.afterimageTimer = 0;
        this.spawnAfterimage();
      }
      body.setVelocity(this.dashDir * 285, 0);
      if (this.dashTimer <= 0) {
        body.setAllowGravity(true);
        body.setVelocityX(this.dashDir * PHYSICS_CONSTANTS.MOVE_SPEED);
      }
      this.play('hero-run', true);
      return;
    } else if (!body.allowGravity) {
      body.setAllowGravity(true);
    }

    // Wall-slide soft descent
    if (touchingWall && dir === wallDir && body.velocity.y > 58) {
      body.setVelocityY(58);
      this.stepDustTimer += deltaMs;
      if (this.stepDustTimer > 110) {
        this.stepDustTimer = 0;
        spawnDustBurst(this.scene, this.x + wallDir * 6, this.y, 1, 0xe2e8f0);
      }
    }

    const boosted = now < this.speedBoostUntil;
    const maxSpeed =
      (input.sprint ? PHYSICS_CONSTANTS.SPRINT_SPEED : PHYSICS_CONSTANTS.MOVE_SPEED) *
      (boosted ? 1.28 : 1);
    const accel = onGround ? PHYSICS_CONSTANTS.GROUND_ACCEL : PHYSICS_CONSTANTS.AIR_ACCEL;
    const decel = onGround ? PHYSICS_CONSTANTS.GROUND_DECEL : PHYSICS_CONSTANTS.AIR_DECEL;

    if (this.wallJumpLockTimer <= 0) {
      if (dir !== 0) {
        const nextVx = Phaser.Math.Clamp(body.velocity.x + dir * accel * dt, -maxSpeed, maxSpeed);
        body.setVelocityX(nextVx);
        if (onGround) {
          this.stepDustTimer += deltaMs;
          if (this.stepDustTimer > (input.sprint || boosted ? 120 : 210)) {
            this.stepDustTimer = 0;
            spawnDustBurst(this.scene, this.x - dir * 5, body.bottom - 1, 2, boosted ? 0xfde047 : 0xd6d3d1);
          }
        }
      } else {
        const sign = Math.sign(body.velocity.x);
        const mag = Math.max(0, Math.abs(body.velocity.x) - decel * dt);
        body.setVelocityX(sign * mag);
      }
    }

    if (onGround && push !== 0) this.x += push * dt;

    if (this.jumpBufferTimer > 0) {
      if (this.coyoteTimer > 0) {
        body.setVelocityY(PHYSICS_CONSTANTS.JUMP_VELOCITY);
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        audioManager.playJump();
        this.playStretch();
        spawnDustBurst(this.scene, this.x, body.bottom - 1, 6, 0xe2e8f0);
      } else if (touchingWall) {
        body.setVelocity(-wallDir * 172, -278);
        this.facing = -wallDir;
        this.setFlipX(-wallDir < 0);
        this.wallJumpLockTimer = 130;
        this.jumpBufferTimer = 0;
        this.canAirDash = true;
        audioManager.playJump();
        this.playStretch();
        spawnDustBurst(this.scene, this.x + wallDir * 6, this.y, 5, 0xa5f3fc);
      } else if (this.hasDoubleJumpCharge) {
        this.hasDoubleJumpCharge = false;
        this.jumpBufferTimer = 0;
        body.setVelocityY(PHYSICS_CONSTANTS.DOUBLE_JUMP_VELOCITY);
        audioManager.playJump();
        this.playStretch();
        spawnDustBurst(this.scene, this.x, body.bottom - 1, 8, 0x6ee7b7);
      }
    }

    if (input.jumpJustReleased && body.velocity.y < -80) {
      body.setVelocityY(body.velocity.y * PHYSICS_CONSTANTS.JUMP_CUT_MULTIPLIER);
    }

    if (this.landSquashTimer > 0) this.landSquashTimer = Math.max(0, this.landSquashTimer - deltaMs);
    if (this.isInteracting) return;
    if (now < this.invulnUntil - PHYSICS_CONSTANTS.INVULN_DURATION_MS + 220) {
      this.play('hero-hurt', true);
      return;
    }

    if (!onGround) {
      if (body.velocity.y < 0) this.play('hero-jump', true);
      else this.play('hero-fall', true);
    } else if (this.landSquashTimer > 0 && Math.abs(body.velocity.x) < 40) {
      this.play('hero-land', true);
    } else if (Math.abs(body.velocity.x) > PHYSICS_CONSTANTS.MOVE_SPEED + 10) {
      this.play('hero-run', true);
    } else if (Math.abs(body.velocity.x) > 12) {
      this.play('hero-walk', true);
    } else {
      this.play('hero-idle', true);
    }
  }

  public override destroy(fromScene?: boolean): void {
    this.shieldAura?.destroy();
    this.shieldAura = null;
    super.destroy(fromScene);
  }
}
