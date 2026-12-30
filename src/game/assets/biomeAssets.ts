import Phaser from 'phaser';

export type BiomeId = 'village' | 'kingdom' | 'lab' | 'city' | 'castle' | 'challenge' | 'final';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx];
}

function px(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string): void {
  ctx.fillStyle = col;
  ctx.fillRect(Math.floor(x), Math.floor(y), Math.floor(w), Math.floor(h));
}

function addCanvas(scene: Phaser.Scene, key: string, canvas: HTMLCanvasElement): void {
  if (!scene.textures.exists(key)) scene.textures.addCanvas(key, canvas);
}

function addSheet(
  scene: Phaser.Scene,
  key: string,
  canvas: HTMLCanvasElement,
  fw: number,
  fh: number
): void {
  if (!scene.textures.exists(key)) {
    scene.textures.addSpriteSheet(key, canvas as unknown as HTMLImageElement, {
      frameWidth: fw,
      frameHeight: fh,
    });
  }
}

interface TilesetPalette {
  topHi: string;
  top: string;
  topShade: string;
  body: string;
  bodyDark: string;
  bodySpec: string;
  brick: string;
  brickHi: string;
  plat: string;
  platHi: string;
  hazard: string;
  hazardHi: string;
  rune: string;
  runeHi: string;
  edge: string;
}

const BIOME_PALETTES: Record<Exclude<BiomeId, 'village'>, TilesetPalette> = {
  kingdom: {
    topHi: '#60a5fa',
    top: '#2563eb',
    topShade: '#1d4ed8',
    body: '#1e293b',
    bodyDark: '#0f172a',
    bodySpec: '#334155',
    brick: '#3b4f78',
    brickHi: '#93c5fd',
    plat: '#92400e',
    platHi: '#fbbf24',
    hazard: '#7e22ce',
    hazardHi: '#e879f9',
    rune: '#38bdf8',
    runeHi: '#fef08a',
    edge: '#1e3a8a',
  },
  lab: {
    topHi: '#67e8f9',
    top: '#0891b2',
    topShade: '#0e7490',
    body: '#1e293b',
    bodyDark: '#0b1220',
    bodySpec: '#334155',
    brick: '#2a3a4f',
    brickHi: '#38bdf8',
    plat: '#0f766e',
    platHi: '#34d399',
    hazard: '#e11d48',
    hazardHi: '#fda4af',
    rune: '#22d3ee',
    runeHi: '#a5f3fc',
    edge: '#155e75',
  },
  city: {
    topHi: '#fbbf24',
    top: '#d97706',
    topShade: '#92400e',
    body: '#1f2937',
    bodyDark: '#111827',
    bodySpec: '#374151',
    brick: '#334155',
    brickHi: '#94a3b8',
    plat: '#475569',
    platHi: '#e2e8f0',
    hazard: '#ea580c',
    hazardHi: '#fed7aa',
    rune: '#38bdf8',
    runeHi: '#fde047',
    edge: '#1e293b',
  },
  castle: {
    topHi: '#fde047',
    top: '#be123c',
    topShade: '#881337',
    body: '#2c1b2e',
    bodyDark: '#180f1a',
    bodySpec: '#4a2c4d',
    brick: '#47364c',
    brickHi: '#d4af37',
    plat: '#b45309',
    platHi: '#fde047',
    hazard: '#be123c',
    hazardHi: '#fb7185',
    rune: '#eab308',
    runeHi: '#fef9c3',
    edge: '#4c0519',
  },
  challenge: {
    topHi: '#fb7185',
    top: '#be123c',
    topShade: '#881337',
    body: '#171721',
    bodyDark: '#0b0b12',
    bodySpec: '#2d2d3f',
    brick: '#2e2b3b',
    brickHi: '#64748b',
    plat: '#52525b',
    platHi: '#f43f5e',
    hazard: '#f97316',
    hazardHi: '#fef08a',
    rune: '#f43f5e',
    runeHi: '#38bdf8',
    edge: '#4c0519',
  },
  final: {
    topHi: '#fef08a',
    top: '#7c3aed',
    topShade: '#5b21b6',
    body: '#1e1b4b',
    bodyDark: '#0f0d2b',
    bodySpec: '#312e81',
    brick: '#3730a3',
    brickHi: '#c4b5fd',
    plat: '#ca8a04',
    platHi: '#fef08a',
    hazard: '#f43f5e',
    hazardHi: '#fde047',
    rune: '#a78bfa',
    runeHi: '#fef08a',
    edge: '#312e81',
  },
};

