/* DRUMPF TOWER — state.js
   Tunable constants, the single game-state object, and dice helpers.
   Inspect the running game by typing `state` in the browser console. */

const CONFIG = {
  COLS: 20,              // dungeon width in tiles
  ROWS: 20,              // dungeon height in tiles
  TILE: 48,              // on-screen tile size in px (32 or 48 give the sharpest pixels)
  VIEW_COLS: 13,         // camera width in tiles
  VIEW_ROWS: 13,         // camera height in tiles
  TORCH_RADIUS: 4.5,     // how far the hero can see, in tiles
  ROOM_ATTEMPTS: 40,     // higher = more rooms
  LAYOUT_RETRIES: 600,   // extra layouts to try when chests outnumber rooms
  TREASURES: 7,          // treasure tiles per level
  THIEF_EXTRA_CHESTS: 3, // thieves find this many more per level
  THIEF_EVADE_ROLL: 4,   // thief dodges a trap if the wheel stops on this or higher (4 = 50%)
  ENCOUNTER_CHANCE: 0.07,// chance of a monster per step
  SAFE_STEPS: 4,         // guaranteed quiet steps after a fight or new level
  BOON_CHANCE: 0.6,      // otherwise a treasure is a trap
  XP_PER_LEVEL: 60,      // next level needs (your LVL x this) XP; higher = tougher
  HEAL_PRICE: 2,         // monk: gold per hit point
  MANA_PRICE: 2,         // monk: gold per mana point
  TRAIN_PRICE: 3,        // monk: gold per experience point
  RESTORE_PRICE: 25,     // monk: gold to win back 1 lost ability point
  MOVE_DELAY: 110,       // ms between steps when a key is held
  MANA_REGEN_STEPS: 8,   // walk this many steps to recover 1 mana
  ABILITY_EVERY: 3,      // class ability is usable every Nth combat turn
  TURN_DELAY: 900,       // ms pause between your move and the monster's reply
  WHEEL_TIME: 3600,      // ms the trap wheel spins before stopping
  WHEEL_TURNS: 5         // full turns it makes first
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
    rollClass: null,     // class that roll suits best (see classes.js)
    player: null,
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
const modifier = (score) => Math.floor((score - 10) / 2);   // D&D style
