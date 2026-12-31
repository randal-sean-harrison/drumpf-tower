/* DRUMPF TOWER — floortraps.js
   Traps in the floor (TILES.TRAP; placed by map.js, how many: FLOOR_TRAPS in
   state.js). Each keeps its kind, and stays live for good.
     - Most heroes can't see them. The first one you walk into just goes off,
       and after that it shows on the map.
     - A trap you can see (thieves see them all) gets a spin of the trap wheel
       when you step on it, as with a trapped chest: dodge it, or it goes off again.
   To add a trap, add an entry to the end of `kinds`: fire() returns its message,
   and may set FloorTraps.fight to a monster to start a fight, or FloorTraps.then
   to something that happens once its popup is closed. */

const FloorTraps = {
  kinds: [
    { name: 'spike pit', fire() {
        const dmg = trapDamage(4);
        Player.hurt(dmg);
        return `The floor gives way into a spike pit! You take ${dmg} damage climbing out.`;
    } },
    { name: 'bear trap', fire() {
        const dmg = trapDamage(8);
        Player.hurt(dmg);
        return `SNAP! A rusty bear trap bites your ankle for ${dmg} damage before you wrench it free.`;
    } },
    { name: 'dart plate', fire() {
        const steps = poisonSteps();
        state.player.poison = Math.max(state.player.poison || 0, steps);
        return `A pressure plate clicks and tiny darts pepper your legs. Poisoned for ${steps} steps.`;
    } },
    { name: 'alarm rune', fire() {
        FloorTraps.fight = Combat.spawn();
        return 'You tread on a glowing rune. It wails like forty scalded cats.';
    } },
    { name: 'flame pit', fire() {
        const dmg = trapDamage(6);
        Player.hurt(dmg);
        return `A grate gives way into a flame pit! Fire roars up for ${dmg} damage. Your eyebrows may never recover.`;
    } },
    { name: 'rolling boulder', fire() {           // comes at you head on, and bowls you back the way you came
        const [dx, dy] = FloorTraps.heading(), dmg = trapDamage(10);
        let { x, y } = state.player, pushed = 0;
        Player.hurt(dmg);
        while (pushed < CONFIG.BOULDER_PUSH && FloorTraps.clear(x - dx, y - dy)) {
          x -= dx;
          y -= dy;
          pushed++;
        }
        if (pushed) Player.whisk({ x, y });
        return `A click, a rumble... a boulder thunders down the corridor! It flattens you for ${dmg} damage` +
          (pushed ? ` and bowls you back ${pushed} ${pushed === 1 ? 'square' : 'squares'}.` : ' and pins you to the wall.');
    } },
    { name: 'grease slick', fire() {              // you skid on until something stops you: a wall hurts
        const [dx, dy] = FloorTraps.heading(), at = { x: state.player.x, y: state.player.y };
        let skid = 0, end;
        for (;;) {
          const x = at.x + dx, y = at.y + dy, tile = GameMap.tileAt(x, y), lair = GameMap.lairAt(x, y);
          if (lair) {                               // a headliner: straight into a fight
            end = `straight into the arms of the ${lair.name}!`;
            FloorTraps.then = () => Lairs.fight(lair);
            break;
          }
          if (tile === TILES.FLOOR || tile === TILES.TRAP) {
            Object.assign(at, { x, y });
            skid++;
            if (tile === TILES.TRAP) {                // another trap: it goes off too
              const trap = FloorTraps.at(x, y);
              end = `right onto ${aOrAn(FloorTraps.kinds[trap.kind].name)}!`;
              FloorTraps.then = () => FloorTraps.trigger(trap);
              break;
            }
            continue;
          }
          const slam = tile === TILES.WALL && skid ? trapDamage(4) : 0;
          if (slam) Player.hurt(slam);
          end = tile === TILES.WALL
            ? (skid ? `and slam into the wall for ${slam} damage.` : 'and land hard on your backside. Undignified, but unhurt.')
            : `and bump into ${{ [TILES.TREASURE]: 'a coffer', [TILES.STAIRS]: 'the stairwell', [TILES.MERCHANT]: 'the monk', [TILES.HOARD]: 'a hoard', [TILES.SHRINE]: 'a shrine', [TILES.FOUNTAIN]: 'a fountain', [TILES.PRISONER]: 'a chained prisoner', [TILES.STATUE]: 'a golden statue', [TILES.FALLEN]: 'a fallen adventurer' }[tile] || 'something'}.`;
          break;
        }
        if (skid) Player.whisk(at);
        return `Your feet shoot out from under you on a grease slick! You ${skid ? `skid ${skid} ${skid === 1 ? 'square' : 'squares'}` : 'flail'} ${end}`;
    } }
  ],

  // The way you were walking when you stepped on it (down, if it can't tell).
  heading() { return state.lastDir || [0, 1]; },

  // Open floor you can be shoved across: no walls, headliners or anything else in the way.
  clear(x, y) { return GameMap.tileAt(x, y) === TILES.FLOOR && !GameMap.lairAt(x, y); },

  // The trap under the hero: its kind, and whether it has been found.
  // (Traps from an older save have no record yet, so one is made up.)
  at(x, y) {
    const level = state.level;
    level.traps = level.traps || {};
    return level.traps[`${x},${y}`] || (level.traps[`${x},${y}`] = { kind: rand(this.kinds.length), found: false });
  },

  visible(x, y) { return state.player.classId === 'thief' || Shrines.sees() || this.at(x, y).found; },

  spring() {
    const p = state.player, trap = this.at(p.x, p.y), name = this.kinds[trap.kind].name;
    if (!this.visible(p.x, p.y)) return this.trigger(trap);     // walked into it blind
    const nimble = p.classId === 'thief' || Shrines.has('lucky');
    const target = nimble ? CONFIG.THIEF_EVADE_ROLL : CONFIG.EVADE_ROLL;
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
    this.then = null;
    const message = this.kinds[trap.kind].fire();
    UI.log(message, 'bad');
    UI.updateHud();
    return message;
  },

  // Walked into it blind: it goes off, then a fight or a popup.
  trigger(trap) {
    this.aftermath(this.fire(trap));
  },

  // After it goes off: death, a fight, or a popup with `message` (if not already shown),
  // then whatever comes next (a grease slick can skid you into more trouble).
  aftermath(message) {
    const then = this.then || (() => {});
    this.then = null;
    if (state.player.hp <= 0) return Game.die('a trap in the floor');
    if (this.fight) return Treasure.announce(message, this.fight);
    if (!message) return then();
    UI.prompt(message, 'Soldier bravely on [Enter]', '', then, null);
    state.modal.enter = true;
    state.modal.noY = true;
  }
};
