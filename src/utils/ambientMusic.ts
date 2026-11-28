/**
 * Contextual Procedural Audio Engine for HTXLNT 52.8 m³/ngày 3D BIM Showcase
 * 100% pure Web Audio API synthesis (zero external URLs, instant crossfade between modes).
 *
 * Three unmistakably distinct soundscapes routed through isolated per-mode buses:
 *   1. 'ecotech'    — Công nghệ Xanh · Thủy lực:
 *                     Bright, uplifting eco-engineering underscore in C Lydian / Gmaj9:
 *                     lively crystalline kalimba/marimba melody + airy glass pad +
 *                     gentle purified-water breeze shimmer.
 *   2. 'hydraulics' — Sục khí & Dòng chảy bể:
 *                     Pure realistic WWTP plant acoustics (zero music chords):
 *                     stereo T05/T07B weir overflow cascade + continuous MBBR fine-bubble
 *                     aeration diffuser bubbling + sparkling surface water droplets.
 *   3. 'studio'     — Trình diễn Kỹ thuật BIM:
 *                     Modern architectural/corporate BIM presentation score at 92 BPM:
 *                     warm Rhodes electric piano chords + deep bass + soft rhythmic pulse +
 *                     precision tech arpeggio (zero water noise, ideal for client demos).
 */

export type AmbientMusicMode = 'ecotech' | 'hydraulics' | 'studio';

export interface AmbientMusicModeMeta {
  id: AmbientMusicMode;
  label: string;
  shortLabel: string;
  badge: string;
  description: string;
}

export const AMBIENT_MUSIC_MODES: AmbientMusicModeMeta[] = [
  {
    id: 'ecotech',
    label: 'Công nghệ Xanh · Thủy lực',
    shortLabel: 'Công nghệ Xanh',
    badge: 'Nhạc + Nước nhẹ',
    description: 'Giai điệu marimba trong trẻo, hợp âm pad ấm & tiếng dòng nước tinh khiết nhẹ',
  },
  {
    id: 'hydraulics',
    label: 'Sục khí & Dòng chảy bể',
    shortLabel: 'Sục khí & Dòng chảy',
    badge: 'Thuần âm bể',
    description: 'Thuần tiếng vận hành thực tế: nước tràn máng răng cưa & sục bọt khí mịn MBBR',
  },
  {
    id: 'studio',
    label: 'Trình diễn Kỹ thuật BIM',
    shortLabel: 'Trình diễn BIM',
    badge: 'Nhạc thuyết trình',
    description: 'Nhạc nền trình chiếu 92 BPM với piano điện Rhodes & nhịp nhẹ (không tiếng nước)',
  },
];

// ---- Harmonic Palettes ----

// Mode 1 ('ecotech'): C Lydian / Gmaj9 — evokes clean water, sustainability, high-tech clarity
const ECOTECH_CHORDS: number[][] = [
  [130.81, 196.0, 246.94, 293.66, 369.99], // Cmaj9#11 (C3 G3 B3 D4 F#4)
  [146.83, 220.0, 293.66, 369.99, 440.0], // D6/9 (D3 A3 D4 F#4 A4)
  [164.81, 246.94, 293.66, 392.0, 493.88], // Em9 (E3 B3 D4 G4 B4)
  [196.0, 246.94, 293.66, 369.99, 440.0], // Gmaj9 (G3 B3 D4 F#4 A4)
];
const ECOTECH_PLUCK_SCALE = [
  293.66, // D4
  329.63, // E4
  369.99, // F#4
  392.0, // G4
  440.0, // A4
  493.88, // B4
  587.33, // D5
  659.25, // E5
  739.99, // F#5
  783.99, // G5
];

