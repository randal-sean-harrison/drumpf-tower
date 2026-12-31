/* DRUMPF TOWER — penthouse.js
   The top of the tower (floor CONFIG.PENTHOUSE): one long golden hall, a red
   carpet, and Drumpf the Lich (monsters.js) waiting on his throne at the end.
   No chests, traps, monk or wandering monsters up here.
   Beat him and you win (Game.victory in main.js). */

const Penthouse = {
  is(depth = state.depth) { return depth === CONFIG.PENTHOUSE; },

  // A gilded hall down the middle of the map, lined with pillars. The penthouse keeps
  // its own 23x23 map however big the other floors are (levels can be any size).
  layout() {
    const SIZE = 23, grid = (fill) => Array.from({ length: SIZE }, () => Array(SIZE).fill(fill));
    const tiles = grid(TILES.WALL);
    const mid = Math.floor(SIZE / 2);
    const hall = { x: mid - 4, y: 3, w: 9, h: SIZE - 6 };
    for (let y = hall.y; y < hall.y + hall.h; y++)
      for (let x = hall.x; x < hall.x + hall.w; x++) tiles[y][x] = TILES.FLOOR;
    for (let y = hall.y + 3; y < hall.y + hall.h - 2; y += 3) {          // pillars
      tiles[y][hall.x + 1] = TILES.WALL;
      tiles[y][hall.x + hall.w - 2] = TILES.WALL;
    }
    const start = { x: mid, y: hall.y + hall.h - 1 };
    const boss = MONSTERS.find(m => m.boss);
    return {
      tiles, start, rooms: [hall], traps: {}, penthouse: true, carpet: mid,
      seen: grid(true),                            // the whole hall is lit: he's waiting
      lairs: boss ? [{ x: mid, y: hall.y, name: boss.name, role: 'boss' }] : []
    };
  },

  /* ---- Drumpf's fight: three stages, each with its own trick ----
     1 The Chant      the dead chant his name. Brace (don't join in) or his attack grows.
     2 The Feeding    he drinks a servant's soul and heals, unless you hurt him
                      first. Bracing won't stop him.
     3 The Tantrum    he hits harder, and lights an orange flame in your chest that also
                      drains an ability unless you brace. Befuddle spoils any of them. */
  stages: [
    { name: 'The Chant', until: 0.67 },
    { name: 'The Feeding', until: 0.34,
      enter: 'The torches gutter and burn green. His most loyal servants step out from the walls, smiling. "They\'d give me anything," says Drumpf. He means it.' },
    { name: 'The Tantrum', until: 0,
      enter: 'Drumpf\'s combover rises like a crown of fire. "Nobody has ever been treated so unfairly! Many people are saying it!" He hits harder now.' }
  ],

  stageName(m) { return this.stages[m.stage - 1].name; },

  // The fight starts, or starts again after you fled: pick up at the right stage.
  begin(m) {
    m.stage = 1;
    while (m.stage < 3 && m.hp <= this.floorHp(m)) m.stage++;
    if (m.stage === 3) this.enrage(m);
    m.trickIn = 1;                                 // turns until his next trick
  },

  enrage(m) { m.attack = Math.round(m.attack * CONFIG.TANTRUM_ATTACK); },

  // His HP can't drop past the end of a stage until the next one begins.
  floorHp(m) { return Math.min(m.hp, Math.round(m.maxHp * this.stages[m.stage - 1].until)); },

  // Drumpf's turn. True if he did something other than a plain attack.
  turn(m) {
    if (m.stage < 3 && m.hp <= Math.round(m.maxHp * this.stages[m.stage - 1].until)) {
      m.stage++;
      m.trickIn = 1;
      if (m.stage === 3) this.enrage(m);
      UI.combatLog(this.stages[m.stage - 1].enter, 'warn');
      return true;
    }
    if (m.trickIn-- > 0) return false;
    m.trickIn = 1 + rand(2);
    if (m.stage === 2 && (m.feedings = (m.feedings || 0) + 1) > CONFIG.FEEDINGS_MAX) {
      if (m.feedings > CONFIG.FEEDINGS_MAX + 1) return false;    // no more of those: he just attacks
      UI.combatLog('Drumpf beckons for another. Nobody is left. He calls it disloyal.', 'good');
      return true;
    }
    [this.chant, this.feed, this.flame][m.stage - 1]();
    return true;
  },

  chant() {
    Combat.windUp({
      type: 'blow',
      tell: 'Drumpf steps out onto the balcony and raises his arms. Far below, the dead lift their faces...',
      blow: 'Drumpf weaves until the candles burn out, without once reaching the point',
      resolve(m, braced) {
        Combat.unleash(m, this, braced);
        if (state.player.hp <= 0) return;
        if (braced) return UI.combatLog('You do not chant. The dead shuffle their feet.');
        m.chants = (m.chants || 0) + 1;
        if (m.chants > 4) return;
        m.attack += 2;
        UI.combatLog('The dead take up his name, and Drumpf swells visibly. His attack grows!', 'bad');
      }
    });
  },

  feed() {
    state.combat.windup = {
      type: 'trick',
      status: 'Feeding!',
      resolve(m, braced, struck) {
        if (struck) return UI.combatLog('Your blow breaks the spell. The servant blinks, looks around, and runs.', 'good');
        const healed = Math.min(m.maxHp - m.hp, Math.round(m.maxHp * CONFIG.FEEDING_HEAL));
        m.hp += healed;
        UI.combatLog(`The servant crumbles to dust, still smiling. Drumpf recovers ${healed} HP. He never asked its name.`, 'bad');
      }
    };
    UI.combatLog('A servant kneels, and Drumpf opens his jaws to drink its soul. Hurt him before he can finish!', 'warn');
  },

  flame() {
    Combat.windUp({
      type: 'blow',
      tell: 'Drumpf points one withered finger at you, and its tip begins to glow...',
      blow: 'Drumpf speaks a single word, and an orange flame kindles inside your chest',
      resolve(m, braced) {
        Combat.unleash(m, this, braced);
        if (!braced && state.player.hp > 0) Combat.curse(m);
      }
    });
  }
};
