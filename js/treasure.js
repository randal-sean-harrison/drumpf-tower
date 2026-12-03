/* DRUMPF TOWER — treasure.js
   The take-it-or-leave-it prompt and the random boon / trap tables.
   Thieves get a spin of the wheel to dodge a trap (and more chests: see map.js).
   To add an outcome, push another function that returns a message. Give it a
   `pointless()` test if there are times it shouldn't be offered. */

const Treasure = {
  boons: [
    () => {
      const gold = die(20) * 5 * state.depth;
      state.player.gold += gold;
      return `A purse of ${gold} gold! It smells faintly of cheese.`;
    },
    Object.assign(
      () => `A warm cordial. You recover ${Player.heal(die(8) + 4)} HP.`,
      { pointless: () => state.player.hp >= state.player.maxHp }),   // no healing the healthy
    () => {
      const [key, name] = pick(STATS);
      return Player.adjustStat(key, 1) ? `A glowing trinket hums. ${name} +1!` : `A glowing trinket hums. Your ${name} cannot improve.`;
    }
  ],

  traps: [
    () => {
      const dmg = die(6) + state.depth;
      Player.hurt(dmg);
      return `Needle trap! You take ${dmg} damage.`;
    },
    () => {
      const [key, name] = pick(STATS);
      return Player.adjustStat(key, -1) ? `A sour curse wafts out. ${name} -1.` : `A sour curse wafts out, finds nothing left in your ${name}, and leaves.`;
    },
    () => {
      const spot = GameMap.randomFloor(state.level, state.player);
      Player.place(spot);
      GameMap.revealAroundPlayer();
      return 'The lid yawns, the floor lurches... you are somewhere else!';
    }
  ],

  offer() {
    UI.prompt('A battered coffer sits here, looking innocent. Far too innocent.',
      'Open it [Enter]', 'Leave it [Del]',
      () => this.open(),
      () => UI.log('You leave the coffer alone. It looks disappointed.'));
    state.modal.enter = true;   // Enter opens it
    state.modal.del = true;     // Delete (Backspace on a Mac) leaves it
  },

  open() {
    const p = state.player;
    state.level.tiles[p.y][p.x] = TILES.FLOOR;   // used up (before any teleport)
    if (Math.random() < CONFIG.BOON_CHANCE) return this.resolve(this.boons, 'good');

    const spring = () => this.resolve(this.traps, 'bad');
    if (p.classId !== 'thief') return spring();
    UI.wheelCheck(`A trap! Your thief's reflexes get a chance. Land on ${CONFIG.THIEF_EVADE_ROLL} or higher to dodge it.`,
      CONFIG.THIEF_EVADE_ROLL,
      { win: 'Nimble fingers! You dodge the trap.', lose: 'Too slow! The trap catches you.' },
      (dodged) => dodged ? this.dodge() : spring());
  },

  // Apply one random outcome from a table and report it.
  resolve(table, kind) {
    const useful = table.filter(outcome => !(outcome.pointless && outcome.pointless()));
    UI.log(pick(useful)(), kind);
    UI.updateHud();
    if (state.player.hp <= 0) Game.die('a coffer with opinions');
  },

  // A thief who beats the trap also gets to loot the coffer.
  dodge() {
    const gold = die(10) * 3 * state.depth;
    state.player.gold += gold;
    UI.log(`You slip past the trap and pocket ${gold} gold.`, 'good');
    UI.updateHud();
  }
};
