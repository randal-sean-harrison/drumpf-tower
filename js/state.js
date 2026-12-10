/* DRUMPF TOWER — state.js
   Tunable constants, the single game-state object, and dice helpers.
   Inspect the running game by typing `state` in the browser console. */

const CONFIG = {
  COLS: 33,              // dungeon width in tiles (33x33 is about twice the walkable area of the old 23x23)
  ROWS: 33,              // dungeon height in tiles
  TILE: 40,              // on-screen tile size in px
  DRAW_SCALE: 2,         // the map is drawn this much larger, then shown smaller, to keep pixels even
  VIEW_COLS: 13,         // camera width in tiles
  VIEW_ROWS: 15,         // camera height in tiles (tall enough to match the side panels)
  VIEW_ROWS_SMALL: 11,   // ...and on phones, where the arrow keys sit underneath
  TORCH_RADIUS: 4.5,     // how far the hero can see, in tiles
  SNUFFED_RADIUS: 1.6,   // ...and how far with a sputtering torch (snuffed-torch trap), until the next floor
  ROOM_ATTEMPTS: 55,     // higher = more rooms
  LAYOUT_RETRIES: 600,   // extra layouts to try when chests outnumber rooms
  TREASURES: 10,         // treasure tiles per level (one to a room: the floors have about 17 rooms)
  STAT_TOTAL_MAX: 76,    // a new hero's six rolls can't add up to more than this (a set that does is re-rolled; average is 73)
  STAT_HIGH: 16,         // a roll this high counts as "high"...
  STAT_HIGH_MAX: 2,      // ...and a hero can't start with more than this many of them
  PURSE_START: 10,       // a gold purse in a chest, or a thief's loot: this, plus twice a d20 roll (2-40)...
  PURSE_STEP: 5,         // ...plus this much more for each floor above the first
  CLEAR_BONUS_START: 25, // gold for opening every chest on floor 1...
  CLEAR_BONUS_STEP: 5,   // ...plus this much more for each floor above it
  THIEF_EXTRA_CHESTS: 2, // thieves find this many more per level
  PENTHOUSE: 30,         // the top floor: Drumpf the Lich's golden hall (penthouse.js)
  MONK_EVERY: 3,         // the monk rests on every Nth floor (3 = floors 3, 6, 9...), and just below the penthouse
  THIEF_EVADE_ROLL: 3,   // thief dodges a trap if the wheel stops on this or higher (3 = 67%)
  EVADE_ROLL: 5,         // every other class needs this or higher (5 = 33%)
  ENCOUNTER_CHANCE: 0.05,// chance of a monster per step
  WANDER_FLOORS: 5,      // wandering monsters come from this many floors below you (monsters.js)
  LAIR_HP: 1.5,          // a headliner in its lair has this many times its usual HP...
  LAIR_REWARD: 2,        // ...and gives this many times the usual XP and gold
  CHASE_EVERY: 2,        // an awake headliner takes 1 step for every this many of yours (lairs.js)
  THIEF_WAKE_CHANCE: 0.25,// a thief in view wakes a headliner only this often per step (others: always)
  FLEE_DROP_MIN: 0.1,    // fleeing, you toss a pouch to distract: this share of your gold...
  FLEE_DROP_MAX: 0.3,    // ...up to this much, picked at random (at least 5 gold, if you have it)
  SAFE_STEPS: 4,         // guaranteed quiet steps after a fight or new level
  FLOOR_TRAPS: 10,       // hidden floor traps per floor (thieves can see them)
  POISON_STEPS: 4,       // poison traps: lose 1 HP per step for this many steps plus the floor number (never below 1 HP)
  TAN_LOSS: 4,           // spray-tan trap: one of the class's two key stats, lost until the next floor
  BOULDER_PUSH: 3,       // rolling-boulder trap: squares it bowls you back (fewer if a wall is in the way)
  SHRINE_CHANCE: 1,      // chance a floor has a shrine (shrines.js): 1 = every floor
  FOUNTAIN_CHANCE: 1,    // chance a floor has a fountain: 1 = every floor
  COBWEB_CHANCE: 0.65,   // chance a room has a cobweb in a corner (sometimes two) (map.js)
  WEB_LOOT_CHANCE: 0.5,  // searching a cobweb turns up something good this often (cobwebs.js)...
  WEB_RING_SHARE: 0.25,  // ...a quarter of those finds being a ring you may put on
  WEB_EMPTY_CHANCE: 0.25, // ...nothing this often. The rest is trouble:
  WEB_SPIDER_SHARE: 0.67, // two times in three a spider that attacks, else something that just hurts
  RING_BLESS_CHANCE: 0.5, // a ring worn blesses this often; the rest of the time it curses
  STATUE_CHANCE: 0.4,    // chance a floor has a golden statue that talks (statues.js)
  STATUE_REWARD_CHANCE: 0.12, // each time you listen, the chance it gives you something (once per statue)
  PRISONER_CHANCE: 0.5,  // chance a floor has a chained prisoner (prisoners.js)
  BLESSING_CHANCE: 0.7,  // praying at a shrine blesses you this often; otherwise it curses you
  FOUNTAIN_GOOD_CHANCE: 0.65, // a drink from a fountain does you good this often
  BLESS_BONUS: 2,        // Might and Fumbling: +/- this to hit. Ward and Exposure: +/- this to monsters' rolls against you
  BOON_CHANCE: 0.5,      // otherwise a treasure is a trap
  XP_PER_LEVEL: 60,      // next level needs (your LVL x this) XP; higher = tougher
  HEAL_PRICE: 2,         // monk: gold per hit point
  MANA_PRICE: 2,         // monk: gold per mana point
  TRAIN_PRICE: 3,        // monk: gold per experience point
  RESTORE_PRICE: 25,     // monk: gold to win back 1 lost ability point
  MOVE_DELAY: 110,       // ms between steps when a key is held
  MANA_REGEN_STEPS: 15,  // walk this many steps to recover 1 mana
  ABILITY_EVERY: 4,      // class ability is usable every Nth combat turn (use on turn 1, ready again on turn 5)
  TURN_DELAY: 900,       // ms pause between your move and the monster's reply
  WHEEL_TIME: 2000,      // ms the trap wheel spins before stopping
  WHEEL_TURNS: 3         // full turns it makes first
};