// Mode 3 ('studio'): Dmaj9 / Bm9 / Gmaj9 / Aadd9 — modern rhythmic architectural showcase (92 BPM)
const STUDIO_CHORDS: { rootBass: number; voicing: number[] }[] = [
  { rootBass: 73.42, voicing: [146.83, 220.0, 277.18, 329.63, 369.99] }, // Dmaj9
  { rootBass: 61.74, voicing: [123.47, 185.0, 220.0, 277.18, 293.66] }, // Bm9
  { rootBass: 98.0, voicing: [196.0, 246.94, 293.66, 369.99, 440.0] }, // Gmaj9
  { rootBass: 55.0, voicing: [110.0, 164.81, 220.0, 277.18, 329.63] }, // Aadd9
];
const STUDIO_ARP_NOTES = [
  293.66, // D4
  329.63, // E4
  369.99, // F#4
  440.0, // A4
  493.88, // B4
  554.37, // C#5
  587.33, // D5
  659.25, // E5
];

/**
 * Seamless stereo pink-noise buffer (6s) with circular crossfade — properly normalized RMS, zero loop click.
 */
function createSeamlessPinkNoiseBuffer(ctx: AudioContext, durationSec = 6): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * durationSec);
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  const fadeSamples = Math.floor(ctx.sampleRate * 0.5);

  for (let ch = 0; ch < 2; ch++) {
    const raw = new Float32Array(length + fadeSamples);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;

    for (let i = 0; i < raw.length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.969 * b2 + white * 0.153852;
      b3 = 0.8665 * b3 + white * 0.3104856;
      b4 = 0.55 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.016898;
      // Normalized pink noise gain (~0.18 RMS) so filtered hydraulic beds are clearly audible
      raw[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.18;
      b6 = white * 0.115926;
    }

    const out = buffer.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      if (i < fadeSamples) {
        const t = i / fadeSamples;
        const fadeIn = Math.sin(t * Math.PI * 0.5);
        const fadeOut = Math.cos(t * Math.PI * 0.5);
        out[i] = raw[i] * fadeIn + raw[length + i] * fadeOut;
      } else {
        out[i] = raw[i];
      }
    }
  }
  return buffer;
}

/**
 * Clean silky algorithmic reverb impulse response (2.2s) with gentle high-frequency damping.
 */
function createCleanReverbIR(ctx: AudioContext, durationSec = 2.2, decay = 2.8): AudioBuffer {
  const length = Math.floor(ctx.sampleRate * durationSec);
  const ir = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = ir.getChannelData(ch);
    let lp = 0;
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.pow(1 - t, decay);
      const attack = Math.min(1, i / (ctx.sampleRate * 0.016));
      const white = Math.random() * 2 - 1;
      lp = lp * 0.66 + white * 0.34;
      data[i] = lp * env * attack * 0.42;
    }
  }
  return ir;
}

