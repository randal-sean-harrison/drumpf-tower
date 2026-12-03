/* DRUMPF TOWER — main.js
   Game flow (title -> creation -> dungeon -> death), input, and the loop. */

const KEY_MOVES = {
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0]
};

const Game = {
  toCreation() {
    UI.showScreen('create');
    this.reroll();
  },

  // Roll fresh stats and let them decide the class.
  reroll() {
    state.roll = Player.rollStats();
    state.rollClass = Classes.choose(state.roll);
    UI.renderRoll();
  },

  accept() {
    state.player = Player.create(state.roll, state.rollClass.id);
    state.depth = 1;
    state.log = [];
    this.enterLevel();
    UI.showScreen('explore');
    UI.log('You are cautiously bold as you step forth into Drumpf Tower... The screams and howls of Drumpf\'s tortured slaves echo from above...');
  },

  enterLevel() {
    state.level = GameMap.generate();
    state.safeSteps = CONFIG.SAFE_STEPS;
    Player.place(state.level.start);
    GameMap.revealAroundPlayer();
    GameMap.snapCamera();
    UI.updateHud();
  },

  descend() {
    state.depth++;
    this.enterLevel();
    const healed = Player.heal(5);
    Player.restoreMana(state.player.maxMp);
    UI.updateHud();
    UI.log(`Storey ${state.depth}. The air grows grumpier. Your mana returns.${healed ? ` You catch your breath (+${healed} HP).` : ''}`);
    if (state.depth % 2 === 0) UI.log('A small bell chimes. A wandering monk is resting on this storey.', 'good');
  },

  step(dx, dy) {
    const now = performance.now();
    if (now - state.lastMove < CONFIG.MOVE_DELAY) return;
    state.lastMove = now;
    if (!Player.tryMove(dx, dy)) return;
    if (++state.steps % CONFIG.MANA_REGEN_STEPS === 0) {
      Player.restoreMana(1);
      UI.updateHud();
    }

    const tile = GameMap.tileAt(state.player.x, state.player.y);
    if (tile === TILES.TREASURE) return Treasure.offer();
    if (tile === TILES.MERCHANT) return Shop.open();
    if (tile === TILES.STAIRS) {
      return UI.prompt('A stairwell stretches up into the dark. Go higher?',
        'Ascend [Y]', 'Stay [N]',
        () => this.descend(),
        () => UI.log('You decide this floor still has charm.'));
    }

    if (state.safeSteps > 0) state.safeSteps--;
    else if (Math.random() < CONFIG.ENCOUNTER_CHANCE) return Combat.start();

    if (Math.random() < 0.03) {
      UI.log(pick(['Something drips. Hopefully water.', 'You hear grumbling through the walls.',
        'Your torch pops. You do not scream.', 'A draft smells of old socks.']));
    }
  },

  die(cause) {
    const { level, kills, gold } = state.player;    // "no" reads better than 0 in a sentence
    $('#dead-summary').text(`A ${Player.heroClass().name} LVL ${level}, you were slain by ${cause} on storey ${state.depth}. ` +
      `You vanquished ${kills || 'no'} ${kills === 1 ? 'foe' : 'foes'} and left behind ${gold || 'no'} gold. ` +
      'So many chances! So many choices! You really should have brushed more—and voted!');
    UI.showScreen('dead');
  },

  restart() {
    resetState();
    this.toCreation();
  },

  toTitle() {
    resetState();
    UI.showScreen('intro');
  },

  // Ask first: quitting does not save.
  quit() {
    if (state.screen !== 'explore' || state.modal) return;
    UI.prompt(`Leave your ${Player.heroClass().name}? Anything since your last save will be lost.`,
      'Quit [Y]', 'Keep playing [N]',
      () => this.toTitle(),
      () => {});
  },

  onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && $(e.target).is('.credit-link')) return;   // let the link work
    const key = e.key.toLowerCase();
    if (state.modal && state.modal.shop) return Shop.onKey(e, key);   // lets you type amounts
    if (KEY_MOVES[key] || key === 'enter') e.preventDefault();
    const once = !e.repeat;   // actions ignore auto-repeat; only walking repeats

    if (state.modal) {
      const modal = state.modal;       // answering may close or replace it
      if (modal.choose) {              // level-up: number keys pick a stat
        const stat = STATS[Number(key) - 1];
        if (once && stat) modal.choose(stat[0]);
        return;
      }
      const deleteKey = modal.del && (key === 'backspace' || key === 'delete');
      if (deleteKey) e.preventDefault();
      if (once && (key === 'y' || (key === 'enter' && modal.enter))) UI.answer(true);
      else if (once && (key === 'n' || key === 'escape' || deleteKey)) UI.answer(false);
      return;
    }
    if (state.screen === 'explore') {
      if (KEY_MOVES[key]) this.step(...KEY_MOVES[key]);
      if (once && key === 'h') Magic.cast('heal');
      if (once && key === 'v') Save.write();
      if (once && key === 'escape') this.quit();
      return;
    }
    if (!once) return;
    if (key === 'l' && (state.screen === 'intro' || state.screen === 'dead')) return Save.load();
    if (state.screen === 'intro' && key === 'm') return Sound.toggle();
    if (state.screen === 'intro' && key === 'enter') this.toCreation();
    else if (state.screen === 'create') {
      if (key === 'r') this.reroll();
      if (key === 'enter') this.accept();
      if (key === 'escape') this.toTitle();   // nothing to lose yet
    } else if (state.screen === 'combat') {
      if (key === 'f') Combat.fight();
      if (key === 'q') Abilities.use();
      if (key === 'r') Combat.flee();
      if (key === 'c') Combat.toggleSpells();
      if (state.combat && state.combat.menu) {
        if (key === 'escape') Combat.toggleSpells();
        const spell = SPELLS[Number(key) - 1];
        if (spell) Magic.cast(spell.id);
      }
      if (key === 'enter') Combat.leave();
    } else if (state.screen === 'dead' && key === 'enter') this.restart();
  },

  loop(time) {
    if (state.screen === 'explore') GameMap.render(time);
    requestAnimationFrame(t => Game.loop(t));
  }
};

