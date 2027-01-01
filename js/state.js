/* DRUMPF TOWER — state.js
   Tunable constants, the single game-state object, and dice helpers.
   Inspect the running game by typing `state` in the browser console. */

const CONFIG = {
  COLS: 33,              // dungeon width in tiles (33x33 is about twice the walkable area of the old 23x23)
  ROWS: 33,              // dungeon height in tiles
  TILE: 40,              // on-screen tile size in px
  DRAW_SCALE: 2,         // the map is drawn this much larger, then shown smaller, to keep pixels even
  VIEW_COLS: 13,         // camera width in tiles
  VIEW_ROWS: 15,         // camera height in tiles when the panels sit under the map (narrow windows)
  VIEW_ROWS_MIN: 13,     // beside the panels, the map (and so the panels) is as tall as the window allows, from this...
  VIEW_ROWS_MAX: 17,     // ...up to this
  VIEW_ROWS_SMALL: 11,   // ...and on phones, where the arrow keys sit underneath
  TORCH_RADIUS: 4.5,     // how far the hero can see, in tiles
  SNUFFED_RADIUS: 1.6,   // ...and how far with a sputtering torch (snuffed-torch trap), until the next floor
  ROOM_ATTEMPTS: 55,     // higher = more rooms
  LAYOUT_RETRIES: 600,   // extra layouts to try when chests outnumber rooms
  TREASURES: 10,         // treasure tiles per level (one to a room: the floors have about 17 rooms)
  // Ability scores: 10 is an average person, 18 is godlike.
  STAT_TOTAL: 62,        // a new hero's six scores always add up to exactly this (six average people's worth is 60)
  STAT_ROLL_MAX: 15,     // no score starts above this...
  STAT_ROLL_MIN: 6,      // ...or below this
  PURSE_START: 10,       // a gold purse in a chest: this, plus twice a d20 roll (2-40)...
  PURSE_STEP: 5,         // ...plus this much more for each floor above the first
  CLEAR_BONUS_START: 25, // gold for opening every chest on floor 1...
  CLEAR_BONUS_STEP: 5,   // ...plus this much more for each floor above it
  THIEF_EXTRA_CHESTS: 2, // thieves find this many more per level
  PENTHOUSE: 30,         // the top floor: Drumpf the Lich's golden hall (penthouse.js)
  MONK_EVERY: 4,         // the monk rests on every Nth floor (4 = floors 4, 8, 12...)
  REST_SHARE: 1,         // you rest on the stairs between floors: this share of your full HP and mana comes back (0 = none)
  TRUMP_SCORE: 8,        // the Trump Card saves your life, but every ability becomes this
  THIEF_LOOT: 10,        // a thief who dodges a trapped chest pockets 1 to this many gold, on every floor
  THIEF_EVADE_ROLL: 3,   // thief dodges a trap if the wheel stops on this or higher (3 = 67%)
  EVADE_ROLL: 5,         // every other class needs this or higher (5 = 33%)
  ENCOUNTER_CHANCE: 0.05,// chance of a monster per step
  EARLY_FLOORS: 3,       // the first few floors are gentler: wandering monsters turn up...
  EARLY_ENCOUNTER: 0.025,// ...only this often per step
  EARLY_ATTACK: 0.8,     // ...and every monster's attack is only this much of its usual
  WANDER_FLOORS: 5,      // wandering monsters come from this many floors below you (monsters.js)
  LAIR_HP: 1.5,          // a headliner in its lair has this many times its usual HP...
  LAIR_REWARD: 2,        // ...and gives this many times the usual XP and gold
  KEEPER_EVERY: 1,       // an awake hoard keeper takes 1 step for every this many of yours (lairs.js)...
  GUARD_EVERY: 2,        // ...and the guard on the stairs, for every this many
  FLEE_DROP_MIN: 0.1,    // fleeing, you toss a pouch to distract: this share of your gold...
  FLEE_DROP_MAX: 0.3,    // ...up to this much, picked at random (at least 5 gold, if you have it)
  SAFE_STEPS: 4,         // guaranteed quiet steps after a fight or new level
  FLOOR_TRAPS: 10,       // hidden floor traps per floor (thieves can see them)
  POISON_STEPS: 4,       // poison traps: lose 1 HP per step for this many steps plus the floor number (never below 1 HP)
  CONFUSED_STEPS: 10,    // alternative-facts trap: directions are reversed for this many steps, on every floor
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
  POTION_STEP: 3,        // a freed fighter's healing potion: 2d8, plus this much more for each floor
  OFFERING_BASE: 40,     // at a shrine you give a share of your purse, but never less than that share of this much gold...
  OFFERING_STEP: 20,     // ...plus this much more for each floor (the shares and their odds are OFFERINGS in shrines.js)
  STINGY_FIGHT_CHANCE: 0.4, // pray for free and fail, and a monster comes this often, instead of a curse
  FOUNTAIN_GOOD_CHANCE: 0.65, // a drink from a fountain does you good this often
  BLESS_BONUS: 2,        // Might and Fumbling: +/- this to hit. Ward and Exposure: +/- this to monsters' rolls against you
  BOON_CHANCE: 0.5,      // otherwise a treasure is a trap
  TRINKET_CHANCE: 0.05,  // a good chest holds a trinket (+1 to an ability) this often: keep these three rare...
  CHARM_CHANCE: 0.03,    // ...a good find in a cobweb is a charm (+1) this often...
  IDOL_CHANCE: 0.1,      // ...and a hoard is a golden idol (+1 to a key ability) this often
  TRADE_CHANCE: 0.085,   // a good chest holds the trading pendant (move a point between abilities) this often
  DEVA_LAIR: 0.5,        // the Deva takes this share of a headliner's full HP (wandering monsters: all of it)...
  DEVA_BOSS: 0.25,       // ...and this share of Drumpf's
  DEVA_STRIKE: 1300,     // ms after you summon her: the blow lands...
  DEVA_BLESS: 2400,      // ...she blesses you...
  DEVA_GONE: 3700,       // ...and she is gone (the flight itself is @keyframes deva in style.css)
  // Fights: a monster sometimes spends a turn winding up a big attack, and says so first.
  WINDUP_CHANCE: 0.3,    // how often a monster gets its special attack ready instead of attacking (specials.js)
  WINDUP_DICE: 2,        // a big attack always lands, and rolls the monster's attack die this many times
  BRACE_BIG: 0.25,       // bracing lets this share of a big attack through...
  BRACE_SMALL: 0.5,      // ...and this share of an ordinary one
  OPENING_BONUS: 1.5,    // brace against a big attack and your next blow does this many times the damage...
  PATIENCE_BONUS: 2.25,  // ...or this many, against a monster whose weakness is patience
  WEAK_BONUS: 1.5,       // fire or steel against a monster that is weak to it
  WITS_BONUS: 6,         // added to Befuddle's roll against a monster that is weak to wits
  TOUGH_FROM: 10,        // above this floor, monsters get steadily tougher. For each floor above it:
  TOUGH_HP: 0.045,       // ...this much more HP (0.045 = 4.5%)
  TOUGH_ATTACK: 0.05,    // ...and this much more attack
  LAIR_TOUGH_FROM: 4,    // guards and keepers start sooner: from this floor up...
  LAIR_TOUGH: 0.25,      // ...they have at least this much more HP and attack (0.25 = 25%). By floor 15 the lines above have caught up
  MAGIC_DIE_EVERY: 5,    // wizards and sorcerers: one more die in Ember Bolt and their special skill for every this many levels
  BACKSTAB: 1.5,         // a thief's Backstab does this many times his usual DEX damage
  TANTRUM_ATTACK: 1.35,  // Drumpf's last stage: his attack grows this many times
  FEEDINGS_MAX: 3,       // Drumpf can drink a servant's soul this many times...
  FEEDING_HEAL: 0.12,    // ...and each one that succeeds gives back this share of his HP
  FLEE_BUSY: 6,          // added to your roll to flee while a monster is getting its special ready
  SONG_TURNS: 4,         // specials: a song keeps you from your special skill this many extra turns
  STEAL_SHARE: 0.15,     // ...a thief takes this share of your gold (at least 5)
  REGROW_SHARE: 0.15,    // ...a monster that heals gets back this share of its HP
  RAGE_ATTACK: 1.2,      // ...and one in a rage has its attack grow this many times
  RUST_BONUS: 3,         // ...rusted armour: added to that monster's rolls to hit you
  CURSE_RATE: 0.5,       // monsters' curses (`curse` in monsters.js) land this share as often as listed: 1 = in full, 0 = never
  XP_PER_LEVEL: 120,     // next level needs (your LVL x this) XP; higher = tougher
  XP_FADE: 0.12,         // a monster below your level teaches you this much less for each level between you (0.12 = 12%)...
  XP_FADE_MIN: 0.1,      // ...but always at least this share of its XP (Combat.worth)
  HEAL_PRICE: 2,         // monk: gold per hit point
  MANA_PRICE: 2,         // monk: gold per mana point
  TRAIN_PRICE: 5,        // monk: gold per experience point
  RESTORE_PRICE: 25,     // monk: gold to win back 1 lost ability point, or to lift the orange powder or a curse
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
    whisk: null,         // where a trap is about to throw you, until its alert is closed (Player.whisk)
    camera: { x: 0, y: 0 }
  });
}
resetState();

