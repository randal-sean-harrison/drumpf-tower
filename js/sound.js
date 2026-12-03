/* DRUMPF TOWER — sound.js
   Howling wind for the title screen, generated live with the Web Audio API,
   so there are no audio files. It is filtered noise whose pitch and loudness
   wander at random.

   Browsers won't play sound until the visitor clicks or presses a key, so the
   wind starts at the first such action (or via the button on the title). */

const WIND = {
  volume: 0.25,         // overall loudness
  fadeIn: 2.0,          // seconds to swell up on the title screen
  fadeOut: 1.5,         // seconds to die away when you leave it
  gustEvery: 2200,      // ms between changes of pitch and strength
  layers: [
    // filter type, centre pitch (Hz), pitch wander, resonance, loudness
    { type: 'lowpass',  freq: 260, wander: 90,  q: 0.7, gain: 0.30 },   // rumble
    { type: 'bandpass', freq: 460, wander: 220, q: 9,   gain: 0.75 },   // howl
    { type: 'bandpass', freq: 850, wander: 330, q: 16,  gain: 0.45 }    // whistle
  ]
};

const Sound = {
  ctx: null,
  master: null,
  voices: [],
  gusts: null,
  closer: null,         // pending shut-down after a fade-out
  muted: false,

  init() {
    try { this.muted = localStorage.getItem('drumpfTower.muted') === 'yes'; } catch (e) { /* storage blocked */ }

    // Any first click or key press lets the browser start the audio.
    const unlock = (e) => {
      if ($(e.target).closest('#btn-sound').length || (e.key || '').toLowerCase() === 'm') return;  // toggle() handles those
      this.update();
    };
    document.addEventListener('pointerdown', unlock);
    document.addEventListener('keydown', unlock);
    document.addEventListener('visibilitychange', () => this.update());  // quiet in background tabs
    this.update();
  },

  // Build the audio graph once.
  build() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return false;
    const ctx = this.ctx = new Ctx();
    ctx.onstatechange = () => this.refreshButton();

    // A few seconds of random noise, looped. Everything is carved out of this.
    const noise = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate);
    const samples = noise.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;

    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    this.voices = WIND.layers.map((layer, n) => {
      const source = ctx.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      const filter = ctx.createBiquadFilter();
      filter.type = layer.type;
      filter.frequency.value = layer.freq;
      filter.Q.value = layer.q;
      const gain = ctx.createGain();
      gain.gain.value = layer.gain * 0.5;
      source.connect(filter).connect(gain).connect(this.master);
      source.start(0, n * 1.3);          // offset so the layers don't match
      return { layer, filter, gain };
    });
    return true;
  },

  // Send every layer gliding toward a new random pitch and strength.
  gust() {
    const now = this.ctx.currentTime;
    this.voices.forEach(({ layer, filter, gain }) => {
      filter.frequency.setTargetAtTime(layer.freq + (Math.random() * 2 - 1) * layer.wander, now, 0.9);
      gain.gain.setTargetAtTime(layer.gain * (0.15 + Math.random() * 0.85), now, 0.8);
    });
  },

  wanted() { return state.screen === 'intro' && !this.muted && !document.hidden; },

  playing() { return this.wanted() && !!this.ctx && this.ctx.state === 'running'; },

  // Glide the overall loudness to `target` over `seconds`.
  fade(target, seconds) {
    const level = this.master.gain, now = this.ctx.currentTime;
    level.cancelScheduledValues(now);
    level.setValueAtTime(level.value, now);
    level.linearRampToValueAtTime(target, now + seconds);
  },

  // Fade the wind in on the title screen. Anywhere else, fade it out and then
  // throw the audio engine away, so nothing can keep playing.
  update() {
    if (this.wanted()) {
      clearTimeout(this.closer);
      this.closer = null;
      if (!this.ctx && !this.build()) return;
      this.ctx.resume();
      this.fade(WIND.volume, WIND.fadeIn);
      if (!this.gusts) {
        this.gust();
        this.gusts = setInterval(() => this.gust(), WIND.gustEvery);
      }
    } else if (this.ctx && !this.closer) {
      clearInterval(this.gusts);
      this.gusts = null;
      this.fade(0, WIND.fadeOut);
      this.closer = setTimeout(() => this.shutDown(), WIND.fadeOut * 1000 + 100);
    }
    this.refreshButton();
  },

  shutDown() {
    this.ctx.onstatechange = null;
    this.ctx.close();
    this.ctx = this.master = this.closer = null;
    this.voices = [];
    this.refreshButton();
  },

  toggle() {
    this.muted = this.playing();         // playing -> mute; silent -> play
    try { localStorage.setItem('drumpfTower.muted', this.muted ? 'yes' : 'no'); } catch (e) { /* storage blocked */ }
    this.update();
  },

  refreshButton() {
    const on = this.playing(), label = on ? 'Mute wind (M)' : 'Play wind (M)';
    $('#btn-sound').toggleClass('on', on).attr({ 'aria-label': label, title: label });
  }
};
