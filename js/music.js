/* DRUMPF TOWER — music.js
   A medieval dance tune for the dungeon map, played live with the Web Audio
   API (no audio files): a bagpipe-style drone, a harp keeping time, a tabor
   drum, and a written-out tune in two halves (A and B) taken in turns by a
   recorder and a reedy shawm. Each time round it varies a little: which
   instrument leads, the octave, little grace notes, and a short break between.
   In a fight it gives way to a quick minor-key war dance on the same
   instruments (BATTLE, below).
   When the fight is won (or you flee) that dies away, and the dance returns on
   the map. Everywhere else is quiet.
   On the map you can swap the dance for the lurking lute (LUTE), the drowned choir
   (CHOIR) or the goblin kitchen (KITCHEN), all below, with the buttons in the map's
   corner; the choice is remembered.
   M, or the speaker beside them, turns both on or off. */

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

// The other tune for the map, quiet suspense: a lute picking round and round over
// a heartbeat, with the odd long recorder note. Laid out like BATTLE, below.
const LUTE = {
  volume: 0.135, fadeIn: 2, fadeOut: 1.2,
  wait: 0.3,
  eighth: 0.23, beats: 8,
  drums: [[0, 0.45], [1, 0.25]],
  chords: [[0, 7, 12, 15], [0, 7, 12, 15], [-4, 3, 8, 12], [-5, 2, 7, 11]],
  pluck: [[0, 0, 1], [1, 1, 1], [2, 2, 1], [3, 1, 1], [4, 3, 1], [5, 1, 1], [6, 2, 1], [7, 1, 1]],
  voices: ['recorder'], octave: { recorder: 1 },
  tune: [[[null, 8]], [[null, 8]], [[7, 8]], [[8, 4], [7, 4]], [[null, 8]], [[null, 8]], [[3, 8]], [[2, 8]]]
};

// The fight tune: a quick minor-key dance, like a darker cousin of the dungeon tune.
// Each bar: `drums` as [eighth, strength]; `pluck` as [eighth, which note of the
// chord, length]; and the tune as [note, length] pairs (semitones above D),
// played by `voices` in turn.
const BATTLE = {
  volume: 0.13, fadeIn: 1.5, fadeOut: 0.8,
  wait: 0.9,            // lets the boom of "Attacked by..." land first
  eighth: 0.16, beats: 6,
  drums: [[0, 0.8], [2, 0.3], [3, 0.6], [5, 0.3]],
  chords: [[0, 7], [0, 7], [3, 10], [0, 7], [3, 10], [0, 7], [-2, 5], [0, 7]],
  pluck: [[0, 0, 3], [3, 1, 3]],
  voices: ['shawm', 'recorder'], octave: { shawm: 1, recorder: 2 },
  tune: [
    [[0, 2], [0, 1], [3, 2], [2, 1]],
    [[0, 2], [-2, 1], [0, 3]],
    [[3, 2], [5, 1], [7, 2], [5, 1]],
    [[3, 1], [5, 1], [3, 1], [2, 3]],
    [[7, 2], [7, 1], [10, 2], [9, 1]],
    [[7, 2], [5, 1], [7, 3]],
    [[5, 1], [3, 1], [2, 1], [3, 2], [2, 1]],
    [[0, 3], [0, 3]]
  ]
};