function buildBiomeTileset(scene: Phaser.Scene, biome: Exclude<BiomeId, 'village'>): void {
  const p = BIOME_PALETTES[biome];
  const [c, ctx] = makeCanvas(16 * 16, 16);
  const tx = (i: number) => (i - 1) * 16;

  const drawBody = (x: number) => {
    px(ctx, x, 0, 16, 16, p.body);
    px(ctx, x + 2, 3, 4, 2, p.bodyDark);
    px(ctx, x + 10, 6, 4, 3, p.bodyDark);
    px(ctx, x + 4, 11, 3, 2, p.bodySpec);
    px(ctx, x + 12, 12, 2, 2, p.bodySpec);
  };

  // 1: Top cap
  {
    const x = tx(1);
    drawBody(x);
    px(ctx, x, 0, 16, 4, p.top);
    px(ctx, x, 0, 16, 2, p.topHi);
    px(ctx, x, 4, 16, 1, p.topShade);
  }
  // 2: Fill
  drawBody(tx(2));
  // 3: Brick / wall
  {
    const x = tx(3);
    px(ctx, x, 0, 16, 16, p.brick);
    px(ctx, x, 0, 16, 1, p.brickHi);
    px(ctx, x, 7, 16, 1, p.bodyDark);
    px(ctx, x, 15, 16, 1, p.bodyDark);
    px(ctx, x + 7, 0, 1, 8, p.bodyDark);
    px(ctx, x + 3, 8, 1, 8, p.bodyDark);
  }
  // 4: Left cap
  {
    const x = tx(4);
    drawBody(x);
    px(ctx, x, 0, 16, 4, p.top);
    px(ctx, x, 0, 16, 2, p.topHi);
    px(ctx, x, 0, 2, 16, p.edge);
  }
  // 5: Right cap
  {
    const x = tx(5);
    drawBody(x);
    px(ctx, x, 0, 16, 4, p.top);
    px(ctx, x, 0, 16, 2, p.topHi);
    px(ctx, x + 14, 0, 2, 16, p.edge);
  }
  // 6: One-way platform
  {
    const x = tx(6);
    px(ctx, x, 1, 16, 6, p.bodyDark);
    px(ctx, x, 2, 16, 4, p.plat);
    px(ctx, x, 2, 16, 1, p.platHi);
    px(ctx, x + 3, 4, 2, 1, p.runeHi);
    px(ctx, x + 11, 4, 2, 1, p.runeHi);
  }
  // 7 & 8: Deep wall & accented wall
  drawBody(tx(7));
  {
    const x = tx(8);
    drawBody(x);
    px(ctx, x, 0, 16, 3, p.rune);
  }
  // 9: Breakable data crate
  {
    const x = tx(9);
    px(ctx, x, 0, 16, 16, p.bodyDark);
    px(ctx, x + 1, 1, 14, 14, p.plat);
    px(ctx, x + 2, 2, 12, 12, p.platHi);
    px(ctx, x + 4, 4, 8, 8, p.bodyDark);
    px(ctx, x + 6, 6, 4, 4, p.rune);
  }
  // 10: Spikes / hazard
  {
    const x = tx(10);
    for (let s = 0; s < 3; s++) {
      const sx = x + s * 5 + 1;
      px(ctx, sx + 1, 6, 2, 10, p.hazard);
      px(ctx, sx, 11, 4, 5, p.hazard);
      px(ctx, sx + 1, 4, 2, 4, p.hazardHi);
    }
    px(ctx, x, 14, 16, 2, p.bodyDark);
  }
  // 11: Rune shrine stone
  {
    const x = tx(11);
    px(ctx, x, 0, 16, 16, p.brick);
    px(ctx, x + 2, 2, 12, 12, p.bodyDark);
    px(ctx, x + 4, 7, 8, 2, p.rune);
    px(ctx, x + 7, 4, 2, 8, p.rune);
    px(ctx, x + 7, 7, 2, 2, p.runeHi);
  }
  // 12: Rail
  {
    const x = tx(12);
    px(ctx, x, 5, 16, 3, p.plat);
    px(ctx, x, 5, 16, 1, p.platHi);
  }
  // 13: Secret rune wall
  {
    const x = tx(13);
    drawBody(x);
    px(ctx, x + 6, 6, 4, 2, p.rune);
    px(ctx, x + 7, 5, 2, 4, p.runeHi);
  }
  // 14: Overhang
  drawBody(tx(14));
  // 15: Top variant with glowing speck
  {
    const x = tx(15);
    drawBody(x);
    px(ctx, x, 0, 16, 4, p.top);
    px(ctx, x, 0, 16, 2, p.topHi);
    px(ctx, x + 6, 0, 2, 1, p.runeHi);
    px(ctx, x + 12, 1, 2, 1, p.rune);
  }
  // 16: Pillar
  {
    const x = tx(16);
    px(ctx, x, 0, 16, 16, p.bodyDark);
    px(ctx, x + 2, 0, 12, 16, p.brick);
    px(ctx, x + 3, 0, 3, 16, p.brickHi);
    px(ctx, x + 7, 7, 2, 2, p.rune);
  }

  addCanvas(scene, `tiles-${biome}`, c);
}

