import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/gameConfig';
import { Player } from '../entities/Player';
import { achievementManager } from '../systems/AchievementManager';
import { audioManager } from '../systems/AudioManager';
import { gameEvents, type MobileInputState } from '../systems/EventBus';
import { ObstacleSystem } from '../systems/Obstacles';
import { cameraShakeIfEnabled, spawnSparkleBurst } from '../systems/PhysicsSystem';
import { saveManager } from '../systems/SaveManager';

type BossPhase = 'intro' | 'hover' | 'telegraph' | 'slam' | 'vulnerable' | 'defeated';

/**
 * World 7 — THE FINAL KINGDOM
 * Direct 2-Phase Showdown against THE NULL TITAN + Flanking Bounce Springs +
 * Low-HP Rescue Heart + Hitstop + In-Arena Restored Digital Core & Developer Reveal!
 */
export class BossScene extends Phaser.Scene {
  private player!: Player;
  private obstacles!: ObstacleSystem;
  private ground!: Phaser.Physics.Arcade.StaticGroup;
  private boss!: Phaser.Physics.Arcade.Sprite;
  private orbs!: Phaser.Physics.Arcade.Group;
  private coreSprite: Phaser.GameObjects.Sprite | null = null;
  private heartOrb: Phaser.GameObjects.Sprite | null = null;
  private revealZoneActive = false;
  private lastRevealPromptVisible = false;

  private bossHp = 5;
  private readonly bossMaxHp = 5;
  private phase2Triggered = false;
  private phase: BossPhase = 'intro';
  private phaseTimer = 0;
  private fireTimer = 0;
  private invulnBossUntil = 0;
  private attackCycleCount = 0;
  private heartSpawned = false;

  private pausedByUser = false;
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyX!: Phaser.Input.Keyboard.Key;
  private keyK!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private keyShift!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;

  private mobileState: MobileInputState = { left: false, right: false, jump: false, sprint: false, interact: false };
  private prevMobileJump = false;
  private prevMobileInteract = false;
  private cleanups: (() => void)[] = [];

  constructor() {
    super('BossScene');
  }

