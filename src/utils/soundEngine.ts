class SoundEngine {
  private ctx: AudioContext | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  public muted = false;

  private ensureContext(): AudioContext | null {
    if (this.muted || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.noiseBuffer && this.ctx) {
      const length = this.ctx.sampleRate * 1.4;
      const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < length; i++) {
        const white = Math.random() * 2 - 1;
        // Blend white and gently filtered noise for papery / metallic textures
        lastOut = (lastOut + 0.08 * white) / 1.08;
        data[i] = white * 0.65 + lastOut * 1.8;
      }
      this.noiseBuffer = buffer;
    }
    return this.ctx;
  }

  public unlock(): void {
    this.ensureContext();
  }

  public playHoverTick(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.032);
    gain.gain.setValueAtTime(0.025, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.038);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  public playPackShake(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    // Two quick metallic crinkles
    for (let i = 0; i < 3; i++) {
      const start = now + i * 0.085;
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(3400 + i * 700, start);
      filter.Q.setValueAtTime(2.6, start);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(0.09, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.08);

      src.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      src.start(start, Math.random() * 0.4, 0.09);
    }
  }

  public playPackRip(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    // 1. Crisp serrated foil rip sweep
    const ripSrc = ctx.createBufferSource();
    ripSrc.buffer = this.noiseBuffer;

    const ripFilter = ctx.createBiquadFilter();
    ripFilter.type = 'bandpass';
    ripFilter.frequency.setValueAtTime(1600, now);
    ripFilter.frequency.exponentialRampToValueAtTime(6200, now + 0.22);
    ripFilter.frequency.exponentialRampToValueAtTime(2400, now + 0.48);
    ripFilter.Q.setValueAtTime(1.5, now);

    const ripGain = ctx.createGain();
    ripGain.gain.setValueAtTime(0.0001, now);
    ripGain.gain.linearRampToValueAtTime(0.28, now + 0.03);
    ripGain.gain.setValueAtTime(0.22, now + 0.16);
    ripGain.gain.exponentialRampToValueAtTime(0.001, now + 0.52);

    // Subtle amplitude flutter simulating tear notches
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.type = 'square';
    lfo.frequency.setValueAtTime(34, now);
    lfoGain.gain.setValueAtTime(0.045, now);
    lfo.connect(lfoGain);
    lfoGain.connect(ripGain.gain);

    ripSrc.connect(ripFilter);
    ripFilter.connect(ripGain);
    ripGain.connect(ctx.destination);
    ripSrc.start(now, 0, 0.56);
    lfo.start(now);
    lfo.stop(now + 0.52);

    // 2. Crisp foil snap high transient
    const snap = ctx.createOscillator();
    const snapGain = ctx.createGain();
    snap.type = 'sine';
    snap.frequency.setValueAtTime(1320, now + 0.04);
    snap.frequency.exponentialRampToValueAtTime(420, now + 0.16);
    snapGain.gain.setValueAtTime(0.08, now + 0.04);
    snapGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    snap.connect(snapGain);
    snapGain.connect(ctx.destination);
    snap.start(now + 0.04);
    snap.stop(now + 0.2);

    // 3. Soft shimmering opener bloom
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const t = now + 0.18 + idx * 0.055;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(0.055, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.6);
    });
  }

  public playCardSwipe(): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.14);
    filter.Q.setValueAtTime(1.2, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.19);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now, Math.random() * 0.3, 0.22);
  }

  public playCardReveal(cardIndex: number): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Ascending pentatonic chime pitch for cards 1..5 to build anticipation
    const baseFreqs = [392.0, 440.0, 493.88, 587.33, 659.25];
    const root = baseFreqs[Math.min(Math.max(cardIndex, 0), baseFreqs.length - 1)];

    // Soft tactile pop
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(root * 0.5, now);
    pop.frequency.exponentialRampToValueAtTime(root, now + 0.06);
    popGain.gain.setValueAtTime(0.0001, now);
    popGain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    popGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
    pop.connect(popGain);
    popGain.connect(ctx.destination);
    pop.start(now);
    pop.stop(now + 0.28);

    // Warm shimmer harmonic
    const overtone = ctx.createOscillator();
    const overGain = ctx.createGain();
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(root * 2, now + 0.035);
    overGain.gain.setValueAtTime(0.0001, now + 0.035);
    overGain.gain.linearRampToValueAtTime(0.045, now + 0.06);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    overtone.connect(overGain);
    overGain.connect(ctx.destination);
    overtone.start(now + 0.035);
    overtone.stop(now + 0.45);
  }

  public playRareAnticipation(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Warm golden rising swell
    const freqs = [196, 293.66, 392];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f * 0.94, now);
      osc.frequency.exponentialRampToValueAtTime(f * 1.02, now + 0.65);

      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(idx === 0 ? 0.09 : 0.035, now + 0.42);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.75);
    });
  }

  public playRareHolographicReveal(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Soft dramatic bass boom
    const sub = ctx.createOscillator();
    const subGain = ctx.createGain();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, now);
    sub.frequency.exponentialRampToValueAtTime(48, now + 0.55);
    subGain.gain.setValueAtTime(0.24, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.68);
    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.7);

    // Radiant golden major-9th bell chord
    const chord = [523.25, 659.25, 783.99, 987.77, 1174.66];
    chord.forEach((freq, idx) => {
      const t = now + idx * 0.035;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.075 - idx * 0.006, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.65);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 1.7);
    });

    // High shimmering holographic twinkle cascade
    const twinkles = [1567.98, 1760.0, 2093.0, 2349.32, 2637.02, 3135.96];
    twinkles.forEach((freq, idx) => {
      const t = now + 0.14 + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.032, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.52);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.55);
    });
  }

  public playGalleryFan(): void {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const tones = [440, 523.25, 659.25];
    tones.forEach((freq, i) => {
      const t = now + i * 0.05;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(0.045, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.32);
    });
  }
}

export const soundEngine = new SoundEngine();
