import Phaser from 'phaser';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/gameConfig';
import { PERSONAL_PROFILE } from '../data/personal';
import { EDUCATION_DATA } from '../data/education';
import { Enemy } from '../entities/Enemy';
import { NPC } from '../entities/NPC';
import { Collectible, type CollectibleKind } from '../entities/Collectible';
import { Player } from '../entities/Player';
import { WORLD_1_1_MAP } from '../maps/world1_1';
import { achievementManager } from '../systems/AchievementManager';
import { audioManager } from '../systems/AudioManager';
import { dialogueManager } from '../systems/DialogueManager';
import { gameEvents, type MobileInputState } from '../systems/EventBus';
import { getTiledObjectProp, type TiledObject } from '../systems/LevelManager';
import { cameraShakeIfEnabled, spawnDustBurst, spawnSparkleBurst } from '../systems/PhysicsSystem';
import { questManager } from '../systems/QuestManager';
import { saveManager } from '../systems/SaveManager';

interface MovingPlatformEntry {
  sprite: Phaser.Physics.Arcade.Image;
  prevX: number;
  prevY: number;
}

interface InteractableEntry {
  id: string;
  x: number;
  y: number;
  radius: number;
  label: string;
  keyHint: string;
  onInteract: () => void;
}

const TOTAL_KNOWLEDGE_COINS_W1 = 3;
const STAGE_ID = '1-1';
const WORLD_ID = 1;

export class World1Scene extends Phaser.Scene {
  private player!: Player;
  private groundLayer!: Phaser.Tilemaps.TilemapLayer;
  private clouds!: Phaser.GameObjects.TileSprite;
  private mountains!: Phaser.GameObjects.TileSprite;
  private hills!: Phaser.GameObjects.TileSprite;
  private trees!: Phaser.GameObjects.TileSprite;

  private enemies: Enemy[] = [];
  private collectibles: Collectible[] = [];
  private movingPlatforms: MovingPlatformEntry[] = [];
  private interactables: InteractableEntry[] = [];
  private npcs: NPC[] = [];

  private checkpointSprite: Phaser.GameObjects.Sprite | null = null;
  private checkpointReached = false;
  private spawnX = 76;
  private spawnY = 260;

  private stageCoins = 0;
  private stageKnowledgeCoins = 0;
  private stageXpStart = 0;
  private stageEnemiesDefeated = 0;
  private secretFound = false;
  private stageCompleted = false;
  private stageStartTimeMs = 0;

  private pausedByUser = false;
  private activeInteractable: InteractableEntry | null = null;
  private lastPromptKey = '';

  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyShift!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keyX!: Phaser.Input.Keyboard.Key;
  private keyK!: Phaser.Input.Keyboard.Key;
  private keyE!: Phaser.Input.Keyboard.Key;
  private stuckTimerMs = 0;
  private bestPlayerX = 0;
  private hintVisible = false;

  private mobileState: MobileInputState = {
    left: false,
    right: false,
    jump: false,
    sprint: false,
    interact: false,
  };
  private prevMobileJump = false;
  private prevMobileInteract = false;

  private cleanups: (() => void)[] = [];
  private hudEmitTimer = 0;
  private motes: { rect: Phaser.GameObjects.Rectangle; ox: number; sway: number; speed: number }[] = [];

  constructor() {
    super('World1Scene');
  }

