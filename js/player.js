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
  // Sets are quietly re-rolled until they add up to STAT_TOTAL, with every score between
  // STAT_ROLL_MIN and STAT_ROLL_MAX (state.js). So re-rolling moves the points about, but
  // never gives you more of them.
  rollStats(cls) {
    let rolls;
    do {
      rolls = STATS.map(() => this.rollStat());
    } while (rolls.reduce((sum, r) => sum + r.total, 0) !== CONFIG.STAT_TOTAL ||
             rolls.some(r => r.total > CONFIG.STAT_ROLL_MAX || r.total < CONFIG.STAT_ROLL_MIN));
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

  // Max HP and mana for a class at a level (its extras are in classes.js).
  hpPerLevel(cls) { return 6 + (cls.hp ? cls.hp[1] : 0); },
  mpPerLevel(cls) { return 2 + (cls.mana || 0); },

  maxHpFor(cls, stats, level) {
    return 8 + (cls.hp ? cls.hp[0] : 0) + stats.con + (level - 1) * this.hpPerLevel(cls);
  },

  maxMpFor(cls, stats, level) {
    return Math.max(3, 4 + modifier(stats[Classes.castStat(cls)]) + modifier(stats[Classes.healStat(cls)]) + (level - 1) * this.mpPerLevel(cls));
  },

  // The bonus behind the hero's offensive spells, and behind Heal.
  castBonus() { return modifier(state.player.stats[Classes.castStat(this.heroClass())]); },
  magicDice() { return this.heroClass().magic ? Math.floor(state.player.level / CONFIG.MAGIC_DIE_EVERY) : 0; },   // extra dice for wizards and sorcerers
  healBonus() { return modifier(state.player.stats[Classes.healStat(this.heroClass())]); },

  heroClass() { return Classes.find(state.player.classId); },

  // `id` tells one hero's save from another's.
  create(roll, classId, name) {
    const stats = {};
    STATS.forEach(([key]) => { stats[key] = roll[key].total; });
    const cls = Classes.find(classId);
    const hp = this.maxHpFor(cls, stats, 1);
    const mp = this.maxMpFor(cls, stats, 1);
    const id = Date.now().toString(36) + rand(1e6).toString(36);
    return { id, name: (name || '').replace(/\s+/g, ' ').trim(), classId, x: 0, y: 0, facingLeft: false, stats, level: 1, xp: 0, gold: 0, hp, maxHp: hp, mp, maxMp: mp, kills: 0, changes: {} };
  },

  // Recompute max HP and mana from stats and level, trimming any overflow.
  recalcMaximums() {
    const p = state.player;
    p.maxHp = this.maxHpFor(this.heroClass(), p.stats, p.level);
    p.maxMp = this.maxMpFor(this.heroClass(), p.stats, p.level);
    p.hp = Math.min(p.hp, p.maxHp);
    p.mp = Math.min(p.mp, p.maxMp);
  },

  // How high and low a stat can go just now: 3 to 18, give or take what's only on you until the
  // next floor. A Deva's gift goes on top of your own score, even past 18, and orange powder comes
  // off it, so when they end you have exactly what you had before.
  passing(key) {
    const p = state.player;
    return (p.gift && p.gift.key === key ? p.gift.n : 0) - (p.tan && this.tanStat() === key ? p.tan : 0);
  },
  highest(key) { return 18 + this.passing(key); },
  lowest(key) { return Math.max(3, 3 + this.passing(key)); },

  // Change a stat (within those limits) and keep the maximums in step.
  // traded: a point moved between abilities (Treasure.trade). It isn't counted as a
  // loss, or the monk would sell the traded point back.
  adjustStat(key, delta, traded) {
    const p = state.player;
    const before = p.stats[key];
    p.stats[key] = Math.max(this.lowest(key), Math.min(this.highest(key), before + delta));
    if (!traded) this.trackChange(key, p.stats[key] - before);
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
  lostPoints(key) { return Math.max(0, Math.min(this.highest(key) - state.player.stats[key], -this.netChange(key))); },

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
    const p = state.player;
    p.hp = Math.max(0, p.hp - amount);
    if (p.hp > 0 || !Shrines.has('rescue')) return;
    delete p.blessing;                          // a Second Chance: used up, and back you get
    p.hp = Math.ceil(p.maxHp / 2);
    state.rescued = true;
  },

  // Say so once whatever nearly killed you has been described.
  // log: UI.log or UI.combatLog.
  sayRescued(log) {
    if (!state.rescued) return;
    state.rescued = false;
    log.call(UI, `The goddess rolls her eyes and hauls you back to your feet. "That was the one more." (${state.player.hp} HP)`, 'good');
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
  washOff(quiet) {                     // quiet: whoever washed it off says so (the monk, shop.js)
    const p = state.player;
    if (!p.tan) return;
    const key = this.tanStat();
    const score = p.stats[key] + p.tan;
    p.tan = 0;
    delete p.tanStat;
    p.stats[key] = Math.min(this.highest(key), score);
    this.recalcMaximums();
    if (!quiet) UI.log(`The orange powder finally flakes off. Your ${this.statName(key)} returns.`, 'good');
  },

  // A Deva's gift to an ability (deva.js) lasts until the next floor.
  giftEnds() {
    const p = state.player;
    if (!p.gift) return;
    p.stats[p.gift.key] = Math.max(3, p.stats[p.gift.key] - p.gift.n);
    delete p.gift;
    this.recalcMaximums();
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

  // Thrown somewhere else by a trap or a bad map. You stay where you are on the map until you've
  // read the alert about it and closed it (UI.answer); with no alert, you land there at once.
  whisk(pos) {
    state.whisk = pos;
    queueMicrotask(() => { if (!(state.modal && state.modal.alert)) this.land(); });
  },

  land() {
    const pos = state.whisk;
    state.whisk = null;
    if (!pos || !state.player) return;
    this.place(pos);
    GameMap.revealAroundPlayer();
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
