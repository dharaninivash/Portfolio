import Phaser from 'phaser';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  ctx.fillStyle = color;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function addCanvasTexture(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement): void {
  if (scene.textures.exists(key)) return;
  scene.textures.addCanvas(key, canvas);
}

function addSheetFromCanvas(
  scene: Phaser.Scene,
  key: string,
  canvas: HTMLCanvasElement,
  frameWidth: number,
  frameHeight: number
): void {
  if (scene.textures.exists(key)) return;
  scene.textures.addSpriteSheet(key, canvas as unknown as HTMLImageElement, {
    frameWidth,
    frameHeight,
  });
}

/**
 * Generates cohesive 16-bit pixel-art sprites, tilesets, props, and parallax layers
 * directly onto offscreen canvases with crisp nearest-neighbor scaling.
 */
export function generateAllPixelAssets(scene: Phaser.Scene): void {
  buildHeroSheet(scene);
  buildGuideSheet(scene);
  buildEnemySheets(scene);
  buildOriginTileset(scene);
  buildCollectibleSheets(scene);
  buildEnvironmentProps(scene);
  buildParallaxBackgrounds(scene);
  buildParticles(scene);
}

function drawHeroFrame(
  ctx: CanvasRenderingContext2D,
  ox: number,
  opts: {
    bobY?: number;
    leanX?: number;
    leftLeg?: number;
    rightLeg?: number;
    leftArm?: number;
    rightArm?: number;
    scarfLift?: number;
    blink?: boolean;
    hurtFlash?: boolean;
    dead?: boolean;
    victory?: boolean;
    interact?: boolean;
    squash?: boolean;
  }
): void {
  const {
    bobY = 0,
    leanX = 0,
    leftLeg = 0,
    rightLeg = 0,
    leftArm = 0,
    rightArm = 0,
    scarfLift = 0,
    blink = false,
    hurtFlash = false,
    dead = false,
    victory = false,
    interact = false,
    squash = false,
  } = opts;

  const outline = hurtFlash ? '#ffffff' : '#0f172a';
  const skin = hurtFlash ? '#fde68a' : '#f5c6a5';
  const skinShadow = hurtFlash ? '#fef3c7' : '#d99a74';
  const hair = hurtFlash ? '#ffffff' : '#312018';
  const hairHi = hurtFlash ? '#ffffff' : '#573b2c';
  const jacket = hurtFlash ? '#ffffff' : '#0ea5e9';
  const jacketDark = hurtFlash ? '#e0f2fe' : '#0369a1';
  const jacketHi = hurtFlash ? '#ffffff' : '#7dd3fc';
  const scarf = hurtFlash ? '#fde047' : '#f59e0b';
  const scarfDark = hurtFlash ? '#facc15' : '#b45309';
  const pants = hurtFlash ? '#e2e8f0' : '#1e293b';
  const pantsHi = hurtFlash ? '#f8fafc' : '#334155';
  const shoe = hurtFlash ? '#ffffff' : '#e11d48';
  const shoeSole = '#f8fafc';
  const pack = hurtFlash ? '#cbd5e1' : '#374151';
  const packDark = '#1f2937';
  const led = '#22d3ee';

  if (dead) {
    // Grounded fainted pose
    const y = 24;
    px(ctx, ox + 5, y, 22, 6, outline);
    px(ctx, ox + 6, y + 1, 7, 4, skin);
    px(ctx, ox + 6, y, 5, 3, hair);
    px(ctx, ox + 13, y + 1, 8, 4, jacket);
    px(ctx, ox + 21, y + 1, 5, 4, pants);
    px(ctx, ox + 11, y - 1, 4, 2, scarf);
    px(ctx, ox + 9, y + 2, 2, 1, outline);
    return;
  }

  const sy = squash ? 2 : 0;
  const cx = ox + 10 + leanX;
  const topY = 4 + bobY + sy;

  // Flowing amber scarf tail behind backpack
  px(ctx, cx - 5, topY + 12 + scarfLift, 5, 3, outline);
  px(ctx, cx - 4, topY + 13 + scarfLift, 4, 2, scarf);
  px(ctx, cx - 7, topY + 13 + Math.round(scarfLift * 1.4), 4, 3, outline);
  px(ctx, cx - 6, topY + 14 + Math.round(scarfLift * 1.4), 3, 2, scarfDark);

  // Tech backpack with glowing cyan chip LED
  px(ctx, cx - 3, topY + 11, 5, 9, outline);
  px(ctx, cx - 2, topY + 12, 3, 7, pack);
  px(ctx, cx - 2, topY + 17, 3, 2, packDark);
  px(ctx, cx - 2, topY + 13, 2, 2, led);

  // Back leg
  const lyBack = topY + 20 - (squash ? 2 : 0);
  px(ctx, cx + 1 + leftLeg, lyBack, 4, 6, outline);
  px(ctx, cx + 2 + leftLeg, lyBack, 2, 4, pants);
  px(ctx, cx + 1 + leftLeg, lyBack + 4, 5, 3, outline);
  px(ctx, cx + 2 + leftLeg, lyBack + 5, 3, 1, shoe);
  px(ctx, cx + 2 + leftLeg, lyBack + 6, 3, 1, shoeSole);

  // Front leg
  px(ctx, cx + 6 + rightLeg, lyBack, 4, 6, outline);
  px(ctx, cx + 7 + rightLeg, lyBack, 2, 4, pantsHi);
  px(ctx, cx + 6 + rightLeg, lyBack + 4, 5, 3, outline);
  px(ctx, cx + 7 + rightLeg, lyBack + 5, 3, 1, shoe);
  px(ctx, cx + 7 + rightLeg, lyBack + 6, 3, 1, shoeSole);

  // Back arm
  if (victory) {
    px(ctx, cx + 10, topY + 5, 4, 8, outline);
    px(ctx, cx + 11, topY + 6, 2, 6, jacketHi);
    px(ctx, cx + 11, topY + 4, 3, 3, skin);
  } else if (interact) {
    px(ctx, cx + 10, topY + 11, 6, 4, outline);
    px(ctx, cx + 11, topY + 12, 4, 2, jacketHi);
    // Mini glowing tablet in hand
    px(ctx, cx + 15, topY + 9, 4, 5, outline);
    px(ctx, cx + 16, topY + 10, 2, 3, '#38bdf8');
  } else {
    px(ctx, cx + 9 + rightArm, topY + 12, 4, 7, outline);
    px(ctx, cx + 10 + rightArm, topY + 13, 2, 4, jacketHi);
    px(ctx, cx + 10 + rightArm, topY + 17, 2, 2, skin);
  }

  // Torso (teal hoodie/jacket)
  px(ctx, cx + 1, topY + 11, 10, 10 - (squash ? 1 : 0), outline);
  px(ctx, cx + 2, topY + 12, 8, 8 - (squash ? 1 : 0), jacket);
  px(ctx, cx + 2, topY + 12, 2, 7 - (squash ? 1 : 0), jacketDark);
  px(ctx, cx + 7, topY + 12, 3, 2, jacketHi);
  // Subtle cream tee stripe / zipper line
  px(ctx, cx + 6, topY + 13, 1, 6 - (squash ? 1 : 0), '#e0f2fe');

  // Front arm (swinging opposite side)
  if (!victory && !interact) {
    px(ctx, cx + leftArm, topY + 12, 4, 7, outline);
    px(ctx, cx + 1 + leftArm, topY + 13, 2, 4, jacketDark);
    px(ctx, cx + 1 + leftArm, topY + 17, 2, 2, skinShadow);
  }

  // Scarf collar
  px(ctx, cx + 1, topY + 10, 10, 3, outline);
  px(ctx, cx + 2, topY + 11, 8, 2, scarf);
  px(ctx, cx + 4, topY + 11, 3, 1, '#fde047');

  // Head
  px(ctx, cx + 1, topY + 1, 10, 10, outline);
  px(ctx, cx + 2, topY + 2, 8, 8, skin);
  px(ctx, cx + 2, topY + 7, 3, 3, skinShadow);

  // Expressive hair with dynamic front tuft
  px(ctx, cx + 0, topY + 0, 12, 4, outline);
  px(ctx, cx + 1, topY + 1, 10, 3, hair);
  px(ctx, cx + 1, topY + 3, 3, 4, hair);
  px(ctx, cx + 3, topY + 0, 5, 2, hairHi);
  px(ctx, cx + 10, topY + 1, 3, 2, outline);
  px(ctx, cx + 10, topY + 1, 2, 1, hairHi);

  // Eyes (facing right)
  if (blink) {
    px(ctx, cx + 6, topY + 6, 2, 1, outline);
    px(ctx, cx + 9, topY + 6, 1, 1, outline);
  } else {
    px(ctx, cx + 6, topY + 5, 2, 3, outline);
    px(ctx, cx + 6, topY + 5, 1, 1, '#ffffff');
    px(ctx, cx + 9, topY + 5, 1, 3, outline);
  }
  // Smile / cheek warmth
  if (victory) {
    px(ctx, cx + 7, topY + 9, 2, 1, '#9a3412');
  } else {
    px(ctx, cx + 5, topY + 7, 1, 1, '#f0a695');
  }
}

