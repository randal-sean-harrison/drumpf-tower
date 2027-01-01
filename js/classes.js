/* DRUMPF TOWER — classes.js
   Hero classes, and the rule that picks one from a set of rolled stats.

   Each class weighs three stats, always 0.5 / 0.3 / 0.2, so no class gets a
   head start. The highest weighted score wins; ties are broken at random.
   The first two stats listed are highlighted on the creation screen.

   Optional extras, which keep the classes evenly matched:
     hp       extra max HP to start with, and for each level after that
     mana     extra max mana for each level
     magic    true: Ember Bolt and the special skill gain a die every MAGIC_DIE_EVERY levels (state.js)
     casts    the stat behind Ember Bolt, Befuddle and mana (if left out, int)
     heals    the stat behind Heal and mana (if left out, wis)

   To add a class: add an entry here, a sprite in sprites.js, and an ability
   with the same id in abilities.js. */

const CLASSES = [
  { id: 'fighter',  name: 'Fighter',  sprite: 'knight',   weights: { str: 0.5, con: 0.3, dex: 0.2 }, hp: [4, 2],
    role: 'A master of weapons who wins by standing firm and hitting hard.',
    hit: 'Your sword bites',        miss: 'You swing boldly at empty air.' },
  { id: 'paladin',  name: 'Paladin',  sprite: 'paladin',  weights: { str: 0.5, cha: 0.3, wis: 0.2 }, heals: 'cha',
    role: 'A holy warrior sworn to smite evil with conviction (and a hammer).',
    hit: 'Your hammer rings out',   miss: 'You smite the floor instead.' },
  { id: 'ranger',   name: 'Ranger',   sprite: 'ranger',   weights: { dex: 0.5, wis: 0.3, con: 0.2 },
    role: 'A sharp-eyed hunter who strikes true with bow and arrow.',
    hit: 'Your arrow strikes',      miss: 'Your arrow sails into the dark.' },
  { id: 'thief',    name: 'Thief',    sprite: 'thief',    weights: { dex: 0.5, int: 0.3, cha: 0.2 },
    role: 'A nimble rogue who finds more treasure and is best at dodging traps.',
    hit: 'Your dagger finds a gap', miss: 'You stab a suspicious shadow.' },
  { id: 'wizard',   name: 'Wizard',   sprite: 'wizard',   weights: { int: 0.5, wis: 0.3, dex: 0.2 }, mana: 2, magic: true,
    role: 'A scholar of magic whose power comes from study and sharp wits.',
    hit: 'Your staff cracks down',  miss: 'Your staff whooshes past.' },
  { id: 'sorcerer', name: 'Sorcerer', sprite: 'sorcerer', weights: { cha: 0.5, con: 0.3, int: 0.2 }, mana: 2, magic: true, casts: 'cha',
    role: 'A born spellcaster whose power flows from wild magic.',
    hit: 'Your orb thumps home',    miss: 'Your orb merely glows at it.' },
  { id: 'cleric',   name: 'Cleric',   sprite: 'cleric',   weights: { wis: 0.5, con: 0.3, str: 0.2 },
    role: 'A devoted healer who calls down sacred fire on the wicked.',
    hit: 'Your mace thuds',         miss: 'Your mace swings wide.' }
];

const Classes = {
  find(id) { return CLASSES.find(c => c.id === id); },

  score(cls, roll) {
    return Object.entries(cls.weights).reduce((sum, [stat, w]) => sum + roll[stat].total * w, 0);
  },

  // Pick the class these rolled stats suit best.
  choose(roll) {
    const best = Math.max(...CLASSES.map(c => this.score(c, roll)));
    return pick(CLASSES.filter(c => this.score(c, roll) > best - 0.001));
  },

  castStat(cls) { return cls.casts || 'int'; },
  healStat(cls) { return cls.heals || 'wis'; },

  keyStats(cls) { return Object.keys(cls.weights).slice(0, 2); }
};
