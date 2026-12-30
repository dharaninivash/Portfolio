import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/gameConfig';
import { Collectible } from '../entities/Collectible';
import { Enemy } from '../entities/Enemy';
import { NPC } from '../entities/NPC';
import { Player } from '../entities/Player';
import { WORLD_BLUEPRINTS, type RoomBlueprint } from '../maps/worldBlueprints';
import { achievementManager } from '../systems/AchievementManager';
import { audioManager } from '../systems/AudioManager';
import { dialogueManager } from '../systems/DialogueManager';
import { gameEvents, type MobileInputState } from '../systems/EventBus';
import { ObstacleSystem } from '../systems/Obstacles';
import { cameraShakeIfEnabled, spawnSparkleBurst } from '../systems/PhysicsSystem';
import { saveManager } from '../systems/SaveManager';

interface InteractablePoint {
  id: string;
  x: number;
  y: number;
  radius: number;
  label: string;
  onInteract: () => void;
}

/**
 * Handcrafted blueprint-driven room scene powering W2..W6 (7 unique content-matched rooms!).
 * Renders live animated storytelling backdrops per room (ECG waveform for BURN X Gym,
 * beat-synced EQ bars for NIRVANA SPACE Audio Dungeon, 21-point hand hologram for SIXTHSENSE,
 * orbiting spellbooks for W2, skyline traffic lights for W4, cathedral god-rays for W5,
 * and rising magma embers for W6).
 */
export class StageScene extends Phaser.Scene {
  private bp!: RoomBlueprint;
  private player!: Player;
  private obstacles!: ObstacleSystem;
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;
  private midBg: Phaser.GameObjects.TileSprite | null = null;
  private enemies: Enemy[] = [];
  private interactables: InteractablePoint[] = [];
  private activeInteractable: InteractablePoint | null = null;
  private lastPromptId = '';

  private themeGraphics: Phaser.GameObjects.Graphics | null = null;
  private eqBars: Phaser.GameObjects.Rectangle[] = [];
  private ambientParticles: { obj: Phaser.GameObjects.Rectangle; vx: number; vy: number; ox: number }[] = [];

  private stageCompleted = false;
  private stageXpStart = 0;
  private stageStartMs = 0;
  private enemiesDefeated = 0;
  private pausedByUser = false;
  private hudTimer = 0;
  private stuckTimerMs = 0;
  private hintIndex = 0;
  private bestProgressMetric = 0;
  private hintVisible = false;

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyX!: Phaser.Input.Keyboard.Key;
  private keyK!: Phaser.Input.Keyboard.Key;
  private keyShift!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;

  private mobileState: MobileInputState = { left: false, right: false, jump: false, sprint: false, interact: false };
  private prevMobileJump = false;
  private prevMobileInteract = false;
  private cleanups: (() => void)[] = [];

  constructor() {
    super('StageScene');
  }

  init(data: { stageId?: string }): void {
    const id = data?.stageId && WORLD_BLUEPRINTS[data.stageId] ? data.stageId : 'w2';
    this.bp = WORLD_BLUEPRINTS[id];
  }

