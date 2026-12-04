/* DRUMPF TOWER — sound.js
   Howling wind for the title screen, and a boom for the skull and crossbones.
   Both are generated live with the Web Audio API, so there are no audio files.
   The wind is filtered noise whose pitch and loudness wander at random; the
   boom is a big drum struck once in an echoing stone hall.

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

const BOOM = {
  volume: 0.55,         // overall loudness
  pitch: 82,            // the drum's note (Hz)
  echoDelay: 0.32,      // seconds between echoes
  echoStrength: 0.45,   // each echo is this much of the one before (keep under 1)
  hallTime: 2.4,        // seconds the stone hall keeps ringing
  hallLevel: 0.9,       // how much of the hall you hear
  fadeFrom: 0.9,        // seconds after the strike when it starts easing off
  cutFrom: 1.02,        // just after the last echo lands: from here it vanishes fast
  length: 1.18,         // seconds after the strike when it is completely silent
  parts: [              // a drum skin rings at uneven steps above its note
    { step: 1,    level: 0.9,  length: 0.65 },
    { step: 1.59, level: 0.4,  length: 0.35 },
    { step: 2.14, level: 0.22, length: 0.22 }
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

  // Boom. This uses a short-lived audio engine of its own, since the wind's is
  // thrown away off the title screen. The mute button is for the wind only, so
  // it doesn't silence this.
  boom() {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || document.hidden) return;
    const ctx = new Ctx();
    ctx.resume();
    this.drum(ctx, ctx.currentTime + 0.02);
    setTimeout(() => ctx.close(), (BOOM.length + 0.3) * 1000);   // let the fade finish
  },

  // Random noise `seconds` long; `fade` > 0 makes it die away.
  noise(ctx, seconds, fade = 0) {
    const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * seconds), ctx.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++)
      samples[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / samples.length, fade);
    return buffer;
  },

  // Write one drum hit and its echoes into an audio context, at `start` seconds.
  drum(ctx, start) {
    const out = ctx.createGain();
    out.gain.setValueAtTime(BOOM.volume, start);               // full strength at first,
    out.gain.setValueAtTime(BOOM.volume, start + BOOM.fadeFrom);   // ease off for the last echo
    out.gain.exponentialRampToValueAtTime(BOOM.volume * 0.65, start + BOOM.cutFrom);
    out.gain.exponentialRampToValueAtTime(0.001, start + BOOM.length - 0.02);   // snuff the tail
    out.gain.linearRampToValueAtTime(0, start + BOOM.length);
    out.connect(ctx.destination);
    const skin = ctx.createGain();       // the drum itself: heard dry, echoed and in the hall
    skin.connect(out);

    const echo = ctx.createDelay(1), dull = ctx.createBiquadFilter(), again = ctx.createGain();
    echo.delayTime.value = BOOM.echoDelay;
    dull.type = 'lowpass';               // each repeat comes back more muffled
    dull.frequency.value = 900;
    again.gain.value = BOOM.echoStrength;
    skin.connect(echo).connect(dull).connect(out);
    dull.connect(again).connect(echo);

    const hall = ctx.createConvolver(), wet = ctx.createGain();
    hall.buffer = this.noise(ctx, BOOM.hallTime, 3);
    wet.gain.value = BOOM.hallLevel;
    skin.connect(hall).connect(wet).connect(out);

    // Play `source` through `node`, hitting hard and dying away.
    const hit = (source, node, level, length) => {
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(level, start + 0.005);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      node.connect(gain).connect(skin);
      source.start(start);
      source.stop(start + length);
    };

    BOOM.parts.forEach(({ step, level, length }) => {
      const tone = ctx.createOscillator();
      tone.frequency.setValueAtTime(BOOM.pitch * step * 1.7, start);      // tight at the strike...
      tone.frequency.exponentialRampToValueAtTime(BOOM.pitch * step, start + 0.07);   // ...then settles
      hit(tone, tone, level, length);
    });

    const stick = ctx.createBufferSource();            // the slap of the stick
    stick.buffer = this.noise(ctx, 0.09);
    const soft = ctx.createBiquadFilter();
    soft.type = 'lowpass';
    soft.frequency.value = 1800;
    stick.connect(soft);
    hit(stick, soft, 0.8, 0.08);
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
