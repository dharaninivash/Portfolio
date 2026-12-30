import { saveManager } from './SaveManager';

type MusicTrack =
  | 'none'
  | 'menu'
  | 'village'
  | 'kingdom'
  | 'gym'
  | 'audio'
  | 'vision'
  | 'city'
  | 'castle'
  | 'challenge'
  | 'final'
  | 'boss'
  | 'boss-p2';

/**
 * Procedural Web Audio API chiptune music & SFX synthesizer.
 * Original compositions inspired by classic 16-bit adventures — zero external audio dependencies.
 */
class AudioManagerService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicTimer: number | null = null;
  private currentTrack: MusicTrack = 'none';
  private stepIndex = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);
      this.applyVolumes();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  unlock(): void {
    this.ensureContext();
  }

  applyVolumes(): void {
    if (!this.masterGain || !this.musicGain || !this.sfxGain || !this.ctx) return;
    const { muted, masterVolume, musicVolume, sfxVolume } = saveManager.getSnapshot().audio;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(muted ? 0 : masterVolume, now, 0.03);
    this.musicGain.gain.setTargetAtTime(musicVolume * 0.35, now, 0.04);
    this.sfxGain.gain.setTargetAtTime(sfxVolume * 0.5, now, 0.02);
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    destination: 'music' | 'sfx',
    slideTo?: number,
    delay = 0
  ): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const target = destination === 'music' ? this.musicGain : this.sfxGain;
    if (!target) return;

    const start = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, start);
    if (slideTo !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), start + duration);
    }

    env.gain.setValueAtTime(0.0001, start);
    env.gain.linearRampToValueAtTime(gainPeak, start + 0.012);
    env.gain.exponentialRampToValueAtTime(0.0001, start + duration);

    osc.connect(env);
    env.connect(target);
    osc.start(start);
    osc.stop(start + duration + 0.02);
  }

  startMusic(track: MusicTrack): void {
    if (this.currentTrack === track && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTrack = track;
    if (track === 'none') return;

    this.stepIndex = 0;
    const tempoMap: Record<Exclude<MusicTrack, 'none'>, number> = {
      menu: 280,
      village: 185,
      kingdom: 210,
      gym: 138,
      audio: 155,
      vision: 168,
      city: 175,
      castle: 230,
      challenge: 140,
      final: 195,
      boss: 122,
      'boss-p2': 94,
    };
    const tempoMs = tempoMap[track];

    // Original gentle adventure melodies across all 7 worlds (Hz)
    const tracks: Record<Exclude<MusicTrack, 'none'>, { lead: number[]; bass: number[]; wave: OscillatorType }> = {
      menu: {
        wave: 'sine',
        lead: [523.25, 0, 659.25, 0, 783.99, 659.25, 587.33, 0, 493.88, 0, 587.33, 0, 659.25, 0, 523.25, 0],
        bass: [130.81, 0, 130.81, 0, 164.81, 0, 146.83, 0, 123.47, 0, 123.47, 0, 146.83, 0, 130.81, 0],
      },
      village: {
        wave: 'triangle',
        lead: [
          523.25, 659.25, 783.99, 659.25, 880.0, 0, 783.99, 659.25,
          587.33, 659.25, 783.99, 587.33, 523.25, 0, 392.0, 0,
          659.25, 783.99, 1046.5, 880.0, 783.99, 0, 659.25, 587.33,
          523.25, 587.33, 659.25, 523.25, 587.33, 0, 523.25, 0,
        ],
        bass: [
          261.63, 0, 196.0, 0, 220.0, 0, 196.0, 0,
          146.83, 0, 196.0, 0, 130.81, 0, 196.0, 0,
          164.81, 0, 220.0, 0, 196.0, 0, 164.81, 0,
          174.61, 0, 196.0, 0, 196.0, 0, 130.81, 0,
        ],
      },
      kingdom: {
        wave: 'triangle',
        lead: [440, 523.25, 659.25, 783.99, 659.25, 0, 587.33, 523.25, 493.88, 587.33, 739.99, 0, 659.25, 0, 523.25, 0],
        bass: [110, 0, 164.81, 0, 146.83, 0, 130.81, 0, 123.47, 0, 146.83, 0, 164.81, 0, 110, 0],
      },
      gym: {
        wave: 'square',
        lead: [261.63, 329.63, 392, 523.25, 392, 329.63, 440, 0, 392, 329.63, 293.66, 392, 523.25, 0, 392, 0],
        bass: [130.81, 130.81, 0, 130.81, 164.81, 0, 146.83, 0, 130.81, 130.81, 0, 130.81, 196, 0, 164.81, 0],
      },
      audio: {
        wave: 'triangle',
        lead: [329.63, 493.88, 659.25, 493.88, 587.33, 440, 523.25, 0, 392, 523.25, 659.25, 783.99, 659.25, 493.88, 392, 0],
        bass: [82.41, 0, 164.81, 0, 110, 0, 146.83, 0, 98, 0, 196, 0, 130.81, 0, 123.47, 0],
      },
      vision: {
        wave: 'sine',
        lead: [523.25, 659.25, 783.99, 987.77, 783.99, 659.25, 587.33, 739.99, 880, 0, 783.99, 659.25, 523.25, 0, 392, 0],
        bass: [130.81, 0, 196, 0, 146.83, 0, 220, 0, 164.81, 0, 246.94, 0, 130.81, 0, 196, 0],
      },
      city: {
        wave: 'triangle',
        lead: [523.25, 0, 659.25, 587.33, 523.25, 392, 440, 0, 587.33, 0, 783.99, 659.25, 587.33, 523.25, 493.88, 0],
        bass: [130.81, 0, 196, 0, 174.61, 0, 196, 0, 146.83, 0, 220, 0, 196, 0, 130.81, 0],
      },
      castle: {
        wave: 'sine',
        lead: [392, 493.88, 587.33, 783.99, 0, 659.25, 587.33, 493.88, 440, 523.25, 659.25, 880, 0, 783.99, 587.33, 0],
        bass: [196, 0, 196, 0, 146.83, 0, 196, 0, 164.81, 0, 164.81, 0, 196, 0, 146.83, 0],
      },
      challenge: {
        wave: 'sawtooth',
        lead: [220, 261.63, 329.63, 293.66, 220, 0, 392, 349.23, 329.63, 293.66, 261.63, 246.94, 220, 0, 196, 0],
        bass: [110, 0, 110, 130.81, 110, 0, 98, 0, 110, 0, 130.81, 0, 146.83, 0, 123.47, 0],
      },
      final: {
        wave: 'triangle',
        lead: [440, 554.37, 659.25, 880, 783.99, 659.25, 587.33, 659.25, 739.99, 880, 987.77, 1174.66, 1046.5, 0, 880, 0],
        bass: [110, 0, 164.81, 0, 146.83, 0, 196, 0, 185, 0, 220, 0, 196, 0, 146.83, 0],
      },
      boss: {
        wave: 'sawtooth',
        lead: [146.83, 174.61, 220, 207.65, 196, 174.61, 146.83, 0, 130.81, 164.81, 196, 233.08, 220, 196, 174.61, 0],
        bass: [73.42, 73.42, 0, 73.42, 87.31, 0, 82.41, 0, 65.41, 65.41, 0, 65.41, 98, 0, 87.31, 0],
      },
      'boss-p2': {
        wave: 'sawtooth',
        lead: [174.61, 220, 261.63, 246.94, 233.08, 220, 174.61, 261.63, 196, 246.94, 293.66, 261.63, 246.94, 220, 196, 0],
        bass: [87.31, 87.31, 110, 87.31, 98, 98, 123.47, 98, 110, 110, 130.81, 110, 130.81, 0, 98, 0],
      },
    };

    const chosen = tracks[track];
    this.musicTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      if (saveManager.getSnapshot().audio.muted) return;

      const i = this.stepIndex % chosen.lead.length;
      const note = chosen.lead[i];
      if (note > 0) {
        const vol = chosen.wave === 'sawtooth' || chosen.wave === 'square' ? 0.14 : 0.3;
        this.playTone(note, tempoMs * 0.00085, chosen.wave, vol, 'music');
      }
      const bassNote = chosen.bass[i];
      if (bassNote > 0) {
        this.playTone(bassNote, tempoMs * 0.001, 'triangle', 0.22, 'music');
      }
      this.stepIndex += 1;
    }, tempoMs);
  }

  stopMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    this.currentTrack = 'none';
  }

  playJump(): void {
    this.playTone(280, 0.12, 'square', 0.2, 'sfx', 560);
  }

  playLand(): void {
    this.playTone(130, 0.06, 'triangle', 0.2, 'sfx', 72);
  }

  playCoin(): void {
    this.playTone(987.77, 0.07, 'square', 0.18, 'sfx');
    this.playTone(1318.51, 0.16, 'triangle', 0.24, 'sfx', undefined, 0.065);
  }

  playKnowledgeCoin(): void {
    this.playTone(587.33, 0.09, 'triangle', 0.24, 'sfx');
    this.playTone(880.0, 0.11, 'triangle', 0.24, 'sfx', undefined, 0.07);
    this.playTone(1174.66, 0.22, 'sine', 0.28, 'sfx', undefined, 0.14);
  }

  playEnemyStomp(): void {
    this.playTone(300, 0.12, 'square', 0.25, 'sfx', 95);
    this.playTone(520, 0.09, 'triangle', 0.22, 'sfx', 740, 0.05);
  }

  playHurt(): void {
    this.playTone(210, 0.2, 'sawtooth', 0.28, 'sfx', 75);
  }

  playInteract(): void {
    this.playTone(440, 0.06, 'triangle', 0.2, 'sfx');
    this.playTone(659.25, 0.1, 'triangle', 0.22, 'sfx', undefined, 0.055);
  }

  playCheckpoint(): void {
    this.playTone(523.25, 0.09, 'triangle', 0.24, 'sfx');
    this.playTone(659.25, 0.09, 'triangle', 0.24, 'sfx', undefined, 0.08);
    this.playTone(783.99, 0.22, 'sine', 0.28, 'sfx', undefined, 0.16);
  }

  playCrateBreak(): void {
    this.playTone(170, 0.09, 'sawtooth', 0.24, 'sfx', 60);
    this.playTone(260, 0.06, 'square', 0.16, 'sfx', 90, 0.03);
  }

  playPowerUp(): void {
    const arp = [523.25, 659.25, 783.99, 1046.5];
    arp.forEach((f, idx) => this.playTone(f, 0.11, 'triangle', 0.24, 'sfx', undefined, idx * 0.06));
  }

  playAchievement(): void {
    const fanfare = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    fanfare.forEach((f, idx) => this.playTone(f, idx === 4 ? 0.35 : 0.1, 'triangle', 0.24, 'sfx', undefined, idx * 0.07));
  }

  playLevelComplete(): void {
    const notes = [523.25, 587.33, 659.25, 783.99, 1046.5, 987.77, 1046.5];
    notes.forEach((f, idx) => this.playTone(f, idx === notes.length - 1 ? 0.45 : 0.12, 'triangle', 0.26, 'sfx', undefined, idx * 0.09));
  }

  playMenuClick(): void {
    this.playTone(620, 0.05, 'triangle', 0.16, 'sfx', 760);
  }

  playBossRoar(): void {
    this.playTone(140, 0.35, 'sawtooth', 0.28, 'sfx', 55);
    this.playTone(110, 0.42, 'square', 0.18, 'sfx', 48, 0.12);
  }

  playBossHit(): void {
    this.playTone(420, 0.12, 'square', 0.28, 'sfx', 110);
    this.playTone(880, 0.14, 'triangle', 0.24, 'sfx', 520, 0.04);
  }

  playBossDefeat(): void {
    [523.25, 392, 659.25, 523.25, 783.99, 1046.5, 1318.51].forEach((f, idx) => {
      this.playTone(f, idx === 6 ? 0.5 : 0.14, 'triangle', 0.26, 'sfx', undefined, idx * 0.11);
    });
  }

  playPuzzleCorrect(): void {
    this.playTone(587.33, 0.1, 'triangle', 0.24, 'sfx');
    this.playTone(880, 0.18, 'sine', 0.26, 'sfx', undefined, 0.08);
  }

  playPuzzleWrong(): void {
    this.playTone(185, 0.2, 'sawtooth', 0.2, 'sfx', 120);
  }

  playPreviewBand(freq: number): void {
    this.playTone(freq, 0.14, 'sine', 0.2, 'sfx');
  }

  playCoreRestore(): void {
    [261.63, 329.63, 392, 523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.45, 'triangle', 0.24, 'sfx', undefined, i * 0.12);
    });
  }

  playDash(): void {
    this.playTone(480, 0.09, 'triangle', 0.22, 'sfx', 190);
  }

  playSpring(): void {
    this.playTone(210, 0.18, 'sine', 0.28, 'sfx', 720);
  }

  playSubwooferBump(): void {
    this.playTone(95, 0.22, 'triangle', 0.42, 'sfx', 48);
    this.playTone(240, 0.1, 'sine', 0.18, 'sfx', 420, 0.02);
  }

  playPlatformCrumble(): void {
    this.playTone(150, 0.08, 'sawtooth', 0.18, 'sfx', 68);
  }

  playLaserZap(): void {
    this.playTone(920, 0.12, 'sawtooth', 0.16, 'sfx', 240);
  }

  playLavaSizzle(): void {
    this.playTone(280, 0.22, 'sawtooth', 0.24, 'sfx', 65);
  }

  playSecretFound(): void {
    [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98].forEach((f, i) => {
      this.playTone(f, 0.18, 'sine', 0.24, 'sfx', undefined, i * 0.065);
    });
  }
}

export const audioManager = new AudioManagerService();
