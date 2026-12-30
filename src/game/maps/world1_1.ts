import type { TiledMapJson } from '../systems/LevelManager';

/**
 * Tile IDs matching `origin-tileset` (1-indexed, Tiled standard):
 * 1 Grass top, 2 Dirt, 3 Stone brick, 4 Grass left edge, 5 Grass right edge,
 * 6 One-way platform, 7 Cave rock, 8 Mossy cave rock, 9 Breakable crate,
 * 10 Spikes, 11 Shrine carved stone, 12 Bridge rail, 13 Secret rune rock,
 * 14 Dirt bottom, 15 Wildflower grass, 16 Stone pillar
 */
export const MAP_WIDTH = 152;
export const MAP_HEIGHT = 24;
export const TILE_SIZE = 16;

function buildGroundLayer(): number[] {
  const grid = new Array<number>(MAP_WIDTH * MAP_HEIGHT).fill(0);
  const set = (x: number, y: number, id: number) => {
    if (x >= 0 && x < MAP_WIDTH && y >= 0 && y < MAP_HEIGHT) {
      grid[y * MAP_WIDTH + x] = id;
    }
  };
  const fillRect = (x1: number, y1: number, w: number, h: number, id: number) => {
    for (let y = y1; y < y1 + h; y++) {
      for (let x = x1; x < x1 + w; x++) set(x, y, id);
    }
  };
  const makeLand = (x1: number, x2: number, topY: number) => {
    for (let x = x1; x <= x2; x++) {
      if (x === x1 && x1 > 0) set(x, topY, 4);
      else if (x === x2 && x2 < MAP_WIDTH - 1) set(x, topY, 5);
      else set(x, topY, x % 5 === 0 ? 15 : 1);
      for (let y = topY + 1; y < MAP_HEIGHT; y++) {
        set(x, y, 2);
      }
    }
  };

  // --- SECTION A: Village Square & Awakening (x: 0..34) ---
  makeLand(0, 33, 18);
  // Subtle left boundary stone ruin wall
  fillRect(0, 0, 2, 18, 3);
  // Cozy raised meadow overlook behind cottage
  fillRect(19, 16, 6, 2, 2);
  makeLand(19, 24, 16);
  // Shrine stone pedestal beneath old computer at x=27..30
  fillRect(27, 17, 4, 1, 11);

  // --- GAP 1 (fair 3-tile jump, x: 34..36) ---

  // --- SECTION B: Whispering Oak Grove & First Glitch Blob (x: 37..59) ---
  makeLand(37, 58, 17);
  // Breakable crates forming fun step stack
  set(44, 16, 9);
  set(45, 16, 9);
  set(45, 15, 9);
  // Elevated stone bridge platforms (comfortably <= 3 tiles step-up)
  fillRect(48, 14, 5, 1, 6);
  fillRect(54, 12, 4, 1, 6);

  // --- GAP 2 (x: 59..62 with safe lower spike trench optional? Keep clean!) ---

  // --- SECTION C: Moving Platform Crossing & Checkpoint Hill (x: 63..86) ---
  // Wait: lower safety bridge pit? No, chasm with moving platform at x=61..70
  // Let's keep gap smaller & place a moving platform spanning x=61..68 so it feels thrilling & super fair!
  makeLand(70, 92, 16);
  // Checkpoint hill slightly raised
  fillRect(73, 14, 5, 2, 2);
  makeLand(73, 77, 14);
  // Spikes hazard alcove (small 3-tile trench easily jumped with 1 tap)
  fillRect(82, 16, 3, 1, 0);
  fillRect(82, 17, 3, 1, 10);
  fillRect(82, 18, 3, 6, 2);

  // --- SECTION D: Secret Underground Cave Entrance (beneath x: 88..106) ---
  // Cut a sunken cave pocket accessible via stepping ledge at x=93..95!
  // Main upper route continues via wooden bridges (x: 93..114)
  makeLand(93, 96, 17);
  // Carve cave shaft right after x=92? Actually carve cave chamber directly under hill x=97..111
  makeLand(97, 114, 14);
  // Hollow out the secret cave room inside x=98..112, y=17..20
  fillRect(96, 17, 17, 4, 0);
  // Cave floor & mossy ceiling trim
  fillRect(96, 21, 18, 3, 7);
  fillRect(97, 15, 16, 2, 8);
  // Glowing rune stone hint at cave entrance!
  set(96, 16, 13);
  set(97, 16, 13);
  set(96, 17, 0);
  // Stepping block down from x=95 into cave y=19
  set(95, 18, 7);
  set(95, 19, 7);
  set(95, 20, 7);
  // Right exit shaft back up using floating platform inside cave? Add exit stepping stone x=113..114!
  fillRect(111, 18, 2, 1, 6);
  fillRect(113, 16, 2, 1, 6);
  // Make sure ceiling opens at x=113..114 so player climbs cleanly out!
  fillRect(113, 14, 2, 2, 0);

  // --- SECTION E: Skyward Ruin Ascent (x: 115..134) ---
  fillRect(117, 14, 4, 1, 6);
  fillRect(122, 12, 4, 1, 6);
  fillRect(127, 14, 3, 1, 6);
  // Lower safety land beneath ascent so players rarely fall to doom
  makeLand(115, 131, 19);
  fillRect(121, 18, 2, 1, 10);
  // Ruin pillars for visual storytelling
  fillRect(130, 15, 1, 4, 16);

  // --- SECTION F: Portal Cliff Sanctuary (x: 132..151) ---
  makeLand(132, 151, 15);
  // Shrine stone floor under the Digital Portal
  fillRect(139, 15, 8, 1, 11);
  // Right boundary stone cliff
  fillRect(150, 0, 2, 15, 3);

  return grid;
}