function buildBiomeBackground(scene: Phaser.Scene, biome: Exclude<BiomeId, 'village'>): void {
  const W = 640;
  const H = 360;

  const skyStops: Record<Exclude<BiomeId, 'village'>, [string, string, string]> = {
    kingdom: ['#0f172a', '#1e3a8a', '#3b82f6'],
    lab: ['#030712', '#0c1f2e', '#0e4a5e'],
    city: ['#0f172a', '#3b1d4a', '#c2410c'],
    castle: ['#14081d', '#3b0764', '#881337'],
    challenge: ['#09090b', '#27111a', '#450a0a'],
    final: ['#0b0a24', '#312e81', '#d97706'],
  };

  // Sky layer
  {
    const [c, ctx] = makeCanvas(W, H);
    const [s0, s1, s2] = skyStops[biome];
    const g = ctx.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, s0);
    g.addColorStop(0.55, s1);
    g.addColorStop(1, s2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Stars or lab grid
    if (biome === 'lab') {
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.12)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 32) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 32) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }
    } else {
      for (let i = 0; i < 42; i++) {
        const sx = (i * 97 + 23) % W;
        const sy = (i * 53 + 11) % 190;
        px(ctx, sx, sy, i % 5 === 0 ? 2 : 1, i % 5 === 0 ? 2 : 1, i % 4 === 0 ? '#fde047' : '#e2e8f0');
      }
    }

    // Moon / celestial halo for kingdom, castle, final
    if (biome === 'kingdom' || biome === 'castle' || biome === 'final') {
      const mx = biome === 'final' ? 320 : 510;
      const my = biome === 'final' ? 105 : 74;
      ctx.fillStyle = biome === 'final' ? 'rgba(253, 224, 71, 0.18)' : 'rgba(186, 230, 253, 0.14)';
      ctx.beginPath();
      ctx.arc(mx, my, 54, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = biome === 'final' ? '#fef08a' : '#e0f2fe';
      ctx.beginPath();
      ctx.arc(mx, my, biome === 'final' ? 26 : 18, 0, Math.PI * 2);
      ctx.fill();
    }

    addCanvas(scene, `bg-sky-${biome}`, c);
  }

  // Far parallax architecture layer
  {
    const [c, ctx] = makeCanvas(W, H);
    if (biome === 'city') {
      // Corporate skyline skyscrapers with lit amber/cyan office windows
      for (let x = 0; x < W; x += 48) {
        const bh = 110 + ((x * 37) % 120);
        const bw = 36 + ((x * 11) % 12);
        px(ctx, x, H - bh, bw, bh, '#0f172a');
        px(ctx, x + 2, H - bh, bw - 4, 2, '#fbbf24');
        for (let wy = H - bh + 12; wy < H - 30; wy += 14) {
          for (let wx = x + 6; wx < x + bw - 6; wx += 9) {
            if ((wx + wy + x) % 3 !== 0) {
              px(ctx, wx, wy, 4, 6, (wx + wy) % 2 === 0 ? '#fde047' : '#38bdf8');
            }
          }
        }
      }
    } else if (biome === 'kingdom') {
      // Castle spires & glowing bookshelves silhouette
      for (let x = 0; x < W; x += 64) {
        const bh = 110 + ((x * 29) % 90);
        px(ctx, x + 8, H - bh, 48, bh, '#172554');
        px(ctx, x + 20, H - bh - 36, 24, 36, '#1e3a8a');
        px(ctx, x + 28, H - bh - 54, 8, 18, '#60a5fa');
        px(ctx, x + 24, H - bh + 20, 14, 24, '#fbbf24');
      }
    } else if (biome === 'lab') {
      // Futuristic server banks & holographic bays
      for (let x = 0; x < W; x += 80) {
        px(ctx, x + 10, 150, 56, 210, '#0f172a');
        px(ctx, x + 12, 150, 52, 3, '#22d3ee');
        for (let ly = 166; ly < 320; ly += 18) {
          px(ctx, x + 18, ly, 36, 4, ly % 36 === 0 ? '#06b6d4' : '#10b981');
        }
      }
    } else if (biome === 'castle') {
      // Grand arches & stained glass windows
      for (let x = 0; x < W; x += 96) {
        px(ctx, x + 16, 80, 64, 280, '#2e1065');
        px(ctx, x + 30, 110, 36, 90, '#eab308');
        px(ctx, x + 34, 114, 28, 82, '#be123c');
        px(ctx, x + 46, 114, 4, 82, '#fde047');
        px(ctx, x + 34, 150, 28, 4, '#fde047');
      }
    } else if (biome === 'challenge') {
      // Industrial arches & glowing hazard conduits
      for (let x = 0; x < W; x += 64) {
        px(ctx, x + 12, 120, 14, 240, '#18181b');
        px(ctx, x, 190, 64, 8, '#3f3f46');
        px(ctx, x + 16, 140, 4, 160, '#f43f5e');
      }
    } else {
      // Final Kingdom mountain citadel spires
      ctx.fillStyle = '#1e1b4b';
      ctx.beginPath();
      ctx.moveTo(0, H);
      [
        [0, 250], [90, 170], [180, 225], [260, 120],
        [320, 72], [380, 120], [460, 225], [550, 170], [640, 250],
      ].forEach(([mx, my]) => ctx.lineTo(mx, my));
      ctx.lineTo(W, H);
      ctx.closePath();
      ctx.fill();
      px(ctx, 314, 72, 12, 220, '#312e81');
      px(ctx, 318, 84, 4, 100, '#fde047');
    }
    addCanvas(scene, `bg-mid-${biome}`, c);
  }
}

