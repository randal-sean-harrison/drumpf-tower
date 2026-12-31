/* DRUMPF TOWER — sound.js
   Howling wind for the title screen, a boom when a monster attacks, and
   a bell or horns when you win. All generated live with the Web Audio API, so there
   are no audio files. The wind is filtered noise whose pitch and loudness
   wander at random; the boom is a big drum struck once in an echoing stone
   hall; a church bell tolls for each kill, and horns (a longer fanfare) play
   for beating Drumpf, all in the same hall.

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

// A tune is a few horn notes in the stone hall. A note's pitch can be a list
// of pitches, to sound a chord.
// A monster falls: one toll of a deep church bell, slow and sad, with the
// skull and crossbones. (GRIM below is the horn version: Sound.grim() plays it.)
const BELL = {
  volume: 0.085,        // overall loudness
  pitch: 98,            // the bell's note (Hz): lower is deeper (98 = a low G)
  partials: [           // a church bell rings at uneven steps above its note.
    // step, loudness, seconds to die away, shimmer (Hz: a slow wah-wah; 0 = none)
    [0.5,  0.6,  6.0, 0.6],  // the hum, an octave below: rings longest
    [1,    0.7,  4.5, 0.9],  // the note
    [1.2,  0.75, 3.8, 0],    // the minor third, nearly as loud: what makes a bell sound sad
    [1.5,  0.3,  2.6, 0],    // the fifth
    [2,    0.55, 3.0, 1.3],  // the octave: the note your ear picks out
    [2.5,  0.18, 1.6, 0],
    [3,    0.14, 1.2, 0],
    [4.2,  0.08, 0.6, 0]     // a bright top, gone almost at once
  ],
  clang: 0.35,          // how loud the clapper's strike is
  echoDelay: 0.45,      // seconds between echoes
  echoStrength: 0.2,    // each echo is this much of the one before: a soft echo
  hallTime: 4,          // seconds the stone church keeps ringing
  hallLevel: 0.7        // how much of the church you hear
};

// You reach a floor where the monk is resting: "bing, bing", an abbey bell struck twice.
// Higher and warmer than BELL (a major third in place of the sad minor one), so it never sounds
// like a death.
const ABBEY = {
  volume: 0.1,
  pitch: 165,           // an E, nearly an octave above BELL
  second: 165,          // the second strike: the same note (131 is a "bong" below it; leave out for one strike)...
  gap: 1.1,             // ...this many seconds later
  partials: [
    [0.5,  0.65, 6.5, 0.5],
    [1,    0.75, 5.0, 0.8],
    [1.25, 0.35, 3.4, 0],
    [1.5,  0.35, 3.0, 0],
    [2,    0.55, 3.2, 1.2],
    [3,    0.16, 1.4, 0],
    [4.2,  0.08, 0.7, 0]
  ],
  clang: 0.3,
  echoDelay: 0.5,
  echoStrength: 0.25,
  hallTime: 4.5,
  hallLevel: 0.8
};

const GRIM = {          // horn version of the kill sound (not used: see BELL)
  volume: 0.073,        // overall loudness
  notes: [              // pitch (Hz), when (s), how long (s): "Ta" on low D, then a held G minor "Duuum"
    [146.83, 0.00, 0.16],
    [[196.00, 233.08, 293.66], 0.18, 1.2]
  ],
  brightness: 1100,     // how brassy (a lowpass filter, in Hz): low is a dark, muffled horn
  hallTime: 2.4,        // seconds the hall keeps ringing
  hallLevel: 0.6        // how much of the hall you hear
};

const FANFARE = {       // Drumpf the Lich is beaten: the game is won
  volume: 0.073,        // overall loudness
  notes: [              // rising G, C, E, G, a step back to E, then a big held C major chord
    [392.00, 0.00, 0.13],
    [523.25, 0.14, 0.13],
    [659.25, 0.28, 0.13],
    [783.99, 0.42, 0.32],
    [659.25, 0.76, 0.12],
    [[523.25, 659.25, 783.99, 1046.5], 0.90, 1.5]
  ],
  brightness: 2600,
  hallTime: 1.8,
  hallLevel: 0.35
};

const ROYAL = {         // every coffer on a floor is yours: a soft, simple "ta-daa" from a herald's trumpet
  volume: 0.045,        // overall loudness
  notes: [              // a short A, then a held D with the A still under it
    [440.00, 0.00, 0.14],
    [[440.00, 587.33], 0.18, 0.85]
  ],
  brightness: 1900,     // lower is mellower, higher is brassier
  hallTime: 1.6,
  hallLevel: 0.45
};

const ANGEL = {         // a Deva answers the silver pendant (deva.js): a high, slow, rising call
  volume: 0.045,        // overall loudness
  notes: [              // D, A, high D, then a long D major chord
    [587.33, 0.00, 0.30],
    [880.00, 0.28, 0.30],
    [1174.66, 0.56, 0.45],
    [[587.33, 739.99, 880.00, 1174.66], 1.00, 2.2]
  ],
  brightness: 1700,     // soft: more choir than trumpet
  hallTime: 3,
  hallLevel: 0.8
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

  // Play a tune (GRIM, FANFARE, ROYAL or ANGEL). Its own short-lived engine, like the boom.
  fanfare(tune = FANFARE) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || document.hidden) return;
    const ctx = new Ctx();
    ctx.resume();
    const end = this.horns(ctx, tune, ctx.currentTime + 0.02);
    setTimeout(() => ctx.close(), (end - ctx.currentTime + 0.3) * 1000);   // let the hall ring out
  },

  grim() { this.fanfare(GRIM); },
  royal() { this.fanfare(ROYAL); },          // the last chest on a floor
  angel() { this.fanfare(ANGEL); },          // the Deva comes down

  abbey() { this.toll(ABBEY); },             // the monk is on this floor

  // A bell tolls: a monster falls (BELL), or the monk is near (ABBEY). Its own short-lived
  // engine, like the boom.
  toll(tune = BELL) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx || document.hidden) return;
    const ctx = new Ctx();
    ctx.resume();
    const start = ctx.currentTime + 0.02;
    let end = this.bell(ctx, tune, start);
    if (tune.second) end = this.bell(ctx, { ...tune, pitch: tune.second }, start + tune.gap);
    setTimeout(() => ctx.close(), (end - ctx.currentTime + 0.3) * 1000);   // let the hall ring out
  },

  // Write one bell strike into an audio context, at `start` seconds. Returns when it has rung out.
  bell(ctx, bell, start) {
    const out = ctx.createGain();
    out.gain.value = bell.volume;
    out.connect(ctx.destination);
    const metal = ctx.createGain();      // the bell itself: heard dry, echoed and in the church
    metal.connect(out);
    const echo = ctx.createDelay(1), dull = ctx.createBiquadFilter(), again = ctx.createGain();
    echo.delayTime.value = bell.echoDelay;
    dull.type = 'lowpass';               // each echo comes back a little muffled
    dull.frequency.value = 900;
    again.gain.value = bell.echoStrength;
    metal.connect(again).connect(echo).connect(dull).connect(out);
    dull.connect(again);
    const hall = ctx.createConvolver(), wet = ctx.createGain();
    hall.buffer = this.noise(ctx, bell.hallTime, 3);
    wet.gain.value = bell.hallLevel;
    metal.connect(hall).connect(wet).connect(out);

    // Play one ringing tone at `freq`: struck hard, then dying slowly away.
    const ring = (freq, level, length) => {
      const tone = ctx.createOscillator(), gain = ctx.createGain();
      tone.frequency.value = freq;
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(level, start + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + length);
      tone.connect(gain).connect(metal);
      tone.start(start);
      tone.stop(start + length + 0.02);
    };
    bell.partials.forEach(([step, level, length, shimmer]) => {
      const freq = bell.pitch * step;
      if (!shimmer) return ring(freq, level, length);
      ring(freq, level * 0.6, length);              // two tones a hair apart
      ring(freq + shimmer, level * 0.6, length);   // beat against each other: wah-wah
    });

    const clapper = ctx.createBufferSource(), knock = ctx.createBiquadFilter(), gain = ctx.createGain();
    clapper.buffer = this.noise(ctx, 0.06, 2);      // the iron clapper hitting the rim
    knock.type = 'bandpass';
    knock.frequency.value = bell.pitch * 8;
    knock.Q.value = 1.5;
    gain.gain.value = bell.clang;
    clapper.connect(knock).connect(gain).connect(metal);
    clapper.start(start);

    return start + Math.max(...bell.partials.map(([, , length]) => length)) + Math.max(bell.hallTime, bell.echoDelay * 6);
  },

  // Write a tune into an audio context, at `start` seconds. Returns when it has rung out.
  horns(ctx, tune, start) {
    const out = ctx.createGain();
    out.gain.value = tune.volume;
    out.connect(ctx.destination);
    const brass = ctx.createBiquadFilter();       // takes the buzz off the sawtooth
    brass.type = 'lowpass';
    brass.frequency.value = tune.brightness;
    brass.connect(out);
    const hall = ctx.createConvolver(), wet = ctx.createGain();
    hall.buffer = this.noise(ctx, tune.hallTime, 3);
    wet.gain.value = tune.hallLevel;
    brass.connect(hall).connect(wet).connect(out);

    tune.notes.forEach(([pitches, when, length]) => {
      const chord = [].concat(pitches), t = start + when;
      chord.forEach(pitch => {
        const tone = ctx.createOscillator(), gain = ctx.createGain(), peak = 1 / Math.sqrt(chord.length);   // a chord isn't much louder than one note
        tone.type = 'sawtooth';
        tone.frequency.value = pitch;
        gain.gain.setValueAtTime(0.0001, t);
        gain.gain.exponentialRampToValueAtTime(peak, t + 0.02);           // a quick blow,
        gain.gain.setValueAtTime(peak * 0.8, t + length * 0.6);          // held,
        gain.gain.exponentialRampToValueAtTime(0.0001, t + length);      // then released
        tone.connect(gain).connect(brass);
        tone.start(t);
        tone.stop(t + length + 0.02);
      });
    });
    return start + Math.max(...tune.notes.map(([, when, length]) => when + length)) + tune.hallTime;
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
