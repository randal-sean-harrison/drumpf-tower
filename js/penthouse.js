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

  // Drumpf's turn. Returns true if he did something instead of attacking.
  lichTurn(m) {
    if (!m.enraged && m.hp <= m.maxHp / 2) {      // halfway: he gets angrier, and hits harder
      m.enraged = true;
      m.attack = Math.round(m.attack * 1.5);
      UI.combatLog('Drumpf\'s combover rises like a crown of fire. "Nobody has ever been treated so unfairly! Many people are saying it!"', 'bad');
    }
    m.appeals = m.appeals || 0;
    if (m.appeals < 2 && m.hp < m.maxHp * 0.8 && Math.random() < 0.15) {   // twice at most
      m.appeals++;
      const healed = Math.min(m.maxHp - m.hp, Math.round(m.maxHp * 0.15));
      m.hp += healed;
      UI.combatLog(`His lawyers burst in and file an appeal. Drumpf recovers ${healed} HP.`, 'bad');
      return true;
    }
    if (Math.random() < 0.2) {
      UI.combatLog('Drumpf jabs a withered finger at you: "YOU\'RE FIRED!"', 'bad');
      Combat.curse(m);
      return true;
    }
    return false;
  }
};
