/**
 * Zero-asset procedural Web Audio engine for THE LAST PROGRAMMER.
 * Provides ambient post-apocalyptic synth bed + UI/gameplay sound effects
 * driven directly by live Settings volumes.
 */
class SoundEngine {
  private ctx: AudioContext | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private droneOscA: OscillatorNode | null = null;
  private droneOscB: OscillatorNode | null = null;
  private musicVolume = 0.35;
  private sfxVolume = 0.7;
  private started = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();
      this.musicGain.gain.value = this.musicVolume * 0.14;
      this.sfxGain.gain.value = this.sfxVolume * 0.35;
      this.musicGain.connect(this.ctx.destination);
      this.sfxGain.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public unlockAndStartMusic() {
    const ctx = this.ensureContext();
    if (!ctx || !this.musicGain || this.started) return;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 240;
    filter.connect(this.musicGain);

    const oscA = ctx.createOscillator();
    oscA.type = 'sawtooth';
    oscA.frequency.value = 55; // A1 low industrial drone

    const oscB = ctx.createOscillator();
    oscB.type = 'triangle';
    oscB.frequency.value = 82.41; // E2 fifth

    oscA.connect(filter);
    oscB.connect(filter);
    oscA.start();
    oscB.start();

    this.droneOscA = oscA;
    this.droneOscB = oscB;
    this.started = true;
  }

  public setVolumes(musicPct: number, sfxPct: number) {
    this.musicVolume = Math.max(0, Math.min(1, musicPct / 100));
    this.sfxVolume = Math.max(0, Math.min(1, sfxPct / 100));

    if (this.ctx && this.musicGain) {
      this.musicGain.gain.setTargetAtTime(this.musicVolume * 0.14, this.ctx.currentTime, 0.08);
    }
    if (this.ctx && this.sfxGain) {
      this.sfxGain.gain.setTargetAtTime(this.sfxVolume * 0.35, this.ctx.currentTime, 0.05);
    }
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    durationSec: number,
    type: OscillatorType = 'sine',
    gainScale = 1,
  ) {
    if (this.sfxVolume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.sfxGain) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(25, freqEnd), now + durationSec);

    env.gain.setValueAtTime(0.001, now);
    env.gain.linearRampToValueAtTime(0.32 * gainScale, now + 0.015);
    env.gain.exponentialRampToValueAtTime(0.001, now + durationSec);

    osc.connect(env);
    env.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + durationSec + 0.02);
  }

  public playUiClick() {
    this.playTone(540, 320, 0.07, 'triangle', 0.55);
  }

  public playJump() {
    this.playTone(180, 360, 0.16, 'sine', 0.75);
  }

  public playInteract() {
    this.playTone(440, 880, 0.18, 'triangle', 0.7);
    window.setTimeout(() => {
      this.playTone(660, 990, 0.2, 'sine', 0.6);
    }, 90);
  }

  public playPickup() {
    this.playTone(523.25, 783.99, 0.14, 'triangle', 0.8);
    window.setTimeout(() => {
      this.playTone(783.99, 1046.5, 0.2, 'sine', 0.75);
    }, 85);
  }

  public playMissionComplete() {
    const notes = [392, 493.88, 587.33, 783.99];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playTone(freq, freq * 1.02, 0.34, 'triangle', 0.75);
      }, idx * 110);
    });
  }

  public playWorldReaction() {
    this.playTone(130.81, 261.63, 0.48, 'sine', 0.85);
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      window.setTimeout(
        () => {
          this.playTone(freq, freq * 1.03, 0.3, 'triangle', 0.65);
        },
        65 + idx * 85,
      );
    });
  }

  public playError() {
    this.playTone(220, 155, 0.16, 'sawtooth', 0.65);
  }

  public playMissionFailed() {
    const notes = [311.13, 261.63, 207.65, 146.83];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playTone(freq, freq * 0.96, 0.28, 'sawtooth', 0.7);
      }, idx * 120);
    });
  }

  public playLaserShot() {
    this.playTone(960, 210, 0.13, 'sawtooth', 0.65);
    this.playTone(620, 140, 0.11, 'triangle', 0.45);
  }

  public playReload() {
    this.playTone(280, 420, 0.1, 'triangle', 0.55);
    window.setTimeout(() => {
      this.playTone(540, 720, 0.12, 'sine', 0.6);
    }, 110);
  }

  public playDodge() {
    this.playTone(240, 115, 0.18, 'sine', 0.7);
  }

  public playTargetHit() {
    this.playTone(840, 1280, 0.08, 'triangle', 0.6);
  }

  public playEnemyDefeated() {
    this.playTone(260, 92, 0.24, 'sawtooth', 0.7);
    window.setTimeout(() => {
      this.playTone(740, 1040, 0.16, 'triangle', 0.55);
    }, 90);
  }

  public playPlayerHit() {
    this.playTone(170, 68, 0.22, 'sawtooth', 0.85);
  }

  public playPlayerDefeated() {
    const notes = [246.94, 196.0, 146.83, 98.0];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playTone(freq, freq * 0.9, 0.34, 'sawtooth', 0.75);
      }, idx * 125);
    });
  }

  public playRespawn() {
    const notes = [293.66, 369.99, 440, 587.33];
    notes.forEach((freq, idx) => {
      window.setTimeout(() => {
        this.playTone(freq, freq * 1.01, 0.24, 'triangle', 0.68);
      }, idx * 80);
    });
  }

  public dispose() {
    this.droneOscA?.stop();
    this.droneOscB?.stop();
    this.droneOscA = null;
    this.droneOscB = null;
    this.started = false;
  }
}

export const soundEngine = new SoundEngine();