function buildHeroSheet(scene: Phaser.Scene): void {
  const frames = 31;
  const fw = 32;
  const fh = 32;
  const [c, ctx] = makeCanvas(frames * fw, fh);

  // 0-3: idle
  drawHeroFrame(ctx, 0 * fw, { bobY: 0, scarfLift: 0 });
  drawHeroFrame(ctx, 1 * fw, { bobY: 1, scarfLift: 0 });
  drawHeroFrame(ctx, 2 * fw, { bobY: 0, scarfLift: -1 });
  drawHeroFrame(ctx, 3 * fw, { bobY: 0, scarfLift: 0, blink: true });

  // 4-9: walk
  const walkLegs = [-2, -1, 1, 2, 1, -1];
  for (let i = 0; i < 6; i++) {
    drawHeroFrame(ctx, (4 + i) * fw, {
      bobY: i % 3 === 1 ? -1 : 0,
      leftLeg: walkLegs[i],
      rightLeg: -walkLegs[i],
      leftArm: -walkLegs[i],
      rightArm: walkLegs[i],
      scarfLift: i % 2 === 0 ? -1 : 0,
    });
  }

  // 10-15: run
  const runLegs = [-4, -2, 2, 4, 2, -2];
  for (let i = 0; i < 6; i++) {
    drawHeroFrame(ctx, (10 + i) * fw, {
      bobY: i % 3 === 0 ? -1 : 0,
      leanX: 1,
      leftLeg: runLegs[i],
      rightLeg: -runLegs[i],
      leftArm: -Math.round(runLegs[i] * 0.7),
      rightArm: Math.round(runLegs[i] * 0.7),
      scarfLift: i % 2 === 0 ? -2 : -1,
    });
  }

  // 16-17: jump
  drawHeroFrame(ctx, 16 * fw, { bobY: -1, leftLeg: -2, rightLeg: 2, leftArm: -1, rightArm: -2, scarfLift: 2 });
  drawHeroFrame(ctx, 17 * fw, { bobY: -2, leftLeg: -1, rightLeg: 1, scarfLift: 1 });

  // 18-19: fall
  drawHeroFrame(ctx, 18 * fw, { bobY: 0, leftLeg: -1, rightLeg: 1, leftArm: -1, rightArm: 1, scarfLift: -3 });
  drawHeroFrame(ctx, 19 * fw, { bobY: 1, leftLeg: 0, rightLeg: 2, scarfLift: -4 });

  // 20-21: land squash
  drawHeroFrame(ctx, 20 * fw, { squash: true, leftLeg: -1, rightLeg: 1, scarfLift: 1 });
  drawHeroFrame(ctx, 21 * fw, { bobY: 1, scarfLift: 0 });

  // 22-23: hurt
  drawHeroFrame(ctx, 22 * fw, { leanX: -2, leftArm: -2, rightArm: 2, scarfLift: -2 });
  drawHeroFrame(ctx, 23 * fw, { leanX: -2, leftArm: -2, rightArm: 2, hurtFlash: true });

  // 24-26: death
  drawHeroFrame(ctx, 24 * fw, { leanX: -2, bobY: 1, hurtFlash: true });
  drawHeroFrame(ctx, 25 * fw, { leanX: -3, bobY: 3, scarfLift: -3 });
  drawHeroFrame(ctx, 26 * fw, { dead: true });

  // 27-28: victory
  drawHeroFrame(ctx, 27 * fw, { victory: true, bobY: 0 });
  drawHeroFrame(ctx, 28 * fw, { victory: true, bobY: -2, scarfLift: -1 });

  // 29-30: interact
  drawHeroFrame(ctx, 29 * fw, { interact: true, bobY: 0 });
  drawHeroFrame(ctx, 30 * fw, { interact: true, bobY: 1 });

  addSheetFromCanvas(scene, 'hero', c, fw, fh);
}