$(function () {
  GameMap.init($('#map-canvas')[0]);

  $('#btn-begin').on('click', () => Game.toCreation());
  $('#btn-load, #btn-dead-load').on('click', () => Save.load());
  $('#btn-delete-save').on('click', function () { this.blur(); Save.confirmDelete(); });
  $('#btn-save').on('click', function () { this.blur(); Save.write(); });
  UI.refreshLoadButtons();
  $('#btn-sound').on('click', function () { this.blur(); Sound.toggle(); });
  Sound.init();
  $('#copyright-year').text(new Date().getFullYear());
  $('#btn-reroll').on('click', () => Game.reroll());
  $('#btn-accept').on('click', () => Game.accept());
  $('#btn-create-quit').on('click', () => Game.toTitle());
  $('#btn-fight').on('click', () => Combat.fight());
  $('#btn-ability').on('click', () => Abilities.use());
  $('#btn-flee').on('click', () => Combat.flee());
  $('#btn-cast').on('click', () => Combat.toggleSpells());
  UI.buildSpellBar();
  $('#spell-bar').on('click', '[data-spell]', function () { Magic.cast($(this).data('spell')); });
  $('#spell-bar').on('click', '#btn-spell-back', () => Combat.toggleSpells());
  $('#btn-heal').on('click', function () { this.blur(); Magic.cast('heal'); });
  $('#btn-quit').on('click', function () { this.blur(); Game.quit(); });
  $('#btn-continue').on('click', () => Combat.leave());
  $('#btn-restart').on('click', () => Game.restart());
  $('#modal-choices').on('click', '[data-stat]', function () {
    if (state.modal && state.modal.choose) state.modal.choose($(this).data('stat'));
  });
  Shop.init();
  $('#modal-yes').on('click', () => UI.answer(true));
  $('#modal-no').on('click', () => UI.answer(false));
  $(document).on('keydown', e => Game.onKey(e.originalEvent));

  requestAnimationFrame(t => Game.loop(t));
});
