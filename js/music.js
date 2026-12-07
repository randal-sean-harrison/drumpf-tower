/* DRUMPF TOWER — music.js
   A medieval dance tune for the dungeon map, played live with the Web Audio
   API (no audio files): a bagpipe-style drone, a harp keeping time, a tabor
   drum, and a written-out tune in two halves (A and B) taken in turns by a
   recorder and a reedy shawm. Each time round it varies a little: which
   instrument leads, the octave, little grace notes, and a short break between.
   It plays only on the map screen and fades away in fights and everywhere else.
   M, or the speaker in the map's corner, turns it on or off. */

const MUSIC = {
  volume: 0.17,         // overall loudness
  fadeIn: 3,            // seconds to swell up on the map
  fadeOut: 1.2,         // seconds to die away when you leave it
  root: 146.83,         // the tune's home note (D)
  eighth: 0.22,         // seconds per eighth note; six to a bar (a lilting 6/8)
  levels: { drone: 0.08, harp: 0.24, recorder: 0.22, shawm: 0.13, drum: 0.38 },
  graceChance: 0.25,    // chance a long note gets a little ornament
  hall: 1.8             // seconds of echo
};

// The tune. Each bar is [note, length] pairs: note = semitones above home
// (0 D, 2 E, 4 F#, 5 G, 7 A, 9 B, 10 C, 12 high D), length in eighths (6 a bar).
// `chord` is the harp's bass note for each bar.
const TUNE = {
  A: {
    bars: [
      [[0, 2], [4, 1], [7, 2], [4, 1]],
      [[5, 2], [4, 1], [2, 2], [0, 1]],
      [[2, 2], [4, 1], [5, 1], [7, 1], [9, 1]],
      [[7, 3], [5, 3]],
      [[0, 2], [4, 1], [7, 2], [12, 1]],
      [[10, 2], [9, 1], [7, 2], [5, 1]],
      [[4, 2], [2, 1], [4, 1], [5, 1], [2, 1]],
      [[0, 6]]
    ],
    chord: [0, 0, 0, 0, 0, -2, 0, 0]
  },
  B: {
    bars: [
      [[12, 2], [12, 1], [10, 2], [9, 1]],
      [[7, 2], [9, 1], [10, 3]],
      [[9, 2], [7, 1], [5, 2], [4, 1]],
      [[2, 3], [7, 3]],
      [[12, 2], [14, 1], [12, 2], [10, 1]],
      [[9, 2], [10, 1], [12, 3]],
      [[10, 1], [9, 1], [7, 1], [5, 1], [4, 1], [2, 1]],
      [[0, 6]]
    ],
    chord: [0, -2, 0, 0, 0, -2, 0, 0]
  }
};
const SONG = ['A', 'A', 'B', 'B'];   // the order the halves are played in

