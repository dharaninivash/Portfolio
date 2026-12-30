import { WORLDS_DATA } from '../data/worlds';
import { saveManager } from './SaveManager';

export interface TiledObjectProperty {
  name: string;
  type: string;
  value: string | number | boolean;
}

export interface TiledObject {
  id: number;
  name: string;
  type: string;
  x: number;
  y: number;
  width?: number;
  height?: number;
  properties?: TiledObjectProperty[];
}

export interface TiledLayer {
  name: string;
  type: 'tilelayer' | 'objectgroup';
  data?: number[];
  objects?: TiledObject[];
  width?: number;
  height?: number;
  visible: boolean;
}

export interface TiledMapJson {
  compressionlevel: number;
  height: number;
  infinite: boolean;
  layers: TiledLayer[];
  nextlayerid: number;
  nextobjectid: number;
  orientation: 'orthogonal';
  renderorder: 'right-down';
  tiledversion: string;
  tileheight: number;
  tilesets: { firstgid: number; name: string }[];
  tilewidth: number;
  type: 'map';
  version: string;
  width: number;
}

export function getTiledObjectProp<T = string | number | boolean>(
  obj: TiledObject,
  key: string
): T | undefined {
  return obj.properties?.find((p) => p.name === key)?.value as T | undefined;
}

class LevelManagerService {
  getWorld(worldId: number) {
    return WORLDS_DATA.find((w) => w.id === worldId) ?? WORLDS_DATA[0];
  }

  getStage(stageId: string) {
    for (const world of WORLDS_DATA) {
      const stage = world.stages.find((s) => s.id === stageId);
      if (stage) return { world, stage };
    }
    return { world: WORLDS_DATA[0], stage: WORLDS_DATA[0].stages[0] };
  }

  getCompletionPercentage(): number {
    const validStageIds = new Set(WORLDS_DATA.flatMap((w) => w.stages.map((s) => s.id)));
    const done = saveManager
      .getSnapshot()
      .completedStages.filter((id) => validStageIds.has(id)).length;
    return Math.min(100, Math.round((done / Math.max(1, validStageIds.size)) * 100));
  }
}

export const levelManager = new LevelManagerService();