const STATS = [
  ['str', 'Strength'], ['int', 'Intelligence'], ['wis', 'Wisdom'],
  ['con', 'Constitution'], ['dex', 'Dexterity'], ['cha', 'Charisma']
];

// Everything that changes during play lives in this one plain object.
const state = {};

function resetState() {
  Object.assign(state, {
    screen: 'intro',     // intro | create | explore | combat | dead
    modal: null,         // active yes/no prompt, if any
    roll: null,          // pending character-creation roll
    rollClass: null,     // class chosen on the creation screen
    player: null,
    slot: null,          // save slot this hero was loaded from or last saved to
    level: null,         // current dungeon level (see map.js)
    depth: 1,
    safeSteps: CONFIG.SAFE_STEPS,
    steps: 0,            // total steps walked (drives mana recovery)
    combat: null,
    pendingLevels: 0,    // level-ups still waiting for a stat choice
    shopAfterLevel: false, // reopen the shop once those are chosen
    lastMonster: null,   // name of the previous foe, so it isn't picked twice running
    log: [],
    lastMove: 0,
    camera: { x: 0, y: 0 }
  });
}
resetState();

/* ---- dice ---- */
const rand = (n) => Math.floor(Math.random() * n);          // 0 .. n-1
const die = (sides) => 1 + rand(sides);                     // 1 .. sides
const pick = (list) => list[rand(list.length)];
const trapDamage = (sides) => die(sides) + state.depth;      // a trap: its die plus the floor number, so higher floors hurt more
const poisonSteps = () => CONFIG.POISON_STEPS + state.depth;   // a poison trap: 5 steps on floor 1, one more each floor up
const shuffle = (list) => {                                 // a shuffled copy
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = rand(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
const modifier = (score) => Math.floor((score - 10) / 2);   // D&D style
const aOrAn = (word) => (/^[aeiou]/i.test(word) ? 'an ' : 'a ') + word;   // "an Orc", "a Troll"
const AOrAn = (word) => aOrAn(word).replace(/^a/, 'A');
