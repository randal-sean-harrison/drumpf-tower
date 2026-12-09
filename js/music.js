/* DRUMPF TOWER — music.js
   A medieval dance tune for the dungeon map, played live with the Web Audio
   API (no audio files): a bagpipe-style drone, a harp keeping time, a tabor
   drum, and a written-out tune in two halves (A and B) taken in turns by a
   recorder and a reedy shawm. Each time round it varies a little: which
   instrument leads, the octave, little grace notes, and a short break between.
   In a fight it gives way to quiet medieval war music: a slow war drum, monks
   chanting the old "Dies irae" in parallel fourths, a distant bell, a far-off
   horn answering, and soft pipes joining the chant the second time round.
   When the fight is won (or you flee) that dies away, and the dance returns on
   the map. Everywhere else is quiet.
   M, or the speaker in the map's corner, turns both on or off. */

const MUSIC = {
  volume: 0.17,         // overall loudness
  fadeIn: 3,            // seconds to swell up on the map
  fadeOut: 1.2,         // seconds to die away when you leave it
  wait: 0.3,            // seconds before the first bar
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

// The fight theme, kept low and subtle: a slow drum, chanting monks, a bell and a far horn.
const BATTLE = {
  volume: 0.16,         // overall loudness (a little under the dance)
  fadeIn: 2.5,
  fadeOut: 0.8,
  wait: 0.9,            // lets the boom of "Attacked by..." land first
  root: 146.83,         // D, where the monks sing
  eighth: 0.27,         // seconds per eighth note; eight to a bar
  levels: { drone: 0.045, choir: 0.45, pipes: 0.018, horn: 0.055, drum: 0.3, rattle: 0.05, bell: 0.045 }
};
// The "Dies irae", a 13th-century chant: [semitones above D, length in beats] (4 beats a bar).
const CHANT = {
  first: [[3, 1], [2, 1], [3, 1], [0, 1], [2, 1], [-2, 1], [0, 1], [0, 1]],
  second: [[3, 1], [3, 1], [5, 1], [3, 1], [2, 1], [0, 1], [-2, 1], [2, 1], [3, 1], [2, 1], [0, 1], [0, 5]]
};
// The horns' answer, two bars: [semitones above D, length in eighths].
const CALL = [[[0, 1], [0, 1], [7, 6]], [[5, 2], [3, 2], [0, 4]]];

const Music = {
  ctx: null,
  mood: null,           // 'dungeon' or 'battle': which theme the engine is playing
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

  // Which theme should be playing now: the dance on the map, the other one while a fight is on.
  wanted() {
    if (this.off || document.hidden) return null;
    if (state.screen === 'explore') return 'dungeon';
    return state.screen === 'combat' && state.combat && !state.combat.over ? 'battle' : null;
  },

  theme() { return this.mood === 'battle' ? BATTLE : MUSIC; },

  // Start the theme this moment calls for; with none, fade out and throw the audio engine away.
  update() {
    const mood = this.wanted();
    if (mood) {
      if (this.ctx && this.mood !== mood) this.cut();       // the other theme: drop this one quickly
      clearTimeout(this.closer);
      this.closer = null;
      this.mood = mood;
      if (!this.ctx && !this.build()) return;
      this.ctx.resume();
      this.fade(this.theme().volume, this.theme().fadeIn);
      if (!this.timers.length) {
        this.nextBar = Math.max(this.nextBar || 0, this.ctx.currentTime + this.theme().wait);
        this.schedule();
      }
    } else if (this.ctx && !this.closer) {
      this.stopTimers();
      this.fade(0, this.theme().fadeOut);
      this.closer = setTimeout(() => this.shutDown(), this.theme().fadeOut * 1000 + 100);
    }
  },

  // Changing themes: fade the old engine out fast and let it close on its own.
  cut() {
    this.stopTimers();
    clearTimeout(this.closer);
    const old = this.ctx;
    this.fade(0, 0.4);
    setTimeout(() => old.close(), 500);
    this.ctx = this.master = this.hall = this.closer = null;
    this.nextBar = 0;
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

    if (this.mood === 'battle') this.battleDrone();
    else this.bagpipe();
    return true;
  },

  bagpipe() {
    const ctx = this.ctx;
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
  },

  // The fight's drone: an open D and A, like a hurdy-gurdy. Also the choir's "mouth"
  // (three resonances that turn a buzz into a sung "oh") and the noise the drums use.
  battleDrone() {
    const ctx = this.ctx;
    const dark = ctx.createBiquadFilter();
    dark.type = 'lowpass';
    dark.frequency.value = 420;
    const level = ctx.createGain();
    level.gain.value = BATTLE.levels.drone;
    dark.connect(level).connect(this.master);
    [[0.5, -4], [0.5, 4], [0.75, 0]].forEach(([ratio, cents]) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.value = BATTLE.root * ratio;
      osc.detune.value = cents;
      osc.connect(dark);
      osc.start();
    });

    this.choir = ctx.createGain();
    [[520, 5, 1], [900, 7, 0.6], [2500, 9, 0.2]].forEach(([freq, q, strength]) => {
      const mouth = ctx.createBiquadFilter(), part = ctx.createGain();
      mouth.type = 'bandpass';
      mouth.frequency.value = freq;
      mouth.Q.value = q;
      part.gain.value = strength;
      this.choir.connect(mouth).connect(part);
      part.connect(this.master);
      part.connect(this.hall);
    });

    this.noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const data = this.noise.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  },

  hz(semitones) { return MUSIC.root * Math.pow(2, semitones / 12); },

  // Keep about a second of music queued ahead, a bar at a time.
  schedule() {
    while (this.nextBar < this.ctx.currentTime + 1.2) {
      if (this.mood === 'battle') this.battleBar(this.nextBar);
      else this.playBar(this.nextBar);
      this.nextBar += this.mood === 'battle' ? BATTLE.eighth * 8 : MUSIC.eighth * 6;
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

  // One bar of the fight theme. Eight bars go round: the chant's first line, the horns'
  // answer, then its second line; every other time round, war pipes sing with the monks.
  battleBar(t) {
    const e = BATTLE.eighth, n = this.bar++;
    const place = n % 8, pipes = Math.floor(n / 8) % 2 === 1;

    // A slow war drum: BOOM . . da, then a softer beat halfway, with a light tap into the next line.
    [[0, 1], [3, 0.35], [4, 0.6]].forEach(([beat, strength]) => this.warDrum(t + beat * e, strength));
    if (place % 4 === 3) [6, 7].forEach(beat => this.rattle(t + beat * e, 0.7));

    if (place === 0) this.bell(t);

    const line = place === 0 ? CHANT.first : place === 4 ? CHANT.second : null;
    if (line) {
      let at = t;
      line.forEach(([note, length]) => {
        const long = length * e * 2;
        this.chant(this.hz(note), at, long);
        if (pipes) this.pipe(this.hz(note) * 2, at, long);
        at += long;
      });
    }

    if (place === 2 || place === 3) {
      let at = t;
      CALL[place - 2].forEach(([note, length]) => {
        this.horn(this.hz(note), at, length * e);
        at += length * e;
      });
    }
  },

  // A rise and fall in loudness, heading into `to`.
  swell(at, length, level, to, attack) {
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(level, at + attack);
    out.gain.setValueAtTime(level * 0.8, at + Math.max(attack, length - 0.08));
    out.gain.exponentialRampToValueAtTime(0.0001, at + length + 0.06);
    to.forEach(node => out.connect(node));
    return out;
  },

  voice(type, freq, cents, at, length, to) {
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, at);
    osc.detune.value = cents;
    osc.connect(to);
    osc.start(at);
    osc.stop(at + length + 0.1);
    return osc;
  },

  // Monks: the note, a fourth below it, and an octave below, a few voices each.
  chant(freq, at, length) {
    const out = this.swell(at, length, BATTLE.levels.choir, [this.choir], 0.08);
    [[1, -9], [1, 8], [0.75, -6], [0.75, 7], [0.5, 0]].forEach(([ratio, cents]) => {
      const osc = this.voice('sawtooth', freq * ratio, cents, at, length, out);
      const vib = this.ctx.createOscillator(), amount = this.ctx.createGain();
      vib.frequency.value = 4.5 + Math.random();
      amount.gain.value = freq * ratio * 0.007;
      vib.connect(amount).connect(osc.frequency);
      vib.start(at);
      vib.stop(at + length + 0.1);
    });
  },

  // War pipes: thin, nasal and piercing.
  pipe(freq, at, length) {
    const nasal = this.ctx.createBiquadFilter();
    nasal.type = 'bandpass';
    nasal.frequency.value = 1400;
    nasal.Q.value = 1.4;
    const out = this.swell(at, length * 0.92, BATTLE.levels.pipes, [this.master, this.hall], 0.02);
    nasal.connect(out);
    this.voice('square', freq, 0, at, length, nasal);
    this.voice('sawtooth', freq, 6, at, length, nasal);
  },

  // War horn: brass that scoops up into the note and brightens as it's blown harder.
  horn(freq, at, length) {
    const brass = this.ctx.createBiquadFilter();
    brass.type = 'lowpass';
    brass.frequency.setValueAtTime(300, at);
    brass.frequency.exponentialRampToValueAtTime(1500, at + Math.min(0.18, length));
    brass.connect(this.swell(at, length * 0.95, BATTLE.levels.horn, [this.master, this.hall], 0.05));
    [-5, 5].forEach(cents => {
      const osc = this.voice('sawtooth', freq * 0.94, cents, at, length, brass);
      osc.frequency.exponentialRampToValueAtTime(freq, at + 0.09);
    });
  },

  // A tolling bell: clashing partials that ring and die at their own pace.
  bell(at) {
    [[0.5, 0.6, 3.5], [1, 1, 3], [1.19, 0.6, 2.4], [1.5, 0.35, 1.8], [2, 0.45, 1.5], [2.74, 0.25, 0.9]].forEach(([ratio, strength, ring]) => {
      const out = this.ctx.createGain();
      out.gain.setValueAtTime(0.0001, at);
      out.gain.exponentialRampToValueAtTime(BATTLE.levels.bell * strength, at + 0.006);
      out.gain.exponentialRampToValueAtTime(0.0001, at + ring);
      out.connect(this.master);
      out.connect(this.hall);
      this.voice('sine', BATTLE.root * 2 * ratio, 0, at, ring, out);
    });
  },

  // A burst of filtered noise: the slap of a drum skin or the rattle of a tabor.
  burst(at, length, level, type, freq) {
    const source = this.ctx.createBufferSource(), tone = this.ctx.createBiquadFilter(), out = this.ctx.createGain();
    source.buffer = this.noise;
    tone.type = type;
    tone.frequency.value = freq;
    out.gain.setValueAtTime(level, at);
    out.gain.exponentialRampToValueAtTime(0.0001, at + length);
    source.connect(tone).connect(out);
    out.connect(this.master);
    out.connect(this.hall);
    source.start(at);
    source.stop(at + length + 0.02);
  },

  warDrum(at, strength) {
    const out = this.ctx.createGain();
    out.gain.setValueAtTime(0.0001, at);
    out.gain.exponentialRampToValueAtTime(BATTLE.levels.drum * strength, at + 0.006);
    out.gain.exponentialRampToValueAtTime(0.0001, at + 0.45);
    out.connect(this.master);
    out.connect(this.hall);
    this.voice('sine', 105, 0, at, 0.45, out).frequency.exponentialRampToValueAtTime(48, at + 0.18);
    this.burst(at, 0.12, BATTLE.levels.drum * strength * 0.8, 'lowpass', 380);
  },

  rattle(at, strength) { this.burst(at, 0.07, BATTLE.levels.rattle * strength, 'bandpass', 2200); },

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