function buildThemedNpc(
  scene: Phaser.Scene,
  key: string,
  cloak: string,
  trim: string,
  hat: string,
  accent: string
): void {
  const [c, ctx] = makeCanvas(4 * 32, 32);
  for (let i = 0; i < 4; i++) {
    const ox = i * 32;
    const bob = i % 2 === 1 ? 1 : 0;
    // Floating icon / staff accent
    px(ctx, ox + 22, 9 + bob, 4, 4, '#0f172a');
    px(ctx, ox + 23, 10 + bob, 2, 2, i % 2 === 0 ? accent : '#ffffff');
    // Body
    px(ctx, ox + 9, 13 + bob, 12, 16 - bob, '#0f172a');
    px(ctx, ox + 10, 14 + bob, 10, 14 - bob, cloak);
    px(ctx, ox + 14, 14 + bob, 2, 13 - bob, trim);
    // Head
    px(ctx, ox + 9, 4 + bob, 12, 10, '#0f172a');
    px(ctx, ox + 10, 5 + bob, 10, 8, '#f1c2a0');
    // Hat / hair
    px(ctx, ox + 8, 2 + bob, 14, 4, '#0f172a');
    px(ctx, ox + 9, 3 + bob, 12, 3, hat);
    // Eyes
    px(ctx, ox + 13, 9 + bob, 2, 2, '#0f172a');
    px(ctx, ox + 17, 9 + bob, 2, 2, '#0f172a');
  }
  addSheet(scene, key, c, 32, 32);
}

