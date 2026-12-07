// Web Audio API music box & festive chime synthesizer (zero external audio dependencies)

const TRACKS = {
  'christmas-carol': {
    label: '圣诞八音盒 · 星夜颂歌',
    tempoMs: 420,
    // Gentle pentatonic/carol-inspired warm chime sequence (Hz)
    notes: [
      523.25, 659.25, 783.99, 659.25,
      880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 659.25, 523.25,
      392.0, 523.25, 587.33, 523.25,
    ],
  },
  'newyear-prelude': {
    label: '元旦序曲 · 新岁微光',
    tempoMs: 460,
    notes: [
      587.33, 659.25, 880.0, 987.77,
      880.0, 783.99, 659.25, 587.33,
      523.25, 587.33, 783.99, 880.0,
      1046.5, 880.0, 783.99, 659.25,
    ],
  },
  'winter-chime': {
    label: '冬日风铃 · 静谧雪夜',
    tempoMs: 520,
    notes: [
      659.25, 783.99, 1046.5, 987.77,
      783.99, 659.25, 587.33, 659.25,
      523.25, 659.25, 783.99, 880.0,
      783.99, 659.25, 523.25, 392.0,
    ],
  },
};

export const MUSIC_TRACK_LIST = [
  { id: 'christmas-carol', name: '圣诞八音盒 · 星夜颂歌' },
  { id: 'newyear-prelude', name: '元旦序曲 · 新岁微光' },
  { id: 'winter-chime', name: '冬日风铃 · 静谧雪夜' },
  { id: 'none', name: '静音（无背景音乐）' },
];

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.timer = null;
    this.step = 0;
    this.currentTrack = null;
    this.playing = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playBellNote(freq, duration = 1.4, volume = 0.08) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = ctx.createGain();
    overGain.gain.setValueAtTime(volume * 0.25, now);
    overGain.gain.exponentialRampToValueAtTime(0.0001, now + duration * 0.45);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration);
    overtone.stop(now + duration);
  }

  playSparkleBurst() {
    [783.99, 987.77, 1174.66, 1567.98].forEach((freq, idx) => {
      setTimeout(() => this.playBellNote(freq, 1.1, 0.07), idx * 75);
    });
  }

  start(trackId = 'christmas-carol') {
    if (!trackId || trackId === 'none' || !TRACKS[trackId]) {
      this.stop();
      return false;
    }
    if (this.playing && this.currentTrack === trackId) {
      return true;
    }
    this.stop();
    const track = TRACKS[trackId];
    this.currentTrack = trackId;
    this.playing = true;
    this.step = 0;

    const tick = () => {
      if (!this.playing) return;
      const freq = track.notes[this.step % track.notes.length];
      this.playBellNote(freq, 1.45, 0.065);
      this.step += 1;
    };

    tick();
    this.timer = window.setInterval(tick, track.tempoMs);
    return true;
  }

  stop() {
    this.playing = false;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  toggle(trackId) {
    if (this.playing) {
      this.stop();
      return false;
    }
    return this.start(trackId);
  }
}

export const soundEngine = new SoundEngine();
