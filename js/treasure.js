/* DRUMPF TOWER — treasure.js
   The take-it-or-leave-it prompt and the random boon / trap tables.
   Every class gets a spin of the wheel to dodge a trap. Thieves dodge more
   often, and loot the coffer when they do (they also find more: see map.js).
   Opening every chest on a storey earns a bonus (checkCleared).
   To add an outcome, push another function that returns a message. Give it a
   `pointless()` test if there are times it shouldn't be offered. */

const Treasure = {
  // Gold found in a coffer, for a purse or a thief's loot (sizes: see state.js).
  purse() { return CONFIG.PURSE_START + die(20) * 2 + CONFIG.PURSE_STEP * (state.depth - 1); },

  boons: [
    () => {
      const gold = Treasure.purse();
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
      return 'The lid yawns, the floor lurches... you find you are somewhere else!';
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

    const thief = p.classId === 'thief';
    const target = thief ? CONFIG.THIEF_EVADE_ROLL : CONFIG.EVADE_ROLL;
    UI.wheelCheck(`A trap! ${thief ? "Your thief's reflexes serve you well." : 'Quick, jump clear.'} Land on ${target} or higher to dodge it.`,
      target,
      { win: thief ? 'Nimble fingers! You dodge the trap.' : 'You leap clear!', lose: 'Too slow! The trap catches you.' },
      (dodged) => dodged ? this.dodge() : this.resolve(this.traps, 'bad'));
  },

  // Apply one random outcome from a table and report it.
  resolve(table, kind) {
    const useful = table.filter(outcome => !(outcome.pointless && outcome.pointless()));
    UI.log(pick(useful)(), kind);
    UI.updateHud();
    if (state.player.hp <= 0) return Game.die('a coffer with opinions');
    this.checkCleared();
  },

  // Beating the trap means no harm. Only a thief also loots the coffer.
  dodge() {
    if (state.player.classId === 'thief') {
      const gold = this.purse();
      state.player.gold += gold;
      UI.log(`You slip past the trap and pocket ${gold} gold.`, 'good');
    } else {
      UI.log('You leap clear of the trap, empty-handed but unharmed.', 'good');
    }
    UI.updateHud();
    this.checkCleared();
  },

  // Gold for emptying a storey: starts low and climbs gently.
  clearBonus(depth) { return CONFIG.CLEAR_BONUS_START + CONFIG.CLEAR_BONUS_STEP * (depth - 1); },

  // Called after each opened chest: was that the last one on this storey?
  checkCleared() {
    if (GameMap.chestsLeft()) return;
    const gold = this.clearBonus(state.depth);
    state.player.gold += gold;
    const message = `Every coffer on storey ${state.depth} is yours! Bonus: ${gold} gold.`;
    UI.log(message, 'good');
    UI.updateHud();
    UI.prompt(message, 'Continue [Enter]', '', () => {}, null);
    state.modal.enter = true;
  }
};
