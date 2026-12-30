import Phaser from 'phaser';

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

function circle(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, col: string): void {
  ctx.fillStyle = col;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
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

/**
 * Generates bespoke, unmistakable content-themed pixel-art sprites, animated props,
 * and obstacle artwork for every world:
 *   - BURN X (Cyber Fitness Gym)
 *   - NIRVANA SPACE (Audio Dungeon: headphones, earbuds, musical symbols, subwoofers, vinyls)
 *   - SIXTHSENSE (Holographic Vision Matrix: webcam lens, cursor platform, pinch node)
 *   - Knowledge Kingdom (Giant stacked books, orbiting spellbooks, scholar spring)
 *   - Professional City (Glass elevator, steaming coffee vent, server rack, R&D/AI/QA neon signs)
 *   - Achievement Castle (Ember chandelier, Behind-the-Build arcade cabinet)
 *   - Challenge Dimension (Bubbling lava, iron crumbling bridge, spinning gear)
 */
export function generateAllThemeProps(scene: Phaser.Scene): void {
  // === OBSTACLE SPRITES ===

  // 1. Classic / Scholar Bounce Spring (24x20, 2 frames: 0 idle, 1 compressed)
  {
    const [c, ctx] = makeCanvas(48, 20);
    for (let i = 0; i < 2; i++) {
      const ox = i * 24;
      const topY = i === 0 ? 4 : 10;
      px(ctx, ox + 2, 16, 20, 4, '#1e293b');
      px(ctx, ox + 7, topY + 4, 10, 12 - (topY - 4), '#94a3b8');
      px(ctx, ox + 5, topY + 6, 14, 2, '#cbd5e1');
      px(ctx, ox + 2, topY, 20, 5, '#0f172a');
      px(ctx, ox + 3, topY + 1, 18, 3, '#f59e0b');
      px(ctx, ox + 5, topY + 1, 14, 1, '#fef08a');
    }
    addSheet(scene, 'spring-classic', c, 24, 20);
  }

  // 2. BURN X Medicine-Ball Bounce Pad (24x22, 2 frames)
  {
    const [c, ctx] = makeCanvas(48, 22);
    for (let i = 0; i < 2; i++) {
      const ox = i * 24;
      const sy = i === 0 ? 0 : 4;
      circle(ctx, ox + 12, 12 + sy / 2, 10 - sy / 4, '#0f172a');
      circle(ctx, ox + 12, 12 + sy / 2, 8.5 - sy / 4, '#10b981');
      px(ctx, ox + 6, 10 + sy / 2, 12, 2, '#064e3b');
      px(ctx, ox + 9, 6 + sy / 2, 6, 2, '#6ee7b7');
    }
    addSheet(scene, 'spring-medball', c, 24, 22);
  }

  // 3. NIRVANA SPACE Subwoofer Bounce Speaker (28x24, 2 frames pulsing!)
  {
    const [c, ctx] = makeCanvas(56, 24);
    for (let i = 0; i < 2; i++) {
      const ox = i * 28;
      px(ctx, ox + 2, 2, 24, 22, '#0f172a');
      px(ctx, ox + 4, 4, 20, 18, '#3b0764');
      px(ctx, ox + 4, 4, 20, 2, '#c084fc');
      const r = i === 0 ? 7 : 8.5;
      circle(ctx, ox + 14, 13, r, '#1e1b4b');
      circle(ctx, ox + 14, 13, r - 2, i === 0 ? '#a855f7' : '#e879f9');
      circle(ctx, ox + 14, 13, 3, '#fde047');
    }
    addSheet(scene, 'spring-subwoofer', c, 28, 24);
  }

  // 4. SIXTHSENSE Pinch-Node Spring Orb (22x22, 2 frames)
  {
    const [c, ctx] = makeCanvas(44, 22);
    for (let i = 0; i < 2; i++) {
      const ox = i * 22;
      circle(ctx, ox + 11, 11, i === 0 ? 9 : 10, '#082f49');
      circle(ctx, ox + 11, 11, i === 0 ? 7 : 8, '#06b6d4');
      circle(ctx, ox + 11, 11, 3.5, '#fef08a');
    }
    addSheet(scene, 'spring-pinch', c, 22, 22);
  }

  // 5. Professional City Air-Vent / Coffee-Steam Updraft Pad (28x16, 2 frames)
  {
    const [c, ctx] = makeCanvas(56, 16);
    for (let i = 0; i < 2; i++) {
      const ox = i * 28;
      px(ctx, ox + 2, 8, 24, 8, '#1e293b');
      px(ctx, ox + 4, 10, 20, 4, '#64748b');
      px(ctx, ox + 6, 10, 2, 4, '#0f172a');
      px(ctx, ox + 13, 10, 2, 4, '#0f172a');
      px(ctx, ox + 20, 10, 2, 4, '#0f172a');
      // Steam plumes rising
      const py = i === 0 ? 1 : 3;
      px(ctx, ox + 6, py, 3, 5, '#e0f2fe');
      px(ctx, ox + 13, py - 1, 3, 6, '#ffffff');
      px(ctx, ox + 20, py + 1, 3, 4, '#bae6fd');
    }
    addSheet(scene, 'spring-vent', c, 28, 16);
  }

  // 6. Moving Platform Variants
  // Barbell / Dumbbell Platform (BURN X Gym, 52x16)
  {
    const [c, ctx] = makeCanvas(52, 16);
    px(ctx, 8, 6, 36, 4, '#cbd5e1');
    px(ctx, 10, 7, 32, 1, '#f8fafc');
    // Left hex plates
    px(ctx, 0, 1, 6, 14, '#0f172a');
    px(ctx, 1, 2, 4, 12, '#10b981');
    px(ctx, 6, 3, 4, 10, '#334155');
    // Right hex plates
    px(ctx, 46, 1, 6, 14, '#0f172a');
    px(ctx, 47, 2, 4, 12, '#10b981');
    px(ctx, 42, 3, 4, 10, '#334155');
    addCanvas(scene, 'plat-barbell', c);
  }
  // Musical Note Floating Platform (NIRVANA SPACE, 48x14)
  {
    const [c, ctx] = makeCanvas(48, 14);
    px(ctx, 1, 2, 46, 10, '#0f172a');
    px(ctx, 2, 3, 44, 8, '#7e22ce');
    px(ctx, 2, 3, 44, 2, '#e879f9');
    // Mini pixel note dots on face
    for (let nx = 8; nx < 42; nx += 10) {
      px(ctx, nx, 6, 3, 3, '#fde047');
      px(ctx, nx + 2, 4, 1, 4, '#fde047');
    }
    addCanvas(scene, 'plat-music', c);
  }
  // Mouse Cursor Moving Platform (SIXTHSENSE, 48x16)
  {
    const [c, ctx] = makeCanvas(48, 16);
    px(ctx, 0, 3, 48, 10, '#082f49');
    px(ctx, 2, 4, 44, 8, '#0284c7');
    px(ctx, 2, 4, 44, 2, '#67e8f9');
    // Small glowing pointer chevron icon inside
    px(ctx, 19, 5, 2, 6, '#ffffff');
    px(ctx, 21, 6, 2, 4, '#ffffff');
    px(ctx, 23, 7, 2, 2, '#fef08a');
    px(ctx, 25, 8, 2, 1, '#fef08a');
    addCanvas(scene, 'plat-cursor', c);
  }
  // Glass Elevator Platform (Professional City, 52x14)
  {
    const [c, ctx] = makeCanvas(52, 14);
    px(ctx, 0, 0, 52, 14, '#0f172a');
    px(ctx, 2, 2, 48, 10, '#38bdf8');
    px(ctx, 2, 2, 48, 3, '#e0f2fe');
    px(ctx, 2, 9, 48, 3, '#f59e0b');
    px(ctx, 16, 2, 2, 10, '#0f172a');
    px(ctx, 34, 2, 2, 10, '#0f172a');
    addCanvas(scene, 'plat-elevator', c);
  }
  // Stacked Books Falling Platform (Knowledge Kingdom, 48x14)
  {
    const [c, ctx] = makeCanvas(48, 14);
    px(ctx, 0, 0, 48, 14, '#0f172a');
    px(ctx, 2, 2, 44, 4, '#1d4ed8');
    px(ctx, 4, 3, 40, 2, '#fef3c7'); // pages
    px(ctx, 2, 6, 44, 6, '#b91c1c');
    px(ctx, 6, 7, 36, 1, '#fde047'); // gold spine trim
    px(ctx, 10, 10, 28, 1, '#fde047');
    addCanvas(scene, 'plat-book-fall', c);
  }
  // Iron Crumbling Bridge (Challenge Dimension, 48x14)
  {
    const [c, ctx] = makeCanvas(48, 14);
    px(ctx, 0, 0, 48, 12, '#18181b');
    px(ctx, 2, 2, 44, 8, '#52525b');
    px(ctx, 2, 2, 44, 2, '#f43f5e');
    // Cracks hinting it crumbles!
    px(ctx, 14, 2, 2, 6, '#09090b');
    px(ctx, 30, 4, 2, 6, '#09090b');
    px(ctx, 32, 3, 2, 3, '#fb923c');
    addCanvas(scene, 'plat-iron-fall', c);
  }

  // 7. Conveyor / Treadmill Belt Strip (48x14, 4 animated frames rolling!)
  {
    const [c, ctx] = makeCanvas(4 * 48, 14);
    for (let i = 0; i < 4; i++) {
      const ox = i * 48;
      px(ctx, ox, 0, 48, 14, '#0f172a');
      px(ctx, ox + 1, 2, 46, 10, '#1f2937');
      px(ctx, ox + 1, 2, 46, 2, '#10b981');
      // Rolling chevrons
      for (let bx = (i * 3) % 12; bx < 46; bx += 12) {
        px(ctx, ox + bx, 5, 3, 2, '#34d399');
        px(ctx, ox + bx + 2, 7, 3, 2, '#fde047');
        px(ctx, ox + bx, 9, 3, 2, '#34d399');
      }
    }
    addSheet(scene, 'prop-treadmill', c, 48, 14);
  }

  // 8. Rotating Hazards: Vinyl Disc (NIRVANA), Ember Chandelier (Castle), Iron Saw Gear (Challenge)
  {
    const [c, ctx] = makeCanvas(28, 28);
    circle(ctx, 14, 14, 13, '#0f172a');
    circle(ctx, 14, 14, 11.5, '#1e1b4b');
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(14, 14, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(14, 14, 6.5, 0, Math.PI * 2);
    ctx.stroke();
    circle(ctx, 14, 14, 4, '#e11d48');
    circle(ctx, 14, 14, 1.5, '#fef08a');
    addCanvas(scene, 'hazard-vinyl', c);
  }
  {
    const [c, ctx] = makeCanvas(24, 24);
    circle(ctx, 12, 12, 11, '#451a03');
    circle(ctx, 12, 12, 9, '#f59e0b');
    circle(ctx, 12, 12, 6, '#fef08a');
    circle(ctx, 12, 12, 3, '#ffffff');
    addCanvas(scene, 'hazard-ember', c);
  }
  {
    const [c, ctx] = makeCanvas(26, 26);
    for (let a = 0; a < 8; a++) {
      const ang = (a * Math.PI) / 4;
      px(ctx, 11 + Math.cos(ang) * 9, 11 + Math.sin(ang) * 9, 4, 4, '#f43f5e');
    }
    circle(ctx, 13, 13, 8, '#3f3f46');
    circle(ctx, 13, 13, 5, '#e11d48');
    circle(ctx, 13, 13, 2, '#fde047');
    addCanvas(scene, 'hazard-gear', c);
  }

  // 9. Bubbling Lava Pool Strip (32x24, 4 animated frames)
  {
    const [c, ctx] = makeCanvas(4 * 32, 24);
    for (let i = 0; i < 4; i++) {
      const ox = i * 32;
      px(ctx, ox, 4, 32, 20, '#991b1b');
      px(ctx, ox, 4, 32, 6, '#ea580c');
      px(ctx, ox, 4, 32, 3, '#facc15');
      // Animated bubble crests
      const b1 = (i * 8 + 4) % 28;
      const b2 = (i * 11 + 16) % 28;
      circle(ctx, ox + b1, 4 - (i % 2) * 2, 3, '#fef08a');
      circle(ctx, ox + b2, 5, 2, '#fb923c');
    }
    addSheet(scene, 'hazard-lava', c, 32, 24);
  }

  // === ICONIC CONTENT-THEMED DECORATIVE PROPS ===

  // Giant Pixel Headphones Statue (NIRVANA SPACE Audio Dungeon, 56x56)
  {
    const [c, ctx] = makeCanvas(56, 56);
    // Headband arch
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(28, 28, 19, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#a855f7';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(28, 28, 19, Math.PI, 0);
    ctx.stroke();
    ctx.strokeStyle = '#e879f9';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(28, 28, 20, Math.PI + 0.3, -0.3);
    ctx.stroke();
    // Left & Right Earcups
    const cup = (x: number) => {
      px(ctx, x, 24, 14, 24, '#0f172a');
      px(ctx, x + 2, 26, 10, 20, '#6b21a8');
      px(ctx, x + 4, 28, 6, 16, '#c084fc');
      px(ctx, x + 5, 32, 4, 8, '#fde047'); // glowing ring logo
    };
    cup(3);
    cup(39);
    // Floating musical spark
    px(ctx, 27, 18, 2, 10, '#38bdf8');
    px(ctx, 23, 25, 6, 4, '#38bdf8');
    px(ctx, 27, 18, 6, 2, '#38bdf8');
    addCanvas(scene, 'decor-headphones', c);
  }

  // Earbud Pair Totem (NIRVANA SPACE, 40x36)
  {
    const [c, ctx] = makeCanvas(40, 36);
    const bud = (bx: number) => {
      circle(ctx, bx, 12, 8, '#0f172a');
      circle(ctx, bx, 12, 6, '#e2e8f0');
      px(ctx, bx - 2, 17, 4, 14, '#0f172a');
      px(ctx, bx - 1, 18, 2, 12, '#cbd5e1');
      px(ctx, bx - 1, 20, 2, 2, '#a855f7');
    };
    bud(11);
    bud(29);
    addCanvas(scene, 'decor-earbuds', c);
  }

  // Musical Symbols (♪ ♫ 𝄞, 20x24)
  {
    const [c, ctx] = makeCanvas(20, 24);
    px(ctx, 10, 2, 3, 16, '#fde047');
    px(ctx, 10, 2, 8, 3, '#fde047');
    px(ctx, 15, 4, 3, 4, '#f59e0b');
    circle(ctx, 8, 18, 4.5, '#fde047');
    addCanvas(scene, 'decor-note', c);
  }
  {
    const [c, ctx] = makeCanvas(28, 24);
    px(ctx, 7, 4, 3, 14, '#38bdf8');
    px(ctx, 19, 2, 3, 14, '#38bdf8');
    px(ctx, 7, 3, 15, 3, '#38bdf8');
    circle(ctx, 6, 18, 4, '#38bdf8');
    circle(ctx, 18, 16, 4, '#38bdf8');
    addCanvas(scene, 'decor-notes-double', c);
  }

  // BURN X Gym Weight Rack & Dumbbell Decor (44x44)
  {
    const [c, ctx] = makeCanvas(44, 44);
    px(ctx, 4, 4, 4, 40, '#334155');
    px(ctx, 36, 4, 4, 40, '#334155');
    px(ctx, 4, 14, 36, 3, '#64748b');
    px(ctx, 4, 28, 36, 3, '#64748b');
    px(ctx, 2, 40, 40, 4, '#10b981');
    // Dumbbells sitting on rack
    [10, 24].forEach((ry) => {
      px(ctx, 10, ry, 24, 3, '#cbd5e1');
      px(ctx, 8, ry - 3, 4, 9, '#10b981');
      px(ctx, 32, ry - 3, 4, 9, '#10b981');
    });
    addCanvas(scene, 'decor-gym-rack', c);
  }

  // BURN X Giant Digital Workout Screen (64x40)
  {
    const [c, ctx] = makeCanvas(64, 40);
    px(ctx, 0, 0, 64, 40, '#0f172a');
    px(ctx, 2, 2, 60, 36, '#022c22');
    px(ctx, 2, 2, 60, 2, '#10b981');
    // Macro bars inside screen
    px(ctx, 8, 22, 10, 12, '#34d399');
    px(ctx, 22, 14, 10, 20, '#2dd4bf');
    px(ctx, 36, 18, 10, 16, '#fbbf24');
    px(ctx, 50, 10, 6, 24, '#38bdf8');
    // Top label line
    px(ctx, 8, 7, 26, 2, '#a7f3d0');
    addCanvas(scene, 'decor-gym-screen', c);
  }

  // SIXTHSENSE Blinking Webcam Lens Decor (36x30, 2 frames)
  {
    const [c, ctx] = makeCanvas(72, 30);
    for (let i = 0; i < 2; i++) {
      const ox = i * 36;
      px(ctx, ox + 13, 24, 10, 6, '#334155');
      px(ctx, ox + 2, 4, 32, 20, '#0f172a');
      px(ctx, ox + 4, 6, 28, 16, '#1e293b');
      circle(ctx, ox + 18, 14, 7, '#082f49');
      circle(ctx, ox + 18, 14, 5, i === 0 ? '#06b6d4' : '#22d3ee');
      circle(ctx, ox + 18, 14, 2, '#fef08a');
      px(ctx, ox + 28, 8, 2, 2, i === 0 ? '#ef4444' : '#22c55e'); // tally LED
    }
    addSheet(scene, 'decor-webcam', c, 36, 30);
  }

  // Knowledge Kingdom Giant Bookshelf / Stacked Books (40x52)
  {
    const [c, ctx] = makeCanvas(40, 52);
    px(ctx, 0, 0, 40, 52, '#1e1b4b');
    px(ctx, 2, 2, 36, 48, '#312e81');
    const rowCols = ['#ef4444', '#3b82f6', '#10b981', '#f59e0b', '#a855f7'];
    for (let shelf = 0; shelf < 3; shelf++) {
      const sy = 5 + shelf * 15;
      px(ctx, 2, sy + 11, 36, 3, '#78350f');
      for (let bx = 4; bx < 34; bx += 6) {
        const col = rowCols[(bx + shelf * 2) % rowCols.length];
        px(ctx, bx, sy, 5, 11, col);
        px(ctx, bx + 1, sy + 2, 3, 1, '#fef08a');
      }
    }
    addCanvas(scene, 'decor-bookshelf', c);
  }

  // Professional City Steaming Coffee Mug (24x28, 2 frames)
  {
    const [c, ctx] = makeCanvas(48, 28);
    for (let i = 0; i < 2; i++) {
      const ox = i * 24;
      px(ctx, ox + 5, 12, 12, 14, '#f8fafc');
      px(ctx, ox + 17, 15, 4, 7, '#cbd5e1');
      px(ctx, ox + 7, 15, 8, 2, '#f59e0b');
      const sy = i === 0 ? 3 : 5;
      px(ctx, ox + 8, sy, 2, 6, '#e2e8f0');
      px(ctx, ox + 13, sy - 1, 2, 7, '#e2e8f0');
    }
    addSheet(scene, 'decor-coffee', c, 24, 28);
  }

  // Achievement Castle Secret Behind-the-Build Arcade Cabinet (36x48, 2 frames)
  {
    const [c, ctx] = makeCanvas(72, 48);
    for (let i = 0; i < 2; i++) {
      const ox = i * 36;
      px(ctx, ox + 4, 2, 28, 46, '#0f172a');
      px(ctx, ox + 6, 4, 24, 42, '#4c1d95');
      px(ctx, ox + 6, 4, 24, 7, '#f59e0b');
      px(ctx, ox + 9, 6, 18, 3, '#fef08a');
      px(ctx, ox + 8, 13, 20, 14, '#082f49');
      px(ctx, ox + 10, 15, 16, 10, i === 0 ? '#06b6d4' : '#34d399');
      px(ctx, ox + 12, 17, 4, 4, '#fde047');
      px(ctx, ox + 8, 29, 20, 5, '#1e293b');
      px(ctx, ox + 11, 30, 3, 3, '#ef4444');
      px(ctx, ox + 20, 31, 2, 2, '#22c55e');
      px(ctx, ox + 24, 31, 2, 2, '#fbbf24');
    }
    addSheet(scene, 'decor-arcade', c, 36, 48);
  }

  // Special Biome Tilesets for BURN X Gym, NIRVANA SPACE Audio Dungeon, SIXTHSENSE Vision Matrix!
  buildCustomTileset(scene, 'tiles-gym', {
    topHi: '#6ee7b7', top: '#10b981', topShade: '#047857',
    body: '#181f24', bodyDark: '#0b1012', bodySpec: '#2d3a42',
    brick: '#263238', brickHi: '#34d399', plat: '#065f46', platHi: '#34d399',
    hazard: '#e11d48', hazardHi: '#fda4af', rune: '#10b981', runeHi: '#fde047', edge: '#064e3b',
  });
  buildCustomTileset(scene, 'tiles-audio', {
    topHi: '#f0abfc', top: '#a855f7', topShade: '#6b21a8',
    body: '#180c2e', bodyDark: '#0c051a', bodySpec: '#2e1654',
    brick: '#3b0764', brickHi: '#e879f9', plat: '#7e22ce', platHi: '#fde047',
    hazard: '#f43f5e', hazardHi: '#fde047', rune: '#c084fc', runeHi: '#38bdf8', edge: '#4c1d95',
  });
  buildCustomTileset(scene, 'tiles-vision', {
    topHi: '#a5f3fc', top: '#06b6d4', topShade: '#0e7490',
    body: '#07192b', bodyDark: '#030d18', bodySpec: '#12314d',
    brick: '#0c2a44', brickHi: '#22d3ee', plat: '#0369a1', platHi: '#67e8f9',
    hazard: '#f97316', hazardHi: '#fef08a', rune: '#22d3ee', runeHi: '#fde047', edge: '#155e75',
  });

  // Custom Biome Sky Backdrops for Gym, Audio Dungeon & Vision Matrix
  const makeGradSky = (key: string, s0: string, s1: string, s2: string, gridCol: string) => {
    const [c, ctx] = makeCanvas(640, 360);
    const g = ctx.createLinearGradient(0, 0, 0, 360);
    g.addColorStop(0, s0);
    g.addColorStop(0.55, s1);
    g.addColorStop(1, s2);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 640, 360);
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    for (let x = 0; x < 640; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 360); ctx.stroke();
    }
    for (let y = 0; y < 360; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(640, y); ctx.stroke();
    }
    addCanvas(scene, key, c);
  };
  makeGradSky('bg-sky-gym', '#020b09', '#05231e', '#0a3d34', 'rgba(16, 185, 129, 0.08)');
  makeGradSky('bg-sky-audio', '#090314', '#1d0b3a', '#3b0764', 'rgba(192, 132, 252, 0.08)');
  makeGradSky('bg-sky-vision', '#020b16', '#052038', '#083344', 'rgba(34, 211, 238, 0.11)');
}

function buildCustomTileset(
  scene: Phaser.Scene,
  key: string,
  p: {
    topHi: string; top: string; topShade: string;
    body: string; bodyDark: string; bodySpec: string;
    brick: string; brickHi: string; plat: string; platHi: string;
    hazard: string; hazardHi: string; rune: string; runeHi: string; edge: string;
  }
): void {
  const [c, ctx] = makeCanvas(16 * 16, 16);
  const tx = (i: number) => (i - 1) * 16;
  const drawBody = (x: number) => {
    px(ctx, x, 0, 16, 16, p.body);
    px(ctx, x + 2, 3, 4, 2, p.bodyDark);
    px(ctx, x + 10, 7, 4, 2, p.bodyDark);
    px(ctx, x + 4, 11, 3, 2, p.bodySpec);
  };
  // 1 top
  { const x = tx(1); drawBody(x); px(ctx, x, 0, 16, 4, p.top); px(ctx, x, 0, 16, 2, p.topHi); px(ctx, x, 4, 16, 1, p.topShade); }
  // 2 fill
  drawBody(tx(2));
  // 3 wall brick (weight rack / acoustic foam / data wall!)
  {
    const x = tx(3);
    px(ctx, x, 0, 16, 16, p.brick);
    px(ctx, x, 0, 16, 1, p.brickHi);
    px(ctx, x + 1, 2, 6, 5, p.bodyDark);
    px(ctx, x + 9, 2, 6, 5, p.bodyDark);
    px(ctx, x + 1, 9, 6, 5, p.bodyDark);
    px(ctx, x + 9, 9, 6, 5, p.bodyDark);
  }
  // 4 left, 5 right
  { const x = tx(4); drawBody(x); px(ctx, x, 0, 16, 4, p.top); px(ctx, x, 0, 16, 2, p.topHi); px(ctx, x, 0, 2, 16, p.edge); }
  { const x = tx(5); drawBody(x); px(ctx, x, 0, 16, 4, p.top); px(ctx, x, 0, 16, 2, p.topHi); px(ctx, x + 14, 0, 2, 16, p.edge); }
  // 6 one-way platform
  {
    const x = tx(6);
    px(ctx, x, 1, 16, 6, p.bodyDark);
    px(ctx, x, 2, 16, 4, p.plat);
    px(ctx, x, 2, 16, 1, p.platHi);
    px(ctx, x + 6, 4, 4, 1, p.runeHi);
  }
  // 7, 8
  drawBody(tx(7));
  { const x = tx(8); drawBody(x); px(ctx, x, 0, 16, 3, p.rune); }
  // 9 breakable crate
  {
    const x = tx(9);
    px(ctx, x, 0, 16, 16, p.bodyDark);
    px(ctx, x + 1, 1, 14, 14, p.plat);
    px(ctx, x + 3, 3, 10, 10, p.bodyDark);
    px(ctx, x + 6, 6, 4, 4, p.runeHi);
  }
  // 10 spikes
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
  // 11 shrine rune
  {
    const x = tx(11);
    px(ctx, x, 0, 16, 16, p.brick);
    px(ctx, x + 2, 2, 12, 12, p.bodyDark);
    px(ctx, x + 4, 7, 8, 2, p.rune);
    px(ctx, x + 7, 4, 2, 8, p.rune);
    px(ctx, x + 7, 7, 2, 2, p.runeHi);
  }
  // 12 rail
  { const x = tx(12); px(ctx, x, 5, 16, 3, p.plat); px(ctx, x, 5, 16, 1, p.platHi); }
  // 13 secret wall
  { const x = tx(13); drawBody(x); px(ctx, x + 6, 6, 4, 2, p.rune); px(ctx, x + 7, 5, 2, 4, p.runeHi); }
  // 14 overhang
  drawBody(tx(14));
  // 15 accent top
  { const x = tx(15); drawBody(x); px(ctx, x, 0, 16, 4, p.top); px(ctx, x, 0, 16, 2, p.topHi); px(ctx, x + 6, 0, 4, 2, p.runeHi); }
  // 16 pillar
  { const x = tx(16); px(ctx, x, 0, 16, 16, p.bodyDark); px(ctx, x + 2, 0, 12, 16, p.brick); px(ctx, x + 3, 0, 3, 16, p.brickHi); px(ctx, x + 7, 7, 2, 2, p.rune); }
  addCanvas(scene, key, c);
}