export class AmbientMusicEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private freqBins: Uint8Array<ArrayBuffer> | null = null;

  // Isolated per-mode stereo buses (enables instant 180ms crossfade with zero voice bleed)
  private modeBuses: Record<AmbientMusicMode, { dry: GainNode; wet: GainNode; master: GainNode }> | null =
    null;

  // Continuous water & aeration noise beds
  private waterNodes: AudioNode[] = [];
  private pinkNoiseBuffer: AudioBuffer | null = null;

  private isPlaying = false;
  private volume = 0.45;
  private mode: AmbientMusicMode = 'ecotech';
  private modeGeneration = 0;

  // Timers & musical state
  private chordTimer: number | null = null;
  private motifTimer: number | null = null;
  private dropletTimer: number | null = null;
  private bubbleTimer: number | null = null;
  private pulseTimer: number | null = null;
  private teardownTimer: number | null = null;

  private chordIdx = 0;
  private motifStep = 0;
  private studioBeat = 0;

  private computeMasterGainValue(): number {
    if (this.volume <= 0.001) return 0.0001;
    // Perceptually smooth volume curve, clearly audible at default 45% on laptop speakers
    return Math.max(0.0001, Math.pow(this.volume, 1.3) * 1.05);
  }

  private ensureContext(): AudioContext {
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const dcFilter = ctx.createBiquadFilter();
      dcFilter.type = 'highpass';
      dcFilter.frequency.value = 30;

      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -9;
      limiter.knee.value = 16;
      limiter.ratio.value = 4.5;
      limiter.attack.value = 0.008;
      limiter.release.value = 0.22;

      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      analyser.smoothingTimeConstant = 0.72;
      this.analyser = analyser;
      this.freqBins = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));

      const master = ctx.createGain();
      master.gain.value = 0.0001;

      const reverb = ctx.createConvolver();
      reverb.buffer = createCleanReverbIR(ctx, 2.2, 2.8);

      const reverbFilter = ctx.createBiquadFilter();
      reverbFilter.type = 'lowpass';
      reverbFilter.frequency.value = 3400;

      reverb.connect(reverbFilter);
      reverbFilter.connect(master);

      const makeModeBus = (wetAmount: number) => {
        const modeMaster = ctx.createGain();
        modeMaster.gain.value = 0.0001;

        const dry = ctx.createGain();
        dry.gain.value = 0.88;

        const wet = ctx.createGain();
        wet.gain.value = wetAmount;

        dry.connect(modeMaster);
        wet.connect(modeMaster);
        modeMaster.connect(master);

        // Also send wet branch through shared algorithmic reverb
        const reverbTap = ctx.createGain();
        reverbTap.gain.value = wetAmount;
        modeMaster.connect(reverbTap);
        reverbTap.connect(reverb);

        return { dry, wet, master: modeMaster };
      };

      this.modeBuses = {
        ecotech: makeModeBus(0.34),
        hydraulics: makeModeBus(0.18),
        studio: makeModeBus(0.28),
      };

      master.connect(dcFilter);
      dcFilter.connect(limiter);
      limiter.connect(analyser);
      analyser.connect(ctx.destination);

      this.masterGain = master;
      this.pinkNoiseBuffer = createSeamlessPinkNoiseBuffer(ctx, 6);
    }
    return this.ctx;
  }

  public getIsPlaying(): boolean {
    return this.isPlaying;
  }

  public getMode(): AmbientMusicMode {
    return this.mode;
  }

  public getVolume(): number {
    return this.volume;
  }

  /**
   * Returns real-time normalized [0..1] frequency bar heights for UI live equalizer feedback.
   */
  public getVisualizerBars(barCount = 4): number[] {
    if (!this.isPlaying || !this.analyser || !this.freqBins) {
      return new Array(barCount).fill(0);
    }
    this.analyser.getByteFrequencyData(this.freqBins);
    const bins = this.freqBins;
    const result: number[] = [];
    // Focus on musically active lower-to-upper bins (0..22 of 32)
    const usable = Math.min(bins.length, 24);
    const step = Math.max(1, Math.floor(usable / barCount));
    for (let b = 0; b < barCount; b++) {
      let sum = 0;
      const start = b * step;
      const end = Math.min(usable, start + step);
      for (let i = start; i < end; i++) {
        sum += bins[i];
      }
      const avg = sum / Math.max(1, end - start);
      result.push(Math.min(1, avg / 185));
    }
    return result;
  }

  public setVolume(vol: number): void {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.masterGain && this.isPlaying) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.computeMasterGainValue(), now, 0.06);
    }
  }

  public setMode(nextMode: AmbientMusicMode): void {
    const changed = this.mode !== nextMode;
    this.mode = nextMode;
    if (!changed) return;

    this.modeGeneration++;
    this.chordIdx = 0;
    this.motifStep = 0;
    this.studioBeat = 0;

    if (this.isPlaying) {
      this.clearTimers();
      this.crossfadeModeBuses(0.16);
      this.startSchedulers();
    }
  }

  public async start(): Promise<void> {
    if (this.teardownTimer !== null) {
      window.clearTimeout(this.teardownTimer);
      this.teardownTimer = null;
    }

    const ctx = this.ensureContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
    if (this.isPlaying) return;
    this.isPlaying = true;
    this.modeGeneration++;

    const now = ctx.currentTime;
    if (this.masterGain) {
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(0.0001, this.masterGain.gain.value), now);
      this.masterGain.gain.linearRampToValueAtTime(this.computeMasterGainValue(), now + 0.35);
    }

    this.ensureHydraulicBeds();
    this.crossfadeModeBuses(0.14);
    this.startSchedulers();
  }

  public stop(): void {
    if (!this.isPlaying) return;
    this.isPlaying = false;
    this.modeGeneration++;
    this.clearTimers();

    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.14);
    }

    if (this.teardownTimer !== null) {
      window.clearTimeout(this.teardownTimer);
    }
    this.teardownTimer = window.setTimeout(() => {
      this.teardownTimer = null;
      if (!this.isPlaying) {
        this.teardownHydraulicBeds();
      }
    }, 650);
  }

  public dispose(): void {
    this.isPlaying = false;
    this.modeGeneration++;
    this.clearTimers();
    if (this.teardownTimer !== null) {
      window.clearTimeout(this.teardownTimer);
      this.teardownTimer = null;
    }
    this.teardownHydraulicBeds();
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
    this.masterGain = null;
    this.analyser = null;
    this.freqBins = null;
    this.modeBuses = null;
    this.pinkNoiseBuffer = null;
  }

  private clearTimers(): void {
    if (this.chordTimer !== null) {
      window.clearTimeout(this.chordTimer);
      this.chordTimer = null;
    }
    if (this.motifTimer !== null) {
      window.clearTimeout(this.motifTimer);
      this.motifTimer = null;
    }
    if (this.dropletTimer !== null) {
      window.clearTimeout(this.dropletTimer);
      this.dropletTimer = null;
    }
    if (this.bubbleTimer !== null) {
      window.clearTimeout(this.bubbleTimer);
      this.bubbleTimer = null;
    }
    if (this.pulseTimer !== null) {
      window.clearTimeout(this.pulseTimer);
      this.pulseTimer = null;
    }
  }

  /**
   * Smoothly crossfades isolated mode buses within ~160ms so switching modes is
   * immediately audible with zero lingering bleed from the previous soundscape.
   */
  private crossfadeModeBuses(rampSec = 0.16): void {
    if (!this.ctx || !this.modeBuses) return;
    const now = this.ctx.currentTime;
    (['ecotech', 'hydraulics', 'studio'] as AmbientMusicMode[]).forEach((m) => {
      const bus = this.modeBuses![m].master.gain;
      const target = m === this.mode ? 1.0 : 0.0001;
      bus.cancelScheduledValues(now);
      bus.setValueAtTime(Math.max(0.0001, bus.value), now);
      bus.linearRampToValueAtTime(target, now + rampSec);
    });
  }

  // ---- Continuous Hydraulic Flow + MBBR Fine-Bubble Aeration Noise Beds ----

  private ensureHydraulicBeds(): void {
    if (!this.ctx || !this.modeBuses || !this.pinkNoiseBuffer) return;
    if (this.waterNodes.length > 0) return;

    const ctx = this.ctx;
    const now = ctx.currentTime;

    const attachFilteredStream = (
      targetBus: GainNode,
      baseFreq: number,
      q: number,
      lpFreq: number,
      lfoRate: number,
      lfoDepth: number,
      gainVal: number,
      panVal: number
    ) => {
      const src = ctx.createBufferSource();
      src.buffer = this.pinkNoiseBuffer!;
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(baseFreq, now);
      bp.Q.setValueAtTime(q, now);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(lpFreq, now);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(lfoRate, now);
      const lfoGain = ctx.createGain();
      lfoGain.gain.setValueAtTime(lfoDepth, now);
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);

      const g = ctx.createGain();
      g.gain.setValueAtTime(gainVal, now);

      src.connect(bp);
      bp.connect(lp);
      lp.connect(g);

      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) {
        pan.pan.setValueAtTime(panVal, now);
        g.connect(pan);
        pan.connect(targetBus);
        this.waterNodes.push(pan);
      } else {
        g.connect(targetBus);
      }

      src.start(now);
      lfo.start(now);
      this.waterNodes.push(src, bp, lp, lfo, lfoGain, g);
    };

    // 1. Eco-Tech subtle purified-water circulation sheen (gentle background layer under music)
    attachFilteredStream(this.modeBuses.ecotech.dry, 640, 1.0, 1450, 0.14, 140, 0.14, -0.25);
    attachFilteredStream(this.modeBuses.ecotech.dry, 980, 1.2, 1800, 0.19, 170, 0.1, 0.25);

    // 2. Hydraulics full-fidelity plant soundscape:
    //    - Stereo T05 sawtooth weir cascade + T07B overflow spray (mid-high sparkling stream)
    attachFilteredStream(this.modeBuses.hydraulics.dry, 520, 0.72, 2200, 0.16, 150, 0.48, -0.45);
    attachFilteredStream(this.modeBuses.hydraulics.dry, 960, 0.85, 2900, 0.23, 210, 0.42, 0.45);
    attachFilteredStream(this.modeBuses.hydraulics.dry, 2100, 1.1, 4200, 0.31, 380, 0.16, 0.0);

    //    - Deep submerged MBBR fine-bubble aeration grid hum & boil (T02 / T04)
    attachFilteredStream(this.modeBuses.hydraulics.dry, 220, 1.35, 560, 0.42, 55, 0.56, 0.0);

    // 3. Studio mode has ZERO water/noise beds (pure clean architectural presentation audio)
  }

  private teardownHydraulicBeds(): void {
    for (const node of this.waterNodes) {
      try {
        if ('stop' in node && typeof (node as AudioScheduledSourceNode).stop === 'function') {
          (node as AudioScheduledSourceNode).stop();
        }
        node.disconnect();
      } catch {
        // already stopped
      }
    }
    this.waterNodes = [];
  }

  // ---- Mode Schedulers ----

  private startSchedulers(): void {
    if (!this.isPlaying) return;
    const gen = this.modeGeneration;

    if (this.mode === 'ecotech') {
      this.scheduleEcoTechChord(gen);
      this.scheduleEcoTechMarimba(gen);
      this.scheduleDropletLoop(gen, 'ecotech', 2400, 5200, 0.055);
    } else if (this.mode === 'hydraulics') {
      // Immediate lively water droplets & continuous MBBR fine-bubble stream (ZERO music chords)
      this.scheduleDropletLoop(gen, 'hydraulics', 380, 1150, 0.115);
      this.scheduleContinuousBubbles(gen);
    } else {
      // Modern 92 BPM BIM presentation groove (Rhodes chords + soft pulse + bass + tech arpeggio)
      this.scheduleStudioPulseStep(gen);
    }
  }

  // ---- Mode 1: Eco-Tech Clean Water ('ecotech') ----

  private scheduleEcoTechChord(gen: number): void {
    if (!this.isPlaying || this.mode !== 'ecotech' || this.modeGeneration !== gen) return;
    const chord = ECOTECH_CHORDS[this.chordIdx % ECOTECH_CHORDS.length];
    this.chordIdx = (this.chordIdx + 1) % ECOTECH_CHORDS.length;

    const chordDur = 6.8;
    this.playAiryGlassPad(chord, chordDur);

    this.chordTimer = window.setTimeout(() => this.scheduleEcoTechChord(gen), (chordDur - 0.6) * 1000);
  }

  private scheduleEcoTechMarimba(gen: number): void {
    if (!this.isPlaying || this.mode !== 'ecotech' || this.modeGeneration !== gen) return;
    const pattern = [0, 2, 4, 6, 4, 3, 5, 7, 5, 2, 4, 8, 6, 4, 2, 5];
    const idx = pattern[this.motifStep % pattern.length];
    this.motifStep++;

    if (this.motifStep === 1 || Math.random() > 0.12) {
      const freq = ECOTECH_PLUCK_SCALE[idx];
      const pan = Math.sin(this.motifStep * 0.75) * 0.42;
      this.playCrystalMarimba(freq, 0.165 + Math.random() * 0.025, pan, 1.55);

      // Sparkling harmonic fifth/octave echo on accented steps
      if (this.motifStep % 3 === 0) {
        window.setTimeout(() => {
          if (!this.isPlaying || this.mode !== 'ecotech' || this.modeGeneration !== gen) return;
          const upper = ECOTECH_PLUCK_SCALE[Math.min(ECOTECH_PLUCK_SCALE.length - 1, idx + 2)];
          this.playCrystalMarimba(upper, 0.088, -pan * 0.8, 1.35);
        }, 190);
      }
    }

    const nextMs = 340 + Math.random() * 140;
    this.motifTimer = window.setTimeout(() => this.scheduleEcoTechMarimba(gen), nextMs);
  }

  // ---- Mode 2: Plant Hydraulics & MBBR Aeration ('hydraulics') ----

  private scheduleContinuousBubbles(gen: number): void {
    if (!this.isPlaying || this.mode !== 'hydraulics' || this.modeGeneration !== gen) return;

    // Spawn 1-2 natural underwater fine-bubble pops per burst for authentic MBBR tank boil
    this.playSubmergedBubble(0.085 + Math.random() * 0.055);
    if (Math.random() < 0.65) {
      window.setTimeout(() => {
        if (this.isPlaying && this.mode === 'hydraulics' && this.modeGeneration === gen) {
          this.playSubmergedBubble(0.065 + Math.random() * 0.045);
        }
      }, 45 + Math.random() * 65);
    }

    const nextMs = 95 + Math.random() * 115;
    this.bubbleTimer = window.setTimeout(() => this.scheduleContinuousBubbles(gen), nextMs);
  }

  private scheduleDropletLoop(
    gen: number,
    targetMode: 'ecotech' | 'hydraulics',
    minMs: number,
    maxMs: number,
    amp: number
  ): void {
    if (!this.isPlaying || this.mode !== targetMode || this.modeGeneration !== gen) return;

    this.playWaterDroplet(targetMode, amp);
    if (targetMode === 'hydraulics' && Math.random() < 0.42) {
      window.setTimeout(() => {
        if (this.isPlaying && this.mode === 'hydraulics' && this.modeGeneration === gen) {
          this.playWaterDroplet('hydraulics', amp * 0.78);
        }
      }, 95 + Math.random() * 130);
    }

    const nextMs = minMs + Math.random() * (maxMs - minMs);
    this.dropletTimer = window.setTimeout(
      () => this.scheduleDropletLoop(gen, targetMode, minMs, maxMs, amp),
      nextMs
    );
  }

  // ---- Mode 3: Architectural BIM Presentation Score ('studio' — 92 BPM Clock) ----

  private scheduleStudioPulseStep(gen: number): void {
    if (!this.isPlaying || this.mode !== 'studio' || this.modeGeneration !== gen) return;

    // 92 BPM -> 1 eighth-note step = 326 ms (16 steps = 2 bars per chord)
    const stepInChord = this.studioBeat % 16;
    const currentChord = STUDIO_CHORDS[Math.floor(this.studioBeat / 16) % STUDIO_CHORDS.length];

    // Step 0: Warm Rhodes chord voicing + deep supportive sub-bass
    if (stepInChord === 0) {
      this.playWarmRhodesChord(gen, currentChord.voicing, 4.9);
      this.playStudioBass(currentChord.rootBass, 2.4, 0.22);
    } else if (stepInChord === 8) {
      // Mid-bar gentle bass pickup
      this.playStudioBass(currentChord.rootBass, 2.2, 0.17);
    }

    // Soft modern corporate pulse: muted warm kick on beats 1 & 3 (steps 0, 6, 8)
    if (stepInChord === 0 || stepInChord === 6 || stepInChord === 8) {
      this.playSoftStudioKick(stepInChord === 6 ? 0.14 : 0.22);
    }

    // Crisp minimalist tech rim/tick on beats 2 & 4 (steps 4, 12) + subtle hi-tick
    if (stepInChord === 4 || stepInChord === 12) {
      this.playSoftStudioTick(0.075, 1650);
    } else if (stepInChord % 2 === 1) {
      this.playSoftStudioTick(0.028, 3200);
    }

    // Syncopated precision Rhodes/bell arpeggio locked to BPM grid
    const arpMap: Record<number, number> = {
      0: 0,
      3: 2,
      6: 4,
      8: 5,
      10: 3,
      12: 6,
      14: 4,
    };
    if (stepInChord in arpMap) {
      const noteIdx = arpMap[stepInChord];
      const freq = STUDIO_ARP_NOTES[noteIdx];
      const pan = ((stepInChord % 4) - 1.5) * 0.16;
      this.playRhodesNote(freq, 0.105, 1.25, pan);
    }

    this.studioBeat++;
    this.pulseTimer = window.setTimeout(() => this.scheduleStudioPulseStep(gen), 326);
  }

  // ---- Synthesized Instrument Voices ----

  /**
   * Airy eco-tech glass pad routed into ecotechBus.
   */
  private playAiryGlassPad(freqs: number[], durationSec: number): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses.ecotech;

    const padBus = ctx.createGain();
    padBus.gain.setValueAtTime(0.0001, now);
    padBus.gain.linearRampToValueAtTime(0.14, now + 1.3);
    padBus.gain.setValueAtTime(0.14, now + durationSec - 1.8);
    padBus.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1150, now);
    lp.frequency.linearRampToValueAtTime(1750, now + durationSec * 0.5);
    lp.frequency.linearRampToValueAtTime(980, now + durationSec);

    padBus.connect(lp);
    lp.connect(bus.dry);

    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(f, now);
      osc.detune.setValueAtTime((idx - 2) * 4.0, now);

      const g = ctx.createGain();
      g.gain.setValueAtTime(idx === 0 ? 0.34 : 0.18, now);

      osc.connect(g);
      g.connect(padBus);
      osc.start(now);
      osc.stop(now + durationSec + 0.12);
    });
  }

  /**
   * Clean crystalline marimba/kalimba voice routed into ecotechBus.
   */
  private playCrystalMarimba(freq: number, peakGain: number, panVal = 0, releaseSec = 1.55): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses.ecotech;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.01);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.28, now + 0.32);
    env.gain.exponentialRampToValueAtTime(0.0001, now + releaseSec);

    const osc1 = ctx.createOscillator();
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(freq, now);

    // Classic marimba 4x overtone (2 octaves up), fast decay for crisp woody/crystal attack
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 4, now);
    const overtoneGain = ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);
    overtoneGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.085);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3200, now);

    osc1.connect(lp);
    osc2.connect(overtoneGain);
    overtoneGain.connect(lp);
    lp.connect(env);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.setValueAtTime(panVal, now);
      env.connect(pan);
      pan.connect(bus.dry);
    } else {
      env.connect(bus.dry);
    }

    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + releaseSec + 0.08);
    osc2.stop(now + 0.12);
  }

  /**
   * Warm Rhodes electric piano chord routed into studioBus.
   */
  private playWarmRhodesChord(gen: number, freqs: number[], durationSec: number): void {
    freqs.forEach((f, idx) => {
      const delayMs = idx * 36;
      window.setTimeout(() => {
        if (!this.isPlaying || this.mode !== 'studio' || this.modeGeneration !== gen) return;
        const pan = (idx - (freqs.length - 1) / 2) * 0.18;
        this.playRhodesNote(f, idx === 0 ? 0.135 : 0.088, durationSec * 0.92, pan);
      }, delayMs);
    });
  }

  private playRhodesNote(freq: number, peakGain: number, durationSec: number, panVal = 0): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses.studio;

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.018);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.45, now + 0.48);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    const fundamental = ctx.createOscillator();
    fundamental.type = 'sine';
    fundamental.frequency.setValueAtTime(freq, now);

    // Classic electric piano tine (3x partial)
    const tine = ctx.createOscillator();
    tine.type = 'sine';
    tine.frequency.setValueAtTime(freq * 3, now);
    const tineGain = ctx.createGain();
    tineGain.gain.setValueAtTime(0.14, now);
    tineGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.24);

    // Subtle tremolo LFO
    const trem = ctx.createOscillator();
    trem.type = 'sine';
    trem.frequency.setValueAtTime(3.6, now);
    const tremDepth = ctx.createGain();
    tremDepth.gain.setValueAtTime(peakGain * 0.08, now);
    trem.connect(tremDepth);
    tremDepth.connect(env.gain);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(2200, now);

    fundamental.connect(lp);
    tine.connect(tineGain);
    tineGain.connect(lp);
    lp.connect(env);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    if (pan) {
      pan.pan.setValueAtTime(panVal, now);
      env.connect(pan);
      pan.connect(bus.dry);
    } else {
      env.connect(bus.dry);
    }

    fundamental.start(now);
    tine.start(now);
    trem.start(now);
    fundamental.stop(now + durationSec + 0.1);
    tine.stop(now + 0.3);
    trem.stop(now + durationSec + 0.1);
  }

  /**
   * Warm deep bass underpinning Studio BIM presentation mode.
   */
  private playStudioBass(freq: number, durationSec: number, peakGain: number): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses.studio;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(260, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.03);
    env.gain.exponentialRampToValueAtTime(peakGain * 0.55, now + 0.45);
    env.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

    osc.connect(lp);
    lp.connect(env);
    env.connect(bus.dry);

    osc.start(now);
    osc.stop(now + durationSec + 0.08);
  }

  /**
   * Soft muted studio pulse kick (gives Studio mode an unmistakably crisp corporate groove).
   */
  private playSoftStudioKick(peakGain: number): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses.studio;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(105, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.11);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.006);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);

    osc.connect(env);
    env.connect(bus.dry);

    osc.start(now);
    osc.stop(now + 0.2);
  }

  /**
   * Minimalist precision clock tick / soft wood-rim for Studio BIM presentation score.
   */
  private playSoftStudioTick(peakGain: number, freq: number): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses.studio;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 0.65, now + 0.028);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(freq, now);
    bp.Q.setValueAtTime(2.4, now);

    const env = ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(peakGain, now + 0.003);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

    osc.connect(bp);
    bp.connect(env);
    env.connect(bus.dry);

    osc.start(now);
    osc.stop(now + 0.055);
  }

  /**
   * Natural acoustic water droplet (Minnaert upward resonant pitch sweep).
   */
  private playWaterDroplet(targetMode: 'ecotech' | 'hydraulics', baseAmp: number): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses[targetMode];

    const startFreq = 760 + Math.random() * 1020;
    const endFreq = startFreq * (1.44 + Math.random() * 0.36);
    const dur = 0.06 + Math.random() * 0.055;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + dur);

    const gain = ctx.createGain();
    const peak = baseAmp * (0.72 + Math.random() * 0.52);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.025);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    osc.connect(gain);
    if (pan) {
      pan.pan.setValueAtTime((Math.random() - 0.5) * 0.85, now);
      gain.connect(pan);
      pan.connect(bus.dry);
    } else {
      gain.connect(bus.dry);
    }

    osc.start(now);
    osc.stop(now + dur + 0.045);
  }

  /**
   * Realistic submerged MBBR fine-bubble pop routed into hydraulicsBus.
   */
  private playSubmergedBubble(peakGain: number): void {
    if (!this.ctx || !this.modeBuses) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const bus = this.modeBuses.hydraulics;

    const startF = 210 + Math.random() * 340;
    const dur = 0.038 + Math.random() * 0.042;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startF, now);
    osc.frequency.exponentialRampToValueAtTime(startF * (1.65 + Math.random() * 0.45), now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(peakGain, now + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur + 0.018);

    const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
    osc.connect(g);
    if (pan) {
      pan.pan.setValueAtTime((Math.random() - 0.5) * 0.9, now);
      g.connect(pan);
      pan.connect(bus.dry);
    } else {
      g.connect(bus.dry);
    }

    osc.start(now);
    osc.stop(now + dur + 0.04);
  }
}
