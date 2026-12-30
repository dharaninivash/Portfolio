import Phaser from 'phaser';
import type { DialogueLine } from '../data/types';

export class NPC extends Phaser.GameObjects.Sprite {
  public readonly npcId: string;
  public readonly npcName: string;
  public readonly promptLabel: string;
  public readonly lines: DialogueLine[];
  public readonly onCompleteAction?: 'open-about-modal' | 'open-projects' | 'none';
  private indicator: Phaser.GameObjects.Text;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    opts: {
      npcId: string;
      npcName: string;
      texture: string;
      animKey: string;
      promptLabel: string;
      lines: DialogueLine[];
      onCompleteAction?: 'open-about-modal' | 'open-projects' | 'none';
    }
  ) {
    super(scene, x, y, opts.texture, 0);
    this.npcId = opts.npcId;
    this.npcName = opts.npcName;
    this.promptLabel = opts.promptLabel;
    this.lines = opts.lines;
    this.onCompleteAction = opts.onCompleteAction;

    this.setOrigin(0.5, 1);
    this.setDepth(15);
    scene.add.existing(this);
    this.play(opts.animKey);

    this.indicator = scene.add
      .text(x, y - 38, '!', {
        fontFamily: '"Press Start 2P", monospace',
        fontSize: '7px',
        color: '#fde047',
        stroke: '#0f172a',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(18);

    scene.tweens.add({
      targets: this.indicator,
      y: y - 42,
      duration: 620,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  public markVisited(): void {
    this.indicator.setText('…');
    this.indicator.setColor('#38bdf8');
  }

  public override destroy(fromScene?: boolean): void {
    this.indicator.destroy();
    super.destroy(fromScene);
  }
}
