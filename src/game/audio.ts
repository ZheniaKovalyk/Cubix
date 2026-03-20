class AudioManager {
  private audioContext?: AudioContext;
  private musicEnabled = true;
  private musicTimer?: number;

  private ensureContext() {
    if (!this.audioContext) {
      this.audioContext = new AudioContext();
    }
    if (this.audioContext.state === 'suspended') {
      void this.audioContext.resume();
    }
    return this.audioContext;
  }

  setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (!enabled) {
      this.stopMusic();
    }
  }

  startMusic() {
    if (!this.musicEnabled || this.musicTimer) return;
    const melody = [196, 247, 294, 247, 196, 165, 196, 247];
    let index = 0;
    this.musicTimer = window.setInterval(() => {
      if (!this.musicEnabled) return;
      const freq = melody[index % melody.length];
      this.playTone(freq, 0.16, 'triangle', 0.025);
      index += 1;
    }, 260);
  }

  stopMusic() {
    if (this.musicTimer) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = undefined;
    }
  }

  playMove() {
    this.playTone(220, 0.04, 'square', 0.02);
  }

  playRotate() {
    this.playTone(420, 0.06, 'triangle', 0.03);
  }

  playLineClear() {
    this.playTone(620, 0.08, 'square', 0.03);
    window.setTimeout(() => this.playTone(840, 0.09, 'triangle', 0.035), 70);
  }

  playMenuClick() {
    this.playTone(330, 0.05, 'triangle', 0.03);
  }

  playGameOver() {
    this.playTone(180, 0.15, 'sawtooth', 0.03);
    window.setTimeout(() => this.playTone(130, 0.22, 'sawtooth', 0.03), 160);
  }

  private playTone(frequency: number, duration: number, type: OscillatorType, gainValue: number) {
    try {
      const context = this.ensureContext();
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(gainValue, context.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);
      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start();
      oscillator.stop(context.currentTime + duration);
    } catch {
      // ignore audio errors on unsupported browsers
    }
  }
}

export const audioManager = new AudioManager();
