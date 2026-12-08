// Cozy Web Audio API Background Music & Click Sound Effects for BobaLand
// 100% original synthesized audio — no external copyrighted assets required.

const AUDIO_SETTINGS_KEY = 'bobaland_audio_settings_v1';

const MUSIC_TRACKS = {
  original_bgm: {
    name: 'Original Boba Café',
    bpm: 100,
    // Warm, cheerful C-major7 / F-major7 / G6 café progression
    melody: [
      523.25, 659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 587.33,
      523.25, 698.46, 880.0, 783.99, 659.25, 587.33, 523.25, 659.25
    ],
    bass: [
      261.63, 261.63, 220.0, 220.0, 174.61, 174.61, 196.0, 196.0,
      261.63, 261.63, 174.61, 174.61, 196.0, 196.0, 261.63, 196.0
    ]
  }
};

const MusicPlayer = {
  ctx: null,
  timerId: null,
  stepIndex: 0,
  currentTrackId: 'original_bgm',
  unlocked: false,
  paused: false,
  musicEnabled: true,
  sfxEnabled: true,
  lastClickAt: 0,

  loadSettings() {
    try {
      const raw = localStorage.getItem(AUDIO_SETTINGS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (typeof parsed.musicEnabled === 'boolean') this.musicEnabled = parsed.musicEnabled;
        if (typeof parsed.sfxEnabled === 'boolean') this.sfxEnabled = parsed.sfxEnabled;
      }
    } catch (e) {}
  },

  saveSettings() {
    try {
      localStorage.setItem(
        AUDIO_SETTINGS_KEY,
        JSON.stringify({
          musicEnabled: this.musicEnabled,
          sfxEnabled: this.sfxEnabled
        })
      );
    } catch (e) {}
  },

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  },

  unlock() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    if (!this.unlocked) {
      this.unlocked = true;
      if (this.musicEnabled && !this.paused) {
        this.startLoop();
      }
    }
  },

  setMusicEnabled(enabled) {
    this.musicEnabled = Boolean(enabled);
    this.saveSettings();
    if (!this.musicEnabled) {
      this.stopLoop();
    } else if (this.unlocked && !this.paused) {
      this.ensureContext();
      this.startLoop();
    }
  },

  setSfxEnabled(enabled) {
    this.sfxEnabled = Boolean(enabled);
    this.saveSettings();
  },

  setPaused(isPaused) {
    const next = Boolean(isPaused);
    if (next === this.paused) return;
    this.paused = next;
    if (this.paused) {
      this.stopLoop();
    } else if (this.unlocked && this.musicEnabled) {
      this.ensureContext();
      this.startLoop();
    }
  },

  syncPlaybackState() {
    const inWorkday = typeof GameState !== 'undefined' && GameState.screen === SCREENS.WORKDAY;
    const shouldPause =
      inWorkday &&
      Boolean(
        GameState.workday &&
          (GameState.workday.paused || GameState.workday.confirmExit)
      );
    this.setPaused(shouldPause);
  },

  stopLoop() {
    if (this.timerId) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  },

  startLoop() {
    this.stopLoop();
    if (!this.ctx || !this.musicEnabled || this.paused) return;

    const track = MUSIC_TRACKS[this.currentTrackId] || MUSIC_TRACKS.original_bgm;
    const intervalMs = Math.round((60 / track.bpm) * 500); // Eighth-note cozy groove

    const playStep = () => {
      if (!this.ctx || this.ctx.state !== 'running' || !this.musicEnabled || this.paused) return;
      const t = MUSIC_TRACKS[this.currentTrackId] || MUSIC_TRACKS.original_bgm;
      const idx = this.stepIndex % t.melody.length;
      const melFreq = t.melody[idx];
      const bassFreq = t.bass[idx];
      this.stepIndex += 1;

      const now = this.ctx.currentTime;

      // Gentle bell/triangle melody note
      const melOsc = this.ctx.createOscillator();
      const melGain = this.ctx.createGain();
      melOsc.type = 'triangle';
      melOsc.frequency.setValueAtTime(melFreq, now);
      melGain.gain.setValueAtTime(0.0001, now);
      melGain.gain.exponentialRampToValueAtTime(0.022, now + 0.03);
      melGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
      melOsc.connect(melGain);
      melGain.connect(this.ctx.destination);
      melOsc.start(now);
      melOsc.stop(now + 0.45);

      // Soft warm sine bass on downbeats
      if (idx % 2 === 0) {
        const bassOsc = this.ctx.createOscillator();
        const bassGain = this.ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(bassFreq, now);
        bassGain.gain.setValueAtTime(0.0001, now);
        bassGain.gain.exponentialRampToValueAtTime(0.016, now + 0.04);
        bassGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);
        bassOsc.connect(bassGain);
        bassGain.connect(this.ctx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + 0.55);
      }
    };

    playStep();
    this.timerId = setInterval(playStep, intervalMs);
  },

  playClick() {
    if (!this.sfxEnabled) return;
    const nowMs = Date.now();
    if (nowMs - this.lastClickAt < 45) return; // Prevent duplicate triggers per interaction
    this.lastClickAt = nowMs;

    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.035);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.055, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.075);
  },

  playServeRing() {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || ctx.state !== 'running') return;

    const now = ctx.currentTime;
    // Enthusiastic ascending café bell chime (C6 -> E6 -> G6 -> C7)
    const freqs = [1046.5, 1318.51, 1567.98, 2093.0];
    freqs.forEach((freq, idx) => {
      const t0 = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx === freqs.length - 1 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, t0);

      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.07, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + (idx === freqs.length - 1 ? 0.38 : 0.22));

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t0);
      osc.stop(t0 + 0.4);
    });
  }
};

MusicPlayer.loadSettings();
