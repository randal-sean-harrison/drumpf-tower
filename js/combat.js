/* DRUMPF TOWER — combat.js
   Turn-based fighting. The monsters themselves are listed in monsters.js.
   Spells live in spells.js, class abilities in abilities.js.

   BIG ATTACKS: a monster sometimes spends its turn winding up (its `tell`), and
   lets fly on its next one (its `blow`). In between, you can Brace (it barely
   hurts, and leaves the monster open to your next blow), Befuddle it (the attack
   is forgotten), finish it off, or grit your teeth.
   WEAKNESSES: every monster has one (`weak`), found by trying things:
     fire      Ember Bolt and Sacred Flame hurt it more
     steel     weapon blows hurt it more
     wits      Befuddle nearly always works, and lasts longer
     patience  bracing against its big attack leaves it wide open
   Once you've found one, it shows on that monster's card from then on.
   The numbers are in state.js; Drumpf's own tricks are in penthouse.js. */

// How each weakness is shown once you've found it.
const WEAKNESSES = { fire: 'Fire', steel: 'Steel', wits: 'Wits', patience: 'Patience' };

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
    const above = Math.max(0, state.depth - CONFIG.TOUGH_FROM);   // the upper floors are tougher
    const full = Math.round(hp * (1 + above * CONFIG.TOUGH_HP));
    const strength = state.depth <= CONFIG.EARLY_FLOORS ? CONFIG.EARLY_ATTACK : 1 + above * CONFIG.TOUGH_ATTACK;
    const who = pick([base, ...(base.shared || [])]);   // shared monsters: whose turn it is
    return { ...base, latin: who.latin, description: who.description,
             level: baseLevel + bonus, hp: full, maxHp: full,
             attack: Math.max(3, Math.round(base.attack * strength)), dazed: 0, lair: !!lair };
  },

  // monster: a particular foe (from make), or leave out for a random one.
  // after: something to do once you walk away from the fight alive.
  start(monster, after) {
    state.combat = { monster: monster || this.spawn(), after, over: false, menu: false, busy: false, abilityCooldown: 0,
                     windup: null, braced: false, opening: false, struck: false, note: '' };
    if (state.combat.monster.boss) Penthouse.begin(state.combat.monster);
    UI.showScreen('combat');
    Sound.boom();                                  // something attacks!
    $('#combat-title').text(`Attacked by ${this.called(state.combat.monster)}`);
    UI.openCombat();
    UI.combatLog(`${this.called(state.combat.monster, true)} ${state.combat.monster.intro}`);
  },

  // "a Troll", or the boss by his own name. start: capitalised for a sentence start.
  called(m, start) { return m.boss ? m.personalName : start ? AOrAn(m.name) : aOrAn(m.name); },

  // "The Troll", or the boss by his own name: starts a sentence in the fight log.
  it(m) { return m.boss ? m.personalName : `The ${m.name}`; },

  // True when you may act: in a fight, and not waiting on the monster.
  active() { return state.combat && !state.combat.over && !state.combat.busy; },

  /* ---- shared attack maths ---- */
  rollToHit(bonus = 0) {
    const p = state.player;
    return die(20) + modifier(p.stats.dex) + p.level + bonus + Shrines.hitBonus() >= 9 + state.combat.monster.level;
  },

  weaponDamage(stat) {
    const p = state.player;
    return Math.max(1, die(8) + modifier(p.stats[stat]) + p.level - 1 + (Shrines.has('weapon') || 0));
  },

  // Apply damage (at least 1) to the monster and return the amount.
  // how: 'steel' or 'fire', which some monsters are weak to.
  damageMonster(amount, how) {
    const combat = state.combat, m = combat.monster;
    let dmg = Math.max(1, amount);
    if (how && m.weak === how) {
      dmg = Math.round(dmg * CONFIG.WEAK_BONUS);
      this.learn(m);
    }
    if (combat.opening) {                          // you braced, and it left itself open
      dmg = Math.round(dmg * (m.weak === 'patience' ? CONFIG.PATIENCE_BONUS : CONFIG.OPENING_BONUS));
      combat.opening = false;
    }
    combat.struck = true;
    m.hp = Math.max(m.boss ? Penthouse.floorHp(m) : 0, m.hp - dmg);
    UI.flash('#panel-monster', 'good');
    return dmg;
  },

  /* ---- weaknesses ---- */
  known(m) { return !!(state.player.known || {})[m.name]; },

  // You've found this monster's weakness: remember it, and say so after the blow.
  learn(m) {
    if (this.known(m)) return;
    state.player.known = state.player.known || {};
    state.player.known[m.name] = true;
    state.combat.note = `You found a weakness: ${WEAKNESSES[m.weak]}!`;
  },

  sayNote() {
    if (state.combat.note) UI.combatLog(state.combat.note, 'good');
    state.combat.note = '';
  },

  // Spend your turn on your guard: the next attack does much less.
  brace() {
    if (!this.active()) return;
    if (Shrines.has('noBrace')) return UI.combatLog('You can’t tear your eyes from your own reflection long enough to brace.');   // costs no turn
    state.combat.menu = false;
    state.combat.braced = true;
    UI.combatLog('You plant your feet and brace yourself.');
    this.endTurn();
  },

  fight() {
    if (!this.active()) return;
    state.combat.menu = false;
    if (this.rollToHit()) {
      const dmg = this.damageMonster(this.weaponDamage('str'), 'steel');
      UI.combatLog(`${Player.heroClass().hit} for ${dmg}.`, 'good');
    } else {
      UI.combatLog(Player.heroClass().miss);
    }
    if (state.combat.monster.hp <= 0) return this.win();
    this.endTurn();
  },

  flee() {
    if (!this.active()) return;
    if (Shrines.has('noFlee')) return UI.combatLog('You have never run from anything, and everybody has heard you say so.');   // costs no turn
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
    this.sayNote();
    combat.busy = true;
    UI.updateCombat();
    setTimeout(() => {
      if (state.combat !== combat) return;   // that fight no longer exists
      combat.busy = false;
      this.monsterTurn();
    }, CONFIG.TURN_DELAY);
  },

  monsterTurn() {
    const p = state.player, combat = state.combat, m = combat.monster;
    // Every turn the player spends ends up here, so the ability recharges here.
    if (combat.abilityCooldown > 0) combat.abilityCooldown--;
    const braced = combat.braced, struck = combat.struck, windup = combat.windup;
    combat.braced = combat.struck = false;

    if (m.dazed > 0) {
      m.dazed--;
      UI.combatLog(`${this.it(m)} is too busy thinking to attack.`);
    } else if (windup) {                           // the big attack it promised
      combat.windup = null;
      if (windup.resolve) windup.resolve(m, braced, struck);
      else this.unleash(m, windup, braced);
    } else if (m.boss && Penthouse.turn(m)) {      // Drumpf: a new stage, or one of his tricks
    } else if (!m.boss && !m.justSwung && Math.random() < CONFIG.WINDUP_CHANCE) {
      this.windUp({ tell: `${this.it(m)} ${m.tell || 'draws back for a mighty blow...'}`,
                    blow: `${this.it(m)} ${m.blow || 'lets fly'}` });
    } else {
      m.justSwung = false;
      this.attack(m, braced);
    }
    Player.sayRescued(UI.combatLog);
    UI.updateCombat();
    if (p.hp <= 0) {
      UI.combatLog('Your torch gutters out...', 'bad');
      this.finish();
    }
  },

  // An ordinary attack: a roll to hit, then its attack die.
  attack(m, braced) {
    const p = state.player;
    if (die(20) + m.level < 11 + modifier(p.stats.dex) + Shrines.guardBonus()) {   // a Ward makes you harder to hit
      return UI.combatLog(`${this.it(m)} misses and mutters.`);
    }
    const dmg = Math.ceil(die(m.attack) * (braced ? CONFIG.BRACE_SMALL : 1));
    Player.hurt(dmg);
    UI.combatLog(`${this.it(m)} hits you for ${dmg}${braced ? ', softened by your guard' : ''}.`, 'bad');
    UI.flash('#panel-hero', 'bad');
    if (p.hp > 0 && m.curse && Math.random() < m.curse * CONFIG.CURSE_RATE) this.curse(m);
  },

  // Announce a big attack; it lands on the monster's next turn. The first few
  // times, each hero is told what to do about it.
  windUp(windup) {
    const p = state.player;
    state.combat.windup = windup;
    UI.combatLog(windup.tell, 'warn');
    p.warned = (p.warned || 0) + 1;
    if (p.warned <= 3) UI.combatLog(`A big attack is coming! ${Shrines.has('noBrace') ? '' : 'Brace for it, or '}Befuddle it so it forgets.`);
  },

  // The big attack lands. Braced, it barely hurts and leaves the monster open.
  unleash(m, windup, braced) {
    let dmg = 0;
    for (let i = 0; i < CONFIG.WINDUP_DICE; i++) dmg += die(m.attack);
    if (braced) dmg = Math.ceil(dmg * CONFIG.BRACE_BIG);
    if (Shrines.has('thick')) dmg = Math.ceil(dmg * Shrines.has('thick'));
    m.justSwung = true;                            // never two in a row
    Player.hurt(dmg);
    UI.combatLog(`${windup.blow}. ${braced ? `You were ready: only ${dmg} damage.` : `You take ${dmg} damage!`}`, 'bad');
    UI.flash('#panel-hero', 'bad');
    if (!braced || state.player.hp <= 0) return;
    state.combat.opening = true;
    if (m.weak === 'patience') this.learn(m);
    UI.combatLog(`${this.it(m)} has left ${m.boss ? 'himself' : 'itself'} wide open!`, 'good');
    this.sayNote();
  },

  // Drain 1 point from a random ability that still has some to lose.
  curse(m) {
    const targets = STATS.filter(([key]) => state.player.stats[key] > 3);
    if (!targets.length) return;
    const [key, name] = pick(targets);
    Player.adjustStat(key, -1);
    const message = `${this.it(m)} curses you! ${name} -1.`;
    UI.combatLog(message, 'bad');
    UI.log(message, 'bad');
  },

  win() {
    const p = state.player, m = state.combat.monster;
    this.sayNote();
    const reward = m.lair ? CONFIG.LAIR_REWARD : 1;
    const gold = Shrines.gold(die(10) * m.level * reward), xp = m.level * 12 * reward;
    const taxed = Shrines.has('gold') < 1 ? ' after taxes' : '';
    p.gold += gold;
    p.kills++;
    UI.deathMark();
    UI.combatLog(`${this.it(m)} is vanquished! +${xp} XP, +${gold} gold${taxed}.`, 'good');
    UI.log(`You defeated ${this.called(m)}. +${xp} XP, +${gold} gold${taxed}.`, 'good');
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
