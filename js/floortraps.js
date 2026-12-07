/* DRUMPF TOWER — floortraps.js
   Traps in the floor (TILES.TRAP; placed by map.js, how many: FLOOR_TRAPS in
   state.js). Each keeps its kind, and stays live for good.
     - Most heroes can't see them. The first one you walk into just goes off,
       and after that it shows on the map.
     - A trap you can see (thieves see them all) gets a spin of the trap wheel
       when you step on it, as with a trapped chest: dodge it, or it goes off again.
   To add a trap, add an entry to `kinds`: fire() returns its message, and may
   set FloorTraps.fight to a monster to start a fight. */

const FloorTraps = {
  kinds: [
    { name: 'spike pit', fire() {
        const dmg = die(4) + state.depth;
        Player.hurt(dmg);
        return `The floor gives way into a spike pit! You take ${dmg} damage climbing out.`;
    } },
    { name: 'bear trap', fire() {
        const dmg = die(3);
        Player.hurt(dmg);
        state.player.stuck = CONFIG.STUCK_STEPS;
        return `SNAP! A rusty bear trap clamps your ankle for ${dmg} damage. You are stuck fast.`;
    } },
    { name: 'dart plate', fire() {
        state.player.poison = Math.max(state.player.poison || 0, 5);
        return 'A pressure plate clicks and tiny darts pepper your legs. Poisoned for 5 steps.';
    } },
    { name: 'alarm rune', fire() {
        FloorTraps.fight = Combat.spawn();
        return 'You tread on a glowing rune. It wails like a car alarm.';
    } },
    { name: 'flame pit', fire() {
        const dmg = die(6) + state.depth;
        Player.hurt(dmg);
        return `A grate gives way into a flame pit! Fire roars up for ${dmg} damage. Your eyebrows may never recover.`;
    } }
  ],

  // The trap under the hero: its kind, and whether it has been found.
  // (Traps from an older save have no record yet, so one is made up.)
  at(x, y) {
    const level = state.level;
    level.traps = level.traps || {};
    return level.traps[`${x},${y}`] || (level.traps[`${x},${y}`] = { kind: rand(this.kinds.length), found: false });
  },

  visible(x, y) { return state.player.classId === 'thief' || this.at(x, y).found; },

  spring() {
    const p = state.player, trap = this.at(p.x, p.y), name = this.kinds[trap.kind].name;
    if (!this.visible(p.x, p.y)) return this.trigger(trap);     // walked into it blind
    const thief = p.classId === 'thief';
    const target = thief ? CONFIG.THIEF_EVADE_ROLL : CONFIG.EVADE_ROLL;
    UI.wheelCheck(`You step right onto the ${name}! Land on ${target} or higher to dodge it.`, target,
      { win: 'Nimble feet! You hop clear.', lose: 'Too slow! The trap catches you.' },
      (dodged) => dodged ? UI.log(`You hop clear of the ${name}, unharmed.`, 'good') : this.trigger(trap));
  },

  // The trap goes off: report it, then a fight or a popup.
  trigger(trap) {
    const p = state.player;
    trap.found = true;                           // it shows on the map from now on
    this.fight = null;
    const message = this.kinds[trap.kind].fire();
    UI.log(message, 'bad');
    UI.updateHud();
    if (p.hp <= 0) return Game.die('a trap in the floor');
    if (this.fight) return Treasure.announce(message, this.fight);
    UI.prompt(message, 'Soldier bravely on [Enter]', '', () => {}, null);
    state.modal.enter = true;
    state.modal.noY = true;
  },

  // Bear trap: each try to move uses up a step until you pull free.
  held() {
    const p = state.player;
    if (!p.stuck) return false;
    p.stuck--;
    UI.log(p.stuck ? 'You tug at the iron jaws. They tug back.' : 'With a heave, you pry yourself free.', p.stuck ? '' : 'good');
    return true;
  }
};
