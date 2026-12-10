/* DRUMPF TOWER — combat.js
   Turn-based fighting. The monsters themselves are listed in monsters.js.
   Spells live in spells.js, class abilities in abilities.js. */

const Combat = {
  // A wandering monster: one from the floors just below this one (monsters.js).
  // Above the top headliner floor, the last few floors keep supplying them.
  wanderers(depth = state.depth) {
    const roster = MONSTERS.filter(m => !m.trapOnly && !m.boss);
    const top = Math.min(depth - 1, Math.max(...roster.map(m => m.floor)));
    return roster.filter(m => m.floor <= top && m.floor > top - CONFIG.WANDER_FLOORS);
  },

  spawn() {
    let pool = this.wanderers();
    if (pool.length > 1) pool = pool.filter(m => m.name !== state.lastMonster);  // no back-to-back repeats
    const base = pick(pool);
    state.lastMonster = base.name;
    return this.make(base);
  },

  // This floor's headliners, who wait in lairs on the map.
  headliners(depth = state.depth) { return MONSTERS.filter(m => m.headliner && m.floor === depth); },

  // A fighting copy of a monster from monsters.js, toughened for this floor.
  // lair: a headliner at home is tougher, and worth more.
  make(base, lair) {
    const baseLevel = base.level || base.floor;
    const bonus = Math.max(0, state.depth - baseLevel);   // old foes toughen up
    const hp = Math.round((base.hp + bonus * 5) * (lair ? CONFIG.LAIR_HP : 1));
    const who = pick([base, ...(base.shared || [])]);   // shared monsters: whose turn it is
    return { ...base, latin: who.latin, description: who.description,
             level: baseLevel + bonus, hp, maxHp: hp, dazed: 0, lair: !!lair };
  },

  // monster: a particular foe (from make), or leave out for a random one.
  // after: something to do once you walk away from the fight alive.
  start(monster, after) {
    state.combat = { monster: monster || this.spawn(), after, over: false, menu: false, busy: false, abilityCooldown: 0 };
    UI.showScreen('combat');
    Sound.boom();                                  // something attacks!
    $('#combat-title').text(`Attacked by ${this.called(state.combat.monster)}`);
    UI.openCombat();
    UI.combatLog(`${this.called(state.combat.monster, true)} ${state.combat.monster.intro}`);
  },

  // "a Troll", or the boss by his own name. start: capitalised for a sentence start.
  called(m, start) { return m.boss ? m.personalName : start ? AOrAn(m.name) : aOrAn(m.name); },

  // True when you may act: in a fight, and not waiting on the monster.
  active() { return state.combat && !state.combat.over && !state.combat.busy; },

  /* ---- shared attack maths ---- */
  rollToHit(bonus = 0) {
    const p = state.player;
    return die(20) + modifier(p.stats.dex) + p.level + bonus + Shrines.hitBonus() >= 9 + state.combat.monster.level;
  },

  weaponDamage(stat) {
    const p = state.player;
    return Math.max(1, die(8) + modifier(p.stats[stat]) + p.level - 1);
  },

  // Apply damage (at least 1) to the monster and return the amount.
  damageMonster(amount) {
    const m = state.combat.monster, dmg = Math.max(1, amount);
    m.hp = Math.max(0, m.hp - dmg);
    UI.flash('#panel-monster', 'good');
    return dmg;
  },

  fight() {
    if (!this.active()) return;
    state.combat.menu = false;
    if (this.rollToHit()) {
      const dmg = this.damageMonster(this.weaponDamage('str'));
      UI.combatLog(`${Player.heroClass().hit} for ${dmg}.`, 'good');
    } else {
      UI.combatLog(Player.heroClass().miss);
    }
    if (state.combat.monster.hp <= 0) return this.win();
    this.endTurn();
  },

  flee() {
    if (!this.active()) return;
    state.combat.menu = false;
    const m = state.combat.monster;
    if (die(20) + modifier(state.player.stats.dex) >= 8 + m.level) {
      UI.combatLog('You flee with tremendous dignity. Some people would say the most dignity. The most dignity and the best dignity. Tremendous, tremendous. Dignity.');
      this.dropCoins();
      return this.finish();
    }
    UI.combatLog('You trip over your own feet!', 'bad');
    this.endTurn();
  },

  // Getting away costs you: you toss a pouch of gold to distract the monster as you run.
  dropCoins() {
    const p = state.player;
    if (p.gold <= 0) return;                       // nothing to drop
    const share = CONFIG.FLEE_DROP_MIN + Math.random() * (CONFIG.FLEE_DROP_MAX - CONFIG.FLEE_DROP_MIN);
    const lost = Math.min(p.gold, Math.max(5, Math.round(p.gold * share)));
    p.gold -= lost;
    const m = state.combat.monster, it = m.boss ? m.personalName : `the ${m.name}`;
    UI.combatLog(pick([
      `You toss a pouch of gold behind you. While ${it} dives after it, you slip away! -${lost} gold.`,
      `"Look, money!" You fling a pouch of gold, and ${it} cannot help itself. -${lost} gold.`,
      `A pouch of gold arcs through the air. ${it[0].toUpperCase() + it.slice(1)} chases it while you chase safety. -${lost} gold.`
    ]), 'bad');
    UI.log(`You tossed a pouch of gold to distract ${this.called(m)} and escaped. -${lost} gold.`, 'bad');
    UI.updateHud();
  },

  // Opens or closes the spell menu. Casting itself is Magic.cast().
  toggleSpells() {
    if (!this.active()) return;
    state.combat.menu = !state.combat.menu;
    UI.updateCombat();
  },

  // Your turn is over: show what you did, pause, then let the monster reply.
  endTurn() {
    const combat = state.combat;
    combat.busy = true;
    UI.updateCombat();
    setTimeout(() => {
      if (state.combat !== combat) return;   // that fight no longer exists
      combat.busy = false;
      this.monsterTurn();
    }, CONFIG.TURN_DELAY);
  },

  monsterTurn() {
    const p = state.player, m = state.combat.monster;
    // Every turn the player spends ends up here, so the ability recharges here.
    if (state.combat.abilityCooldown > 0) state.combat.abilityCooldown--;
    if (m.dazed > 0) {
      m.dazed--;
      UI.combatLog(`The ${m.name} is too busy thinking to attack.`);
      return UI.updateCombat();
    }
    if (m.boss && Penthouse.lichTurn(m)) {         // one of Drumpf's tricks instead of a blow
      UI.updateCombat();
      if (p.hp <= 0) { UI.combatLog('Your torch gutters out...', 'bad'); this.finish(); }
      return;
    }
    if (die(20) + m.level >= 11 + modifier(p.stats.dex) + Shrines.guardBonus()) {   // a Ward makes you harder to hit
      const dmg = die(m.attack);
      Player.hurt(dmg);
      UI.combatLog(`The ${m.name} hits you for ${dmg}.`, 'bad');
      UI.flash('#panel-hero', 'bad');
      if (p.hp > 0 && m.curse && Math.random() < m.curse) this.curse(m);
    } else {
      UI.combatLog(`The ${m.name} misses and mutters.`);
    }
    UI.updateCombat();
    if (p.hp <= 0) {
      UI.combatLog('Your torch gutters out...', 'bad');
      this.finish();
    }
  },

  // Drain 1 point from a random ability that still has some to lose.
  curse(m) {
    const targets = STATS.filter(([key]) => state.player.stats[key] > 3);
    if (!targets.length) return;
    const [key, name] = pick(targets);
    Player.adjustStat(key, -1);
    const message = `The ${m.name} curses you! ${name} -1.`;
    UI.combatLog(message, 'bad');
    UI.log(message, 'bad');
  },

  win() {
    const p = state.player, m = state.combat.monster;
    const reward = m.lair ? CONFIG.LAIR_REWARD : 1;
    const gold = die(10) * m.level * reward, xp = m.level * 12 * reward;
    p.gold += gold;
    p.kills++;
    UI.deathMark();
    UI.combatLog(`${m.boss ? m.personalName : `The ${m.name}`} is vanquished! +${xp} XP, +${gold} gold.`, 'good');
    UI.log(`You defeated ${this.called(m)}. +${xp} XP, +${gold} gold.`, 'good');
    const before = p.level;
    Player.gainXp(xp);
    if (p.level > before) UI.combatLog(`LEVEL UP! You are now level ${p.level}.`, 'good');
    if (m.boss) state.pendingLevels = 0;           // no stat choices: the game is won
    this.finish();
  },

  // Lock the action buttons and wait for the player to hit Continue.
  finish() {
    state.combat.over = true;
    state.combat.menu = false;
    Music.update();                                // the fight music stops with the fight
    UI.updateCombat();
  },

  leave() {
    if (!state.combat || !state.combat.over) return;
    const cause = state.combat.cause || this.called(state.combat.monster);
    const after = state.combat.after;
    state.combat = null;
    state.safeSteps = CONFIG.SAFE_STEPS;
    if (state.player.hp <= 0) return Game.die(cause);
    UI.showScreen('explore');
    UI.updateHud();
    if (state.pendingLevels > 0) UI.levelUp();
    if (after) after();
  }
};