  create(): void {
    this.bossHp = this.bossMaxHp;
    this.phase2Triggered = false;
    this.heartSpawned = false;
    this.heartOrb = null;
    this.coreSprite = null;
    this.revealZoneActive = false;
    this.lastRevealPromptVisible = false;
    this.phase = 'intro';
    this.phaseTimer = 1400;
    this.fireTimer = 900;
    this.invulnBossUntil = 0;
    this.attackCycleCount = 0;
    this.pausedByUser = false;

    saveManager.markStarted();
    saveManager.setCurrentStage(7, 'w7');
    this.cameras.main.fadeIn(400, 11, 10, 36);

    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-sky-final').setDepth(-50);
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-mid-final').setDepth(-35);

    this.ground = this.physics.add.staticGroup();
    const floorRect = this.add.rectangle(GAME_WIDTH / 2, 326, GAME_WIDTH, 68, 0x1e1b4b).setDepth(4);
    this.add.rectangle(GAME_WIDTH / 2, 294, GAME_WIDTH, 5, 0xeab308).setDepth(5);
    this.add.rectangle(GAME_WIDTH / 2, 292, GAME_WIDTH, 2, 0xfef08a).setDepth(6);
    this.physics.add.existing(floorRect, true);
    this.ground.add(floorRect);

    const addLedge = (lx: number, ly: number) => {
      const plat = this.add.image(lx, ly, 'moving-platform').setDepth(6);
      this.physics.add.existing(plat, true);
      const b = plat.body as Phaser.Physics.Arcade.StaticBody;
      b.checkCollision.down = false;
      b.checkCollision.left = false;
      b.checkCollision.right = false;
      this.ground.add(plat);
    };
    addLedge(112, 224);
    addLedge(528, 224);
    addLedge(320, 178);

    this.add
      .text(GAME_WIDTH / 2, 52, 'THE DIGITAL CORE — FINAL ARENA', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#fde047',
        stroke: '#0b1020',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(8);

    this.player = new Player(this, 108, 260);
    this.player.health = 4;
    this.player.grantDoubleJump();
    this.physics.add.collider(this.player, this.ground);

    // Flanking Bounce Springs for exhilarating aerial stomps!
    this.obstacles = new ObstacleSystem(this);
    this.obstacles.addSpring(this.player, 36, 292, 'classic', -410);
    this.obstacles.addSpring(this.player, 604, 292, 'classic', -410);

    // THE NULL TITAN
    this.boss = this.physics.add.sprite(470, 150, 'boss-entropy', 0).setDepth(18);
    const bBody = this.boss.body as Phaser.Physics.Arcade.Body;
    bBody.setAllowGravity(false);
    bBody.setImmovable(true);
    bBody.setSize(40, 42);
    bBody.setOffset(12, 12);
    this.boss.play('boss-idle');

    this.orbs = this.physics.add.group({ allowGravity: false });
    this.physics.add.overlap(this.player, this.orbs, (_p, orbObj) => {
      const orb = orbObj as Phaser.Physics.Arcade.Sprite;
      orb.destroy();
      const hurt = this.player.takeDamage(this.time.now, orb.x);
      if (hurt) {
        cameraShakeIfEnabled(this, 130, 0.01);
        this.maybeSpawnRescueHeart();
        this.emitHud();
        if (this.player.isDead) this.handlePlayerRetry();
      }
    });

    this.physics.add.overlap(this.player, this.boss, () => this.handleBossContact());

    this.setupInput();
    this.setupEvents();

    audioManager.startMusic('boss');
    audioManager.playBossRoar();
    gameEvents.emit('scene:started', { sceneKey: 'BossScene', screen: 'playing', stageId: 'w7' });
    this.emitHud();
    this.emitBossHud('Phase 1 — Entering Arena…');

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cleanups.forEach((fn) => fn());
      this.cleanups = [];
      gameEvents.emit('boss:hud', { visible: false, name: '', subtitle: '', hp: 0, maxHp: this.bossMaxHp, phaseLabel: '' });
      gameEvents.emit('interact:prompt', { visible: false, label: '', keyHint: 'E' });
    });
  }

  private maybeSpawnRescueHeart(): void {
    if (this.heartSpawned || this.player.health > 1 || this.phase === 'defeated') return;
    this.heartSpawned = true;
    const h = this.physics.add.sprite(320, 152, 'powerup-heart', 0).setDepth(16);
    h.play('powerup-heart-spin');
    (h.body as Phaser.Physics.Arcade.Body).setAllowGravity(false);
    this.heartOrb = h;
    this.physics.add.overlap(this.player, h, () => {
      if (!this.heartOrb) return;
      this.heartOrb.destroy();
      this.heartOrb = null;
      this.player.heal(2);
      this.player.grantShield();
      audioManager.playPowerUp();
      spawnSparkleBurst(this, 320, 152, 0xfda4af, 12);
      this.showPop(320, 134, '+2 HP + SHIELD!', '#fda4af');
      this.emitHud();
    });
  }

  private showPop(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, { fontFamily: '"Press Start 2P", monospace', fontSize: '6px', color, stroke: '#0b1020', strokeThickness: 2.5 })
      .setOrigin(0.5)
      .setDepth(40);
    this.tweens.add({ targets: t, y: y - 24, alpha: 0, duration: 900, onComplete: () => t.destroy() });
  }

  private handleBossContact(): void {
    if (this.phase === 'defeated' || this.player.isDead) return;
    const now = this.time.now;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    const bBody = this.boss.body as Phaser.Physics.Arcade.Body;

    const isStomp = pBody.velocity.y > 0 && pBody.bottom <= bBody.center.y + 12;
    if (this.phase === 'vulnerable' && isStomp && now > this.invulnBossUntil) {
      this.invulnBossUntil = now + 700;
      this.bossHp = Math.max(0, this.bossHp - 1);
      pBody.setVelocityY(-305);
      audioManager.playBossHit();
      this.boss.play('boss-hurt', true);
      spawnSparkleBurst(this, this.boss.x, this.boss.y, 0xfde047, 18);
      this.showPop(this.boss.x, this.boss.y - 26, '-1 CORE HP!', '#fde047');
      cameraShakeIfEnabled(this, 180, 0.014);

      // Crisp 60ms Hitstop freeze-frame!
      this.physics.world.pause();
      this.time.delayedCall(60, () => {
        if (!this.pausedByUser) this.physics.world.resume();
      });

      if (this.bossHp <= 0) {
        this.triggerVictory();
      } else {
        if (this.bossHp <= 2 && !this.phase2Triggered) {
          this.phase2Triggered = true;
          this.boss.setTint(0xff6b81);
          audioManager.startMusic('boss-p2');
          audioManager.playBossRoar();
          this.showPop(GAME_WIDTH / 2, 110, 'PHASE 2 OVERDRIVE!', '#fb7185');
        }
        this.phase = 'hover';
        this.phaseTimer = this.phase2Triggered ? 1750 : 2500;
        this.emitBossHud(this.phase2Triggered ? `OVERDRIVE! ${this.bossHp} HP Left` : `Core Hit! ${this.bossHp} HP Left`);
      }
      return;
    }

    if (now > this.invulnBossUntil) {
      const hurt = this.player.takeDamage(now, this.boss.x);
      if (hurt) {
        cameraShakeIfEnabled(this, 140, 0.01);
        this.maybeSpawnRescueHeart();
        this.emitHud();
        if (this.player.isDead) this.handlePlayerRetry();
      }
    }
  }

  private handlePlayerRetry(): void {
    this.time.delayedCall(900, () => {
      this.player.respawnAt(108, 256, this.time.now);
      this.player.health = 4;
      this.player.grantDoubleJump();
      this.emitHud();
    });
  }

  private fireOrb(vx: number, vy: number, x = this.boss.x, y = this.boss.y): void {
    const orb = this.orbs.create(x, y, 'boss-orb', 0) as Phaser.Physics.Arcade.Sprite;
    orb.setDepth(17);
    orb.play('boss-orb-pulse');
    (orb.body as Phaser.Physics.Arcade.Body).setVelocity(vx, vy);
    this.time.delayedCall(4500, () => {
      if (orb.active) orb.destroy();
    });
  }

  private triggerVictory(): void {
    this.phase = 'defeated';
    this.orbs.clear(true, true);
    this.boss.setVelocity(0, 0);
    this.boss.play('boss-hurt', true);
    audioManager.stopMusic();
    audioManager.playBossDefeat();
    cameraShakeIfEnabled(this, 500, 0.018);

    this.emitBossHud('CORE PURIFIED!');
    saveManager.markBossDefeated(500);
    saveManager.completeStage('w7', 7);
    achievementManager.unlock('core-restorer');

    for (let i = 0; i < 6; i++) {
      this.time.delayedCall(i * 170, () => {
        spawnSparkleBurst(
          this,
          this.boss.x + Phaser.Math.Between(-28, 28),
          this.boss.y + Phaser.Math.Between(-24, 24),
          i % 2 === 0 ? 0xfde047 : 0x38bdf8,
          18
        );
      });
    }

    this.tweens.add({
      targets: this.boss,
      alpha: 0,
      scale: 1.45,
      duration: 1100,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.boss.destroy();
        this.coreSprite = this.add.sprite(GAME_WIDTH / 2, 292, 'prop-digital-core').setOrigin(0.5, 1).setDepth(14);
        this.coreSprite.play('digital-core-spin');
        spawnSparkleBurst(this, GAME_WIDTH / 2, 250, 0xa5f3fc, 24);
        audioManager.playCoreRestore();
        gameEvents.emit('boss:hud', { visible: false, name: '', subtitle: '', hp: 0, maxHp: this.bossMaxHp, phaseLabel: '' });
        this.revealZoneActive = true;
        this.emitHud();
        this.showPop(GAME_WIDTH / 2, 200, 'CORE RESTORED! PRESS E', '#67e8f9');
      },
    });
  }

  private emitBossHud(phaseLabel: string): void {
    gameEvents.emit('boss:hud', {
      visible: this.phase !== 'defeated',
      name: this.phase2Triggered ? 'THE NULL TITAN [OVERDRIVE]' : 'THE NULL TITAN',
      subtitle: 'Corrupted Digital Core Sentinel',
      hp: this.bossHp,
      maxHp: this.bossMaxHp,
      phaseLabel,
    });
  }

  private emitHud(): void {
    const save = saveManager.getSnapshot();
    gameEvents.emit('hud:update', {
      worldId: 7,
      worldName: 'The Final Kingdom',
      stageCode: 'W7',
      stageName: this.revealZoneActive ? 'Core Restored!' : 'Digital Core (Boss)',
      coins: save.coins,
      knowledgeCoins: save.knowledgeCoins,
      totalKnowledgeCoins: 3,
      xp: save.xp,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      shieldActive: this.player.shieldActive,
      speedBoostActive: this.time.now < this.player.speedBoostUntil,
      doubleJumpActive: this.player.doubleJumpUnlocked,
      activeQuestTitle: this.revealZoneActive ? 'Press E at Digital Core!' : 'Stomp the Golden Core!',
      activeQuestProgress: this.revealZoneActive ? 'Victory' : `${this.bossHp}/${this.bossMaxHp} HP`,
      progressPct: Math.round(((this.bossMaxHp - this.bossHp) / this.bossMaxHp) * 100),
      checkpointReached: true,
      secretFound: save.secretBadges.includes('secret-badge-w1'),
      enemiesDefeated: this.bossMaxHp - this.bossHp,
    });
  }

  private setupInput(): void {
    const kb = this.input.keyboard!;
    kb.disableGlobalCapture();
    this.cursors = kb.createCursorKeys();
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A, false);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D, false);
    this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W, false);
    this.keyX = kb.addKey(Phaser.Input.Keyboard.KeyCodes.X, false);
    this.keyK = kb.addKey(Phaser.Input.Keyboard.KeyCodes.K, false);
    this.keyE = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E, false);
    this.keyShift = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT, false);
    this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false);
  }

  private setupEvents(): void {
    this.cleanups.push(
      gameEvents.on('mobile:input', (partial) => {
        this.mobileState = { ...this.mobileState, ...partial };
      }),
      gameEvents.on('pause:toggle', (paused) => {
        this.pausedByUser = paused;
        if (paused) {
          this.input.keyboard?.resetKeys();
          this.physics.world.pause();
          this.tweens.pauseAll();
        } else {
          this.physics.world.resume();
          this.tweens.resumeAll();
        }
      })
    );
  }

  override update(time: number, delta: number): void {
    if (this.pausedByUser) return;

    const jumpJustPressed =
      Phaser.Input.Keyboard.JustDown(this.keySpace) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keyW) ||
      (this.mobileState.jump && !this.prevMobileJump);
    const jumpHeld =
      this.keySpace.isDown || this.cursors.up.isDown || this.keyW.isDown || this.mobileState.jump;
    const jumpJustReleased =
      Phaser.Input.Keyboard.JustUp(this.keySpace) ||
      Phaser.Input.Keyboard.JustUp(this.cursors.up) ||
      Phaser.Input.Keyboard.JustUp(this.keyW) ||
      (!this.mobileState.jump && this.prevMobileJump);
    this.prevMobileJump = this.mobileState.jump;

    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    const onGround = pBody.blocked.down || pBody.touching.down;
    const dashJustPressed =
      Phaser.Input.Keyboard.JustDown(this.keyX) ||
      Phaser.Input.Keyboard.JustDown(this.keyK) ||
      (!onGround && Phaser.Input.Keyboard.JustDown(this.keyShift));

    this.player.updateMovement(delta, time, {
      left: this.cursors.left.isDown || this.keyA.isDown || this.mobileState.left,
      right: this.cursors.right.isDown || this.keyD.isDown || this.mobileState.right,
      sprint: this.keyShift.isDown || this.mobileState.sprint,
      jumpHeld,
      jumpJustPressed,
      jumpJustReleased,
      dashJustPressed,
    });

    this.obstacles.update(time, delta, this.player, { onDamage: () => {} });

    // Post-victory in-arena Restored Digital Core prompt (only emit on visibility change!)
    if (this.revealZoneActive && this.coreSprite) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, GAME_WIDTH / 2, 270);
      const visible = dist < 64;
      if (visible !== this.lastRevealPromptVisible) {
        this.lastRevealPromptVisible = visible;
        gameEvents.emit('interact:prompt', { visible, label: 'Reveal the Developer', keyHint: 'E' });
      }
      const interactHit =
        Phaser.Input.Keyboard.JustDown(this.keyE) ||
        (this.mobileState.interact && !this.prevMobileInteract);
      this.prevMobileInteract = this.mobileState.interact;
      if (visible && interactHit) {
        gameEvents.emit('minigame:open', { kind: 'developer-reveal', id: 'reveal', title: 'The Developer Reveal' });
      }
      return;
    }

    if (this.phase === 'defeated' || !this.boss.active) return;

    this.phaseTimer -= delta;
    const rage = (this.phase2Triggered ? 1.48 : 1) + (this.bossMaxHp - this.bossHp) * 0.08;

    if (this.phase === 'intro') {
      this.boss.y = 148 + Math.sin(time * 0.004) * 10;
      if (this.phaseTimer <= 0) {
        this.phase = 'hover';
        this.phaseTimer = 2800;
        this.emitBossHud('Dodge Data Bolts!');
      }
    } else if (this.phase === 'hover') {
      this.boss.play('boss-idle', true);
      this.boss.x = 320 + Math.sin(time * 0.0014 * rage) * 175;
      this.boss.y = 128 + Math.cos(time * 0.0028) * 18;
      this.fireTimer -= delta;
      if (this.fireTimer <= 0) {
        this.fireTimer = Math.max(460, 1020 / rage);
        const angle = Phaser.Math.Angle.Between(this.boss.x, this.boss.y, this.player.x, this.player.y);
        const spd = 142 * rage;
        this.fireOrb(Math.cos(angle) * spd, Math.sin(angle) * spd);
        if (this.phase2Triggered) {
          this.fireOrb(Math.cos(angle + 0.25) * spd, Math.sin(angle + 0.25) * spd);
        }
      }
      if (this.phaseTimer <= 0) {
        this.phase = 'telegraph';
        this.phaseTimer = this.phase2Triggered ? 760 : 920;
        this.boss.play('boss-charge', true);
        this.emitBossHud('Incoming Slam!');
      }
    } else if (this.phase === 'telegraph') {
      this.boss.x = Phaser.Math.Linear(this.boss.x, this.player.x, this.phase2Triggered ? 0.09 : 0.06);
      this.boss.y = 98 + Math.sin(time * 0.04) * 3;
      if (this.phaseTimer <= 0) {
        this.phase = 'slam';
        this.phaseTimer = 440;
        this.boss.play('boss-slam', true);
        this.boss.y = 264;
        cameraShakeIfEnabled(this, 180, 0.014);
        audioManager.playBossRoar();
        this.fireOrb(-155 * rage, 0, this.boss.x - 16, 280);
        this.fireOrb(155 * rage, 0, this.boss.x + 16, 280);
      }
    } else if (this.phase === 'slam') {
      if (this.phaseTimer <= 0) {
        this.attackCycleCount += 1;
        this.phase = 'vulnerable';
        this.phaseTimer = this.phase2Triggered ? 2450 : 2950;
        this.boss.play('boss-vuln', true);
        this.boss.y = 260;
        this.emitBossHud('STOMP THE GOLDEN CORE!');
      }
    } else if (this.phase === 'vulnerable') {
      this.boss.y = 258 + Math.sin(time * 0.008) * 4;
      if (this.phaseTimer <= 0) {
        this.phase = 'hover';
        this.phaseTimer = this.phase2Triggered ? 1850 : 2600;
        this.emitBossHud(this.attackCycleCount % 2 === 0 ? 'Dodge Data Bolts!' : 'Phase Rising!');
      }
    }
  }
}