// The third tune for the map: voices without words, somewhere under the floor. No beat: each
// phrase of chant is sung in its own time, with a second part moving a fourth below (as monks
// did a thousand years ago) and a low hum under both. Then a long quiet, and at times a far
// bell or a drip of water. Phrases are [note, length] pairs, like the tunes above. The last is
// the opening of the "Dies irae", the 13th-century chant of the day of judgment.
const CHOIR = {
  volume: 0.19, fadeIn: 0.5, fadeOut: 2,
  wait: 0.05,           // they start singing almost at once
  hall: 4.5, wet: 0.9,  // a much longer echo than the others
  beat: 0.74,           // seconds for a note of length 1, give or take
  quiet: 0.5,           // seconds between phrases: this, up to twice this
  bell: 0.3, drip: 0.5, high: 0.35,   // chances, after or during each phrase
  vowels: { oo: [320, 640, 2300], oh: [420, 780, 2400], ah: [640, 1080, 2600] },   // what makes a buzz sound sung
  phrases: [
    [[0, 2], [3, 1], [2, 1], [0, 1], [-2, 1], [0, 3]],
    [[0, 1], [5, 1], [7, 2], [8, 1], [7, 1], [5, 1], [3, 1], [5, 1], [7, 3]],
    [[7, 1], [10, 2], [8, 1], [7, 1], [5, 1], [3, 1], [5, 1], [2, 3]],
    [[3, 1], [5, 1], [3, 1], [2, 1], [0, 1], [-2, 1], [2, 1], [0, 4]],
    [[7, 1], [12, 2], [10, 1], [8, 1], [10, 1], [7, 2], [5, 1], [7, 3]],
    [[3, 1.5], [2, 1.5], [3, 1.5], [0, 1.5], [2, 1.5], [-2, 1.5], [0, 1.5], [0, 4]]
  ]
};

// The fourth: something large and cheerful, sneaking through the kitchens, badly. A low buzzing
// reed goes on tiptoe over a rhythm of pots and spoons, a goblin whistles along, and now and then
// somebody drops something. Each bar: the reed's tune, the whistler's if there is one, and how
// busy the `pots` are (0 to 1). `crash` is the chance of the pan rack coming down (never twice
// running); if it doesn't, the `safe` bar is played instead. Eighths are swung: long, short.
const KITCHEN = {
  volume: 0.2, fadeIn: 0.6, fadeOut: 1,
  wait: 0.1,
  hall: 1.1, wet: 0.25,                 // a small stone room
  eighth: 0.235, beats: 8, swing: 1.26, // the first of each pair of eighths is this many long
  bars: [
    { reed: [[0, 1], [null, 1], [7, 1], [null, 1], [3, 1], [5, 1], [3, 1], [null, 1]], pots: 1 },
    { reed: [[0, 1], [null, 1], [7, 1], [null, 1], [6, 1], [5, 1], [3, 1], [2, 1]], pots: 1 },
    { reed: [[0, 1], [null, 1], [3, 1], [null, 1], [5, 1], [6, 1], [7, 1], [10, 1]], pots: 1 },
    { reed: [[7, 1], [5, 1], [3, 1], [2, 1], [0, 2], [-5, 1], [null, 1]], pots: 1 },
    { reed: [[0, 1], [null, 1], [7, 1], [null, 1], [3, 1], [5, 1], [3, 1], [null, 1]], pots: 1 },
    { reed: [[5, 1], [null, 1], [12, 1], [null, 1], [8, 1], [10, 1], [8, 1], [null, 1]], pots: 1 },
    { reed: [[7, 1], [6, 1], [5, 1], [3, 1], [2, 1], [3, 1], [2, 1], [-1, 1]], pots: 1 },
    { reed: [[0, 1], [null, 1], [7, 1], [null, 1], [0, 2], [null, 2]], pots: 1 },
    // the whistler
    { reed: [[5, 1], [null, 1], [0, 1], [null, 1], [5, 1], [null, 1], [0, 1], [null, 1]], whistle: [[null, 2], [12, 1], [15, 1], [17, 2], [15, 2]], pots: 0.8 },
    { reed: [[3, 1], [null, 1], [-2, 1], [null, 1], [3, 1], [null, 1], [-2, 1], [null, 1]], whistle: [[14, 1], [12, 1], [14, 1], [15, 1], [12, 2], [null, 2]], pots: 0.8 },
    { reed: [[7, 1], [null, 1], [2, 1], [null, 1], [7, 1], [null, 1], [2, 1], [null, 1]], whistle: [[null, 2], [19, 1], [17, 1], [15, 1], [14, 1], [12, 1], [11, 1]], pots: 0.8 },
    { reed: [[0, 1], [null, 1], [7, 1], [null, 1], [0, 1], [7, 1], [0, 1], [null, 1]], whistle: [[12, 1], [null, 1], [12, 1], [null, 1], [19, 2], [null, 2]], pots: 1 },
    // on tiptoe past the cook, up and up... and then, sometimes, the pan rack
    { reed: [[0, 1], [null, 1], [1, 1], [null, 1], [2, 1], [null, 1], [3, 1], [null, 1]], pots: 0.45, soft: 0.8 },
    { reed: [[4, 1], [null, 1], [5, 1], [null, 1], [6, 1], [null, 1], [7, 1], [null, 1]], pots: 0.25, soft: 0.65 },
    { reed: [[8, 1], [null, 1], [9, 1], [null, 1], [10, 1], [null, 1], [11, 1], [null, 1]], pots: 0, soft: 0.5 },
    { reed: [[null, 4], [12, 0.5], [10, 0.5], [8, 0.5], [7, 0.5], [5, 0.5], [3, 0.5], [2, 0.5], [-1, 0.5]], pots: 0, crash: 0.3,
      safe: { reed: [[12, 1], [null, 1], [7, 1], [null, 1], [0, 1], [null, 1], [0, 1], [null, 1]], pots: 0.5, soft: 0.75 } }
  ]
};

