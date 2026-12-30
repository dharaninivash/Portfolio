import type { DialogueLine } from '../data/types';
import { audioManager } from './AudioManager';
import { gameEvents, type DialoguePayload } from './EventBus';
import { saveManager } from './SaveManager';

class DialogueManagerService {
  private active = false;

  isActive(): boolean {
    return this.active;
  }

  open(payload: DialoguePayload): void {
    this.active = true;
    audioManager.playInteract();
    payload.lines.forEach((line: DialogueLine) => {
      saveManager.appendDialogueHistory(line.speaker, line.text);
    });
    gameEvents.emit('dialogue:open', payload);
  }

  notifyClosed(): void {
    this.active = false;
    gameEvents.emit('dialogue:closed');
  }
}

export const dialogueManager = new DialogueManagerService();