const Music = {
  ctx: null,
  master: null,
  timers: [],           // pending scheduler wake-ups
  closer: null,         // pending shut-down after a fade-out
  off: false,

  init() {
    try { this.off = localStorage.getItem('drumpfTower.music') === 'off'; } catch (e) { /* storage blocked */ }
    document.addEventListener('pointerdown', () => this.update());   // browsers need a click or key first
    document.addEventListener('keydown', () => this.update());
    document.addEventListener('visibilitychange', () => this.update());
    this.refreshButton();
  },

  wanted() { return state.screen === 'explore' && !this.off && !document.hidden; },

  // Start on the map screen; anywhere else, fade out and throw the audio engine away.
  update() {
    if (this.wanted()) {
      clearTimeout(this.closer);
      this.closer = null;
      if (!this.ctx && !this.build()) return;
      this.ctx.resume();
      this.fade(MUSIC.volume, MUSIC.fadeIn);
      if (!this.timers.length) {
        this.nextBar = Math.max(this.nextBar || 0, this.ctx.currentTime + 0.3);
        this.schedule();
      }
    } else if (this.ctx && !this.closer) {
      this.stopTimers();
      this.fade(0, MUSIC.fadeOut);
      this.closer = setTimeout(() => this.shutDown(), MUSIC.fadeOut * 1000 + 100);
    }
  },

  toggle() {
    this.off = !this.off;
    try { localStorage.setItem('drumpfTower.music', this.off ? 'off' : 'on'); } catch (e) { /* storage blocked */ }
    this.refreshButton();
    this.update();
  },

  refreshButton() {
    const label = this.off ? 'Play music (M)' : 'Mute music (M)';
    $('#btn-music-corner').toggleClass('on', !this.off).attr({ 'aria-label': label, title: label });
  },

  fade(target, seconds) {
    const level = this.master.gain, now = this.ctx.currentTime;
    level.cancelScheduledValues(now);
    level.setValueAtTime(level.value, now);
    level.linearRampToValueAtTime(target, now + seconds);
  },

  // Run `fn` in `seconds`, while the music is still playing.
  later(seconds, fn) {
    const id = setTimeout(() => { this.timers = this.timers.filter(t => t !== id); if (this.ctx && !this.closer) fn(); }, seconds * 1000);
    this.timers.push(id);
  },

  stopTimers() {
    this.timers.forEach(clearTimeout);
    this.timers = [];
  },

  shutDown() {
    this.stopTimers();
    this.ctx.close();
    this.ctx = this.master = this.hall = this.closer = null;
    this.nextBar = 0;
  },

  // The drone and the echoing hall everything plays into.
  // `ctx` is only passed in for testing; normally a new audio engine is made.
  build(ctx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!ctx && !Ctx) return false;
    ctx = this.ctx = ctx || new Ctx();
    this.section = 0;                           // place in SONG
    this.bar = 0;                               // bar within that half
    this.rest = 0;                              // bars of break still to play
    this.lead = 'recorder';
    this.octave = 1;
    this.master = ctx.createGain();
    this.master.gain.value = 0;
    this.master.connect(ctx.destination);

    // Echo: a burst of fading noise used as the sound of a stone hall.
    const length = Math.ceil(ctx.sampleRate * MUSIC.hall);
    const echo = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = echo.getChannelData(ch);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
    this.hall = ctx.createConvolver();
    this.hall.buffer = echo;
    const wet = ctx.createGain();
    wet.gain.value = 0.35;
    this.hall.connect(wet).connect(this.master);

    // Bagpipe drone: low D and A, reedy, never changing.
    const reedy = ctx.createBiquadFilter();
    reedy.type = 'bandpass';
    reedy.frequency.value = 600;
    reedy.Q.value = 0.9;
    const level = ctx.createGain();
    level.gain.value = MUSIC.levels.drone;
    reedy.connect(level).connect(this.master);
    [[0.5, -3], [0.5, 3], [0.75, 0]].forEach(([ratio, cents]) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = MUSIC.root * ratio;
      osc.detune.value = cents;
      osc.connect(reedy);
      osc.start();
    });
    return true;
  },

  hz(semitones) { return MUSIC.root * Math.pow(2, semitones / 12); },

  // Keep about a second of music queued ahead, a bar at a time.
  schedule() {
    while (this.nextBar < this.ctx.currentTime + 1.2) {
      this.playBar(this.nextBar);
      this.nextBar += MUSIC.eighth * 6;
    }
    this.later(0.3, () => this.schedule());
  },

  playBar(t) {
    const e = MUSIC.eighth;
    // Tabor: BOOM on the first beat, a tap on the second, a skip now and then.
    this.note('drum', 0, t, 0.35, 1);
    this.note('drum', 0, t + 3 * e, 0.2, 0.5);
    if (Math.random() < 0.3) this.note('drum', 0, t + 5 * e, 0.12, 0.3);

    if (this.rest > 0) {                        // a short break: drone, drum and harp only
      this.rest--;
      this.harp(t, 0);
      return;
    }

    const half = TUNE[SONG[this.section]];
    const bar = half.bars[this.bar];
    this.harp(t, half.chord[this.bar]);

    let at = t;
    bar.forEach(([note, length]) => {
      const freq = this.hz(note) * this.octave * 2;
      const lengthSec = length * e;
      if (length >= 2 && Math.random() < MUSIC.graceChance) {   // a quick note from above
        this.note(this.lead, freq * Math.pow(2, 2 / 12), at, e * 0.4);
        this.note(this.lead, freq, at + e * 0.4, lengthSec - e * 0.4);
      } else {
        this.note(this.lead, freq, at, lengthSec);
      }
      at += lengthSec;
    });

    // Move on; after each half, the other instrument may take the tune.
    if (++this.bar >= half.bars.length) {
      this.bar = 0;
      this.lead = Math.random() < 0.6 ? (this.lead === 'recorder' ? 'shawm' : 'recorder') : this.lead;
      this.octave = this.lead === 'shawm' ? 0.5 : pick([0.5, 1]);
      if (++this.section >= SONG.length) {
        this.section = 0;
        this.rest = pick([2, 4]);               // breathe before going round again
      }
    }
  },

  // Harp: the bass note on beat one, the fifth on beat two, an octave flourish sometimes.
  harp(t, chord) {
    const e = MUSIC.eighth;
    this.note('harp', this.hz(chord - 12), t, e * 3);
    this.note('harp', this.hz(chord - 5), t + 3 * e, e * 3);
    if (Math.random() < 0.4) this.note('harp', this.hz(chord), t + 4 * e, e * 2, 0.7);
  },

  // One sound. recorder: soft and breathy; shawm: bright and reedy;
  // harp: a quick pluck; drum: a soft thump.
  note(voice, freq, at, length, strength = 1) {
    const ctx = this.ctx, level = MUSIC.levels[voice] * strength;
    const out = ctx.createGain();
    out.connect(this.master);
    out.connect(this.hall);

    if (voice === 'drum') {
      const thump = ctx.createOscillator();
      thump.frequency.setValueAtTime(120, at);
      thump.frequency.exponentialRampToValueAtTime(55, at + 0.12);
      out.gain.setValueAtTime(0.0001, at);
      out.gain.exponentialRampToValueAtTime(level, at + 0.008);
      out.gain.exponentialRampToValueAtTime(0.0001, at + length);
      thump.connect(out);
      thump.start(at);
      thump.stop(at + length + 0.05);
      return;
    }

    const held = voice !== 'harp';
    const ring = held ? length * 0.95 : 1.2;
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(level, at + (held ? 0.03 : 0.004));
    if (held) out.gain.setValueAtTime(level * 0.8, at + Math.max(0.03, ring - 0.05));
    out.gain.exponentialRampToValueAtTime(0.0001, at + ring);

    const tone = ctx.createOscillator();
    tone.type = { recorder: 'sine', shawm: 'square', harp: 'triangle' }[voice];
    tone.frequency.value = freq;
    let last = tone;
    if (voice === 'shawm') {                    // take the harsh edge off the square wave
      const soften = ctx.createBiquadFilter();
      soften.type = 'lowpass';
      soften.frequency.value = 1700;
      tone.connect(soften);
      last = soften;
    }
    if (held) {                                 // a little vibrato
      const vib = ctx.createOscillator(), amount = ctx.createGain();
      vib.frequency.value = 5.5;
      amount.gain.value = freq * 0.005;
      vib.connect(amount).connect(tone.frequency);
      vib.start(at);
      vib.stop(at + ring + 0.05);
    }
    last.connect(out);
    tone.start(at);
    tone.stop(at + ring + 0.05);
  }
};