const THEMES = { dungeon: MUSIC, lute: LUTE, choir: CHOIR, kitchen: KITCHEN, battle: BATTLE };

const Music = {
  ctx: null,
  mood: null,           // which of THEMES the engine is playing
  tune: 'dungeon',      // the one chosen for the map: any of them but 'battle'
  master: null,
  timers: [],           // pending scheduler wake-ups
  closer: null,         // pending shut-down after a fade-out
  off: false,
  ducked: false,        // turned down under the reading voice

  init() {
    try {
      this.off = localStorage.getItem('drumpfTower.music') === 'off';
      const saved = localStorage.getItem('drumpfTower.tune');
      this.tune = ['lute', 'choir', 'kitchen'].includes(saved) ? saved : 'dungeon';
    } catch (e) { /* storage blocked */ }
    document.addEventListener('pointerdown', () => this.update());   // browsers need a click or key first
    document.addEventListener('keydown', () => this.update());
    document.addEventListener('visibilitychange', () => this.update());
    this.refreshButton();
  },

  // Which theme should be playing now: your pick on the map, the war dance while a fight is on.
  wanted() {
    if (this.off || document.hidden) return null;
    if (state.screen === 'explore') return this.tune;
    return state.screen === 'combat' && state.combat && !state.combat.over ? 'battle' : null;
  },

  theme() { return THEMES[this.mood]; },

  // Softer while the Chronicle is being read aloud (voice.js).
  loudness() { return this.theme().volume * (this.ducked ? 0.35 : 1); },

  duck(on) {
    if (this.ducked === on) return;
    this.ducked = on;
    if (this.ctx && !this.closer) this.fade(this.loudness(), on ? 0.3 : 1.2);
  },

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
      this.fade(this.loudness(), this.theme().fadeIn);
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

  // A note button on the map: play that tune from now on (and unmute, to hear it).
  choose(tune) {
    this.tune = tune;
    try { localStorage.setItem('drumpfTower.tune', tune); } catch (e) { /* storage blocked */ }
    if (this.off) return this.toggle();
    this.refreshButton();
    this.update();
  },

  refreshButton() {
    $('.tune-pick').toggleClass('muted', this.off);
    $('[data-tune]').each((i, button) => {
      const on = button.dataset.tune === this.tune;
      $(button).toggleClass('on', on).attr('aria-pressed', on);
    });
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
    const length = Math.ceil(ctx.sampleRate * (this.theme().hall || MUSIC.hall));
    const echo = ctx.createBuffer(2, length, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const data = echo.getChannelData(ch);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, 3);
    }
    this.hall = ctx.createConvolver();
    this.hall.buffer = echo;
    const wet = ctx.createGain();
    wet.gain.value = this.theme().wet || 0.35;
    this.hall.connect(wet).connect(this.master);

    if (this.mood === 'dungeon' || this.mood === 'battle') this.bagpipe();   // the others play without a drone
    if (this.mood === 'choir') this.deep = this.muffle(1500, 350);            // through a floor or two, and water
    return true;
  },

  // Something to play into that dulls the sound, as if it came from another floor. `sway` makes
  // it come and go a little.
  muffle(hz, sway) {
    const ctx = this.ctx, dull = ctx.createBiquadFilter();
    dull.type = 'lowpass';
    dull.frequency.value = hz;
    dull.Q.value = 0.3;
    const tide = ctx.createOscillator(), amount = ctx.createGain();
    tide.frequency.value = 0.07;
    amount.gain.value = sway;
    tide.connect(amount).connect(dull.frequency);
    tide.start();
    dull.connect(this.master);
    dull.connect(this.hall);
    return dull;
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

  hz(semitones) { return MUSIC.root * Math.pow(2, semitones / 12); },

  // Keep about a second of music queued ahead, a bar at a time.
  schedule() {
    while (this.nextBar < this.ctx.currentTime + 1.2) {
      const play = { dungeon: 'playBar', choir: 'chant', kitchen: 'kitchenBar' }[this.mood] || 'writtenBar';
      const length = this[play](this.nextBar);           // only the chant says how long it took
      this.nextBar += length || this.theme().eighth * (this.theme().beats || 6);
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

  // One bar of a written-out tune (the lute, or the fight's).
  writtenBar(t) {
    const s = this.theme(), e = s.eighth, n = this.bar++;
    s.drums.forEach(([beat, strength]) => this.note('drum', 0, t + beat * e, 0.22, strength));
    const chord = s.chords[n % s.chords.length];
    s.pluck.forEach(([beat, i, length]) => this.note('harp', this.hz(chord[i] - (i ? 0 : 12)), t + beat * e, length * e, 0.8));

    const voice = s.voices[Math.floor(n / s.tune.length) % s.voices.length];   // a new player each time round
    let at = t;
    s.tune[n % s.tune.length].forEach(([note, length]) => {
      if (note !== null) this.note(voice, this.hz(note) * s.octave[voice], at, length * e);   // null: a rest
      at += length * e;
    });
  },

  /* ---- the drowned choir ---- */
  // One phrase and the quiet after it. Returns how long both last, in seconds.
  chant(t) {
    const s = CHOIR, line = s.phrases[this.bar++ % s.phrases.length];
    let at = t;
    const sung = line.map(([note, length]) => {              // nobody is counting
      const from = at;
      at += length * s.beat * (0.92 + Math.random() * 0.16);
      return { note, from };
    });
    const last = sung[sung.length - 1];
    this.singers(sung, at, 3, 1);
    this.singers(sung.map((n, i) => (i && n !== last ? { ...n, note: n.note - 5 } : n)), at, 2, 0.5);   // together at both ends
    this.singers([{ note: -12, from: t }], at, 2, 0.5);
    if (Math.random() < s.high) this.singers([{ note: last.note + 12, from: last.from }], at + 1.2, 1, 0.28);
    const quiet = s.quiet * (1 + Math.random());
    if (Math.random() < s.bell) this.farBell(at + 0.5);
    if (Math.random() < s.drip) this.drip(at + Math.random() * quiet);
    return at - t + quiet;
  },

  // A few voices on one line, sliding from note to note, their vowel opening and closing again.
  singers(sung, end, count, strength) {
    const ctx = this.ctx, start = sung[0].from, middle = (start + end) / 2;
    const [shut, open] = pick([['oo', 'ah'], ['oo', 'oh'], ['oh', 'ah']]).map(v => CHOIR.vowels[v]);
    const breath = ctx.createGain(), out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, start);
    out.gain.linearRampToValueAtTime(0.5 * strength / Math.sqrt(count), start + 0.9);
    out.gain.setValueAtTime(0.5 * strength / Math.sqrt(count), Math.max(start + 0.9, end - 0.3));
    out.gain.setTargetAtTime(0.0001, Math.max(start + 0.9, end - 0.3), 0.4);
    breath.connect(out).connect(this.deep);
    sung.slice(1).forEach(({ from }) => {                      // a slight dip as each new note begins
      breath.gain.setTargetAtTime(0.68, from - 0.09, 0.03);
      breath.gain.setTargetAtTime(1, from + 0.03, 0.11);
    });
    const mouth = shut.map((hz, i) => {
      const f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = 'bandpass';
      f.Q.value = [5, 7, 9][i];
      f.frequency.setValueAtTime(hz, start);
      f.frequency.linearRampToValueAtTime(open[i], middle);
      f.frequency.linearRampToValueAtTime(hz, end);
      g.gain.value = [1, 0.6, 0.18][i];
      f.connect(g).connect(breath);
      return f;
    });
    for (let i = 0; i < count; i++) {
      const voice = ctx.createOscillator(), late = Math.random() * 0.05;
      voice.type = 'sawtooth';
      voice.detune.value = (i - (count - 1) / 2) * 11 + Math.random() * 6 - 3;
      voice.frequency.setValueAtTime(this.hz(sung[0].note), start);
      sung.slice(1).forEach(({ note, from }) => voice.frequency.setTargetAtTime(this.hz(note), from + late, 0.05));
      const vib = ctx.createOscillator(), amount = ctx.createGain();
      vib.frequency.value = 4.5 + Math.random();
      amount.gain.value = 9;                                   // hundredths of a semitone
      vib.connect(amount).connect(voice.detune);
      mouth.forEach(f => voice.connect(f));
      [voice, vib].forEach(o => { o.start(start); o.stop(end + 2.5); });
    }
  },

  // One stroke of a big bell a long way down: deeper than the one for a slain monster (sound.js), and
  // than the monk's, which rings twice.
  farBell(at) {
    const ctx = this.ctx;
    [[0.5, 0.5, 6], [1, 1, 5], [1.19, 0.55, 3.5], [1.5, 0.3, 2.5], [2, 0.4, 2.2], [2.67, 0.2, 1.2]].forEach(([ratio, level, ring]) => {
      const tone = ctx.createOscillator(), g = ctx.createGain();
      tone.frequency.value = 73.4 * ratio;                     // a low D, in tune with the singers
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.16 * level, at + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, at + ring);
      tone.connect(g).connect(this.deep);
      tone.start(at);
      tone.stop(at + ring + 0.05);
    });
  },

  drip(at) {
    const ctx = this.ctx, drop = ctx.createOscillator(), g = ctx.createGain(), hz = 700 + Math.random() * 500;
    drop.frequency.setValueAtTime(hz, at);
    drop.frequency.exponentialRampToValueAtTime(hz * 1.9, at + 0.07);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.09, at + 0.006);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.11);
    drop.connect(g);
    g.connect(this.hall);
    drop.start(at);
    drop.stop(at + 0.15);
  },

  /* ---- the goblin kitchen ---- */
  kitchenBar(t) {
    const s = KITCHEN;
    let bar = s.bars[this.bar++ % s.bars.length];
    if (bar.crash) {
      this.dropped = !this.dropped && Math.random() < bar.crash;
      if (!this.dropped) bar = bar.safe;
    }
    // When a point in the bar falls, in eighths, once it's swung.
    const when = (beat) => {
      const pair = Math.floor(beat / 2) * 2, into = beat - pair;
      return t + (pair + (into <= 1 ? into * s.swing : s.swing + (into - 1) * (2 - s.swing))) * s.eighth;
    };
    const sing = (tune, play) => {
      let beat = 0;
      tune.forEach(([note, length]) => {
        if (note !== null) play(note, when(beat), when(beat + length) - when(beat));
        beat += length;
      });
    };
    sing(bar.reed, (note, at, length) => this.reed(this.hz(note) / 2, at, length, bar.soft || 1));
    if (bar.whistle) sing(bar.whistle, (note, at, length) => this.note('recorder', this.hz(note) * 2, at, length * 0.85, 0.55));

    if (bar.pots) {                                            // the cauldron, then whatever is nearest
      [0, 4].forEach(beat => {
        this.note('drum', 0, when(beat), 0.2, 0.75 * bar.pots);
        this.pot(150, when(beat), 0.5 * bar.pots, 1.2);
      });
      [2, 6].forEach(beat => this.pot(pick([430, 520, 640]), when(beat), 0.55 * bar.pots, 1));
      [1, 3, 5, 7].forEach(beat => { if (Math.random() < 0.5 * bar.pots) this.spoon(when(beat), 0.5); });
      if (Math.random() < 0.25 * bar.pots) [7, 7.5].forEach(beat => this.pot(780, when(beat), 0.35, 0.7));
    }
    if (Math.random() < 0.6) this.bubble(t + Math.random() * s.beats * s.eighth);
    if (bar.crash) this.crash(when(0), 4 * s.eighth);
  },

  // A fat, buzzing, low reed, a little under the note until it gets there. Short and bouncy.
  reed(freq, at, length, strength) {
    const ctx = this.ctx, tone = ctx.createOscillator(), nose = ctx.createBiquadFilter(), dull = ctx.createBiquadFilter(), g = ctx.createGain();
    const held = Math.min(length * 0.72, 0.5);
    tone.type = 'sawtooth';
    tone.frequency.setValueAtTime(freq * 0.94, at);
    tone.frequency.exponentialRampToValueAtTime(freq, at + 0.045);
    nose.type = 'peaking';
    nose.frequency.value = 520;
    nose.Q.value = 2;
    nose.gain.value = 11;
    dull.type = 'lowpass';
    dull.frequency.value = 1300;
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.17 * strength, at + 0.012);
    g.gain.setValueAtTime(0.13 * strength, at + held);
    g.gain.exponentialRampToValueAtTime(0.0001, at + held + 0.05);
    tone.connect(nose).connect(dull).connect(g);
    g.connect(this.master);
    g.connect(this.hall);
    tone.start(at);
    tone.stop(at + held + 0.08);
  },

  // Metal, struck: a few clashing tones that die at different speeds. size: how long it rings.
  pot(hz, at, strength, size) {
    const ctx = this.ctx, tuned = hz * (0.98 + Math.random() * 0.04);
    [[1, 1, 0.3], [2.32, 0.6, 0.2], [3.87, 0.4, 0.13], [5.43, 0.25, 0.08]].forEach(([ratio, level, ring]) => {
      const tone = ctx.createOscillator(), g = ctx.createGain();
      tone.frequency.value = tuned * ratio;
      g.gain.setValueAtTime(0.0001, at);
      g.gain.exponentialRampToValueAtTime(0.36 * strength * level, at + 0.002);
      g.gain.exponentialRampToValueAtTime(0.0001, at + ring * size);
      tone.connect(g);
      g.connect(this.master);
      g.connect(this.hall);
      tone.start(at);
      tone.stop(at + ring * size + 0.02);
    });
  },

  // A wooden spoon on the edge of a table.
  spoon(at, strength) {
    const ctx = this.ctx, tock = ctx.createOscillator(), g = ctx.createGain();
    tock.type = 'triangle';
    tock.frequency.setValueAtTime(1150, at);
    tock.frequency.exponentialRampToValueAtTime(820, at + 0.03);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.5 * strength, at + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.05);
    tock.connect(g);
    g.connect(this.master);
    g.connect(this.hall);
    tock.start(at);
    tock.stop(at + 0.07);
  },

  // Whatever is in the stew.
  bubble(at) {
    const ctx = this.ctx, blub = ctx.createOscillator(), g = ctx.createGain(), hz = 130 + Math.random() * 90;
    blub.frequency.setValueAtTime(hz, at);
    blub.frequency.exponentialRampToValueAtTime(hz * 2.2, at + 0.09);
    g.gain.setValueAtTime(0.0001, at);
    g.gain.exponentialRampToValueAtTime(0.1, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + 0.12);
    blub.connect(g).connect(this.master);
    blub.start(at);
    blub.stop(at + 0.14);
  },

  // Down comes the pan rack; then one lid spins on the floor, faster and faster, and stops.
  crash(at, seconds) {
    let when = at;
    [380, 610, 270, 820, 490, 700].forEach((hz, i) => {
      this.pot(hz, when, 1 - i * 0.09, 1.5);
      when += 0.035 + Math.random() * 0.05;
    });
    const end = at + seconds;
    for (let gap = 0.15, side = 0; when < end; gap = Math.max(0.028, gap * 0.86), side = 1 - side) {
      this.pot(side ? 930 : 870, when, 0.3 * (0.35 + 0.65 * (end - when) / seconds), 0.6);
      when += gap;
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
