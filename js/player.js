/* DRUMPF TOWER — player.js
   Character rolling, derived stats, movement, and drawing the hero. */

const Player = {
  // 4d6, drop the lowest.
  rollStat() {
    const dice = [die(6), die(6), die(6), die(6)].sort((a, b) => b - a);
    return { total: dice[0] + dice[1] + dice[2], dice };
  },

  rollStats() {
    const roll = {};
    STATS.forEach(([key]) => { roll[key] = this.rollStat(); });
    return roll;
  },

  maxHpFor(con, level) { return 8 + con + (level - 1) * 6; },

  maxMpFor(int, wis, level) {
    return Math.max(3, 4 + modifier(int) + modifier(wis) + (level - 1) * 2);
  },

  heroClass() { return Classes.find(state.player.classId); },

  // `id` tells one hero's save from another's.
  create(roll, classId, name) {
    const stats = {};
    STATS.forEach(([key]) => { stats[key] = roll[key].total; });
    const hp = this.maxHpFor(stats.con, 1);
    const mp = this.maxMpFor(stats.int, stats.wis, 1);
    const id = Date.now().toString(36) + rand(1e6).toString(36);
    return { id, name: (name || '').replace(/\s+/g, ' ').trim(), classId, x: 0, y: 0, facingLeft: false, stats, level: 1, xp: 0, gold: 0, hp, maxHp: hp, mp, maxMp: mp, kills: 0, changes: {} };
  },

  // Recompute max HP and mana from stats and level, trimming any overflow.
  recalcMaximums() {
    const p = state.player;
    p.maxHp = this.maxHpFor(p.stats.con, p.level);
    p.maxMp = this.maxMpFor(p.stats.int, p.stats.wis, p.level);
    p.hp = Math.min(p.hp, p.maxHp);
    p.mp = Math.min(p.mp, p.maxMp);
  },

  // Change a stat (clamped 3..18) and keep the maximums in step.
  adjustStat(key, delta) {
    const p = state.player;
    const before = p.stats[key];
    p.stats[key] = Math.max(3, Math.min(18, before + delta));
    this.trackChange(key, p.stats[key] - before);
    this.recalcMaximums();
    return p.stats[key] !== before;
  },

  // Net change to each stat since the hero was rolled: curses count down,
  // trinkets, level-ups and the monk count up.
  changes() {
    const p = state.player;
    if (!p.changes) {                       // heroes saved when only losses were tracked
      p.changes = {};
      Object.entries(p.lost || {}).forEach(([key, n]) => { p.changes[key] = -n; });
      delete p.lost;
    }
    return p.changes;
  },

  netChange(key) { return this.changes()[key] || 0; },

  // Points still missing, which the monk can restore.
  lostPoints(key) { return Math.max(0, -this.netChange(key)); },

  trackChange(key, change) {
    const changes = this.changes(), total = this.netChange(key) + change;
    if (total) changes[key] = total;
    else delete changes[key];
  },

  heal(amount) {
    const p = state.player;
    const gained = Math.min(amount, p.maxHp - p.hp);
    p.hp += gained;
    return gained;
  },

  restoreMana(amount) {
    const p = state.player;
    p.mp = Math.min(p.maxMp, p.mp + amount);
  },

  hurt(amount) {
    state.player.hp = Math.max(0, state.player.hp - amount);
  },

  xpToLevel() { return state.player.level * CONFIG.XP_PER_LEVEL; },

  gainXp(amount) {
    const p = state.player;
    p.xp += amount;
    while (p.xp >= this.xpToLevel()) {
      p.xp -= this.xpToLevel();
      p.level++;
      state.pendingLevels++;      // the popup appears once you leave the fight
      this.recalcMaximums();
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      UI.log(`You reach level ${p.level}! You feel taller. You are not.`, 'good');
    }
  },

  place(pos) {
    state.player.x = pos.x;
    state.player.y = pos.y;
  },

  // Returns true if the hero actually moved.
  tryMove(dx, dy) {
    const p = state.player;
    if (dx) p.facingLeft = dx < 0;
    if (!GameMap.isWalkable(p.x + dx, p.y + dy)) return false;
    p.x += dx;
    p.y += dy;
    GameMap.revealAroundPlayer();
    return true;
  },

  draw(ctx, camX, camY, time) {
    const p = state.player, T = GameMap.tilePx();
    const bob = Math.floor(time / 400) % 2 ? Math.round(T / 16) : 0;  // idle breathing
    drawSprite(ctx, this.heroClass().sprite, p.x * T - camX, p.y * T - camY - bob, T, p.facingLeft);
  }
};
