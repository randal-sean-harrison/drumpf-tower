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
        const dmg = die(8);
        Player.hurt(dmg);
        return `SNAP! A rusty bear trap bites your ankle for ${dmg} damage before you wrench it free.`;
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
    // The words only ever talk about the trap: the wheel speaks for itself.
    UI.wheelCheck(`You step right onto the ${name}! You throw yourself aside...`, target,
      { win: `...just in time! You land clear of the ${name}, unharmed.`,
        lose: () => `...not fast enough! ${this.fire(trap)}` },   // goes off as the wheel stops
      (dodged) => dodged ? UI.log(`You throw yourself clear of the ${name}, unharmed.`, 'good') : this.aftermath(''));
  },

  // The trap goes off: apply it, log it, and return its message.
  fire(trap) {
    trap.found = true;                           // it shows on the map from now on
    this.fight = null;
    const message = this.kinds[trap.kind].fire();
    UI.log(message, 'bad');
    UI.updateHud();
    return message;
  },

  // Walked into it blind: it goes off, then a fight or a popup.
  trigger(trap) {
    this.aftermath(this.fire(trap));
  },

  // After it goes off: death, a fight, or a popup with `message` (if not already shown).
  aftermath(message) {
    if (state.player.hp <= 0) return Game.die('a trap in the floor');
    if (this.fight) return Treasure.announce(message, this.fight);
    if (!message) return;
    UI.prompt(message, 'Soldier bravely on [Enter]', '', () => {}, null);
    state.modal.enter = true;
    state.modal.noY = true;
  }
};
