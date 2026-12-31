import greeting from '../config/greeting';

/**
 * Tiny original sound engine — no audio files, everything is synthesised with WebAudio.
 * Nothing is created until the first user gesture (unlock()). Every call is defensive:
 * if audio is unavailable or blocked, the experience carries on silently.
 */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.musicBus = null;
    this.sfxBus = null;
    this.noiseBuffer = null;
    this.muted = false;
    this.musicOn = false;
    this.timer = null;
    this.nextNoteTime = 0;
    this.step = 0;
    this.unlocked = false;
  }

  unlock() {
    if (typeof window === 'undefined') return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      if (!this.ctx) {
        this.ctx = new AC();
        this.master = this.ctx.createGain();
        this.master.gain.value = this.muted ? 0 : 1;
        this.master.connect(this.ctx.destination);

        this.musicBus = this.ctx.createGain();
        this.musicBus.gain.value = greeting.audio.musicVolume;
        this.musicBus.connect(this.master);

        this.sfxBus = this.ctx.createGain();
        this.sfxBus.gain.value = greeting.audio.sfxVolume;
        this.sfxBus.connect(this.master);

        const len = Math.floor(this.ctx.sampleRate * 1.2);
        this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const data = this.noiseBuffer.getChannelData(0);
        for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
      }
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      this.unlocked = true;
    } catch {
      this.ctx = null;
      this.unlocked = false;
    }
  }

  setMuted(muted) {
    this.muted = muted;
    if (this.master && this.ctx) {
      try {
        this.master.gain.setTargetAtTime(muted ? 0 : 1, this.ctx.currentTime, 0.04);
      } catch {
        /* ignore */
      }
    }
  }

  toggleMute() {
    this.setMuted(!this.muted);
    return this.muted;
  }

  /* ------------------------------------------------------------------ */
  /* low level helpers                                                    */
  /* ------------------------------------------------------------------ */
  _tone({
    freq = 440,
    endFreq = null,
    type = 'sine',
    dur = 0.25,
    gain = 0.2,
    at = 0,
    attack = 0.006,
    bus = null,
    filter = null,
    filterEnd = null,
  } = {}) {
    if (!this.ctx) return;
    try {
      const t0 = this.ctx.currentTime + at;
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(Math.max(20, freq), t0);
      if (endFreq) osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), t0 + dur);
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      let node = osc;
      if (filter) {
        const f = this.ctx.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.setValueAtTime(filter, t0);
        if (filterEnd) f.frequency.exponentialRampToValueAtTime(filterEnd, t0 + dur);
        f.Q.value = 0.8;
        node.connect(f);
        node = f;
      }
      node.connect(g);
      g.connect(bus || this.sfxBus);
      osc.start(t0);
      osc.stop(t0 + dur + 0.05);
    } catch {
      /* ignore */
    }
  }

  _noise({
    dur = 0.2,
    gain = 0.2,
    at = 0,
    type = 'bandpass',
    freq = 1200,
    endFreq = null,
    q = 1,
    attack = 0.005,
    bus = null,
  } = {}) {
    if (!this.ctx || !this.noiseBuffer) return;
    try {
      const t0 = this.ctx.currentTime + at;
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      src.loop = true;
      const f = this.ctx.createBiquadFilter();
      f.type = type;
      f.frequency.setValueAtTime(freq, t0);
      if (endFreq) f.frequency.exponentialRampToValueAtTime(Math.max(30, endFreq), t0 + dur);
      f.Q.value = q;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(Math.max(0.0002, gain), t0 + attack);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
      src.connect(f);
      f.connect(g);
      g.connect(bus || this.sfxBus);
      src.start(t0);
      src.stop(t0 + dur + 0.05);
    } catch {
      /* ignore */
    }
  }

  /* ------------------------------------------------------------------ */
  /* sound effects                                                        */
  /* ------------------------------------------------------------------ */
  play(name) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    try {
      switch (name) {
        case 'tap':
          this._tone({ freq: 520, endFreq: 780, dur: 0.09, gain: 0.14, type: 'sine' });
          break;
        case 'count':
          // little blip for the 3 · 2 · 1 countdown
          this._tone({ freq: 640, endFreq: 880, dur: 0.16, gain: 0.2, type: 'triangle' });
          this._tone({ freq: 1280, dur: 0.09, gain: 0.045, type: 'sine' });
          break;
        case 'pop':
          this._tone({ freq: 560, endFreq: 140, dur: 0.16, gain: 0.3, type: 'sine' });
          this._noise({ dur: 0.05, gain: 0.1, freq: 2400, q: 0.8 });
          break;
        case 'yawn':
          this._tone({ freq: 330, endFreq: 150, dur: 1.05, gain: 0.24, type: 'triangle', attack: 0.18, filter: 900, filterEnd: 380 });
          this._tone({ freq: 660, endFreq: 300, dur: 0.9, gain: 0.05, type: 'sine', attack: 0.2, at: 0.05 });
          break;
        case 'sneeze': {
          this._tone({ freq: 420, endFreq: 640, dur: 0.16, gain: 0.12, type: 'sine', at: 0 });
          this._noise({ dur: 0.2, gain: 0.34, freq: 2100, endFreq: 700, q: 0.9, at: 0.17 });
          this._tone({ freq: 760, endFreq: 280, dur: 0.24, gain: 0.22, type: 'triangle', at: 0.18 });
          this._tone({ freq: 560, endFreq: 200, dur: 0.2, gain: 0.16, type: 'sine', at: 0.3 });
          break;
        }
        case 'giggle':
          [900, 820, 760, 690, 640].forEach((f, i) => {
            this._tone({ freq: f, endFreq: f * 0.86, dur: 0.075, gain: 0.16, type: 'triangle', at: i * 0.075 });
          });
          break;
        case 'boing':
          this._tone({ freq: 190, endFreq: 420, dur: 0.18, gain: 0.2, type: 'triangle' });
          this._tone({ freq: 420, endFreq: 170, dur: 0.28, gain: 0.18, type: 'triangle', at: 0.18 });
          break;
        case 'bonk':
          this._tone({ freq: 170, endFreq: 78, dur: 0.14, gain: 0.34, type: 'sine' });
          this._noise({ dur: 0.07, gain: 0.16, freq: 500, q: 0.6, type: 'lowpass' });
          break;
        case 'thud':
          this._tone({ freq: 95, endFreq: 46, dur: 0.3, gain: 0.42, type: 'sine' });
          this._noise({ dur: 0.16, gain: 0.2, freq: 260, q: 0.5, type: 'lowpass' });
          break;
        case 'rattle':
          for (let i = 0; i < 6; i += 1) {
            this._noise({ dur: 0.05, gain: 0.16 + Math.random() * 0.1, at: i * 0.075, freq: 1800 + Math.random() * 1400, q: 2.4 });
            this._tone({ freq: 240 + Math.random() * 160, endFreq: 120, dur: 0.05, gain: 0.09, type: 'triangle', at: i * 0.075 });
          }
          break;
        case 'whoosh':
          this._noise({ dur: 0.6, gain: 0.2, freq: 420, endFreq: 2600, q: 1.4, attack: 0.22 });
          break;
        case 'sparkle':
          [1046.5, 1318.5, 1568, 2093].forEach((f, i) => {
            this._tone({ freq: f, dur: 0.42, gain: 0.1, type: 'sine', at: i * 0.055 });
            this._tone({ freq: f * 2, dur: 0.24, gain: 0.035, type: 'sine', at: i * 0.055 });
          });
          break;
        case 'chime':
          this._tone({ freq: 659.25, dur: 0.7, gain: 0.11, type: 'sine' });
          this._tone({ freq: 987.77, dur: 0.8, gain: 0.08, type: 'sine', at: 0.12 });
          break;
        case 'firework':
          this._tone({ freq: 130, endFreq: 38, dur: 0.5, gain: 0.36, type: 'sine' });
          this._noise({ dur: 0.5, gain: 0.2, freq: 900, endFreq: 160, q: 0.6, type: 'lowpass', attack: 0.01 });
          for (let i = 0; i < 7; i += 1) {
            this._noise({ dur: 0.035, gain: 0.07, at: 0.22 + i * 0.06 + Math.random() * 0.03, freq: 3200 + Math.random() * 1500, q: 3 });
          }
          break;
        case 'step':
          this._tone({ freq: 110, endFreq: 70, dur: 0.09, gain: 0.16, type: 'sine' });
          break;
        case 'hug': {
          [174.61, 261.63, 349.23, 440, 523.25].forEach((f, i) => {
            this._tone({ freq: f, dur: 2.2, gain: 0.075, type: 'sine', at: i * 0.07, attack: 0.5 });
            this._tone({ freq: f * 2, dur: 1.6, gain: 0.025, type: 'triangle', at: i * 0.07, attack: 0.5 });
          });
          break;
        }
        default:
          break;
      }
    } catch {
      /* sound must never break the show */
    }
  }

  /* ------------------------------------------------------------------ */
  /* original music-box loop                                              */
  /* ------------------------------------------------------------------ */
  startMusic() {
    this.musicOn = true;
    if (!this.ctx || this.timer) return;
    this.nextNoteTime = this.ctx.currentTime + 0.15;
    this.step = 0;
    this.timer = window.setInterval(() => this._schedule(), 180);
  }

  stopMusic() {
    this.musicOn = false;
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
  }

  _schedule() {
    if (!this.ctx || !this.musicOn || this.ctx.state !== 'running') return;
    const stepDur = 0.36; // ~83 bpm, eighth notes
    while (this.nextNoteTime < this.ctx.currentTime + 0.5) {
      this._playStep(this.step, this.nextNoteTime - this.ctx.currentTime);
      this.step = (this.step + 1) % 32;
      this.nextNoteTime += stepDur;
    }
  }

  _playStep(step, at) {
    // four bars: C — Am — F — G, gentle music-box arpeggio + sparse twinkle melody
    const chords = [
      [261.63, 329.63, 392.0, 523.25],
      [220.0, 261.63, 329.63, 440.0],
      [174.61, 220.0, 261.63, 349.23],
      [196.0, 246.94, 293.66, 392.0],
    ];
    const bass = [130.81, 110.0, 87.31, 98.0];
    const pattern = [0, 1, 2, 3, 2, 1, 2, 3];
    const bar = Math.floor(step / 8) % 4;
    const pos = step % 8;
    const chord = chords[bar];
    const note = chord[pattern[pos]];
    this._musicNote(note * 2, at, 0.5, 'sine');
    this._musicNote(note * 4, at, 0.07, 'sine');
    if (pos === 0) this._musicNote(bass[bar], at, 0.42, 'triangle');
    // sparse melody
    const melody = [
      null, null, 783.99, null, null, 880.0, null, 659.25,
      null, null, 659.25, null, null, 783.99, null, 880.0,
      null, 1046.5, null, null, 880.0, null, null, 783.99,
      null, null, 659.25, null, 587.33, null, 659.25, null,
    ];
    const m = melody[step];
    if (m) this._musicNote(m, at, 0.12, 'triangle');
  }

  _musicNote(freq, at, gain, type) {
    try {
      const t0 = this.ctx.currentTime + Math.max(0, at);
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(gain, t0 + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.25);
      osc.connect(g);
      g.connect(this.musicBus);
      osc.start(t0);
      osc.stop(t0 + 1.35);
    } catch {
      /* ignore */
    }
  }
}

const sound = new SoundEngine();
export default sound;
