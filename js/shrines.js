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

// Blessings and curses that last until the next floor. hit: added to your
// rolls to hit; guard: taken off the monsters' rolls to hit you.
const BLESSINGS = {
  might:  { name: 'Might',    good: true,  hit: CONFIG.BLESS_BONUS },
  ward:   { name: 'Ward',     good: true,  guard: CONFIG.BLESS_BONUS },
  sight:  { name: 'Sight',    good: true },                    // see every floor trap (floortraps.js)
  fumble: { name: 'Fumbling', good: false, hit: -CONFIG.BLESS_BONUS },
  exposed:{ name: 'Exposure', good: false, guard: -CONFIG.BLESS_BONUS }
};

const SHRINE_SIGHTS = [
  'A dusty shrine to the goddess Melania. Demi-goddess... let’s be honest. A tiny plaque reads: "Who cares?!"',
  'A cracked altar to Saint Tremendous, patron of crowds that were definitely bigger than the previous saint.',
  'A gilded altar. The candles are lit. Nobody admits to lighting them.',
  'A cracked shrine to the Goddess of Second Chances. She looks like she has given a few too many.'
];

const FOUNTAIN_SIGHTS = [
  'A stone fountain burbles in the gloom. The water is suspiciously clear.',
  'A golden fountain shaped like a very large man pointing at himself. Water trickles from his mouth.',
  'A cracked marble fountain. A sign says DRINKING WATER, PROBABLY.'
];

const Shrines = {
  fight: null,

  /* ---- what can happen ---- */
  blessings: [
    () => Shrines.bless('might', 'A warm light settles on your shoulders. Blessed with Might: +2 to hit on this floor.'),
    () => Shrines.bless('ward', 'A faint golden shell shimmers around you. Blessed with a Ward: monsters on this floor find you harder to hit.'),
    Object.assign(() => Shrines.bless('sight', 'Your eyes sting, then clear. Blessed with Sight: you can see every trap on this floor.'),
      { pointless: () => state.player.classId === 'thief' }),     // thieves see them anyway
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
    () => {
      const dmg = trapDamage(6);
      Player.hurt(dmg);
      return `A bolt of divine disapproval knocks you flat for ${dmg} damage.`;
    },
    () => 'Your prayer goes straight to voicemail. Nothing happens.'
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
        return `As you drink, your fingers find coins at the bottom: ${gold} gold!`;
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
        return `It tastes of gold. What hot shame and arrogance maybe tastes like. Poisoned for ${steps} steps.`;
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
    if (this.spent(p.x, p.y)) return UI.log('The fountain is dry. A piece of lint sits at the bottom.');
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
