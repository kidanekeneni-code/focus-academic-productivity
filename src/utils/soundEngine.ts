/**
 * Synthetic Web Audio API Sound Engine
 * Generates ambient focus sounds and chimes natively without external asset downloads
 */

class SoundEngine {
  private audioCtx: AudioContext | null = null;
  private currentSource: AudioNode | null = null;
  private gainNode: GainNode | null = null;
  private currentTheme: string = 'none';

  private initContext(): AudioContext {
    if (!this.audioCtx) {
      const AudioCtxClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume();
    }
    return this.audioCtx;
  }

  public playAmbient(theme: string, volume: number = 0.5): void {
    if (theme === 'none' || volume <= 0) {
      this.stopAmbient();
      return;
    }

    try {
      const ctx = this.initContext();
      this.stopAmbient();
      this.currentTheme = theme;

      this.gainNode = ctx.createGain();
      this.gainNode.gain.setValueAtTime(Math.min(1, Math.max(0, volume * 0.4)), ctx.currentTime);
      this.gainNode.connect(ctx.destination);

      if (theme === 'rain') {
        this.playRain(ctx, this.gainNode);
      } else if (theme === 'white_noise') {
        this.playWhiteNoise(ctx, this.gainNode);
      } else if (theme === 'library') {
        this.playLibrary(ctx, this.gainNode);
      } else if (theme === 'alpha_wave') {
        this.playAlphaWave(ctx, this.gainNode);
      }
    } catch {
      // Audio autoplay policy fallback
    }
  }

  public setVolume(volume: number): void {
    if (this.gainNode && this.audioCtx) {
      this.gainNode.gain.setValueAtTime(Math.min(1, Math.max(0, volume * 0.4)), this.audioCtx.currentTime);
    }
  }

  public stopAmbient(): void {
    if (this.currentSource) {
      try {
        (this.currentSource as AudioBufferSourceNode).stop();
        this.currentSource.disconnect();
      } catch {
        // Already stopped
      }
      this.currentSource = null;
    }
    this.currentTheme = 'none';
  }

  public playCompletionChime(): void {
    try {
      const ctx = this.initContext();
      const now = ctx.currentTime;

      // Soft harmonic chime chords (C5, G5, C6)
      const frequencies = [523.25, 783.99, 1046.5];
      frequencies.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const chimeGain = ctx.createGain();

        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);

        const startTime = now + idx * 0.08;
        chimeGain.gain.setValueAtTime(0, startTime);
        chimeGain.gain.linearRampToValueAtTime(0.15, startTime + 0.05);
        chimeGain.gain.exponentialRampToValueAtTime(0.0001, startTime + 2.0);

        osc.connect(chimeGain);
        chimeGain.connect(ctx.destination);

        osc.start(startTime);
        osc.stop(startTime + 2.2);
      });
    } catch {
      // Audio context error
    }
  }

  private playWhiteNoise(ctx: AudioContext, destination: AudioNode): void {
    const bufferSize = ctx.sampleRate * 2;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      output[i] = Math.random() * 2 - 1;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filter to make it warm, not harsh
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(800, ctx.currentTime);

    whiteNoise.connect(filter);
    filter.connect(destination);
    whiteNoise.start();
    this.currentSource = whiteNoise;
  }

  private playRain(ctx: AudioContext, destination: AudioNode): void {
    const bufferSize = ctx.sampleRate * 3;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    // Pink noise generation for rain
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11;
      b6 = white * 0.115926;
    }

    const rainSource = ctx.createBufferSource();
    rainSource.buffer = buffer;
    rainSource.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1000, ctx.currentTime);
    filter.Q.setValueAtTime(0.8, ctx.currentTime);

    rainSource.connect(filter);
    filter.connect(destination);
    rainSource.start();
    this.currentSource = rainSource;
  }

  private playLibrary(ctx: AudioContext, destination: AudioNode): void {
    // Gentle deep warm resonance
    const bufferSize = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.2;
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(250, ctx.currentTime);

    source.connect(filter);
    filter.connect(destination);
    source.start();
    this.currentSource = source;
  }

  private playAlphaWave(ctx: AudioContext, destination: AudioNode): void {
    // 432 Hz carrier and 442 Hz (10 Hz alpha wave difference)
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    osc1.frequency.setValueAtTime(432, ctx.currentTime);
    osc2.frequency.setValueAtTime(442, ctx.currentTime);

    const waveGain = ctx.createGain();
    waveGain.gain.setValueAtTime(0.3, ctx.currentTime);

    osc1.connect(waveGain);
    osc2.connect(waveGain);
    waveGain.connect(destination);

    osc1.start();
    osc2.start();

    // Store dummy node for stopping
    this.currentSource = osc1;
  }
}

export const soundEngine = new SoundEngine();
