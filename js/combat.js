/* DRUMPF TOWER — combat.js
   Monster roster and turn-based fighting.
   Spells live in spells.js, class abilities in abilities.js. */

const MONSTERS = [
  // name, sprite, level (also the earliest depth-tier it shows up), hp, attack die, flavor
  // curse (optional): chance that a hit also drains 1 point from a random ability
  { name: 'Belfry Bat',       sprite: 'bat',      level: 1, hp: 6,  attack: 4,  intro: 'flaps at your face.' },
  { name: 'Cellar Pudding',   sprite: 'slime',    level: 1, hp: 9,  attack: 4,  intro: 'wobbles menacingly.' },
  { name: 'Sewer Rat',        sprite: 'rat',      level: 1, hp: 7,  attack: 4,  intro: 'eyes your bootlaces hungrily.' },
  { name: 'Cobweb Spider',    sprite: 'spider',   level: 1, hp: 8,  attack: 4,  curse: 0.08, intro: 'drops in on a very smug thread.' },
  { name: 'Candle Imp',       sprite: 'imp',      level: 2, hp: 11, attack: 6,  curse: 0.10, intro: 'would love to set you alight.' },
  { name: 'Mildew Goblin',    sprite: 'goblin',   level: 2, hp: 12, attack: 6,  intro: 'demands a toll.' },
  { name: 'Sulking Skeleton', sprite: 'skeleton', level: 3, hp: 16, attack: 8,  curse: 0.12, intro: 'rattles with resentment.' },
  { name: 'Gravel Ogre',      sprite: 'ogre',     level: 4, hp: 26, attack: 10, intro: 'was having a nap.' },
  { name: 'Rent Wraith',      sprite: 'wraith',   level: 5, hp: 30, attack: 12, curse: 0.20, intro: 'says you owe back-rent.' }
];

const Combat = {
  spawn() {
    const maxLevel = state.depth + 1;
    let pool = MONSTERS.filter(m => m.level <= maxLevel);
    if (pool.length > 1) pool = pool.filter(m => m.name !== state.lastMonster);  // no back-to-back repeats
    const base = pick(pool);
    state.lastMonster = base.name;
    const bonus = Math.max(0, state.depth - base.level);   // old foes toughen up
    const hp = base.hp + bonus * 5;
    return { ...base, level: base.level + bonus, hp, maxHp: hp, dazed: 0 };
  },

  start() {
    state.combat = { monster: this.spawn(), over: false, menu: false, busy: false, abilityCooldown: 0 };
    UI.showScreen('combat');
    UI.openCombat();
    UI.combatLog(`A ${state.combat.monster.name} ${state.combat.monster.intro}`);
  },

  // True when you may act: in a fight, and not waiting on the monster.
  active() { return state.combat && !state.combat.over && !state.combat.busy; },

  /* ---- shared attack maths ---- */
  rollToHit(bonus = 0) {
    const p = state.player;
    return die(20) + modifier(p.stats.dex) + p.level + bonus >= 9 + state.combat.monster.level;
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
      UI.combatLog('You flee with tremendous dignity.');
      return this.finish();
    }
    UI.combatLog('You trip over your own feet!', 'bad');
    this.endTurn();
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
    if (die(20) + m.level >= 11 + modifier(p.stats.dex)) {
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
    const gold = die(10) * m.level, xp = m.level * 12;
    p.gold += gold;
    p.kills++;
    UI.deathMark();
    UI.combatLog(`The ${m.name} is vanquished! +${xp} XP, +${gold} gold.`, 'good');
    UI.log(`You defeated a ${m.name}.`, 'good');
    const before = p.level;
    Player.gainXp(xp);
    if (p.level > before) UI.combatLog(`LEVEL UP! You are now level ${p.level}.`, 'good');
    this.finish();
  },

  // Lock the action buttons and wait for the player to hit Continue.
  finish() {
    state.combat.over = true;
    state.combat.menu = false;
    UI.updateCombat();
  },

  leave() {
    if (!state.combat || !state.combat.over) return;
    const cause = state.combat.cause || `a ${state.combat.monster.name}`;
    state.combat = null;
    state.safeSteps = CONFIG.SAFE_STEPS;
    if (state.player.hp <= 0) return Game.die(cause);
    UI.showScreen('explore');
    UI.updateHud();
    if (state.pendingLevels > 0) UI.levelUp();
  }
};
