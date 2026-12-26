/* DRUMPF TOWER — shrines.js
   Shrines and fountains (TILES.SHRINE, TILES.FOUNTAIN), placed by map.js:
   every floor has one of each (CONFIG.SHRINE_CHANCE and
   CONFIG.FOUNTAIN_CHANCE are 1). Step on one and choose: pray / drink, or leave it.
   Each works once: then the candles go out, or the fountain runs dry.
     - Praying usually blesses you (CONFIG.BLESSING_CHANCE), otherwise curses
       you. A blessing or curse that lasts stays until the next floor, one at a
       time, and shows in the side panel.
     - Drinking is mostly good (CONFIG.FOUNTAIN_GOOD_CHANCE), sometimes not.
   To add an outcome, add a function to the right list: it returns its message,
   and may set Shrines.fight to a monster to start a fight. */

// Blessings and curses that last until the next floor. What each one does:
//   hit      added to your rolls to hit
//   guard    taken off the monsters' rolls to hit you
//   gold     all gold found is multiplied by this (Shrines.gold)
//   lucky    you dodge traps as often as a thief does
//   quiet    a sleeping guard or keeper stays asleep until you attack it (lairs.js)
//   recharge turns between uses of your special skill
//   thick    big attacks do this share of their damage, braced or not
//   rescue   the first blow that would kill you doesn't (Player.hurt)
//   weapon   added to weapon damage
//   crowd    wandering monsters turn up this many times as often
//   noBrace, noFlee   you can't
//   mana     added to the cost of every spell
const BLESSINGS = {
  might:  { name: 'Might',    good: true,  hit: CONFIG.BLESS_BONUS },
  ward:   { name: 'Ward',     good: true,  guard: CONFIG.BLESS_BONUS },
  sight:  { name: 'Sight',    good: true },                    // see every floor trap (floortraps.js)
  fumble: { name: 'Fumbling', good: false, hit: -CONFIG.BLESS_BONUS },
  exposed:{ name: 'Exposure', good: false, guard: -CONFIG.BLESS_BONUS },
  fortune:{ name: 'Fortune',       good: true, gold: 2 },
  luck:   { name: 'Luck',          good: true, lucky: true },
  soft:   { name: 'Soft Shoes',    good: true, quiet: true },
  zeal:   { name: 'Zeal',          good: true, recharge: 2 },
  thick:  { name: 'Thick Skin',    good: true, thick: 0.5 },
  second: { name: 'Second Chance', good: true, rescue: true },
  hands:  { name: 'Small Hands',   good: false, weapon: -2 },
  taxes:  { name: 'Taxes',         good: false, gold: 0.5 },
  loud:   { name: 'Loudness',      good: false, crowd: 2 },
  vanity: { name: 'Vanity',        good: false, noBrace: true },
  ramble: { name: 'Rambling',      good: false, mana: 1 },
  pride:  { name: 'Pride',         good: false, noFlee: true }
};

const SHRINE_SIGHTS = [
  'A dusty shrine to the goddess Melania. Demi-goddess... let’s be honest. A tiny plaque reads: "Who cares?!"',
  'A cracked altar to Saint Tremendous, patron of crowds that were definitely bigger than the previous saint.',
  'A gilded altar. The holy book on it is upside down. And has never been opened.',
  'A gilded altar. The saint’s face has been painted over with somebody...larger...and more orange?',
  'A gilded altar the size of a plate, with a collection plate the size of an altar.',
  'An altar to Saint Tariff. The tithe is ten coppers. The tax on the tithe is eleven.',
  'An altar to the God of Loyalty. The names of his faithful are carved below. Sorry—name. It’s his name.',
  'A shrine to the God of Winning. Gold is heaped upon the altar (in the painting of the altar, behind the empty altar).',
  'A cracked shrine to the Goddess of Second Chances. She looks like she has given a few too many.'
];

const FOUNTAIN_SIGHTS = [
  'A stone fountain burbles in the gloom. The water is suspiciously clearer than it smells...',
  'A golden fountain shaped like a very large man pointing at himself. Water trickles from his mouth.',
  'A cracked marble fountain. A sign says DRINKING WATER, PROBABLY.',
  'A fountain stands in a knee-deep swampy puddle. The banner above it says DRAINED! Several pairs of eyes blink at you from the swamp.',
  'A fountain with a golden spout as big as a barrel, and a trickle as thin as a thread.',
  'A fountain carved as two golden swans. One of them is looking the other way, and has been for years.',
  'A fountain gurgles loudly (about how well it is gurgling).',
  'A fountain topped by a golden statue of a very large man on a horse. The horse looks exhausted.',
  'A fountain carved as a pair of golden hands, spread wide to show how much water there is. There is not much water.'
];