function buildGuideSheet(scene: Phaser.Scene): void {
  const [c, ctx] = makeCanvas(4 * 32, 32);
  for (let i = 0; i < 4; i++) {
    const ox = i * 32;
    const bob = i === 1 || i === 3 ? 1 : 0;
    const glow = i % 2 === 0 ? '#fde047' : '#f59e0b';

    // Staff on right
    px(ctx, ox + 22, 7 + bob, 3, 23, '#0f172a');
    px(ctx, ox + 23, 8 + bob, 1, 21, '#78350f');
    px(ctx, ox + 21, 5 + bob, 5, 5, '#0f172a');
    px(ctx, ox + 22, 6 + bob, 3, 3, glow);

    // Emerald sage cloak & gold trim
    px(ctx, ox + 9, 13 + bob, 12, 16 - bob, '#0f172a');
    px(ctx, ox + 10, 14 + bob, 10, 14 - bob, '#15803d');
    px(ctx, ox + 11, 14 + bob, 3, 13 - bob, '#166534');
    px(ctx, ox + 14, 15 + bob, 2, 12 - bob, '#eab308');
    px(ctx, ox + 10, 26, 10, 2, '#facc15');

    // Head + silver-teal braid + hood
    px(ctx, ox + 9, 4 + bob, 12, 10, '#0f172a');
    px(ctx, ox + 10, 5 + bob, 10, 8, '#14532d');
    px(ctx, ox + 11, 6 + bob, 8, 7, '#f1c2a0');
    px(ctx, ox + 11, 5 + bob, 8, 3, '#cbd5e1');
    // Friendly eyes & glasses
    px(ctx, ox + 13, 9 + bob, 2, 2, '#0f172a');
    px(ctx, ox + 17, 9 + bob, 2, 2, '#0f172a');
    px(ctx, ox + 15, 9 + bob, 2, 1, '#94a3b8');
  }
  addSheetFromCanvas(scene, 'npc-guide', c, 32, 32);
}

function buildEnemySheets(scene: Phaser.Scene): void {
  // Glitch Blob (ground patrol enemy)
  const [sc, sctx] = makeCanvas(6 * 24, 24);
  for (let i = 0; i < 6; i++) {
    const ox = i * 24;
    const isSquashed = i >= 4;
    if (isSquashed) {
      px(sctx, ox + 2, 17, 20, 6, '#0f172a');
      px(sctx, ox + 3, 18, 18, 4, '#9333ea');
      px(sctx, ox + 5, 19, 14, 2, '#d8b4fe');
      continue;
    }
    const sq = i % 2 === 1 ? 2 : 0;
    const w = 16 + sq;
    const h = 13 - sq;
    const x = ox + Math.floor((24 - w) / 2);
    const y = 23 - h;

    px(sctx, x - 1, y - 1, w + 2, h + 2, '#0f172a');
    px(sctx, x, y, w, h, '#7e22ce');
    px(sctx, x + 2, y + 1, w - 4, 4, '#c084fc');
    px(sctx, x + 1, y + h - 3, w - 2, 3, '#581c87');
    // Glitch pixel flecks
    if (i === 1 || i === 3) {
      px(sctx, x - 2, y + 3, 2, 2, '#f43f5e');
      px(sctx, x + w, y + 5, 2, 2, '#22d3ee');
    }
    // Glowing amber eyes
    px(sctx, x + 4, y + 5, 3, 3, '#0f172a');
    px(sctx, x + 5, y + 6, 2, 2, '#fde047');
    px(sctx, x + w - 7, y + 5, 3, 3, '#0f172a');
    px(sctx, x + w - 6, y + 6, 2, 2, '#fde047');
  }
  addSheetFromCanvas(scene, 'enemy-slime', sc, 24, 24);

  // Packet Wasp (flying data-bug)
  const [bc, bctx] = makeCanvas(4 * 24, 24);
  for (let i = 0; i < 4; i++) {
    const ox = i * 24;
    const wingY = i % 2 === 0 ? 4 : 8;
    // Translucent cyan wings
    px(bctx, ox + 8, wingY, 8, 5, '#67e8f9');
    px(bctx, ox + 9, wingY + 1, 6, 3, '#cffafe');
    // Body
    px(bctx, ox + 5, 10, 14, 8, '#0f172a');
    px(bctx, ox + 6, 11, 12, 6, '#e11d48');
    px(bctx, ox + 9, 11, 2, 6, '#fbbf24');
    px(bctx, ox + 13, 11, 2, 6, '#fbbf24');
    // Eye & stinger
    px(bctx, ox + 6, 12, 3, 3, '#fef08a');
    px(bctx, ox + 19, 13, 3, 2, '#cbd5e1');
  }
  addSheetFromCanvas(scene, 'enemy-bee', bc, 24, 24);
}

