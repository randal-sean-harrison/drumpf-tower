/* DRUMPF TOWER — player.js
   Character rolling, derived stats, movement, and drawing the hero. */

const Player = {
  // 4d6, drop the lowest.
  rollStat() {
    const dice = [die(6), die(6), die(6), die(6)].sort((a, b) => b - a);
    return { total: dice[0] + dice[1] + dice[2], dice };
  },

  // Six rolls, dealt out for a class: the two highest go to its two key
  // stats (in random order), the other four to the other stats at random.
  // A set that's too lucky is quietly re-rolled (limits: STAT_TOTAL_MAX, STAT_HIGH
  // and STAT_HIGH_MAX in state.js), so no hero starts with a pile of 16s and 17s.
  rollStats(cls) {
    let rolls;
    do {
      rolls = STATS.map(() => this.rollStat());
    } while (rolls.reduce((sum, r) => sum + r.total, 0) > CONFIG.STAT_TOTAL_MAX ||
             rolls.filter(r => r.total >= CONFIG.STAT_HIGH).length > CONFIG.STAT_HIGH_MAX);
    return this.arrange(rolls, cls);
  },

  // Deal out a set of six rolls for `cls` (also used when you switch class).
  arrange(rolls, cls) {
    const best = [...rolls].sort((a, b) => b.total - a.total);
    const keys = shuffle(Classes.keyStats(cls));
    const others = shuffle(STATS.map(([key]) => key).filter(key => !keys.includes(key)));
    const roll = {};
    [...keys, ...others].forEach((key, i) => { roll[key] = best[i]; });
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

  // Gas trap: each step costs 1 HP, but the poison can't finish you off.
  tickPoison() {
    const p = state.player;
    if (!p.poison) return;
    p.poison--;
    if (p.hp > 1) p.hp--;
    if (!p.poison) UI.log('The poison wears off. You feel almost human again.', 'good');
    UI.updateHud();
  },

  // Spray-tan trap: hits one of the class's two key stats; it comes back on the next floor.
  tannable() { return Classes.keyStats(this.heroClass()).filter(key => state.player.stats[key] > 3); },
  tanStat() { return state.player.tanStat || 'cha'; },     // older saves only tanned Charisma
  statName(key) { return STATS.find(([k]) => k === key)[1]; },
  washOff() {
    const p = state.player;
    if (!p.tan) return;
    const key = this.tanStat();
    p.stats[key] = Math.min(18, p.stats[key] + p.tan);
    p.tan = 0;
    delete p.tanStat;
    this.recalcMaximums();
    UI.log(`The spray tan finally flakes off. Your ${this.statName(key)} returns.`, 'good');
  },

  // Snuffed-torch trap: your torch flares back up on the next floor.
  relight() {
    if (!state.player.snuffed) return;
    state.player.snuffed = false;
    UI.log('You coax your torch back to a proper flame.', 'good');
  },

  // Alternative-facts trap: one step of scrambled directions used up.
  tickConfusion() {
    const p = state.player;
    if (!p.confused) return;
    p.confused--;
    if (!p.confused) UI.log('The lies wear off. Left is left again.', 'good');
    UI.updateHud();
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