  create(): void {
    this.enemies = [];
    this.interactables = [];
    this.eqBars = [];
    this.ambientParticles = [];
    this.themeGraphics = null;
    this.midBg = null;
    this.activeInteractable = null;
    this.lastPromptId = '';
    this.stageCompleted = false;
    this.enemiesDefeated = 0;
    this.pausedByUser = false;
    this.stuckTimerMs = 0;
    this.hintIndex = 0;
    this.bestProgressMetric = 0;
    this.hintVisible = false;
    this.stageStartMs = this.time.now;

    const save = saveManager.getSnapshot();
    saveManager.markStarted();
    saveManager.setCurrentStage(this.bp.worldId, this.bp.roomId);
    this.stageXpStart = save.xp;

    this.cameras.main.fadeIn(320, 11, 16, 32);
    this.buildBackgroundAndThemeFX();
    this.buildLevel(save.collectedIds);
    this.setupInput();
    this.setupEvents();

    audioManager.startMusic(this.bp.music);
    gameEvents.emit('scene:started', { sceneKey: 'StageScene', screen: 'playing', stageId: this.bp.roomId });
    this.emitHud();

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cleanups.forEach((fn) => fn());
      this.cleanups = [];
      gameEvents.emit('interact:prompt', { visible: false, label: '', keyHint: 'E' });
      gameEvents.emit('hint:show', { visible: false, text: '' });
    });
  }

  private buildBackgroundAndThemeFX(): void {
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, this.bp.skyKey).setScrollFactor(0).setDepth(-50);
    if (this.bp.midBgKey) {
      this.midBg = this.add
        .tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, this.bp.midBgKey)
        .setScrollFactor(0)
        .setDepth(-35);
    }

    // Dedicated live animated environmental storytelling per room!
    if (this.bp.theme === 'gym') {
      // Animated emerald ECG heart-rate waveform across the gym wall
      this.themeGraphics = this.add.graphics().setScrollFactor(0).setDepth(-20);
      this.add.text(GAME_WIDTH / 2, 34, 'BURN X  •  CYBER FITNESS GYM', {
        fontFamily: '"Press Start 2P", monospace', fontSize: '6px', color: '#34d399',
      }).setOrigin(0.5).setScrollFactor(0).setAlpha(0.55).setDepth(-15);
    } else if (this.bp.theme === 'audio') {
      // Beat-synced 12-bar animated equalizer wall behind the Audio Dungeon!
      const barColors = [0xa855f7, 0xc084fc, 0xe879f9, 0x38bdf8, 0xfde047];
      for (let i = 0; i < 12; i++) {
        const bar = this.add
          .rectangle(70 + i * 46, 300, 26, 60, barColors[i % barColors.length], 0.24)
          .setOrigin(0.5, 1)
          .setScrollFactor(0)
          .setDepth(-25);
        this.eqBars.push(bar);
      }
      this.add.text(GAME_WIDTH / 2, 34, '♪  NIRVANA SPACE  •  AUDIO DUNGEON  ♫', {
        fontFamily: '"Press Start 2P", monospace', fontSize: '6px', color: '#e879f9',
      }).setOrigin(0.5).setScrollFactor(0).setAlpha(0.65).setDepth(-15);
    } else if (this.bp.theme === 'vision') {
      // Giant floating holographic 21-point hand skeleton!
      this.themeGraphics = this.add.graphics().setScrollFactor(0).setDepth(-20);
      this.add.text(GAME_WIDTH / 2, 34, 'SIXTHSENSE  •  21-POINT VISION MATRIX', {
        fontFamily: '"Press Start 2P", monospace', fontSize: '6px', color: '#67e8f9',
      }).setOrigin(0.5).setScrollFactor(0).setAlpha(0.6).setDepth(-15);
    } else if (this.bp.theme === 'castle') {
      // Angled golden stained-glass cathedral god-rays shining down onto the Oracle PDFs!
      const g = this.add.graphics().setScrollFactor(0).setDepth(-20);
      g.fillStyle(0xfef08a, 0.08);
      [140, 320, 500].forEach((bx) => {
        g.beginPath();
        g.moveTo(bx - 28, 0);
        g.lineTo(bx + 28, 0);
        g.lineTo(bx + 85, GAME_HEIGHT);
        g.lineTo(bx - 15, GAME_HEIGHT);
        g.closePath();
        g.fillPath();
      });
      // Floating shimmering gold dust motes
      for (let i = 0; i < 18; i++) {
        const ox = Phaser.Math.Between(0, GAME_WIDTH);
        const r = this.add.rectangle(ox, Phaser.Math.Between(20, 300), 2, 2, 0xfef08a, 0.55).setScrollFactor(0).setDepth(-10);
        this.ambientParticles.push({ obj: r, vx: 0, vy: Phaser.Math.FloatBetween(6, 14), ox });
      }
    } else if (this.bp.theme === 'city') {
      // Drifting distant skyline flying traffic lights + R&D / AI / QA neon rooftop signs!
      for (let i = 0; i < 12; i++) {
        const ox = Phaser.Math.Between(0, GAME_WIDTH);
        const r = this.add
          .rectangle(ox, Phaser.Math.Between(80, 210), i % 2 === 0 ? 6 : 4, 2, i % 3 === 0 ? 0xfbbf24 : 0x38bdf8, 0.75)
          .setScrollFactor(0)
          .setDepth(-22);
        this.ambientParticles.push({ obj: r, vx: i % 2 === 0 ? 42 : -36, vy: 0, ox });
      }
      ['R&D', 'AI', 'QA'].forEach((lbl, idx) => {
        this.add
          .text(140 + idx * 180, 92 + (idx % 2) * 28, lbl, {
            fontFamily: '"Press Start 2P", monospace',
            fontSize: '7px',
            color: idx === 0 ? '#fde047' : idx === 1 ? '#38bdf8' : '#34d399',
          })
          .setScrollFactor(0)
          .setAlpha(0.55)
          .setDepth(-20);
      });
    } else if (this.bp.theme === 'challenge') {
      // Rising heat embers above the magma foundry
      for (let i = 0; i < 20; i++) {
        const ox = Phaser.Math.Between(0, GAME_WIDTH);
        const r = this.add
          .rectangle(ox, Phaser.Math.Between(120, 355), 2, 2, i % 2 === 0 ? 0xf97316 : 0xfde047, 0.75)
          .setScrollFactor(0)
          .setDepth(-10);
        this.ambientParticles.push({ obj: r, vx: 0, vy: Phaser.Math.FloatBetween(18, 38), ox });
      }
    } else if (this.bp.theme === 'kingdom') {
      // Floating twinkling scholar magic sparks
      for (let i = 0; i < 16; i++) {
        const ox = Phaser.Math.Between(0, GAME_WIDTH);
        const r = this.add
          .rectangle(ox, Phaser.Math.Between(30, 330), 2, 2, i % 2 === 0 ? 0x60a5fa : 0xfde047, 0.6)
          .setScrollFactor(0)
          .setDepth(-12);
        this.ambientParticles.push({ obj: r, vx: 0, vy: Phaser.Math.FloatBetween(5, 12), ox });
      }
    }
  }

  private buildLevel(collectedIds: string[]): void {
    const W = this.bp.widthTiles;
    const H = this.bp.heightTiles;
    const grid: number[][] = Array.from({ length: H }, () => new Array<number>(W).fill(-1));
    const set = (x: number, y: number, gid: number) => {
      if (x >= 0 && x < W && y >= 0 && y < H) grid[y][x] = gid - 1;
    };

    const oneWayTiles = new Set<string>();
    for (const s of this.bp.solids) {
      for (let x = s.x; x < s.x + s.w; x++) {
        set(x, s.y, s.tileId);
        if (s.oneWay) oneWayTiles.add(`${x},${s.y}`);
      }
    }
    for (const wl of this.bp.walls) {
      for (let y = wl.y; y < wl.y + wl.h; y++) set(wl.x, y, wl.tileId);
    }

    const map = this.make.tilemap({ data: grid, tileWidth: 16, tileHeight: 16 });
    const tileset = map.addTilesetImage(this.bp.tilesetKey, this.bp.tilesetKey, 16, 16, 0, 0)!;
    this.groundLayer = map.createLayer(0, tileset, 0, 0)!;
    this.groundLayer.setDepth(5);
    this.groundLayer.setCollision([0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 12, 13, 14, 15]);
    this.groundLayer.forEachTile((t) => {
      if (oneWayTiles.has(`${t.x},${t.y}`)) t.setCollision(false, false, true, false);
    });

    const worldW = W * 16;
    const worldH = H * 16;
    this.physics.world.setBounds(0, 0, worldW, worldH + 90);

    // Decorative content-themed room props
    for (const d of this.bp.decor) {
      const obj = d.anim
        ? this.add.sprite(d.x, d.y, d.key, 0).play(d.anim)
        : this.add.image(d.x, d.y, d.key);
      obj.setOrigin(0.5, d.originY ?? 1).setDepth(3);
      if (d.scale) obj.setScale(d.scale);
      if (d.alpha !== undefined) obj.setAlpha(d.alpha);
      // Gentle bobbing for floating musical notes!
      if (d.key.startsWith('decor-note')) {
        this.tweens.add({ targets: obj, y: d.y - 8, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      }
    }

    // Player spawn
    this.player = new Player(this, this.bp.spawn.x, this.bp.spawn.y);
    this.physics.add.collider(this.player, this.groundLayer);

    this.cameras.main.setBounds(0, 0, worldW, worldH);
    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);
    this.cameras.main.setDeadzone(36, 26);

    // Reusable obstacles system!
    this.obstacles = new ObstacleSystem(this);
    this.bp.movingPlatforms?.forEach((mp) =>
      this.obstacles.addMovingPlatform(this.player, mp.x, mp.y, mp.texture, mp.dx, mp.dy, mp.duration)
    );
    this.bp.fallingPlatforms?.forEach((fp) =>
      this.obstacles.addFallingPlatform(this.player, fp.x, fp.y, fp.texture)
    );
    this.bp.conveyors?.forEach((cv) => this.obstacles.addConveyor(this.player, cv.x, cv.y, cv.speed));
    this.bp.springs?.forEach((sp) => this.obstacles.addSpring(this.player, sp.x, sp.y, sp.kind, sp.vy));
    this.bp.lasers?.forEach((lg) => this.obstacles.addLaserGate(lg.x, lg.topY, lg.bottomY, lg.color, lg.offset));
    this.bp.rotators?.forEach((rt) =>
      this.obstacles.addRotatingHazard(rt.x, rt.y, rt.radius, rt.texture, rt.speed, rt.phase ?? 0)
    );
    this.bp.lava?.forEach((lv) => this.obstacles.addLavaPool(lv.x, lv.y, lv.tilesWide));

    // NPC
    const npc = new NPC(this, this.bp.npc.x, this.bp.npc.y, {
      npcId: `npc-${this.bp.roomId}`,
      npcName: this.bp.npc.name,
      texture: this.bp.npc.texture,
      animKey: this.bp.npc.anim,
      promptLabel: `Talk to ${this.bp.npc.name}`,
      lines: this.bp.npc.dialogue,
    });
    this.interactables.push({
      id: npc.npcId,
      x: this.bp.npc.x,
      y: this.bp.npc.y - 16,
      radius: 36,
      label: `Talk to ${this.bp.npc.name}`,
      onInteract: () => {
        this.player.triggerInteractAnim();
        npc.markVisited();
        if (this.bp.npc.achievementId) achievementManager.unlock(this.bp.npc.achievementId);
        dialogueManager.open({ title: this.bp.npc.role, lines: this.bp.npc.dialogue });
      },
    });

    // Interactive stations
    for (const st of this.bp.stations) {
      const sprite = this.add.sprite(st.x, st.y, st.sprite, 0).setOrigin(0.5, 1).setDepth(6);
      sprite.play(st.anim);

      const glowColor = st.sprite === 'prop-cert-frame' ? 0xfbbf24 : st.sprite === 'decor-arcade' ? 0xe879f9 : 0x38bdf8;
      const halo = this.add.circle(st.x, st.y - 20, 26, glowColor, 0.16).setDepth(4);
      this.tweens.add({ targets: halo, scale: 1.25, alpha: 0.28, duration: 850, yoyo: true, repeat: -1 });

      this.add
        .text(st.x, st.y - 48, st.label, {
          fontFamily: '"Press Start 2P", monospace',
          fontSize: '4.5px',
          color: st.sprite === 'prop-cert-frame' ? '#fde047' : '#a5f3fc',
          stroke: '#0b1020',
          strokeThickness: 2,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(12);

      this.interactables.push({
        id: st.id,
        x: st.x,
        y: st.y - 18,
        radius: 38,
        label: st.label,
        onInteract: () => {
          this.player.triggerInteractAnim();
          spawnSparkleBurst(this, st.x, st.y - 22, glowColor, 12);
          if (st.achievementId) achievementManager.unlock(st.achievementId);
          if (st.miniGame) {
            if (st.miniGame.kind === 'secret-dev-room') {
              saveManager.markSecretRoomFound(200);
              audioManager.playSecretFound();
            }
            gameEvents.emit('minigame:open', st.miniGame);
          } else if (st.dialogue) {
            dialogueManager.open({ title: st.label, lines: st.dialogue });
          }
        },
      });
    }

    // Gold coins
    this.bp.coins.forEach(([cx, cy], idx) => {
      const id = `${this.bp.roomId}-coin-${idx}`;
      if (collectedIds.includes(id)) return;
      const coin = new Collectible(this, cx, cy, id, 'coin-gold');
      this.physics.add.overlap(this.player, coin, () => {
        if (coin.collected) return;
        coin.collected = true;
        saveManager.recordCoin(id, 'gold', 10);
        audioManager.playCoin();
        spawnSparkleBurst(this, cx, cy, 0xfde047, 6);
        coin.destroy();
        this.emitHud();
      });
    });

    // Optional enemies
    this.bp.enemies?.forEach((en) => {
      const e = new Enemy(this, en.x, en.y, en.kind, en.range);
      if (en.kind === 'slime') this.physics.add.collider(e, this.groundLayer);
      this.physics.add.overlap(this.player, e, () => this.handleEnemyTouch(e));
      this.enemies.push(e);
    });

    // Exit Digital Portal
    const pSprite = this.add.sprite(this.bp.portal.x, this.bp.portal.y, 'prop-portal').setOrigin(0.5, 1).setDepth(6);
    pSprite.play('portal-swirl');
    const pHalo = this.add.circle(this.bp.portal.x, this.bp.portal.y - 28, 30, 0x06b6d4, 0.18).setDepth(5);
    this.tweens.add({ targets: pHalo, scale: 1.2, alpha: 0.3, duration: 850, yoyo: true, repeat: -1 });
    const zone = this.add.zone(this.bp.portal.x, this.bp.portal.y - 28, 28, 52);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.player, zone, () => {
      if (!this.stageCompleted) this.completeRoom();
    });
  }

  private triggerDamage(fromX: number, reason: 'enemy' | 'laser' | 'rotator' | 'lava'): void {
    const hurt = this.player.takeDamage(this.time.now, fromX);
    if (!hurt) return;
    if (reason === 'laser') audioManager.playLaserZap();
    else if (reason === 'lava') audioManager.playLavaSizzle();
    cameraShakeIfEnabled(this, 130, 0.01);
    this.emitHud();
    if (this.player.isDead) {
      this.time.delayedCall(850, () => {
        this.player.respawnAt(this.bp.spawn.x, this.bp.spawn.y, this.time.now);
        this.emitHud();
      });
    }
  }

  private handleEnemyTouch(enemy: Enemy): void {
    if (enemy.defeated || this.player.isDead || this.stageCompleted) return;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    const eBody = enemy.body as Phaser.Physics.Arcade.Body;
    if (pBody.velocity.y > 10 && pBody.bottom <= eBody.center.y + 8) {
      enemy.squashDefeat();
      pBody.setVelocityY(-240);
      this.enemiesDefeated += 1;
      saveManager.recordEnemyDefeated(25);
      audioManager.playEnemyStomp();
      spawnSparkleBurst(this, enemy.x, enemy.y, 0xc084fc, 9);
      cameraShakeIfEnabled(this, 80, 0.005);
      // Crisp 45ms hitstop freeze!
      this.physics.world.pause();
      this.time.delayedCall(45, () => {
        if (!this.pausedByUser) this.physics.world.resume();
      });
      achievementManager.unlock('bug-squasher');
      this.emitHud();
    } else {
      this.triggerDamage(enemy.x, 'enemy');
    }
  }

  private completeRoom(): void {
    this.stageCompleted = true;
    this.player.triggerVictory();
    audioManager.playLevelComplete();
    spawnSparkleBurst(this, this.player.x, this.player.y - 12, 0xfde047, 16);
    saveManager.completeStage(this.bp.roomId, this.bp.worldId);
    const save = saveManager.getSnapshot();
    const elapsedSeconds = Math.max(1, Math.round((this.time.now - this.stageStartMs) / 1000));

    this.time.delayedCall(500, () => {
      gameEvents.emit('stage:complete', {
        worldId: this.bp.worldId,
        stageId: this.bp.roomId,
        stageName: this.bp.stageName,
        coins: save.coins,
        knowledgeCoins: save.knowledgeCoins,
        totalKnowledgeCoins: 3,
        xpGained: Math.max(0, save.xp - this.stageXpStart),
        enemiesDefeated: this.enemiesDefeated,
        secretFound: save.secretBadges.includes('secret-badge-w1'),
        elapsedSeconds,
        nextStageId: this.bp.nextRoomId,
      });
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
    this.keyShift = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT, false);
    this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE, false);
    this.keyE = kb.addKey(Phaser.Input.Keyboard.KeyCodes.E, false);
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
      }),
      gameEvents.on('dialogue:closed', () => this.input.keyboard?.resetKeys())
    );
  }

  private emitHud(): void {
    const save = saveManager.getSnapshot();
    const maxPos = Math.max(1, this.bp.portal.x);
    gameEvents.emit('hud:update', {
      worldId: this.bp.worldId,
      worldName: this.bp.worldName,
      stageCode: this.bp.stageCode,
      stageName: this.bp.stageName,
      coins: save.coins,
      knowledgeCoins: save.knowledgeCoins,
      totalKnowledgeCoins: 3,
      xp: save.xp,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      shieldActive: this.player.shieldActive,
      speedBoostActive: this.time.now < this.player.speedBoostUntil,
      doubleJumpActive: this.player.doubleJumpUnlocked,
      activeQuestTitle: this.bp.questText,
      activeQuestProgress: 'Active',
      progressPct: Math.min(100, Math.round((this.player.x / maxPos) * 100)),
      checkpointReached: false,
      secretFound: save.secretBadges.includes('secret-badge-w1'),
      enemiesDefeated: this.enemiesDefeated,
    });
  }

  private updateThemeAnimations(time: number, delta: number): void {
    const dt = delta / 1000;
    if (this.midBg) this.midBg.tilePositionX = this.cameras.main.scrollX * 0.25;

    // Animated ECG heart-rate waveform in BURN X Gym
    if (this.bp.theme === 'gym' && this.themeGraphics) {
      this.themeGraphics.clear();
      this.themeGraphics.lineStyle(2, 0x10b981, 0.42);
      this.themeGraphics.beginPath();
      for (let x = 0; x <= GAME_WIDTH; x += 4) {
        const phase = ((x + time * 0.14) % 160) / 160;
        let dy = 0;
        if (phase > 0.45 && phase < 0.49) dy = -26;
        else if (phase >= 0.49 && phase < 0.53) dy = 20;
        else if (phase >= 0.53 && phase < 0.57) dy = -12;
        const y = 135 + dy;
        if (x === 0) this.themeGraphics.moveTo(x, y);
        else this.themeGraphics.lineTo(x, y);
      }
      this.themeGraphics.strokePath();
    }

    // Beat-synced 12-bar Equalizer inside NIRVANA SPACE Audio Dungeon!
    if (this.bp.theme === 'audio' && this.eqBars.length > 0) {
      this.eqBars.forEach((bar, i) => {
        const h = 28 + Math.abs(Math.sin(time * 0.005 + i * 0.72)) * 120;
        bar.setSize(26, h);
        bar.y = 280;
      });
    }

    // Animated 21-point glowing hand hologram inside SIXTHSENSE Vision Matrix!
    if (this.bp.theme === 'vision' && this.themeGraphics) {
      const cx = GAME_WIDTH / 2;
      const cy = 175 + Math.sin(time * 0.0022) * 8;
      const pts: [number, number][] = [
        [0, 56], [-24, 42], [-42, 22], [-56, 4], [-64, -12],
        [-20, 12], [-24, -18], [-24, -40], [-24, -58],
        [0, 8], [0, -24], [0, -48], [0, -66],
        [20, 12], [24, -18], [26, -40], [28, -56],
        [38, 22], [48, 2], [56, -14], [62, -28],
      ];
      const bones: [number, number][] = [
        [0, 1], [1, 2], [2, 3], [3, 4],
        [0, 5], [5, 6], [6, 7], [7, 8],
        [0, 9], [9, 10], [10, 11], [11, 12],
        [0, 13], [13, 14], [14, 15], [15, 16],
        [0, 17], [17, 18], [18, 19], [19, 20],
        [5, 9], [9, 13], [13, 17],
      ];
      this.themeGraphics.clear();
      this.themeGraphics.lineStyle(2, 0x06b6d4, 0.34);
      bones.forEach(([a, b]) => {
        this.themeGraphics!.lineBetween(cx + pts[a][0], cy + pts[a][1], cx + pts[b][0], cy + pts[b][1]);
      });
      this.themeGraphics.fillStyle(0xfde047, 0.55);
      pts.forEach(([pxX, pyY]) => {
        this.themeGraphics!.fillCircle(cx + pxX, cy + pyY, 3);
      });
    }

    // Ambient particles (traffic lights, god-ray dust, magma embers, magic sparks)
    for (const p of this.ambientParticles) {
      if (p.vx !== 0) {
        p.obj.x += p.vx * dt;
        if (p.obj.x > GAME_WIDTH + 10) p.obj.x = -10;
        if (p.obj.x < -10) p.obj.x = GAME_WIDTH + 10;
      }
      if (p.vy !== 0) {
        p.obj.y -= p.vy * dt;
        p.obj.x = p.ox + Math.sin(time * 0.002 + p.ox) * 10;
        if (p.obj.y < -6) p.obj.y = GAME_HEIGHT + 6;
      }
    }
  }

  override update(time: number, delta: number): void {
    if (this.pausedByUser) return;
    this.updateThemeAnimations(time, delta);

    if (dialogueManager.isActive()) {
      this.player.setVelocityX(0);
      return;
    }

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

    this.obstacles.update(time, delta, this.player, {
      onDamage: (fromX, reason) => this.triggerDamage(fromX, reason),
    });

    // Safe chasm rescue
    if (this.player.y > this.bp.heightTiles * 16 + 40 && !this.stageCompleted) {
      this.player.setPosition(this.bp.spawn.x, this.bp.spawn.y);
      this.player.setVelocity(0, 0);
    }

    for (const e of this.enemies) e.updatePatrol(time);

    let closest: InteractablePoint | null = null;
    let best = Infinity;
    for (const it of this.interactables) {
      const d = Phaser.Math.Distance.Between(this.player.x, this.player.y, it.x, it.y);
      if (d <= it.radius && d < best) {
        best = d;
        closest = it;
      }
    }
    this.activeInteractable = closest;
    const key = closest ? closest.id : '';
    if (key !== this.lastPromptId) {
      this.lastPromptId = key;
      gameEvents.emit('interact:prompt', { visible: Boolean(closest), label: closest?.label ?? '', keyHint: 'E' });
    }

    const interactHit =
      Phaser.Input.Keyboard.JustDown(this.keyE) ||
      (this.mobileState.interact && !this.prevMobileInteract);
    this.prevMobileInteract = this.mobileState.interact;
    if (interactHit && this.activeInteractable && !this.stageCompleted) {
      this.activeInteractable.onInteract();
    }

    this.hudTimer += delta;
    if (this.hudTimer >= 160) {
      this.hudTimer = 0;
      this.emitHud();
    }

    // Smart adaptive stuck-hint system: if player hasn't reached higher/farther ground for 11 seconds, show a clear hint!
    if (!this.stageCompleted && !dialogueManager.isActive() && this.bp.hints && this.bp.hints.length > 0) {
      const progressMetric =
        this.bp.theme === 'kingdom'
          ? Math.max(0, this.bp.heightTiles * 16 - this.player.y)
          : this.player.x;
      if (progressMetric > this.bestProgressMetric + 48) {
        this.bestProgressMetric = progressMetric;
        this.stuckTimerMs = 0;
        if (this.hintVisible) {
          this.hintVisible = false;
          gameEvents.emit('hint:show', { visible: false, text: '' });
        }
      } else {
        this.stuckTimerMs += delta;
        if (this.stuckTimerMs >= 11000 && !this.hintVisible) {
          const idx =
            this.bp.theme === 'kingdom'
              ? this.player.y > 380
                ? 0
                : this.player.y > 280
                ? 1
                : 2
              : this.hintIndex % this.bp.hints.length;
          const text = this.bp.hints[Math.min(idx, this.bp.hints.length - 1)];
          this.hintVisible = true;
          this.hintIndex += 1;
          gameEvents.emit('hint:show', { visible: true, text });
        } else if (this.stuckTimerMs >= 21000) {
          // Rotate to next tip if still stuck!
          this.stuckTimerMs = 11000;
          const text = this.bp.hints[this.hintIndex % this.bp.hints.length];
          this.hintIndex += 1;
          gameEvents.emit('hint:show', { visible: true, text });
        }
      }
    }
  }
}