function buildOriginTileset(scene: Phaser.Scene): void {
  const count = 16;
  const ts = 16;
  const [c, ctx] = makeCanvas(count * ts, ts);

  const tx = (index1: number) => (index1 - 1) * ts;

  const drawDirtBase = (x: number) => {
    px(ctx, x, 0, 16, 16, '#7c4a2b');
    px(ctx, x + 2, 3, 3, 2, '#63371e');
    px(ctx, x + 9, 6, 4, 2, '#63371e');
    px(ctx, x + 4, 11, 3, 2, '#63371e');
    px(ctx, x + 11, 12, 2, 2, '#9a5f38');
    px(ctx, x + 6, 5, 2, 1, '#9a5f38');
    px(ctx, x + 1, 9, 2, 2, '#522c17');
    px(ctx, x + 13, 3, 2, 2, '#522c17');
  };

  // 1: Grass top
  {
    const x = tx(1);
    drawDirtBase(x);
    px(ctx, x, 0, 16, 4, '#22c55e');
    px(ctx, x, 0, 16, 2, '#4ade80');
    px(ctx, x + 1, 4, 3, 2, '#16a34a');
    px(ctx, x + 6, 4, 4, 2, '#16a34a');
    px(ctx, x + 12, 4, 3, 2, '#16a34a');
    px(ctx, x, 5, 16, 1, '#4d2b16');
  }

  // 2: Dirt fill
  drawDirtBase(tx(2));

  // 3: Stone brick
  {
    const x = tx(3);
    px(ctx, x, 0, 16, 16, '#475569');
    px(ctx, x, 0, 16, 1, '#94a3b8');
    px(ctx, x, 7, 16, 1, '#1e293b');
    px(ctx, x, 15, 16, 1, '#1e293b');
    px(ctx, x + 7, 0, 1, 8, '#1e293b');
    px(ctx, x + 3, 8, 1, 8, '#1e293b');
    px(ctx, x + 12, 8, 1, 8, '#1e293b');
    px(ctx, x + 1, 1, 5, 2, '#64748b');
    px(ctx, x + 9, 9, 3, 2, '#64748b');
    // Subtle moss speck
    px(ctx, x + 2, 0, 4, 2, '#22c55e');
  }

  // 4: Left grass edge
  {
    const x = tx(4);
    drawDirtBase(x);
    px(ctx, x, 0, 16, 4, '#22c55e');
    px(ctx, x, 0, 16, 2, '#4ade80');
    px(ctx, x, 0, 2, 16, '#14532d');
    px(ctx, x, 2, 1, 14, '#3b2112');
    px(ctx, x + 1, 4, 2, 3, '#16a34a');
  }

  // 5: Right grass edge
  {
    const x = tx(5);
    drawDirtBase(x);
    px(ctx, x, 0, 16, 4, '#22c55e');
    px(ctx, x, 0, 16, 2, '#4ade80');
    px(ctx, x + 14, 0, 2, 16, '#14532d');
    px(ctx, x + 15, 2, 1, 14, '#3b2112');
    px(ctx, x + 12, 4, 2, 3, '#16a34a');
  }

  // 6: One-way wooden bridge / platform
  {
    const x = tx(6);
    px(ctx, x, 1, 16, 6, '#451a03');
    px(ctx, x, 2, 16, 4, '#b45309');
    px(ctx, x, 2, 16, 1, '#f59e0b');
    px(ctx, x + 4, 2, 1, 4, '#78350f');
    px(ctx, x + 11, 2, 1, 4, '#78350f');
    px(ctx, x + 2, 4, 1, 1, '#cbd5e1');
    px(ctx, x + 13, 4, 1, 1, '#cbd5e1');
    px(ctx, x + 1, 0, 4, 2, '#22c55e');
    px(ctx, x + 10, 0, 5, 2, '#16a34a');
  }

  // 7: Cave rock
  {
    const x = tx(7);
    px(ctx, x, 0, 16, 16, '#1e293b');
    px(ctx, x + 1, 1, 6, 5, '#334155');
    px(ctx, x + 9, 2, 6, 5, '#2a374b');
    px(ctx, x + 2, 9, 7, 5, '#2a374b');
    px(ctx, x + 11, 10, 4, 4, '#334155');
    px(ctx, x + 1, 1, 4, 1, '#475569');
  }

  // 8: Mossy cave cap
  {
    const x = tx(8);
    px(ctx, x, 0, 16, 16, '#1e293b');
    px(ctx, x, 0, 16, 3, '#0f766e');
    px(ctx, x + 2, 3, 4, 2, '#14b8a6');
    px(ctx, x + 10, 3, 3, 2, '#14b8a6');
    px(ctx, x + 2, 8, 5, 5, '#334155');
    px(ctx, x + 9, 9, 5, 4, '#2a374b');
  }

  // 9: Breakable wooden crate
  {
    const x = tx(9);
    px(ctx, x, 0, 16, 16, '#451a03');
    px(ctx, x + 1, 1, 14, 14, '#b45309');
    px(ctx, x + 2, 2, 12, 12, '#d97706');
    // Outer frame
    px(ctx, x + 2, 2, 12, 2, '#92400e');
    px(ctx, x + 2, 12, 12, 2, '#92400e');
    px(ctx, x + 2, 2, 2, 12, '#92400e');
    px(ctx, x + 12, 2, 2, 12, '#92400e');
    // Diagonal brace
    for (let i = 0; i < 8; i++) {
      px(ctx, x + 4 + i, 4 + i, 2, 2, '#78350f');
    }
    // Highlight & corner nails
    px(ctx, x + 1, 1, 14, 1, '#fbbf24');
    px(ctx, x + 2, 2, 1, 1, '#fef08a');
    px(ctx, x + 13, 2, 1, 1, '#fef08a');
  }

  // 10: Spikes hazard
  {
    const x = tx(10);
    for (let s = 0; s < 3; s++) {
      const sx = x + s * 5 + 1;
      px(ctx, sx + 1, 7, 2, 9, '#475569');
      px(ctx, sx + 0, 11, 4, 5, '#64748b');
      px(ctx, sx + 1, 6, 1, 4, '#cbd5e1');
      px(ctx, sx + 1, 5, 1, 2, '#f8fafc');
    }
    px(ctx, x, 14, 16, 2, '#1e293b');
  }

  // 11: Shrine carved stone with glowing cyan circuit rune
  {
    const x = tx(11);
    px(ctx, x, 0, 16, 16, '#334155');
    px(ctx, x + 1, 1, 14, 14, '#475569');
    px(ctx, x + 3, 3, 10, 10, '#1e293b');
    px(ctx, x + 4, 7, 8, 2, '#06b6d4');
    px(ctx, x + 7, 4, 2, 8, '#06b6d4');
    px(ctx, x + 7, 7, 2, 2, '#a5f3fc');
  }

  // 12: Wooden plank rail
  {
    const x = tx(12);
    px(ctx, x, 4, 16, 5, '#451a03');
    px(ctx, x, 5, 16, 3, '#b45309');
    px(ctx, x, 5, 16, 1, '#f59e0b');
    px(ctx, x + 7, 5, 1, 3, '#451a03');
  }

  // 13: Subtle glowing secret rune stone
  {
    const x = tx(13);
    px(ctx, x, 0, 16, 16, '#1e293b');
    px(ctx, x + 1, 1, 6, 6, '#334155');
    px(ctx, x + 9, 2, 6, 5, '#334155');
    px(ctx, x + 2, 9, 12, 5, '#2a374b');
    px(ctx, x + 6, 6, 4, 1, '#38bdf8');
    px(ctx, x + 7, 5, 2, 3, '#22d3ee');
  }

  // 14: Grass + cliff overhang bottom
  {
    const x = tx(14);
    drawDirtBase(x);
    px(ctx, x, 13, 16, 3, '#3b2112');
    px(ctx, x + 2, 14, 2, 2, '#22130a');
    px(ctx, x + 10, 14, 3, 2, '#22130a');
  }

  // 15: Grass with tiny wildflowers
  {
    const x = tx(15);
    drawDirtBase(x);
    px(ctx, x, 0, 16, 4, '#22c55e');
    px(ctx, x, 0, 16, 2, '#4ade80');
    px(ctx, x + 3, 0, 2, 1, '#fef08a');
    px(ctx, x + 11, 0, 2, 1, '#fb7185');
    px(ctx, x, 5, 16, 1, '#4d2b16');
  }

  // 16: Stone pillar
  {
    const x = tx(16);
    px(ctx, x, 0, 16, 16, '#1e293b');
    px(ctx, x + 2, 0, 12, 16, '#64748b');
    px(ctx, x + 3, 0, 3, 16, '#94a3b8');
    px(ctx, x + 10, 0, 3, 16, '#475569');
    px(ctx, x + 2, 7, 12, 1, '#334155');
  }

  addCanvasTexture(scene, 'origin-tileset', c);
}

