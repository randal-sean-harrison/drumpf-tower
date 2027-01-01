/* DRUMPF TOWER — voice.js
   Reads the Chronicle aloud, in the browser's own voice (nothing to download, no account).
   Off until the player asks for it: the button under the Chronicle, or T.
   Each line is read as it appears (UI.ink). If more arrive meanwhile, they follow in turn. */

const Voice = {
  // First choice first. Every device has its own voices, so after Daniel: any British voice, then Irish, then any English.
  NAMES: ['Daniel'],
  ACCENTS: ['en-GB', 'en-IE', 'en'],
  rate: 1,              // 1 is the voice's normal pace

  on: false,
  waiting: 0,           // lines being read or still to come
  batch: 0,             // goes up each time it's silenced, so lines cut off are not counted

  init() {
    this.synth = window.speechSynthesis;
    if (!this.synth) return;                      // no voices in this browser: the button stays hidden
    try { this.on = localStorage.getItem('drumpfTower.voice') === 'on'; } catch (e) { /* storage blocked */ }
    this.synth.getVoices();                       // some browsers only fetch the list once asked
    document.addEventListener('visibilitychange', () => { if (document.hidden) this.hush(); });
    window.addEventListener('pagehide', () => this.hush());
    this.refreshButton();
  },

  pick() {
    const voices = this.synth.getVoices().filter(v => /^en\b/i.test(v.lang));
    const speaks = (v, accent) => v.lang.replace('_', '-').startsWith(accent);
    for (const name of this.NAMES) {
      const found = voices.filter(v => v.name.startsWith(name));
      if (found.length) return found.find(v => /enhanced|premium/i.test(v.name)) || found.find(v => speaks(v, 'en-GB')) || found[0];   // some names come in two accents
    }
    for (const accent of this.ACCENTS) {
      const found = voices.filter(v => speaks(v, accent));
      if (found.length) return found.find(v => v.localService) || found[0];
    }
    return null;
  },

  // "+40 XP" on the page is "plus 40 X P" to the ear.
  spoken(text) {
    return text.replace(/\+(?=\d)/g, 'plus ').replace(/(^|\s)[-\u2212](?=\d)/g, '$1minus ').replace(/\b([XH])P\b/g, '$1 P');
  },

  say(text) {
    if (!this.on || document.hidden) return;
    const line = new SpeechSynthesisUtterance(this.spoken(text)), voice = this.pick(), batch = this.batch;
    if (voice) line.voice = voice;
    line.lang = voice ? voice.lang : 'en';
    line.rate = this.rate;
    line.onend = line.onerror = () => {
      if (batch !== this.batch) return;
      this.waiting--;
      if (this.waiting <= 0) this.rest();
    };
    if (!this.synth.speaking && !this.synth.pending) this.waiting = 0;
    this.waiting++;
    this.last = line;                             // kept, or some browsers forget to say when it's finished
    Music.duck(true);
    this.synth.speak(line);
  },

  // Nothing left to read: the music comes back up.
  rest() {
    this.waiting = 0;
    Music.duck(false);
  },

  // Stop at once, and forget whatever was still to come.
  hush() {
    if (!this.synth) return;
    this.batch++;
    this.synth.cancel();
    this.rest();
  },

  toggle() {
    if (!this.synth) return;
    this.on = !this.on;
    try { localStorage.setItem('drumpfTower.voice', this.on ? 'on' : 'off'); } catch (e) { /* storage blocked */ }
    this.refreshButton();
    if (this.on) this.say($('#message-log p').first().text());   // the newest line, so you hear it's working
    else this.hush();
  },

  refreshButton() {
    const label = this.on ? 'Stop reading [T]' : 'Read aloud [T]';
    $('#btn-voice').removeClass('hidden').text(label);
  }
};
