/* DRUMPF TOWER — shrines.js
   Shrines and fountains (TILES.SHRINE, TILES.FOUNTAIN), placed by map.js:
   every floor has one of each (CONFIG.SHRINE_CHANCE and
   CONFIG.FOUNTAIN_CHANCE are 1). Step on one and choose: pray / drink, or leave it.
   Each works once: then the candles go out, or the fountain runs dry.
     - Praying costs as much as you like (OFFERINGS): the more of your purse you
       give, the likelier a blessing, and otherwise you're cursed. A blessing or curse that lasts stays until the next floor, one at a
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

// What you can give when you pray. share: how much of your purse (or of a small sum that
// grows with the floor, if your purse is nearly empty). chance: how often it earns a
// blessing. mood: shown under the choice, as a clue to the odds. thanks: said before the
// blessing, if you get one.
const OFFERINGS = [
  { label: 'Thoughts and prayers', share: 0,    chance: 0.35, mood: 'Nobody up there is listening',
    thanks: 'Against all odds, somebody was listening.' },
  { label: 'A few coins',          share: 0.1,  chance: 0.55, mood: 'Somebody up there glances down',
    thanks: 'The coins vanish before they land.' },
  { label: 'A fair offering',      share: 0.25, chance: 0.75, mood: 'Somebody up there leans in',
    thanks: 'The coins vanish, and the air grows a good deal friendlier.' },
  { label: 'A lordly sum',         share: 0.5,  chance: 0.9,  mood: 'Somebody up there has always liked you', choice: true,
    thanks: 'Trumpets sound! You have been a dear, dear friend of the heavens ever since a moment ago. Name your favor.' }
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
    Object.assign(() => Shrines.bless('might', 'A warm light settles on your shoulders. Blessed with Might: +2 to hit on this floor.'), { id: 'might', note: '+2 to hit' }),
    Object.assign(() => Shrines.bless('ward', 'A faint golden shell shimmers around you. Blessed with a Ward: monsters on this floor find you harder to hit.'), { id: 'ward', note: 'Monsters find you harder to hit' }),
    Object.assign(() => Shrines.bless('sight', 'Your eyes sting, then clear. Blessed with Sight: you can see every trap on this floor.'),
      { id: 'sight', note: 'See every trap', pointless: () => state.player.classId === 'thief' }),     // thieves see them anyway
    Object.assign(() => Shrines.bless('fortune', 'Your purse feels heavier already. It isn’t. But it will be. Blessed with Fortune: double gold on this floor.'), { id: 'fortune', note: 'Double gold' }),
    Object.assign(() => Shrines.bless('luck', 'A coin lands on its edge and glints at you. Blessed with Luck: you dodge traps like a thief on this floor.'),
      { id: 'luck', note: 'Dodge traps like a thief', pointless: () => state.player.classId === 'thief' }),
    Object.assign(() => Shrines.bless('soft', 'Your boots forget how to squeak. Blessed with Soft Shoes: whoever is asleep on this floor stays asleep until you attack.'),
      { id: 'soft', note: 'Sleepers stay asleep', pointless: () => !Lairs.all().some(l => !l.awake) }),
    Object.assign(() => Shrines.bless('zeal', 'You feel very sure of yourself, for no reason at all. Blessed with Zeal: your special skill is ready every 2 turns on this floor.'), { id: 'zeal', note: 'Special skill every 2 turns' }),
    Object.assign(() => Shrines.bless('thick', 'Insults bounce off you. So do most clubs. Blessed with Thick Skin: big attacks do half damage on this floor.'), { id: 'thick', note: 'Big attacks do half damage' }),
    Object.assign(() => Shrines.bless('second', 'The goddess sighs. "Fine. One more." Blessed with a Second Chance: the first blow that would kill you on this floor, won’t.'), { id: 'second', note: 'Survive one killing blow' }),
    Object.assign(() => {
      const p = state.player;
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      p.poison = 0;
      p.confused = 0;
      return 'The candles flare. Every ache, every lie, every drop of poison melts away. You are fully restored.';
    }, { title: 'Restoration', note: 'All your health and mana', pointless: () => Shrines.unhurt() && state.player.mp === state.player.maxMp && !state.player.confused })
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
        return `It tastes like arrogance, maybe, with just a splash of insecurity? Poisoned for ${steps} steps.`;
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
  gold(amount) { return Math.round(amount * (this.has('gold') || 1) * (Relics.has('comb') ? 2 : 1)); },   // Fortune, Taxes, and the king's comb (relics.js)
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
    UI.choose(`${pick(SHRINE_SIGHTS)} What will you offer?`, [
      ...OFFERINGS.map(offer => {
        const cost = this.cost(offer), poor = cost > p.gold;
        return { label: cost ? `${offer.label}: ${cost} gold` : offer.label, disabled: poor,
          note: poor ? `You have ${p.gold || 'no'} gold` : offer.mood, pick: () => this.pray(offer) };
      }),
      { label: 'Leave it', note: 'Keep your gold and your distance',
        pick: () => UI.log('You leave the shrine in peace. It seems relieved.') }
    ]);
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

  // The price of an offering: a share of your purse, but never less than that share of
  // a modest purse for this floor (so spending up first doesn't make a lordly sum cheap).
  cost(offer) {
    return Math.round(offer.share * Math.max(state.player.gold, CONFIG.OFFERING_BASE + CONFIG.OFFERING_STEP * state.depth));
  },

  pray(offer) {
    const p = state.player, cost = this.cost(offer);
    this.use(p.x, p.y);
    p.gold -= cost;
    if (cost && Relics.turnsUp('altar')) return Relics.tempt();      // rarely, somebody else answers (relics.js)
    if (Math.random() < offer.chance) {
      if (offer.choice) return this.favor(offer);
      return this.result(this.blessings, true, '', { before: `${offer.thanks} ` });
    }
    // Ignored, or worse. Pray for nothing, and something may come for you instead.
    if (!cost && Math.random() < CONFIG.STINGY_FIGHT_CHANCE) {
      this.fight = Combat.spawn();
      const message = 'Your thoughts and your prayers are received, and laughed at. Something is sent down to collect a proper offering.';
      UI.log(message, 'bad');
      return Treasure.announce(message, this.fight);
    }
    this.result(this.curses, false, 'divine disapproval', { after: cost ? ' There are no refunds.' : '' });
  },

  // A lordly sum: the heavens let you choose between two blessings.
  favor(offer) {
    const two = shuffle(this.blessings.filter(o => !(o.pointless && o.pointless()))).slice(0, 2);
    UI.updateHud();
    UI.choose(offer.thanks, two.map(blessing => ({
      label: blessing.title || BLESSINGS[blessing.id].name, note: blessing.note,
      pick: () => this.result([blessing], true, '')
    })));
  },

  drink() {
    const p = state.player;
    this.use(p.x, p.y);
    const good = Math.random() < CONFIG.FOUNTAIN_GOOD_CHANCE;
    const relic = good && Relics.turnsUp('fountain');               // rarely (relics.js)
    if (relic) return Relics.found(relic);
    this.result(good ? this.drinks.good : this.drinks.bad, good, 'a bad drink of water');
  },

  // Pick one that would do something, show it, then death, a fight, or carry on.
  // before, after: extra words around its message.
  result(list, good, killer, { before = '', after = '' } = {}) {
    this.fight = null;
    const message = before + pick(list.filter(o => !(o.pointless && o.pointless())))() + after;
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