  create(): void {
    // Reset stage collections
    this.enemies = [];
    this.collectibles = [];
    this.movingPlatforms = [];
    this.interactables = [];
    this.npcs = [];
    this.motes = [];
    this.checkpointSprite = null;
    this.stageCompleted = false;
    this.pausedByUser = false;
    this.activeInteractable = null;
    this.lastPromptKey = '';
    this.stageEnemiesDefeated = 0;
    this.stuckTimerMs = 0;
    this.bestPlayerX = 0;
    this.hintVisible = false;
    this.stageStartTimeMs = this.time.now;

    const save = saveManager.getSnapshot();
    saveManager.markStarted();
    this.stageCoins = save.coins;
    this.stageKnowledgeCoins = save.knowledgeCoins;
    this.stageXpStart = save.xp;
    this.secretFound = save.secretBadges.includes('secret-badge-w1');
    this.checkpointReached = save.checkpoint?.stageId === STAGE_ID;

    this.cameras.main.fadeIn(350, 11, 16, 32);
    this.buildBackground();
    this.buildTilemapAndEntities(save.collectedIds);
    this.setupInput();
    this.setupEvents();
    this.spawnAmbientMotes();

    audioManager.startMusic('village');
    gameEvents.emit('scene:started', { sceneKey: 'World1Scene', screen: 'playing' });
    this.emitHud();

    // Register cleanup on scene shutdown
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => this.cleanup());
  }

  private buildBackground(): void {
    this.add.image(GAME_WIDTH / 2, GAME_HEIGHT / 2, 'bg-sky').setScrollFactor(0).setDepth(-50);
    this.clouds = this.add.tileSprite(GAME_WIDTH / 2, 86, GAME_WIDTH, 180, 'bg-clouds').setScrollFactor(0).setDepth(-45);
    this.mountains = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 'bg-mountains').setScrollFactor(0).setDepth(-40);
    this.hills = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2, GAME_WIDTH, GAME_HEIGHT, 'bg-hills').setScrollFactor(0).setDepth(-35);
    this.trees = this.add.tileSprite(GAME_WIDTH / 2, GAME_HEIGHT / 2 + 12, GAME_WIDTH, GAME_HEIGHT, 'bg-trees').setScrollFactor(0).setDepth(-30);
  }

  private buildTilemapAndEntities(collectedIds: string[]): void {
    const terrainLayer = WORLD_1_1_MAP.layers.find((l) => l.name === 'Terrain');
    const entityLayer = WORLD_1_1_MAP.layers.find((l) => l.name === 'Entities');
    const flat = terrainLayer?.data ?? [];
    const w = WORLD_1_1_MAP.width;
    const h = WORLD_1_1_MAP.height;

    // Convert 1-indexed Tiled GIDs into 0-indexed Phaser tile indices (-1 empty)
    const grid2D: number[][] = [];
    for (let row = 0; row < h; row++) {
      const r: number[] = [];
      for (let col = 0; col < w; col++) {
        const gid = flat[row * w + col] ?? 0;
        r.push(gid === 0 ? -1 : gid - 1);
      }
      grid2D.push(r);
    }

    const map = this.make.tilemap({
      data: grid2D,
      tileWidth: WORLD_1_1_MAP.tilewidth,
      tileHeight: WORLD_1_1_MAP.tileheight,
    });
    const tileset = map.addTilesetImage('origin-tileset', 'origin-tileset', 16, 16, 0, 0)!;
    this.groundLayer = map.createLayer(0, tileset, 0, 0)!;
    this.groundLayer.setDepth(5);

    // Solid tiles (0-indexed: 0..15; 5 is one-way bridge, 9 is spikes, 11 is decorative rail)
    const solidIndices = [0, 1, 2, 3, 4, 6, 7, 8, 10, 12, 13, 14, 15];
    this.groundLayer.setCollision(solidIndices);

    // One-way wooden bridge platforms (index 5 = GID 6)
    this.groundLayer.forEachTile((tile) => {
      if (tile.index === 5) {
        tile.setCollision(false, false, true, false); // collide only on top surface
      } else if (tile.index === 9) {
        tile.setCollision(false, false, false, false);
      }
    });

    const worldPixelW = w * 16;
    const worldPixelH = h * 16;
    this.physics.world.setBounds(0, 0, worldPixelW, worldPixelH + 80);

    // Subtle atmospheric label for Secret Cave chamber
    this.add
      .text(1664, 282, 'SECRET ALCOVE', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '5px',
        color: '#67e8f9',
      })
      .setAlpha(0.75)
      .setOrigin(0.5, 0.5)
      .setDepth(4);

    // Find spawn & build entity objects
    const objects: TiledObject[] = entityLayer?.objects ?? [];
    const spawnObj = objects.find((o) => o.type === 'spawn');
    this.spawnX = spawnObj?.x ?? 76;
    this.spawnY = spawnObj?.y ?? 260;

    const save = saveManager.getSnapshot();
    const startX = save.checkpoint?.stageId === STAGE_ID ? save.checkpoint.x : this.spawnX;
    const startY = save.checkpoint?.stageId === STAGE_ID ? save.checkpoint.y : this.spawnY;
    this.player = new Player(this, startX, startY);

    // Ground collider with breakable crates check
    this.physics.add.collider(this.player, this.groundLayer, (_p, t) => {
      const tile = t as unknown as Phaser.Tilemaps.Tile;
      if (tile && tile.index === 8) {
        const body = this.player.body as Phaser.Physics.Arcade.Body;
        // Break crate when bumping from below or stomping sharply from above!
        if (body.blocked.up || (body.blocked.down && body.velocity.y >= 0 && tile.pixelY > body.center.y)) {
          this.breakCrateTile(tile);
        }
      }
    });

    // Camera follow
    this.cameras.main.setBounds(0, 0, worldPixelW, worldPixelH);
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);
    this.cameras.main.setDeadzone(40, 28);

    // Populate all Tiled objects
    for (const obj of objects) {
      this.spawnFromObject(obj, collectedIds);
    }
  }

  private spawnFromObject(obj: TiledObject, collectedIds: string[]): void {
    switch (obj.type) {
      case 'prop': {
        const spriteKey = getTiledObjectProp<string>(obj, 'sprite') ?? 'prop-bush';
        if (spriteKey === 'prop-lantern') {
          this.add.sprite(obj.x, obj.y, spriteKey).setOrigin(0.5, 1).setDepth(3).play('lantern-flicker');
        } else {
          this.add.image(obj.x, obj.y, spriteKey).setOrigin(0.5, 1).setDepth(2);
        }
        break;
      }
      case 'sign': {
        this.add.image(obj.x, obj.y, 'prop-sign').setOrigin(0.5, 1).setDepth(4);
        const text = getTiledObjectProp<string>(obj, 'text') ?? '';
        this.interactables.push({
          id: obj.name,
          x: obj.x,
          y: obj.y - 12,
          radius: 30,
          label: 'Read Sign',
          keyHint: 'E',
          onInteract: () => {
            this.player.triggerInteractAnim();
            dialogueManager.open({
              title: 'Village Signpost',
              lines: [{ speaker: 'Signpost', role: 'Origin Village', text, portrait: 'guide' }],
            });
          },
        });
        break;
      }
      case 'npc': {
        const npc = new NPC(this, obj.x, obj.y, {
          npcId: obj.name,
          npcName: 'Guide Aria',
          texture: 'npc-guide',
          animKey: 'guide-idle',
          promptLabel: 'Talk to Guide Aria',
          lines: [
            {
              speaker: 'Guide Aria',
              role: 'Origin Village Guide',
              portrait: 'guide',
              text: `Welcome, traveler! Long ago, the Digital Core shattered into seven pieces across this kingdom.`,
            },
            {
              speaker: 'Guide Aria',
              role: 'Origin Village Guide',
              portrait: 'guide',
              text: `Each world reveals part of ${PERSONAL_PROFILE.fullName}'s journey — AI & Data Science Engineer, AI/ML Enthusiast, and Software Developer.`,
            },
            {
              speaker: 'Guide Aria',
              role: 'Origin Village Guide',
              portrait: 'guide',
              text: `Head right to awaken the glowing Old Computer Shrine, gather 3 sapphire Knowledge Coins, and enter the Digital Portal!`,
            },
          ],
        });
        if (questManager.isComplete('w1-meet-guide')) npc.markVisited();
        this.npcs.push(npc);

        this.interactables.push({
          id: npc.npcId,
          x: obj.x,
          y: obj.y - 16,
          radius: 34,
          label: 'Talk to Guide Aria',
          keyHint: 'E',
          onInteract: () => {
            this.player.triggerInteractAnim();
            npc.markVisited();
            if (questManager.complete('w1-meet-guide')) {
              this.emitHud();
            }
            achievementManager.unlock('first-steps');
            dialogueManager.open({
              title: 'Origin Village — Guide Aria',
              lines: npc.lines,
            });
          },
        });
        break;
      }
      case 'terminal': {
        const comp = this.add.sprite(obj.x, obj.y, 'prop-computer').setOrigin(0.5, 1).setDepth(4).play('computer-glow');
        const glow = this.add.circle(obj.x, obj.y - 20, 26, 0x06b6d4, 0.14).setDepth(3);
        this.tweens.add({ targets: glow, scale: 1.2, alpha: 0.25, duration: 900, yoyo: true, repeat: -1 });
        void comp;

        const edu = EDUCATION_DATA[0];
        this.interactables.push({
          id: obj.name,
          x: obj.x,
          y: obj.y - 18,
          radius: 36,
          label: 'Inspect Old Computer',
          keyHint: 'E',
          onInteract: () => {
            this.player.triggerInteractAnim();
            spawnSparkleBurst(this, obj.x, obj.y - 22, 0x38bdf8, 12);
            questManager.complete('w1-activate-terminal');
            achievementManager.unlock('terminal-awakened');
            this.emitHud();
            dialogueManager.open({
              title: 'Booting Forgotten Terminal…',
              onCompleteAction: 'open-about-modal',
              lines: [
                {
                  speaker: 'Origin Terminal',
                  role: 'Developer Dossier v1.0',
                  portrait: 'terminal',
                  text: `PROFILE FOUND: ${PERSONAL_PROFILE.fullName} — ${PERSONAL_PROFILE.headline}.`,
                },
                {
                  speaker: 'Origin Terminal',
                  role: 'Education Record',
                  portrait: 'terminal',
                  text: `${edu.degree} at ${edu.institution}, ${edu.university}, ${edu.location}.`,
                },
                {
                  speaker: 'Origin Terminal',
                  role: 'Approved Project Nodes',
                  portrait: 'terminal',
                  text: `3 verified project dossiers detected ahead in the Innovation Lab: BURN X, NIRVANA SPACE, and SIXTHSENSE.`,
                },
              ],
            });
          },
        });
        break;
      }
      case 'moving-platform': {
        const plat = this.physics.add.image(obj.x, obj.y, 'moving-platform');
        plat.setDepth(10);
        const body = plat.body as Phaser.Physics.Arcade.Body;
        body.setAllowGravity(false);
        body.setImmovable(true);
        body.setSize(48, 10);
        body.setOffset(0, 0);

        const dx = getTiledObjectProp<number>(obj, 'dx') ?? 0;
        const dy = getTiledObjectProp<number>(obj, 'dy') ?? 0;
        const duration = getTiledObjectProp<number>(obj, 'duration') ?? 2400;

        this.tweens.add({
          targets: plat,
          x: obj.x + dx,
          y: obj.y + dy,
          duration,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });

        this.movingPlatforms.push({ sprite: plat, prevX: plat.x, prevY: plat.y });
        this.physics.add.collider(this.player, plat);
        break;
      }
      case 'checkpoint': {
        this.checkpointSprite = this.add
          .sprite(obj.x, obj.y, 'prop-checkpoint', this.checkpointReached ? 1 : 0)
          .setOrigin(0.5, 1)
          .setDepth(6);
        if (this.checkpointReached) this.checkpointSprite.play('checkpoint-active');

        const zone = this.add.zone(obj.x, obj.y - 20, 28, 40);
        this.physics.add.existing(zone, true);
        this.physics.add.overlap(this.player, zone, () => {
          if (!this.checkpointReached) {
            this.checkpointReached = true;
            this.checkpointSprite?.play('checkpoint-active');
            saveManager.setCheckpoint(STAGE_ID, obj.x, obj.y - 22);
            audioManager.playCheckpoint();
            spawnSparkleBurst(this, obj.x, obj.y - 24, 0x22d3ee, 14);
            this.showFloatingText(obj.x, obj.y - 46, 'CHECKPOINT!', '#67e8f9');
            this.emitHud();
          }
        });
        break;
      }
      case 'portal': {
        const portal = this.add.sprite(obj.x, obj.y, 'prop-portal').setOrigin(0.5, 1).setDepth(6).play('portal-swirl');
        const halo = this.add.circle(obj.x, obj.y - 28, 32, 0x06b6d4, 0.16).setDepth(5);
        this.tweens.add({ targets: halo, scale: 1.18, alpha: 0.28, duration: 850, yoyo: true, repeat: -1 });
        void portal;

        const zone = this.add.zone(obj.x, obj.y - 28, 28, 52);
        this.physics.add.existing(zone, true);
        this.physics.add.overlap(this.player, zone, () => {
          if (!this.stageCompleted) this.completeStage();
        });
        break;
      }
      case 'enemy-slime':
      case 'enemy-bee': {
        const kind = obj.type === 'enemy-slime' ? 'slime' : 'bee';
        const range = getTiledObjectProp<number>(obj, 'range') ?? 48;
        const enemy = new Enemy(this, obj.x, obj.y, kind, range);
        if (kind === 'slime') {
          this.physics.add.collider(enemy, this.groundLayer);
        }
        this.physics.add.overlap(this.player, enemy, () => this.handleEnemyCollision(enemy));
        this.enemies.push(enemy);
        break;
      }
      case 'coin':
      case 'knowledge-coin':
      case 'secret-badge':
      case 'powerup': {
        const id = obj.name;
        const isOneTime = obj.type === 'knowledge-coin' || obj.type === 'secret-badge' || obj.type === 'coin';
        if (isOneTime && collectedIds.includes(id)) return;

        let kind: CollectibleKind = 'coin-gold';
        if (obj.type === 'knowledge-coin') kind = 'coin-knowledge';
        else if (obj.type === 'secret-badge') kind = 'secret-badge';
        else if (obj.type === 'powerup') {
          const pk = getTiledObjectProp<string>(obj, 'kind');
          if (pk === 'speed') kind = 'powerup-speed';
          else if (pk === 'shield') kind = 'powerup-shield';
          else if (pk === 'double-jump') kind = 'powerup-jump';
          else kind = 'powerup-heart';
        }

        const item = new Collectible(this, obj.x, obj.y, id, kind);
        this.physics.add.overlap(this.player, item, () => this.handleCollectible(item));
        this.collectibles.push(item);
        break;
      }
    }
  }

  private handleEnemyCollision(enemy: Enemy): void {
    if (enemy.defeated || this.player.isDead || this.stageCompleted) return;
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    const eBody = enemy.body as Phaser.Physics.Arcade.Body;

    const isStomp = pBody.velocity.y > 10 && pBody.bottom <= eBody.center.y + 8;
    if (isStomp) {
      enemy.squashDefeat();
      pBody.setVelocityY(-235);
      this.stageEnemiesDefeated += 1;
      saveManager.recordEnemyDefeated(25);
      audioManager.playEnemyStomp();
      spawnSparkleBurst(this, enemy.x, enemy.y, 0xc084fc, 10);
      cameraShakeIfEnabled(this, 85, 0.005);
      this.showFloatingText(enemy.x, enemy.y - 16, '+25 XP', '#e9d5ff');
      achievementManager.unlock('bug-squasher');
      this.emitHud();
    } else {
      const hurt = this.player.takeDamage(this.time.now, enemy.x);
      if (hurt) {
        cameraShakeIfEnabled(this, 140, 0.01);
        this.emitHud();
        if (this.player.isDead) {
          this.handlePlayerRespawn();
        }
      }
    }
  }

  private handleCollectible(item: Collectible): void {
    if (item.collected) return;
    item.collected = true;
    const { x, y, kind, itemId } = item;
    item.destroy();

    if (kind === 'coin-gold') {
      saveManager.recordCoin(itemId, 'gold', 10);
      this.stageCoins = saveManager.getSnapshot().coins;
      audioManager.playCoin();
      spawnSparkleBurst(this, x, y, 0xfde047, 7);
    } else if (kind === 'coin-knowledge') {
      saveManager.recordCoin(itemId, 'knowledge', 35);
      this.stageKnowledgeCoins = saveManager.getSnapshot().knowledgeCoins;
      audioManager.playKnowledgeCoin();
      spawnSparkleBurst(this, x, y, 0x38bdf8, 12);
      this.showFloatingText(x, y - 14, '+35 XP', '#7dd3fc');
      const doneCount = Math.min(TOTAL_KNOWLEDGE_COINS_W1, this.stageKnowledgeCoins);
      questManager.incrementProgress('w1-collect-knowledge', doneCount);
      if (doneCount >= TOTAL_KNOWLEDGE_COINS_W1) {
        achievementManager.unlock('knowledge-seeker');
      }
    } else if (kind === 'secret-badge') {
      this.secretFound = true;
      saveManager.recordSecretBadge(itemId, 150);
      achievementManager.unlock('secret-alcove');
      spawnSparkleBurst(this, x, y, 0xe879f9, 16);
      this.showFloatingText(x, y - 18, 'SECRET BADGE!', '#f0abfc');
    } else {
      audioManager.playPowerUp();
      spawnSparkleBurst(this, x, y, 0x6ee7b7, 10);
      if (kind === 'powerup-speed') {
        this.player.grantSpeedBoost(this.time.now);
        this.showFloatingText(x, y - 14, 'SPEED BOOST!', '#fde047');
      } else if (kind === 'powerup-shield') {
        this.player.grantShield();
        this.showFloatingText(x, y - 14, 'SHIELD UP!', '#7dd3fc');
      } else if (kind === 'powerup-jump') {
        this.player.grantDoubleJump();
        this.showFloatingText(x, y - 14, 'DOUBLE JUMP!', '#6ee7b7');
      } else if (kind === 'powerup-heart') {
        this.player.heal(1);
        this.showFloatingText(x, y - 14, '+1 HP', '#fda4af');
      }
    }
    this.emitHud();
  }

  private breakCrateTile(tile: Phaser.Tilemaps.Tile): void {
    const cx = tile.getCenterX();
    const cy = tile.getCenterY();
    this.groundLayer.removeTileAt(tile.x, tile.y);
    audioManager.playCrateBreak();
    spawnDustBurst(this, cx, cy, 9, 0xd97706);
    saveManager.addXp(5);
    this.showFloatingText(cx, cy - 10, '+5 XP', '#fcd34d');
    cameraShakeIfEnabled(this, 60, 0.004);
    this.emitHud();
  }

  private completeStage(): void {
    this.stageCompleted = true;
    this.player.triggerVictory();
    audioManager.playLevelComplete();
    spawnSparkleBurst(this, this.player.x, this.player.y - 12, 0xfde047, 18);

    questManager.complete('w1-reach-portal');
    saveManager.completeStage('w1', WORLD_ID);
    achievementManager.unlock('origin-complete');
    saveManager.clearCheckpoint();

    const save = saveManager.getSnapshot();
    const elapsedSeconds = Math.max(1, Math.round((this.time.now - this.stageStartTimeMs) / 1000));

    this.time.delayedCall(650, () => {
      gameEvents.emit('stage:complete', {
        worldId: WORLD_ID,
        stageId: STAGE_ID,
        stageName: 'The Beginning',
        coins: save.coins,
        knowledgeCoins: save.knowledgeCoins,
        totalKnowledgeCoins: TOTAL_KNOWLEDGE_COINS_W1,
        xpGained: Math.max(0, save.xp - this.stageXpStart),
        enemiesDefeated: this.stageEnemiesDefeated,
        secretFound: this.secretFound,
        // Complete W1 -> directly enter W2 Book & Code Tower!
        elapsedSeconds,
        nextStageId: 'w2',
      });
    });
  }

  private handlePlayerRespawn(): void {
    this.time.delayedCall(900, () => {
      const save = saveManager.getSnapshot();
      const rx = save.checkpoint?.stageId === STAGE_ID ? save.checkpoint.x : this.spawnX;
      const ry = save.checkpoint?.stageId === STAGE_ID ? save.checkpoint.y : this.spawnY;
      this.player.respawnAt(rx, ry, this.time.now);
      this.emitHud();
    });
  }

  private showFloatingText(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '6px',
        color,
        stroke: '#0b1020',
        strokeThickness: 2.5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(40);
    this.tweens.add({
      targets: label,
      y: y - 22,
      alpha: 0,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private spawnAmbientMotes(): void {
    // Sunlit pollen motes + pixel butterflies + cottage chimney smoke puffs!
    for (let i = 0; i < 20; i++) {
      const ox = Phaser.Math.Between(0, WORLD_1_1_MAP.width * 16);
      const oy = Phaser.Math.Between(24, 300);
      const rect = this.add.rectangle(ox, oy, 2, 2, i % 2 === 0 ? 0xfef08a : 0xa5f3fc, 0.65).setDepth(8);
      this.motes.push({ rect, ox, sway: Math.random() * Math.PI * 2, speed: Phaser.Math.FloatBetween(0.8, 1.8) });
    }
    // Cottage chimney smoke puffs drifting skyward!
    this.time.addEvent({
      delay: 750,
      loop: true,
      callback: () => {
        const puff = this.add.rectangle(133, 222, 4, 4, 0xf1f5f9, 0.55).setDepth(3);
        this.tweens.add({
          targets: puff,
          x: 145 + Phaser.Math.Between(-4, 8),
          y: 184,
          scale: 2.1,
          alpha: 0,
          duration: 1650,
          onComplete: () => puff.destroy(),
        });
      },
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
    const offMobile = gameEvents.on('mobile:input', (partial) => {
      this.mobileState = { ...this.mobileState, ...partial };
    });
    const offPause = gameEvents.on('pause:toggle', (paused) => {
      this.pausedByUser = paused;
      if (paused) {
        this.input.keyboard?.resetKeys();
        this.physics.world.pause();
        this.tweens.pauseAll();
      } else {
        this.physics.world.resume();
        this.tweens.resumeAll();
      }
    });
    const offDialogueClose = gameEvents.on('dialogue:closed', () => {
      this.input.keyboard?.resetKeys();
    });
    this.cleanups.push(offMobile, offPause, offDialogueClose);
  }

  private emitHud(): void {
    const save = saveManager.getSnapshot();
    const activeQuest = questManager.getActiveQuest(WORLD_ID);
    const pct = Math.min(100, Math.round((this.player.x / 2288) * 100));

    gameEvents.emit('hud:update', {
      worldId: WORLD_ID,
      worldName: 'Origin Village',
      stageCode: '1-1',
      stageName: 'The Beginning',
      coins: this.stageCoins,
      knowledgeCoins: this.stageKnowledgeCoins,
      totalKnowledgeCoins: TOTAL_KNOWLEDGE_COINS_W1,
      xp: save.xp,
      health: this.player.health,
      maxHealth: this.player.maxHealth,
      shieldActive: this.player.shieldActive,
      speedBoostActive: this.time.now < this.player.speedBoostUntil,
      doubleJumpActive: this.player.doubleJumpUnlocked,
      activeQuestTitle: activeQuest?.title ?? 'Explore Origin Village',
      activeQuestProgress: activeQuest ? questManager.formatProgress(activeQuest.id) : '',
      progressPct: pct,
      checkpointReached: this.checkpointReached,
      secretFound: this.secretFound,
      enemiesDefeated: this.stageEnemiesDefeated,
    });
  }

  override update(time: number, delta: number): void {
    // Pause via Escape is handled centrally in App.tsx so canvas/DOM focus never double-toggles.
    if (this.pausedByUser) return;

    // Parallax scrolling driven by camera X
    const camX = this.cameras.main.scrollX;
    this.clouds.tilePositionX = camX * 0.1 + time * 0.008;
    this.mountains.tilePositionX = camX * 0.18;
    this.hills.tilePositionX = camX * 0.32;
    this.trees.tilePositionX = camX * 0.5;

    // Subtle ambient mote drift
    for (const m of this.motes) {
      m.rect.x = m.ox + Math.sin(time * 0.0012 * m.speed + m.sway) * 10;
      m.rect.y += Math.cos(time * 0.0016 + m.sway) * 0.04;
    }

    // Freeze player movement during dialogue overlay
    if (dialogueManager.isActive()) {
      this.player.setVelocityX(0);
      return;
    }

    // Carry player on moving platforms smoothly
    const pBody = this.player.body as Phaser.Physics.Arcade.Body;
    for (const mp of this.movingPlatforms) {
      const dx = mp.sprite.x - mp.prevX;
      const dy = mp.sprite.y - mp.prevY;
      mp.prevX = mp.sprite.x;
      mp.prevY = mp.sprite.y;
      if (
        pBody.blocked.down ||
        pBody.touching.down
      ) {
        const horizOverlap =
          pBody.right > mp.sprite.x - 24 && pBody.left < mp.sprite.x + 24;
        const standingOn = Math.abs(pBody.bottom - (mp.sprite.y - 5)) < 6;
        if (horizOverlap && standingOn) {
          this.player.x += dx;
          this.player.y += dy;
        }
      }
    }

    // Read combined keyboard + mobile input
    const jumpJustPressed =
      Phaser.Input.Keyboard.JustDown(this.keySpace) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up) ||
      Phaser.Input.Keyboard.JustDown(this.keyW) ||
      (this.mobileState.jump && !this.prevMobileJump);
    const jumpHeld =
      this.keySpace.isDown ||
      this.cursors.up.isDown ||
      this.keyW.isDown ||
      this.mobileState.jump;
    const jumpJustReleased =
      Phaser.Input.Keyboard.JustUp(this.keySpace) ||
      Phaser.Input.Keyboard.JustUp(this.cursors.up) ||
      Phaser.Input.Keyboard.JustUp(this.keyW) ||
      (!this.mobileState.jump && this.prevMobileJump);
    this.prevMobileJump = this.mobileState.jump;

    const onGroundW1 = pBody.blocked.down || pBody.touching.down;
    const dashJustPressedW1 =
      Phaser.Input.Keyboard.JustDown(this.keyX) ||
      Phaser.Input.Keyboard.JustDown(this.keyK) ||
      (!onGroundW1 && Phaser.Input.Keyboard.JustDown(this.keyShift));

    this.player.updateMovement(delta, time, {
      left: this.cursors.left.isDown || this.keyA.isDown || this.mobileState.left,
      right: this.cursors.right.isDown || this.keyD.isDown || this.mobileState.right,
      sprint: this.keyShift.isDown || this.mobileState.sprint,
      jumpHeld,
      jumpJustPressed,
      jumpJustReleased,
      dashJustPressed: dashJustPressedW1,
    });

    // Spike tile hazard check (index 9 = GID 10)
    if (!this.player.isDead && !this.stageCompleted) {
      const footTile = this.groundLayer.getTileAtWorldXY(pBody.center.x, pBody.bottom - 2);
      if (footTile && footTile.index === 9) {
        const hurt = this.player.takeDamage(time, footTile.getCenterX());
        if (hurt) {
          cameraShakeIfEnabled(this, 140, 0.01);
          this.emitHud();
          if (this.player.isDead) this.handlePlayerRespawn();
        }
      }

      // Chasm fall check
      if (this.player.y > WORLD_1_1_MAP.height * 16 + 30) {
        const hurt = this.player.takeDamage(time, this.player.x);
        if (hurt) {
          cameraShakeIfEnabled(this, 140, 0.01);
          this.emitHud();
        }
        if (this.player.isDead) {
          this.handlePlayerRespawn();
        } else {
          const save = saveManager.getSnapshot();
          const rx = save.checkpoint?.stageId === STAGE_ID ? save.checkpoint.x : this.spawnX;
          const ry = save.checkpoint?.stageId === STAGE_ID ? save.checkpoint.y : this.spawnY;
          this.player.setPosition(rx, ry);
          this.player.setVelocity(0, 0);
        }
      }
    }

    // Update enemy patrols
    for (const enemy of this.enemies) {
      enemy.updatePatrol(time);
    }

    // Check nearby interactables
    let closest: InteractableEntry | null = null;
    let bestDist = Infinity;
    for (const item of this.interactables) {
      const dist = Phaser.Math.Distance.Between(this.player.x, this.player.y, item.x, item.y);
      if (dist <= item.radius && dist < bestDist) {
        bestDist = dist;
        closest = item;
      }
    }
    this.activeInteractable = closest;
    const promptKey = closest ? closest.id : '';
    if (promptKey !== this.lastPromptKey) {
      this.lastPromptKey = promptKey;
      gameEvents.emit('interact:prompt', {
        visible: Boolean(closest),
        label: closest?.label ?? '',
        keyHint: closest?.keyHint ?? 'E',
      });
    }

    const interactPressed =
      Phaser.Input.Keyboard.JustDown(this.keyE) ||
      (this.mobileState.interact && !this.prevMobileInteract);
    this.prevMobileInteract = this.mobileState.interact;
    if (interactPressed && this.activeInteractable && !this.stageCompleted) {
      this.activeInteractable.onInteract();
    }

    // Throttled HUD updates to keep React ultra-smooth on 8GB RAM laptops
    this.hudEmitTimer += delta;
    if (this.hudEmitTimer >= 160) {
      this.hudEmitTimer = 0;
      this.emitHud();
    }

    // Adaptive stuck hint for W1 Origin Village (12s without forward progress)
    if (!this.stageCompleted && !dialogueManager.isActive()) {
      if (this.player.x > this.bestPlayerX + 64) {
        this.bestPlayerX = this.player.x;
        this.stuckTimerMs = 0;
        if (this.hintVisible) {
          this.hintVisible = false;
          gameEvents.emit('hint:show', { visible: false, text: '' });
        }
      } else {
        this.stuckTimerMs += delta;
        if (this.stuckTimerMs >= 12000 && !this.hintVisible) {
          this.hintVisible = true;
          gameEvents.emit('hint:show', {
            visible: true,
            text: 'Head right using D / →, jump with Space (or Air-Dash with X / mid-air Shift), talk to Guide Aria (E), and enter the eastern Digital Portal!',
          });
        }
      }
    }
  }

  private cleanup(): void {
    this.cleanups.forEach((fn) => fn());
    this.cleanups = [];
    gameEvents.emit('interact:prompt', { visible: false, label: '', keyHint: 'E' });
    gameEvents.emit('hint:show', { visible: false, text: '' });
  }
}