function buildCollectibleSheets(scene: Phaser.Scene): void {
  // Gold coin (6 frames spin)
  {
    const widths = [10, 8, 5, 3, 5, 8];
    const [c, ctx] = makeCanvas(6 * 16, 16);
    for (let i = 0; i < 6; i++) {
      const ox = i * 16;
      const w = widths[i];
      const x = ox + Math.floor((16 - w) / 2);
      px(ctx, x - 1, 2, w + 2, 12, '#78350f');
      px(ctx, x, 3, w, 10, '#f59e0b');
      if (w >= 5) {
        px(ctx, x + 1, 4, w - 2, 8, '#fde047');
        px(ctx, x + 1, 4, 1, 3, '#fef9c3');
      } else {
        px(ctx, x, 4, w, 8, '#fde047');
      }
    }
    addSheetFromCanvas(scene, 'coin-gold', c, 16, 16);
  }

  // Sapphire Knowledge Coin (6 frames)
  {
    const [c, ctx] = makeCanvas(6 * 16, 16);
    for (let i = 0; i < 6; i++) {
      const ox = i * 16;
      const pulse = i % 3 === 0 ? '#e0f2fe' : '#67e8f9';
      px(ctx, ox + 3, 2, 10, 12, '#0c4a6e');
      px(ctx, ox + 2, 4, 12, 8, '#0c4a6e');
      px(ctx, ox + 4, 3, 8, 10, '#0284c7');
      px(ctx, ox + 3, 5, 10, 6, '#0ea5e9');
      px(ctx, ox + 6, 4, 4, 8, '#38bdf8');
      px(ctx, ox + 7, 5, 2, 6, pulse);
      px(ctx, ox + 5, 7, 6, 2, pulse);
    }
    addSheetFromCanvas(scene, 'coin-knowledge', c, 16, 16);
  }

  // Power-up orbs
  const makeOrb = (key: string, core: string, hi: string, sym: string) => {
    const [c, ctx] = makeCanvas(4 * 16, 16);
    for (let i = 0; i < 4; i++) {
      const ox = i * 16;
      const r = i % 2 === 0 ? 0 : 1;
      px(ctx, ox + 3 - r, 3, 10 + r * 2, 10, '#0f172a');
      px(ctx, ox + 4, 4, 8, 8, core);
      px(ctx, ox + 5, 5, 6, 3, hi);
      px(ctx, ox + 7, 6, 2, 4, sym);
      px(ctx, ox + 6, 7, 4, 2, sym);
    }
    addSheetFromCanvas(scene, key, c, 16, 16);
  };

  makeOrb('powerup-heart', '#e11d48', '#fb7185', '#ffe4e6');
  makeOrb('powerup-speed', '#f59e0b', '#fde047', '#ffffff');
  makeOrb('powerup-shield', '#0284c7', '#38bdf8', '#e0f2fe');
  makeOrb('powerup-jump', '#10b981', '#6ee7b7', '#ffffff');

  // Secret badge (20x20, 4 frames)
  {
    const [c, ctx] = makeCanvas(4 * 20, 20);
    for (let i = 0; i < 4; i++) {
      const ox = i * 20;
      const hi = i % 2 === 0 ? '#fef08a' : '#e879f9';
      px(ctx, ox + 4, 4, 12, 12, '#1e1b4b');
      px(ctx, ox + 8, 2, 4, 16, '#1e1b4b');
      px(ctx, ox + 2, 8, 16, 4, '#1e1b4b');
      px(ctx, ox + 5, 5, 10, 10, '#eab308');
      px(ctx, ox + 9, 3, 2, 14, '#fde047');
      px(ctx, ox + 3, 9, 14, 2, '#fde047');
      px(ctx, ox + 7, 7, 6, 6, hi);
    }
    addSheetFromCanvas(scene, 'secret-badge', c, 20, 20);
  }
}