function buildSpecialProps(scene: Phaser.Scene): void {
  // Glowing Skill / Mission Terminal (32x36, 2 frames)
  {
    const [c, ctx] = makeCanvas(2 * 32, 36);
    for (let i = 0; i < 2; i++) {
      const ox = i * 32;
      px(ctx, ox + 6, 24, 20, 12, '#0f172a');
      px(ctx, ox + 8, 26, 16, 10, '#334155');
      px(ctx, ox + 4, 4, 24, 20, '#0f172a');
      px(ctx, ox + 6, 6, 20, 16, '#082f49');
      px(ctx, ox + 8, 8, 16, 12, '#0284c7');
      px(ctx, ox + 10, 10, 8 + i * 3, 2, '#fde047');
      px(ctx, ox + 10, 14, 12 - i * 2, 2, '#a5f3fc');
      px(ctx, ox + 10, 17, 6 + i * 4, 1, '#6ee7b7');
    }
    addSheet(scene, 'prop-terminal-node', c, 32, 36);
  }

  // Regal glowing Oracle Certificate Display Frame (44x36, 2 frames)
  {
    const [c, ctx] = makeCanvas(2 * 44, 36);
    for (let i = 0; i < 2; i++) {
      const ox = i * 44;
      const hi = i === 0 ? '#fef08a' : '#fbbf24';
      px(ctx, ox + 2, 2, 40, 32, '#451a03');
      px(ctx, ox + 4, 4, 36, 28, '#eab308');
      px(ctx, ox + 5, 5, 34, 26, hi);
      px(ctx, ox + 8, 8, 28, 20, '#f8fafc');
      // Subtle Oracle crimson band & seal representation
      px(ctx, ox + 8, 8, 28, 3, '#b91c1c');
      px(ctx, ox + 11, 14, 14, 2, '#334155');
      px(ctx, ox + 11, 18, 18, 1, '#64748b');
      px(ctx, ox + 11, 21, 12, 1, '#64748b');
      // Gold seal badge
      px(ctx, ox + 29, 14, 5, 5, '#d97706');
      px(ctx, ox + 30, 15, 3, 3, '#fde047');
    }
    addSheet(scene, 'prop-cert-frame', c, 44, 36);
  }

  // Grand Restored Digital Core crystal (48x64, 4 frames)
  {
    const [c, ctx] = makeCanvas(4 * 48, 64);
    for (let i = 0; i < 4; i++) {
      const ox = i * 48;
      const bob = i === 1 ? -3 : i === 3 ? 2 : 0;
      // Halo
      ctx.fillStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.25)' : 'rgba(253, 224, 71, 0.25)';
      ctx.beginPath();
      ctx.arc(ox + 24, 28 + bob, 20, 0, Math.PI * 2);
      ctx.fill();
      // Pedestal
      px(ctx, ox + 8, 48, 32, 16, '#1e1b4b');
      px(ctx, ox + 12, 46, 24, 4, '#eab308');
      // Diamond Core
      ctx.fillStyle = '#0ea5e9';
      ctx.beginPath();
      ctx.moveTo(ox + 24, 6 + bob);
      ctx.lineTo(ox + 38, 28 + bob);
      ctx.lineTo(ox + 24, 48 + bob);
      ctx.lineTo(ox + 10, 28 + bob);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#a5f3fc';
      ctx.beginPath();
      ctx.moveTo(ox + 24, 12 + bob);
      ctx.lineTo(ox + 31, 28 + bob);
      ctx.lineTo(ox + 24, 40 + bob);
      ctx.lineTo(ox + 17, 28 + bob);
      ctx.closePath();
      ctx.fill();
      px(ctx, ox + 22, 24 + bob, 4, 8, '#fef08a');
    }
    addSheet(scene, 'prop-digital-core', c, 48, 64);
  }
}

