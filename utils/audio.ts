class AudioSynth {
  private ctx: AudioContext | null = null;
  private gain: GainNode | null = null;

  constructor() {
    try {
      // @ts-ignore
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.gain = this.ctx.createGain();
      this.gain.connect(this.ctx.destination);
    } catch (e) {
      console.warn('Web Audio API not supported');
    }
  }

  private ensureContext() {
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq: number, type: OscillatorType, duration: number, volume: number = 0.1) {
    if (!this.ctx || !this.gain) return;
    this.ensureContext();

    const osc = this.ctx.createOscillator();
    const tempGain = this.ctx.createGain();
    
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    tempGain.gain.setValueAtTime(volume, this.ctx.currentTime);
    tempGain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(tempGain);
    tempGain.connect(this.gain);
    
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playClick() {
    this.playTone(800, 'sine', 0.1, 0.05);
  }

  playSuccess() {
    this.playTone(600, 'sine', 0.1, 0.1);
    setTimeout(() => this.playTone(800, 'sine', 0.2, 0.1), 100);
  }

  playFailure() {
    this.playTone(300, 'sawtooth', 0.2, 0.1);
    setTimeout(() => this.playTone(200, 'sawtooth', 0.3, 0.1), 150);
  }

  playWin() {
    [400, 500, 600, 800].forEach((freq, i) => {
        setTimeout(() => this.playTone(freq, 'square', 0.2, 0.1), i * 150);
    });
  }

  playBgMusicStart() {
      // Very simple ambient loop simulation not to be annoying
      // In a real app, use an AudioBufferSourceNode with a loaded mp3
  }
}

export const sfx = new AudioSynth();