/* ---- dice ---- */
const rand = (n) => Math.floor(Math.random() * n);          // 0 .. n-1
const die = (sides) => 1 + rand(sides);                     // 1 .. sides
const dice = (n, sides) => Array.from({ length: n }, () => die(sides)).reduce((sum, d) => sum + d, 0);   // 3d6 = dice(3, 6)
const pick = (list) => list[rand(list.length)];
const trapDamage = (sides) => die(sides) + state.depth;      // a trap: its die plus the floor number, so higher floors hurt more
const poisonSteps = () => CONFIG.POISON_STEPS + state.depth;   // a poison trap: 5 steps on floor 1, one more each floor up
// Pick from a list of finds, skipping any that would be pointless now. One with a `chance`
// turns up exactly that often; the rest share what's left equally.
const pickFind = (list) => {
  const useful = list.filter(o => !(o.pointless && o.pointless()));
  let roll = Math.random();
  return useful.find(o => o.chance && (roll -= o.chance) < 0) || pick(useful.filter(o => !o.chance));
};
const shuffle = (list) => {                                 // a shuffled copy
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) { const j = rand(i + 1); [out[i], out[j]] = [out[j], out[i]]; }
  return out;
};
const modifier = (score) => Math.floor((score - 10) / 2);   // D&D style
const aOrAn = (word) => (/^[aeiou]/i.test(word) ? 'an ' : 'a ') + word;   // "an Orc", "a Troll"
const AOrAn = (word) => aOrAn(word).replace(/^a/, 'A');