function buildEnvironmentProps(scene: Phaser.Scene): void {
  // Cozy Village Cottage (96x72)
  {
    const [c, ctx] = makeCanvas(96, 72);
    // Chimney
    px(ctx, 64, 6, 10, 20, '#334155');
    px(ctx, 63, 4, 12, 4, '#64748b');
    // Roof (terracotta stepped pixel pyramid)
    for (let row = 0; row < 26; row++) {
      const inset = Math.max(0, 26 - row * 1.6);
      const rw = 96 - inset * 2;
      px(ctx, inset, 12 + row, rw, 1, row % 4 === 0 ? '#9a3412' : '#c2410c');
      if (row < 3) px(ctx, inset, 12 + row, rw, 1, '#ea580c');
    }
    px(ctx, 2, 37, 92, 3, '#7c2d12');
    // Cream plaster walls & oak beams
    px(ctx, 10, 40, 76, 32, '#fef3c7');
    px(ctx, 10, 40, 4, 32, '#78350f');
    px(ctx, 82, 40, 4, 32, '#78350f');
    px(ctx, 10, 40, 76, 3, '#78350f');
    px(ctx, 10, 66, 76, 6, '#64748b');
    px(ctx, 10, 52, 76, 2, '#92400e');
    // Arched oak door
    px(ctx, 40, 48, 16, 24, '#451a03');
    px(ctx, 42, 50, 12, 22, '#92400e');
    px(ctx, 44, 52, 8, 18, '#b45309');
    px(ctx, 51, 61, 2, 2, '#fde047');
    // Warm glowing leaded windows
    const drawWin = (wx: number) => {
      px(ctx, wx, 49, 14, 12, '#451a03');
      px(ctx, wx + 2, 51, 10, 8, '#fde047');
      px(ctx, wx + 2, 51, 5, 4, '#fef9c3');
      px(ctx, wx + 6, 51, 2, 8, '#78350f');
      px(ctx, wx + 2, 54, 10, 2, '#78350f');
      // Flower box
      px(ctx, wx - 1, 61, 16, 3, '#78350f');
      px(ctx, wx + 1, 59, 4, 2, '#22c55e');
      px(ctx, wx + 6, 59, 3, 2, '#fb7185');
      px(ctx, wx + 11, 59, 3, 2, '#38bdf8');
    };
    drawWin(20);
    drawWin(62);
    addCanvasTexture(scene, 'prop-cottage', c);
  }

  // Oak tree (64x80)
  {
    const [c, ctx] = makeCanvas(64, 80);
    // Trunk
    px(ctx, 25, 40, 14, 40, '#451a03');
    px(ctx, 27, 42, 10, 38, '#78350f');
    px(ctx, 27, 44, 3, 36, '#92400e');
    px(ctx, 20, 74, 24, 6, '#451a03');
    px(ctx, 22, 75, 20, 5, '#78350f');
    // Layered canopy
    const blobs = [
      [32, 34, 24, '#14532d'],
      [18, 32, 16, '#14532d'],
      [46, 32, 16, '#14532d'],
      [32, 20, 18, '#166534'],
      [20, 27, 13, '#15803d'],
      [44, 27, 13, '#15803d'],
      [32, 17, 14, '#22c55e'],
      [26, 13, 9, '#4ade80'],
      [40, 18, 7, '#4ade80'],
    ] as const;
    blobs.forEach(([bx, by, br, col]) => {
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    });
    addCanvasTexture(scene, 'prop-tree-oak', c);
  }

  // Pine tree (48x72)
  {
    const [c, ctx] = makeCanvas(48, 72);
    px(ctx, 20, 52, 8, 20, '#451a03');
    px(ctx, 22, 52, 4, 20, '#78350f');
    const tiers = [
      [6, 18, 36, '#14532d'],
      [14, 16, 28, '#166534'],
      [24, 14, 20, '#15803d'],
      [36, 14, 10, '#22c55e'],
    ] as const;
    for (let t = 0; t < tiers.length; t++) {
      const [topY, h, baseW, col] = [52 - t * 13, 18, 44 - t * 9, tiers[t][3]];
      for (let r = 0; r < h; r++) {
        const w = Math.max(4, Math.round((baseW * (h - r)) / h));
        px(ctx, 24 - w / 2, topY - r, w, 1, r > h - 4 ? '#4ade80' : col);
      }
    }
    addCanvasTexture(scene, 'prop-tree-pine', c);
  }

  // Forgotten CRT Computer Pedestal (48x40, 4 animated frames)
  {
    const [c, ctx] = makeCanvas(4 * 48, 40);
    for (let i = 0; i < 4; i++) {
      const ox = i * 48;
      // Stone altar
      px(ctx, ox + 6, 28, 36, 12, '#334155');
      px(ctx, ox + 8, 26, 32, 4, '#64748b');
      px(ctx, ox + 12, 32, 24, 2, i % 2 === 0 ? '#06b6d4' : '#38bdf8');
      // Monitor casing
      px(ctx, ox + 11, 5, 26, 21, '#0f172a');
      px(ctx, ox + 13, 7, 22, 17, '#cbd5e1');
      px(ctx, ox + 13, 7, 22, 2, '#f8fafc');
      // Glowing CRT screen
      px(ctx, ox + 15, 9, 18, 13, '#082f49');
      px(ctx, ox + 16, 10, 16, 11, '#0284c7');
      // Animated terminal code bars
      px(ctx, ox + 18, 12, 8 + (i % 2) * 3, 1, '#a5f3fc');
      px(ctx, ox + 18, 15, 11 - (i % 2) * 2, 1, '#fde047');
      px(ctx, ox + 18, 18, 6 + i, 1, '#67e8f9');
      if (i % 2 === 0) px(ctx, ox + 29, 18, 2, 2, '#ffffff');
      // Tiny power LED & floppy drive
      px(ctx, ox + 32, 22, 2, 1, '#22c55e');
      px(ctx, ox + 16, 22, 8, 1, '#475569');
    }
    addSheetFromCanvas(scene, 'prop-computer', c, 48, 40);
  }

  // Checkpoint pedestal (24x40, 4 frames: 0=off, 1..3=active)
  {
    const [c, ctx] = makeCanvas(4 * 24, 40);
    for (let i = 0; i < 4; i++) {
      const ox = i * 24;
      const active = i > 0;
      const floatY = active ? (i === 2 ? -2 : 0) : 2;
      px(ctx, ox + 5, 24, 14, 16, '#1e293b');
      px(ctx, ox + 7, 22, 10, 18, '#64748b');
      px(ctx, ox + 8, 24, 8, 2, active ? '#22d3ee' : '#475569');
      // Crystal diamond
      px(ctx, ox + 8, 9 + floatY, 8, 11, '#0f172a');
      px(ctx, ox + 9, 10 + floatY, 6, 9, active ? '#06b6d4' : '#64748b');
      px(ctx, ox + 11, 11 + floatY, 2, 7, active ? '#cffafe' : '#94a3b8');
      if (active) {
        px(ctx, ox + 6, 12 + floatY, 1, 2, '#67e8f9');
        px(ctx, ox + 17, 14 + floatY, 1, 2, '#fde047');
      }
    }
    addSheetFromCanvas(scene, 'prop-checkpoint', c, 24, 40);
  }

  // Digital Portal archway (48x64, 6 frames swirling vortex)
  {
    const [c, ctx] = makeCanvas(6 * 48, 64);
    for (let i = 0; i < 6; i++) {
      const ox = i * 48;
      // Stone arch
      px(ctx, ox + 4, 8, 40, 56, '#1e293b');
      px(ctx, ox + 6, 10, 36, 54, '#475569');
      px(ctx, ox + 2, 58, 44, 6, '#334155');
      // Inner portal cutout
      px(ctx, ox + 11, 16, 26, 44, '#0c1938');
      // Concentric glowing swirling vortex
      const rings = ['#1d4ed8', '#0284c7', '#06b6d4', '#a5f3fc', '#fde047'];
      rings.forEach((col, r) => {
        const wobble = Math.round(Math.sin(i * 1.1 + r * 0.9) * 2);
        const rx = ox + 24 + wobble;
        const ry = 38 + Math.round(Math.cos(i * 0.9 + r) * 1.5);
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.ellipse(rx, ry, Math.max(2, 12 - r * 2.1), Math.max(4, 20 - r * 3.4), 0, 0, Math.PI * 2);
        ctx.fill();
      });
      // Glowing arch runes
      const runeCol = i % 2 === 0 ? '#38bdf8' : '#fde047';
      px(ctx, ox + 8, 22, 2, 4, runeCol);
      px(ctx, ox + 38, 22, 2, 4, runeCol);
      px(ctx, ox + 22, 11, 4, 2, runeCol);
      px(ctx, ox + 8, 40, 2, 4, runeCol);
      px(ctx, ox + 38, 40, 2, 4, runeCol);
    }
    addSheetFromCanvas(scene, 'prop-portal', c, 48, 64);
  }

  // Signpost, lantern, bush, flowers, fence, moving platform
  {
    const [c, ctx] = makeCanvas(24, 24);
    px(ctx, 10, 12, 4, 12, '#451a03');
    px(ctx, 11, 12, 2, 12, '#78350f');
    px(ctx, 3, 4, 18, 10, '#451a03');
    px(ctx, 4, 5, 16, 8, '#b45309');
    px(ctx, 5, 6, 14, 1, '#f59e0b');
    px(ctx, 6, 8, 12, 1, '#fde68a');
    px(ctx, 6, 10, 9, 1, '#fde68a');
    addCanvasTexture(scene, 'prop-sign', c);
  }
  {
    const [c, ctx] = makeCanvas(2 * 16, 32);
    for (let i = 0; i < 2; i++) {
      const ox = i * 16;
      px(ctx, ox + 7, 10, 2, 22, '#334155');
      px(ctx, ox + 5, 30, 6, 2, '#1e293b');
      px(ctx, ox + 5, 4, 6, 8, '#0f172a');
      px(ctx, ox + 6, 5, 4, 6, i === 0 ? '#fde047' : '#fbbf24');
    }
    addSheetFromCanvas(scene, 'prop-lantern', c, 16, 32);
  }
  {
    const [c, ctx] = makeCanvas(32, 16);
    ctx.fillStyle = '#14532d';
    ctx.beginPath();
    ctx.arc(9, 11, 6, 0, Math.PI * 2);
    ctx.arc(16, 8, 7, 0, Math.PI * 2);
    ctx.arc(23, 11, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(10, 10, 4, 0, Math.PI * 2);
    ctx.arc(16, 7, 5, 0, Math.PI * 2);
    ctx.arc(22, 10, 4, 0, Math.PI * 2);
    ctx.fill();
    px(ctx, 11, 9, 2, 2, '#fb7185');
    px(ctx, 19, 8, 2, 2, '#fef08a');
    addCanvasTexture(scene, 'prop-bush', c);
  }
  {
    const [c, ctx] = makeCanvas(32, 16);
    px(ctx, 2, 6, 4, 10, '#78350f');
    px(ctx, 14, 6, 4, 10, '#78350f');
    px(ctx, 26, 6, 4, 10, '#78350f');
    px(ctx, 0, 8, 32, 2, '#b45309');
    px(ctx, 0, 12, 32, 2, '#92400e');
    addCanvasTexture(scene, 'prop-fence', c);
  }
  {
    const [c, ctx] = makeCanvas(48, 14);
    px(ctx, 0, 0, 48, 10, '#1e293b');
    px(ctx, 1, 1, 46, 8, '#b45309');
    px(ctx, 1, 1, 46, 2, '#fbbf24');
    px(ctx, 4, 4, 4, 2, '#94a3b8');
    px(ctx, 40, 4, 4, 2, '#94a3b8');
    // Cyan rune thrusters beneath platform
    px(ctx, 8, 10, 6, 3, '#06b6d4');
    px(ctx, 21, 10, 6, 3, '#38bdf8');
    px(ctx, 34, 10, 6, 3, '#06b6d4');
    addCanvasTexture(scene, 'moving-platform', c);
  }
}

function buildParallaxBackgrounds(scene: Phaser.Scene): void {
  const W = 640;
  const H = 360;

  // Sky gradient + sunlit glow + pixel dither bands
  {
    const [c, ctx] = makeCanvas(W, H);
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, '#1d4ed8');
    grad.addColorStop(0.32, '#3b82f6');
    grad.addColorStop(0.65, '#7dd3fc');
    grad.addColorStop(1, '#fef3c7');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);
    // Warm morning sun + soft concentric halo
    ctx.fillStyle = 'rgba(254, 240, 138, 0.2)';
    ctx.beginPath();
    ctx.arc(510, 82, 58, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(254, 240, 138, 0.42)';
    ctx.beginPath();
    ctx.arc(510, 82, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(510, 82, 22, 0, Math.PI * 2);
    ctx.fill();
    addCanvasTexture(scene, 'bg-sky', c);
  }

  // Fluffy pixel clouds (tileable horizontally)
  {
    const [c, ctx] = makeCanvas(W, 180);
    const drawCloud = (cx: number, cy: number, s: number) => {
      px(ctx, cx, cy, 42 * s, 10 * s, 'rgba(241, 245, 249, 0.92)');
      px(ctx, cx + 8 * s, cy - 8 * s, 26 * s, 10 * s, 'rgba(255, 255, 255, 0.96)');
      px(ctx, cx + 14 * s, cy - 13 * s, 14 * s, 8 * s, '#ffffff');
      px(ctx, cx + 2 * s, cy + 7 * s, 38 * s, 4 * s, 'rgba(186, 230, 253, 0.72)');
    };
    drawCloud(40, 44, 1.3);
    drawCloud(210, 72, 1.0);
    drawCloud(360, 38, 1.4);
    drawCloud(530, 68, 1.1);
    addCanvasTexture(scene, 'bg-clouds', c);
  }

  // Distant alpine mountains (tileable)
  {
    const [c, ctx] = makeCanvas(W, H);
    ctx.fillStyle = '#60a5fa';
    ctx.beginPath();
    ctx.moveTo(0, H);
    const peaks = [
      [0, 235],
      [75, 165],
      [150, 215],
      [235, 130],
      [325, 200],
      [410, 145],
      [500, 205],
      [575, 155],
      [640, 235],
    ];
    peaks.forEach(([x, y]) => ctx.lineTo(x, y));
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    // Snow caps
    ctx.fillStyle = '#e0f2fe';
    [
      [235, 130, 32],
      [410, 145, 26],
      [75, 165, 22],
      [575, 155, 22],
    ].forEach(([pxX, py, spread]) => {
      ctx.beginPath();
      ctx.moveTo(pxX, py);
      ctx.lineTo(pxX - spread, py + spread * 0.9);
      ctx.lineTo(pxX - spread * 0.3, py + spread * 0.65);
      ctx.lineTo(pxX + spread * 0.25, py + spread * 0.85);
      ctx.lineTo(pxX + spread, py + spread * 0.9);
      ctx.closePath();
      ctx.fill();
    });
    addCanvasTexture(scene, 'bg-mountains', c);
  }

  // Mid rolling emerald hills
  {
    const [c, ctx] = makeCanvas(W, H);
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) {
      const y = 248 + Math.sin((x / W) * Math.PI * 4) * 26 + Math.cos((x / W) * Math.PI * 6) * 10;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) {
      const y = 264 + Math.sin(((x + 120) / W) * Math.PI * 4) * 20;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.closePath();
    ctx.fill();
    addCanvasTexture(scene, 'bg-hills', c);
  }

  // Foreground distant forest silhouettes
  {
    const [c, ctx] = makeCanvas(W, H);
    ctx.fillStyle = '#14532d';
    ctx.fillRect(0, 316, W, 44);
    for (let x = 0; x < W; x += 18) {
      const r = 10 + ((x * 7) % 10);
      ctx.beginPath();
      ctx.arc(x + 8, 314 - (r % 6), r, 0, Math.PI * 2);
      ctx.fill();
    }
    addCanvasTexture(scene, 'bg-trees', c);
  }
}

function buildParticles(scene: Phaser.Scene): void {
  const [c, ctx] = makeCanvas(6, 6);
  px(ctx, 1, 1, 4, 4, '#ffffff');
  px(ctx, 2, 0, 2, 6, '#ffffff');
  px(ctx, 0, 2, 6, 2, '#ffffff');
  addCanvasTexture(scene, 'particle-spark', c);
}