const Shrines = {
  fight: null,

  /* ---- what can happen ---- */
  blessings: [
    () => Shrines.bless('might', 'A warm light settles on your shoulders. Blessed with Might: +2 to hit on this floor.'),
    () => Shrines.bless('ward', 'A faint golden shell shimmers around you. Blessed with a Ward: monsters on this floor find you harder to hit.'),
    Object.assign(() => Shrines.bless('sight', 'Your eyes sting, then clear. Blessed with Sight: you can see every trap on this floor.'),
      { pointless: () => state.player.classId === 'thief' }),     // thieves see them anyway
    () => Shrines.bless('fortune', 'Your purse feels heavier already. It isn’t. But it will be. Blessed with Fortune: double gold on this floor.'),
    Object.assign(() => Shrines.bless('luck', 'A coin lands on its edge and glints at you. Blessed with Luck: you dodge traps like a thief on this floor.'),
      { pointless: () => state.player.classId === 'thief' }),
    Object.assign(() => Shrines.bless('soft', 'Your boots forget how to squeak. Blessed with Soft Shoes: whoever is asleep on this floor stays asleep until you attack.'),
      { pointless: () => !Lairs.all().some(l => !l.awake) }),
    () => Shrines.bless('zeal', 'You feel very sure of yourself, for no reason at all. Blessed with Zeal: your special skill is ready every 2 turns on this floor.'),
    () => Shrines.bless('thick', 'Insults bounce off you. So do most clubs. Blessed with Thick Skin: big attacks do half damage on this floor.'),
    () => Shrines.bless('second', 'The goddess sighs. "Fine. One more." Blessed with a Second Chance: the first blow that would kill you on this floor, won’t.'),
    Object.assign(() => {
      const p = state.player;
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      p.poison = 0;
      p.confused = 0;
      return 'The candles flare. Every ache, every lie, every drop of poison melts away. You are fully restored.';
    }, { pointless: () => Shrines.unhurt() && state.player.mp === state.player.maxMp && !state.player.confused })
  ],

  curses: [
    () => Shrines.bless('fumble', 'The candles gutter and hiss. Cursed with Fumbling: -2 to hit on this floor.'),
    () => Shrines.bless('exposed', 'A cold draught finds every gap in your armour. Cursed with Exposure: monsters on this floor hit you more easily.'),
    () => Shrines.bless('hands', 'Your gloves are suddenly far too big. Cursed with Small Hands: your weapon does 2 less damage on this floor.'),
    () => Shrines.bless('taxes', 'A ghostly clerk falls into step behind you, taking notes. Cursed with Taxes: half of any gold you find on this floor is taken.'),
    () => Shrines.bless('loud', 'You begin telling the corridor about yourself. You can’t stop. Cursed with Loudness: twice as many monsters come looking for you on this floor.'),
    () => Shrines.bless('vanity', 'You catch your reflection in the altar, and it is hard to look away. Cursed with Vanity: you can’t Brace on this floor.'),
    () => Shrines.bless('ramble', 'Your spells now come with a very long introduction. Cursed with Rambling: every spell costs 1 more mana on this floor.'),
    () => Shrines.bless('pride', 'You have never run from anything, and you tell everybody so. Cursed with Pride: you can’t flee on this floor.'),
    () => {
      const dmg = trapDamage(6);
      Player.hurt(dmg);
      return `A bolt of divine disapproval knocks you flat for ${dmg} damage.`;
    },
    () => 'Your prayer goes unanswered. The god is out hunting, and has left no word of when he will be back. Nothing happens.'
  ],

  drinks: {
    good: [
      Object.assign(() => {
        const p = state.player, healed = Player.heal(Math.ceil(p.maxHp / 2));
        p.poison = 0;
        return `Cool and sweet. You drink deep and feel much better${healed ? ` (+${healed} HP)` : ''}.`;
      }, { pointless: () => Shrines.unhurt() }),
      Object.assign(() => {
        state.player.mp = state.player.maxMp;
        return 'It fizzes on your tongue like a bottled storm. Your mana is fully restored.';
      }, { pointless: () => state.player.mp === state.player.maxMp }),
      () => {
        const gold = Treasure.purse();
        state.player.gold += gold;
        return `As you drink, your fingers wander lazily—you find coins at the bottom! +${gold} gold.`;
      },
      () => {
        const xp = 10 + 5 * state.depth;
        Player.gainXp(xp);
        return `The water shows you visions of battles yet to come. You learn from them (+${xp} XP).`;
      }
    ],
    bad: [
      () => {
        const steps = poisonSteps();
        state.player.poison = Math.max(state.player.poison || 0, steps);
        return `It tastes like what maybe hot shame and arrogance tastes like? Poisoned for ${steps} steps.`;
      },
      () => {
        const dmg = trapDamage(4);
        Player.hurt(dmg);
        return `Brackish and foul. You retch for ${dmg} damage.`;
      },
      () => {
        Shrines.fight = Combat.spawn();
        return 'Something in the basin did not want to be drunk!';
      }
    ]
  },

  unhurt() { return state.player.hp === state.player.maxHp && !state.player.poison; },

  /* ---- lasting blessings and curses ---- */
  bless(id, message) {
    state.player.blessing = id;                   // one at a time: a new one replaces the old
    return message;
  },

  current() { return BLESSINGS[state.player.blessing] || null; },
  hitBonus() { return (this.current() || {}).hit || 0; },
  guardBonus() { return (this.current() || {}).guard || 0; },
  has(what) { return (this.current() || {})[what]; },
  gold(amount) { return Math.round(amount * (this.has('gold') || 1)); },   // Fortune and Taxes
  sees() { return state.player.blessing === 'sight'; },

  // The next floor: it wears off.
  fade() {
    const b = this.current();
    if (!b) return;
    delete state.player.blessing;
    UI.log(b.good ? `Your blessing of ${b.name} fades.` : `The curse of ${b.name} lifts.`, b.good ? '' : 'good');
  },

  /* ---- stepping onto one ---- */
  spent(x, y) { return !!(state.level.spent || {})[`${x},${y}`]; },

  use(x, y) {
    state.level.spent = state.level.spent || {};
    state.level.spent[`${x},${y}`] = true;
  },

  visitShrine() {
    const p = state.player;
    if (this.spent(p.x, p.y)) return UI.log('The shrine is silent now. Its candles are cold.');
    UI.prompt(pick(SHRINE_SIGHTS), 'Pray [Enter]', 'Leave it [Del]',
      () => this.pray(),
      () => UI.log('You leave the shrine in peace. It seems relieved.'));
    state.modal.enter = true;
    state.modal.del = true;
  },

  visitFountain() {
    const p = state.player;
    if (this.spent(p.x, p.y)) return UI.log('The fountain is dry. A few mossy pebbles sit at the bottom.');
    UI.prompt(pick(FOUNTAIN_SIGHTS), 'Drink [Enter]', 'Leave it [Del]',
      () => this.drink(),
      () => UI.log("You decide you're not that thirsty."));
    state.modal.enter = true;
    state.modal.del = true;
  },

  pray() {
    const p = state.player;
    this.use(p.x, p.y);
    const blessed = Math.random() < CONFIG.BLESSING_CHANCE;
    this.result(blessed ? this.blessings : this.curses, blessed, 'divine disapproval');
  },

  drink() {
    const p = state.player;
    this.use(p.x, p.y);
    const good = Math.random() < CONFIG.FOUNTAIN_GOOD_CHANCE;
    this.result(good ? this.drinks.good : this.drinks.bad, good, 'a bad drink of water');
  },

  // Pick one that would do something, show it, then death, a fight, or carry on.
  result(list, good, killer) {
    this.fight = null;
    const message = pick(list.filter(o => !(o.pointless && o.pointless())))();
    UI.log(message, good ? 'good' : 'bad');
    UI.updateHud();
    if (state.player.hp <= 0) return Game.die(killer);
    if (this.fight) return Treasure.announce(message, this.fight);
    UI.prompt(message, good ? 'Continue [Enter]' : 'Soldier bravely on [Enter]', '', () => {
      if (state.pendingLevels) UI.levelUp();     // the fountain's visions can level you up
    }, null);
    state.modal.enter = true;
    state.modal.noY = true;
  }
};
