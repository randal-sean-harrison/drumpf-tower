/* DRUMPF TOWER — lairs.js
   Each floor's two headliners (monsters.js), placed by GameMap.placeLairs:
     guard   stands by the stairs. The stairwell stays chained shut until it
             is beaten: every floor has one fight you can't skip.
     hoard   sits on a hoard (TILES.HOARD): never trapped, and sealed until its
             keeper is beaten. Yours to skip, if the keeper never sees you.
     boss    Drumpf the Lich in the penthouse (penthouse.js): stays on his throne.
   A guard or keeper sleeps until it sees you, then wakes and chases you: the keeper takes
   a step for every one of yours, the guard for every other one (KEEPER_EVERY and
   GUARD_EVERY in state.js). Both stand still while you step onto something (a coffer, a
   trap, a fountain), and for CONFIG.SAFE_STEPS after a fight.
   A lair is saved with the level: { x, y, name, role, hp?, awake? }. */

const Lairs = {
  all() { return (state.level && state.level.lairs) || []; },

  // Floors saved before lairs had roles: the first one was by the stairs.
  role(lair) { return lair.role || (this.all().indexOf(lair) === 0 ? 'guard' : 'hoard'); },

  // The monster in a lair, from monsters.js. Names can repeat, so
  // it's the headliner of this floor that counts. Nothing if it has been removed since a save.
  monster(lair) {
    const named = MONSTERS.filter(m => m.name === lair.name && (m.headliner || m.boss));
    return named.find(m => m.floor === state.depth) || named[0];
  },

  guard() { return this.all().find(l => this.role(l) === 'guard' && this.monster(l)); },
  keeper() { return this.all().find(l => this.role(l) === 'hoard'); },

  // Walk into a headliner (or it catches you): fight it. Beat it and the lair
  // is empty; flee and it waits, still wounded, for next time.
  fight(lair) {
    const base = this.monster(lair);
    const lairs = this.all();
    if (!base) return lairs.splice(lairs.indexOf(lair), 1);   // renamed since this floor was saved
    const monster = Combat.make(base, true);
    if (lair.hp) monster.hp = lair.hp;
    lair.awake = true;
    Combat.start(monster, () => {
      if (monster.hp > 0) { lair.hp = monster.hp; return; }
      lairs.splice(lairs.indexOf(lair), 1);
      if (monster.boss) return Game.victory();
      this.slain(lair);
    });
  },

  // What beating a guard or a keeper opens up.
  slain(lair) {
    const role = this.role(lair);
    if (role !== 'guard' && role !== 'hoard') return;
    const message = role === 'guard'
      ? `The ${lair.name} drops a heavy iron key. The stairwell is unchained.`
      : `The ${lair.name}'s hoard lies unguarded.`;
    UI.log(message, 'good');
    if (state.modal) return;                   // a level-up popup is open: the log will do
    UI.prompt(message, 'Continue [Enter]', '', () => {}, null);
    state.modal.enter = true;
  },

  // Stepped onto the stairs while the guard lives.
  barred() {
    const guard = this.guard();
    UI.prompt(`The stairwell is chained shut. The ${guard.name} has the key.`, 'Continue [Enter]', '', () => {}, null);
    state.modal.enter = true;
  },

  /* ---- the hoard ---- */
  hoards: [
    () => {
      const gold = 3 * Treasure.purse();
      state.player.gold += gold;
      return `A heap of ${gold} gold coins, many of them genuine!`;
    },
    Object.assign(() => {                       // +1 to one of your class's two key stats, for good
      const keys = Classes.keyStats(Player.heroClass()).filter(key => state.player.stats[key] < Player.highest(key));
      const key = pick(keys);
      Player.adjustStat(key, 1);
      return `A golden idol in your own likeness. Gazing at it, your ${Player.statName(key)} rises to ${state.player.stats[key]}, for good!`;
    }, { chance: CONFIG.IDOL_CHANCE, pointless: () => Classes.keyStats(Player.heroClass()).every(key => state.player.stats[key] >= Player.highest(key)) }),
    () => {
      const p = state.player;
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      p.poison = 0;
      return 'A golden fountain bubbling with something sparkling. You drink deep: fully healed, your mana restored.';
    }
  ],

  openHoard() {
    const p = state.player, keeper = this.keeper();
    if (keeper) {
      UI.prompt(`This hoard is sealed with the mark of the ${keeper.name}. Only its keeper's defeat will open it.`, 'Continue [Enter]', '', () => {}, null);
      state.modal.enter = true;
      return;
    }
    state.level.tiles[p.y][p.x] = TILES.FLOOR;   // emptied
    const relic = Relics.turnsUp('hoard');       // rarely (relics.js)
    if (relic) return Relics.found(relic);
    const message = pickFind(this.hoards)();
    UI.log(message, 'good');
    UI.updateHud();
    UI.prompt(message, 'Continue [Enter]', '', () => {}, null);
    state.modal.enter = true;
  },

  /* ---- waking and chasing ---- */
  // After each of your steps onto bare floor. Returns true if a headliner caught you.
  update() {
    const p = state.player;
    for (const lair of this.all()) {
      if (this.role(lair) === 'boss') continue;      // Drumpf never leaves his throne
      if (!lair.awake) {
        if (Shrines.has('quiet') || !GameMap.isVisible(lair.x, lair.y)) continue;
        lair.awake = true;
        UI.log(`The ${lair.name} sees you! It wakes and comes after you.`, 'bad');
        continue;                                    // a head start
      }
      if (state.safeSteps > 0) continue;             // catching its breath after a fight
      if (state.steps % (this.role(lair) === 'hoard' ? CONFIG.KEEPER_EVERY : CONFIG.GUARD_EVERY)) continue;
      const next = this.stepToward(lair, p);
      if (!next) continue;
      if (next.x === p.x && next.y === p.y) {
        UI.log(`The ${lair.name} catches up with you!`, 'bad');
        this.fight(lair);
        return true;
      }
      lair.x = next.x;
      lair.y = next.y;
    }
    return false;
  },

  // The first step on a shortest path from the lair to the target.
  stepToward(lair, target) {
    const key = (x, y) => `${x},${y}`;
    const blocked = new Set(this.all().filter(l => l !== lair).map(l => key(l.x, l.y)));
    const from = new Map([[key(lair.x, lair.y), null]]);
    const queue = [{ x: lair.x, y: lair.y }];
    while (queue.length) {
      const cur = queue.shift();
      if (cur.x === target.x && cur.y === target.y) {
        let step = cur;                              // walk back to the square next to the lair
        for (let prev = from.get(key(step.x, step.y)); prev && !(prev.x === lair.x && prev.y === lair.y); prev = from.get(key(step.x, step.y))) step = prev;
        return step;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = cur.x + dx, y = cur.y + dy, k = key(x, y);
        if (from.has(k) || blocked.has(k) || !GameMap.isWalkable(x, y)) continue;
        from.set(k, cur);
        queue.push({ x, y });
      }
    }
    return null;                                     // no way through
  }
};