export const WORLD_1_1_MAP: TiledMapJson = {
  compressionlevel: -1,
  height: MAP_HEIGHT,
  infinite: false,
  nextlayerid: 3,
  nextobjectid: 100,
  orientation: 'orthogonal',
  renderorder: 'right-down',
  tiledversion: '1.11.0',
  tileheight: TILE_SIZE,
  tilesets: [{ firstgid: 1, name: 'origin-tileset' }],
  tilewidth: TILE_SIZE,
  type: 'map',
  version: '1.10',
  width: MAP_WIDTH,
  layers: [
    {
      name: 'Terrain',
      type: 'tilelayer',
      width: MAP_WIDTH,
      height: MAP_HEIGHT,
      visible: true,
      data: buildGroundLayer(),
    },
    {
      name: 'Entities',
      type: 'objectgroup',
      visible: true,
      objects: [
        // Spawn
        { id: 1, name: 'player-spawn', type: 'spawn', x: 76, y: 260 },

        // Environment props
        { id: 2, name: 'cottage-1', type: 'prop', x: 112, y: 288, properties: [{ name: 'sprite', type: 'string', value: 'prop-cottage' }] },
        { id: 3, name: 'oak-1', type: 'prop', x: 52, y: 288, properties: [{ name: 'sprite', type: 'string', value: 'prop-tree-oak' }] },
        { id: 4, name: 'pine-1', type: 'prop', x: 184, y: 288, properties: [{ name: 'sprite', type: 'string', value: 'prop-tree-pine' }] },
        { id: 5, name: 'fence-1', type: 'prop', x: 162, y: 288, properties: [{ name: 'sprite', type: 'string', value: 'prop-fence' }] },
        { id: 6, name: 'bush-1', type: 'prop', x: 90, y: 288, properties: [{ name: 'sprite', type: 'string', value: 'prop-bush' }] },
        { id: 7, name: 'lantern-1', type: 'prop', x: 245, y: 288, properties: [{ name: 'sprite', type: 'string', value: 'prop-lantern' }] },
        { id: 8, name: 'oak-2', type: 'prop', x: 645, y: 272, properties: [{ name: 'sprite', type: 'string', value: 'prop-tree-oak' }] },
        { id: 9, name: 'pine-2', type: 'prop', x: 830, y: 272, properties: [{ name: 'sprite', type: 'string', value: 'prop-tree-pine' }] },
        { id: 10, name: 'lantern-2', type: 'prop', x: 1200, y: 224, properties: [{ name: 'sprite', type: 'string', value: 'prop-lantern' }] },
        { id: 11, name: 'cottage-2', type: 'prop', x: 1380, y: 256, properties: [{ name: 'sprite', type: 'string', value: 'prop-cottage' }] },
        { id: 12, name: 'oak-3', type: 'prop', x: 2150, y: 240, properties: [{ name: 'sprite', type: 'string', value: 'prop-tree-oak' }] },
        { id: 13, name: 'lantern-3', type: 'prop', x: 2220, y: 240, properties: [{ name: 'sprite', type: 'string', value: 'prop-lantern' }] },
        { id: 14, name: 'lantern-4', type: 'prop', x: 2345, y: 240, properties: [{ name: 'sprite', type: 'string', value: 'prop-lantern' }] },

        // Signpost hint
        {
          id: 15,
          name: 'sign-controls',
          type: 'sign',
          x: 205,
          y: 288,
          properties: [
            { name: 'text', type: 'string', value: '← / → Move  •  SPACE Jump  •  SHIFT Sprint  •  E Interact' },
          ],
        },
        {
          id: 16,
          name: 'sign-secret',
          type: 'sign',
          x: 1510,
          y: 272,
          properties: [
            { name: 'text', type: 'string', value: 'Glowing runes hum beneath the ridge... Look down!' },
          ],
        },

        // NPC: Guide Aria (stands on raised meadow overlook x=19..24, y=16 => surface y=256)
        { id: 17, name: 'guide-aria', type: 'npc', x: 352, y: 256 },

        // Interactive Old Computer Shrine (story inciting object)
        { id: 18, name: 'old-computer', type: 'terminal', x: 464, y: 272 },

        // Moving platforms
        {
          id: 19,
          name: 'mov-plat-1',
          type: 'moving-platform',
          x: 974,
          y: 266,
          properties: [
            { name: 'dx', type: 'number', value: 118 },
            { name: 'dy', type: 'number', value: 0 },
            { name: 'duration', type: 'number', value: 2700 },
          ],
        },
        {
          id: 20,
          name: 'mov-plat-2',
          type: 'moving-platform',
          x: 1848,
          y: 248,
          properties: [
            { name: 'dx', type: 'number', value: 0 },
            { name: 'dy', type: 'number', value: -52 },
            { name: 'duration', type: 'number', value: 2100 },
          ],
        },

        // Checkpoint pedestal
        { id: 21, name: 'checkpoint-1', type: 'checkpoint', x: 1208, y: 224 },

        // Digital Portal (Stage 1-1 Finish!)
        { id: 22, name: 'portal-end', type: 'portal', x: 2288, y: 240 },

        // Enemies
        { id: 23, name: 'slime-1', type: 'enemy-slime', x: 660, y: 260, properties: [{ name: 'range', type: 'number', value: 48 }] },
        { id: 24, name: 'slime-2', type: 'enemy-slime', x: 1422, y: 244, properties: [{ name: 'range', type: 'number', value: 44 }] },
        { id: 25, name: 'slime-3', type: 'enemy-slime', x: 1700, y: 212, properties: [{ name: 'range', type: 'number', value: 44 }] },
        { id: 26, name: 'bee-1', type: 'enemy-bee', x: 1030, y: 212, properties: [{ name: 'range', type: 'number', value: 56 }] },
        { id: 27, name: 'bee-2', type: 'enemy-bee', x: 1995, y: 175, properties: [{ name: 'range', type: 'number', value: 48 }] },

        // Power-ups
        { id: 28, name: 'pw-speed', type: 'powerup', x: 895, y: 170, properties: [{ name: 'kind', type: 'string', value: 'speed' }] },
        { id: 29, name: 'pw-shield', type: 'powerup', x: 1236, y: 204, properties: [{ name: 'kind', type: 'string', value: 'shield' }] },
        { id: 30, name: 'pw-jump', type: 'powerup', x: 1620, y: 204, properties: [{ name: 'kind', type: 'string', value: 'double-jump' }] },
        { id: 31, name: 'pw-heart', type: 'powerup', x: 1978, y: 286, properties: [{ name: 'kind', type: 'string', value: 'heart' }] },

        // 3 Sapphire Knowledge Coins (quest target)
        { id: 32, name: 'kc-1', type: 'knowledge-coin', x: 895, y: 148 },
        { id: 33, name: 'kc-2', type: 'knowledge-coin', x: 1338, y: 204 },
        { id: 34, name: 'kc-3', type: 'knowledge-coin', x: 1990, y: 168 },

        // Secret Village Badge inside underground cave!
        { id: 35, name: 'secret-badge-w1', type: 'secret-badge', x: 1664, y: 312 },

        // Gold coin arcs
        ...([
          [258, 266], [274, 266], [290, 266],
          [385, 240], [405, 232], [425, 240],
          [556, 250], [574, 240],
          [620, 254], [642, 254], [682, 254],
          [788, 206], [808, 206], [828, 206],
          [985, 236], [1015, 224], [1045, 236],
          [1152, 236], [1168, 224],
          [1300, 212], [1318, 200],
          [1580, 314], [1600, 314], [1620, 314], [1640, 314],
          [1708, 200], [1728, 200], [1748, 200],
          [1892, 198], [1912, 198],
          [2045, 196], [2065, 196],
          [2178, 218], [2198, 218],
        ].map(([cx, cy], idx) => ({
          id: 40 + idx,
          name: `coin-${idx + 1}`,
          type: 'coin',
          x: cx,
          y: cy,
        }))),
      ],
    },
  ],
};