function buildFinalBossAssets(scene: Phaser.Scene): void {
  // THE NULL TITAN (64x64, 6 frames)
  // 0-1: idle hover, 2: attack charge telegraph (amber), 3: slam shockwave,
  // 4: STUNNED / VULNERABLE (bright gold exposed core!), 5: hurt/purify flash
  const [c, ctx] = makeCanvas(6 * 64, 64);
  for (let i = 0; i < 6; i++) {
    const ox = i * 64;
    const bob = i === 1 ? -2 : 0;
    const isCharge = i === 2;
    const isSlam = i === 3;
    const isVuln = i === 4;
    const isHurt = i === 5;

    const shell = isHurt ? '#ffffff' : isVuln ? '#78350f' : '#1e1b4b';
    const trim = isHurt ? '#e0f2fe' : isCharge ? '#f59e0b' : isVuln ? '#fde047' : '#e11d48';
    const eye = isHurt ? '#38bdf8' : isVuln ? '#fef08a' : isCharge ? '#fde047' : '#f43f5e';
    const armor = isHurt ? '#ffffff' : isVuln ? '#ca8a04' : '#312e81';

    // Orbiting dark shard wings
    px(ctx, ox + 4, 22 + bob + (isSlam ? 6 : 0), 10, 22, '#0f172a');
    px(ctx, ox + 6, 24 + bob + (isSlam ? 6 : 0), 6, 18, trim);
    px(ctx, ox + 50, 22 + bob + (isSlam ? 6 : 0), 10, 22, '#0f172a');
    px(ctx, ox + 52, 24 + bob + (isSlam ? 6 : 0), 6, 18, trim);

    // Crown horns
    px(ctx, ox + 18, 6 + bob, 8, 12, shell);
    px(ctx, ox + 20, 8 + bob, 4, 8, trim);
    px(ctx, ox + 38, 6 + bob, 8, 12, shell);
    px(ctx, ox + 40, 8 + bob, 4, 8, trim);

    // Main armored octagon core
    px(ctx, ox + 16, 14 + bob, 32, 34, '#0f172a');
    px(ctx, ox + 18, 16 + bob, 28, 30, shell);
    px(ctx, ox + 20, 18 + bob, 24, 12, armor);
    px(ctx, ox + 18, 42 + bob, 28, 4, trim);

    // Exposed core / eye
    px(ctx, ox + 24, 24 + bob, 16, 12, '#0f172a');
    px(ctx, ox + 26, 26 + bob, 12, 8, eye);
    px(ctx, ox + 30, 28 + bob, 4, 4, '#ffffff');

    // Bottom thruster jets
    px(ctx, ox + 22, 48 + bob, 6, isSlam ? 10 : 6, trim);
    px(ctx, ox + 36, 48 + bob, 6, isSlam ? 10 : 6, trim);

    // Telegraph ring indicator when vulnerable (jump on head!)
    if (isVuln) {
      px(ctx, ox + 24, 2, 16, 3, '#fde047');
      px(ctx, ox + 28, 5, 8, 3, '#fef08a');
    }
  }
  addSheet(scene, 'boss-entropy', c, 64, 64);

  // Boss orb projectile (16x16, 2 frames)
  const [oc, octx] = makeCanvas(2 * 16, 16);
  for (let i = 0; i < 2; i++) {
    const ox = i * 16;
    ctxFillCircle(octx, ox + 8, 8, 6, i === 0 ? '#e11d48' : '#f59e0b');
    ctxFillCircle(octx, ox + 8, 8, 3, '#fef08a');
  }
  addSheet(scene, 'boss-orb', oc, 16, 16);
}

function ctxFillCircle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
}

export function generateAllBiomeAssets(scene: Phaser.Scene): void {
  const biomes: Exclude<BiomeId, 'village'>[] = ['kingdom', 'lab', 'city', 'castle', 'challenge', 'final'];
  for (const b of biomes) {
    buildBiomeTileset(scene, b);
    buildBiomeBackground(scene, b);
  }

  buildThemedNpc(scene, 'npc-professor', '#1d4ed8', '#fbbf24', '#1e3a8a', '#38bdf8');
  buildThemedNpc(scene, 'npc-vitalis', '#f1f5f9', '#10b981', '#047857', '#34d399');
  buildThemedNpc(scene, 'npc-kora', '#7e22ce', '#f59e0b', '#3b0764', '#c084fc');
  buildThemedNpc(scene, 'npc-iris', '#e2e8f0', '#06b6d4', '#0e7490', '#22d3ee');
  buildThemedNpc(scene, 'npc-mentor', '#1e293b', '#f59e0b', '#0f172a', '#fde047');
  buildThemedNpc(scene, 'npc-guardian', '#9f1239', '#eab308', '#4c0519', '#fde047');
  buildThemedNpc(scene, 'npc-final', '#4c1d95', '#fde047', '#1e1b4b', '#38bdf8');

  buildSpecialProps(scene);
  buildFinalBossAssets(scene);
}
