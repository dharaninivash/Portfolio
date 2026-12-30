import Phaser from 'phaser';

export function registerGameAnimations(scene: Phaser.Scene): void {
  const create = (
    key: string,
    texture: string,
    start: number,
    end: number,
    frameRate: number,
    repeat = -1
  ) => {
    if (scene.anims.exists(key)) return;
    scene.anims.create({
      key,
      frames: scene.anims.generateFrameNumbers(texture, { start, end }),
      frameRate,
      repeat,
    });
  };

  // Protagonist animations
  create('hero-idle', 'hero', 0, 3, 5, -1);
  create('hero-walk', 'hero', 4, 9, 10, -1);
  create('hero-run', 'hero', 10, 15, 14, -1);
  create('hero-jump', 'hero', 16, 17, 6, 0);
  create('hero-fall', 'hero', 18, 19, 6, -1);
  create('hero-land', 'hero', 20, 21, 10, 0);
  create('hero-hurt', 'hero', 22, 23, 12, -1);
  create('hero-death', 'hero', 24, 26, 7, 0);
  create('hero-victory', 'hero', 27, 28, 6, -1);
  create('hero-interact', 'hero', 29, 30, 6, 0);

  // NPCs
  create('guide-idle', 'npc-guide', 0, 3, 4, -1);

  // Enemies
  create('slime-move', 'enemy-slime', 0, 3, 7, -1);
  create('slime-dead', 'enemy-slime', 4, 5, 8, 0);
  create('bee-fly', 'enemy-bee', 0, 3, 12, -1);

  // Collectibles & power-ups
  create('coin-gold-spin', 'coin-gold', 0, 5, 10, -1);
  create('coin-knowledge-spin', 'coin-knowledge', 0, 5, 8, -1);
  create('powerup-speed-spin', 'powerup-speed', 0, 3, 7, -1);
  create('powerup-shield-spin', 'powerup-shield', 0, 3, 6, -1);
  create('powerup-jump-spin', 'powerup-jump', 0, 3, 7, -1);
  create('powerup-heart-spin', 'powerup-heart', 0, 3, 5, -1);
  create('secret-badge-spin', 'secret-badge', 0, 3, 6, -1);

  // Props
  create('computer-glow', 'prop-computer', 0, 3, 5, -1);
  create('lantern-flicker', 'prop-lantern', 0, 1, 4, -1);
  create('checkpoint-active', 'prop-checkpoint', 1, 3, 6, -1);
  create('portal-swirl', 'prop-portal', 0, 5, 10, -1);
  create('terminal-node-pulse', 'prop-terminal-node', 0, 1, 4, -1);
  create('cert-frame-glow', 'prop-cert-frame', 0, 1, 3, -1);
  create('digital-core-spin', 'prop-digital-core', 0, 3, 6, -1);

  // Themed NPCs across Worlds 2–7
  create('professor-idle', 'npc-professor', 0, 3, 4, -1);
  create('vitalis-idle', 'npc-vitalis', 0, 3, 4, -1);
  create('kora-idle', 'npc-kora', 0, 3, 4, -1);
  create('iris-idle', 'npc-iris', 0, 3, 4, -1);
  create('mentor-idle', 'npc-mentor', 0, 3, 4, -1);
  create('guardian-idle', 'npc-guardian', 0, 3, 4, -1);
  create('final-idle', 'npc-final', 0, 3, 4, -1);

  // Final Boss: The Null Titan
  create('boss-idle', 'boss-entropy', 0, 1, 4, -1);
  create('boss-charge', 'boss-entropy', 2, 2, 6, 0);
  create('boss-slam', 'boss-entropy', 3, 3, 6, 0);
  create('boss-vuln', 'boss-entropy', 4, 4, 6, 0);
  create('boss-hurt', 'boss-entropy', 5, 5, 8, 0);
  create('boss-orb-pulse', 'boss-orb', 0, 1, 8, -1);

  // Content-themed animated props & obstacles
  create('treadmill-roll', 'prop-treadmill', 0, 3, 10, -1);
  create('lava-bubble', 'hazard-lava', 0, 3, 6, -1);
  create('webcam-blink', 'decor-webcam', 0, 1, 2, -1);
  create('coffee-steam', 'decor-coffee', 0, 1, 3, -1);
  create('arcade-glow', 'decor-arcade', 0, 1, 3, -1);
  create('vent-blow', 'spring-vent', 0, 1, 6, -1);
  create('subwoofer-pulse', 'spring-subwoofer', 0, 1, 4, -1);
}
