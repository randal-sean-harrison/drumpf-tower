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
    $('#hero-name').val('');          // a new hero, a new name (re-rolling keeps it)
    state.rollClass = pick(CLASSES);  // start on a random class; the buttons change it
    UI.showScreen('create');
    this.reroll();
  },

  // Roll fresh stats for the class currently chosen (best rolls to its key stats).
  reroll() {
    state.roll = Player.rollStats(state.rollClass);
    UI.renderRoll();
  },

  // A class button on the creation screen.
  pickClass(id) {
    if (!Classes.find(id)) return;
    state.rollClass = Classes.find(id);
    state.roll = Player.rollStats(state.rollClass);   // fresh roll, dealt for this class
    UI.renderRoll();
  },

  accept() {
    state.player = Player.create(state.roll, state.rollClass.id, $('#hero-name').val());
    state.depth = 1;
    state.log = [];
    this.enterLevel();
    UI.showScreen('explore');
    UI.log('You step forth cautiously into Drumpf Tower... The screams and howls of Drumpf\'s tortured servants echo from above. Where will you go from here?...');
    this.announceLairs();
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
    Player.washOff();
    Player.relight();
    Shrines.fade();
    const healed = Player.heal(5);
    Player.restoreMana(state.player.maxMp);
    UI.updateHud();
    if (Penthouse.is()) {
      UI.log(`The Penthouse. Everything is gold, even the things that shouldn't be. Your mana returns.${healed ? ` (+${healed} HP.)` : ''} At the end of the red carpet, Drumpf the Lich waits on his throne.`, 'bad');
      return;
    }
    UI.log(`Floor ${state.depth}. The air grows grumpier. Your mana returns.${healed ? ` You catch your breath (+${healed} HP).` : ''}`);
    if (GameMap.hasMonk(state.depth)) UI.log('A small bell chimes. A wandering monk is resting on this floor.', 'good');
    this.announceLairs();
  },

  // Said at the stairs while chests are still unopened on this floor.
  chestReminder() {
    const left = GameMap.chestsLeft();
    if (!left) return '';
    return ` ${left} ${left === 1 ? 'coffer remains. Clear it' : 'coffers remain. Clear them'} for ${Treasure.clearBonus(state.depth)} gold.`;
  },

  step(dx, dy) {
    const now = performance.now();
    if (now - state.lastMove < CONFIG.MOVE_DELAY) return;
    state.lastMove = now;
    if (state.player.confused) { dx = -dx; dy = -dy; }   // alternative facts: left is right, up is down
    state.lastDir = [dx, dy];                     // which way you were going (the boulder and grease traps)
    const lair = GameMap.lairAt(state.player.x + dx, state.player.y + dy);
    if (lair) {                                    // walk into a headliner to fight it
      if (dx) state.player.facingLeft = dx < 0;
      return Lairs.fight(lair);
    }
    if (!Player.tryMove(dx, dy)) return;
    Player.tickPoison();
    Player.tickConfusion();
    if (++state.steps % CONFIG.MANA_REGEN_STEPS === 0) {
      Player.restoreMana(1);
      UI.updateHud();
    }
    if (Cobwebs.search(state.player.x, state.player.y)) return;   // a cobweb: a pop-up, and that's the step

    const tile = GameMap.tileAt(state.player.x, state.player.y);
    if (tile === TILES.TREASURE) return Treasure.offer();
    if (tile === TILES.MERCHANT) return Shop.open();
    if (tile === TILES.TRAP) return FloorTraps.spring();
    if (tile === TILES.HOARD) return Lairs.openHoard();
    if (tile === TILES.SHRINE) return Shrines.visitShrine();
    if (tile === TILES.FOUNTAIN) return Shrines.visitFountain();
    if (tile === TILES.PRISONER) return Prisoners.visit();
    if (tile === TILES.STATUE) return Statues.visit();
    if (tile === TILES.STAIRS && Lairs.guard()) return Lairs.barred();
    if (tile === TILES.STAIRS) {
      const top = Penthouse.is(state.depth + 1);
      return UI.prompt(top
        ? `A golden escalator rises to a sign: PENTHOUSE, FLOOR 68. (It is floor ${CONFIG.PENTHOUSE}.)${this.chestReminder()} Ride it up to face Drumpf?`
        : `A stairwell stretches up into the dark.${this.chestReminder()} Go higher?`,
        'Ascend [Y]', 'Stay [N]',
        () => this.descend(),
        () => UI.log('You decide this floor still has charm.'));
    }

    if (Lairs.update()) return;                    // a headliner caught up with you

    if (state.safeSteps > 0) state.safeSteps--;
    else if (!state.level.penthouse && Math.random() < CONFIG.ENCOUNTER_CHANCE) return Combat.start();

    if (Math.random() < 0.03) {
      UI.log(pick(['Something drips. Hopefully water.', 'You hear grumbling through the walls.',
        'Your torch pops. You do not scream.', 'A draft smells of old socks.']));
    }
  },

  // On arrival: "On this floor, a Troll guards the stairs, and a Cyclops sits on a hoard."
  announceLairs() {
    const guard = Lairs.guard(), keeper = Lairs.keeper();
    const parts = [guard && `${aOrAn(guard.name)} guards the stairs`, keeper && `${aOrAn(keeper.name)} sits on a hoard`].filter(Boolean);
    if (parts.length) UI.log(`On this floor, ${parts.join(', and ')}.`, 'bad');
  },

  // Drumpf the Lich is beaten: the game is won.
  victory() {
    const { name, level, kills, gold } = state.player;
    $('#victory-summary').text(`${name ? `${name}, a` : 'A'} ${Player.heroClass().name} LVL ${level}, you toppled Drumpf the Lich in his own penthouse. ` +
      `You vanquished ${kills} ${kills === 1 ? 'foe' : 'foes'} and leave with ${gold || 'no'} gold. The tower falls quiet. ` +
      'Somewhere far below, in a gilded vault, something hums: his phylactery. Liches always come back.');
    drawPortrait($('#victory-portrait')[0], 'lich');
    UI.showScreen('victory');
    Sound.fanfare();
  },

  die(cause) {
    const { name, level, kills, gold } = state.player;    // "no" reads better than 0 in a sentence
    $('#dead-summary').text(`${name ? `${name}, a` : 'A'} ${Player.heroClass().name} LVL ${level}, you were slain by ${cause} on floor ${state.depth}. ` +
      `You vanquished ${kills || 'no'} ${kills === 1 ? 'foe' : 'foes'} and left behind ${gold || 'no'} gold. ` +
      'So many chances! So many choices! You really should have brushed more—and voted!');
    $('#trump-offer').toggleClass('hidden', !!state.player.trumped);
    UI.showScreen('dead');
    Sound.boom();                        // your own skull pops up
  },

  // Death screen, once per hero: get up again, but every ability becomes 5.
  // The drop can't be bought back from the monk; later bonuses count from 5.
  trumpCard() {
    const p = state.player;
    if (state.screen !== 'dead' || !p || p.trumped) return;
    p.trumped = true;
    STATS.forEach(([key]) => { p.stats[key] = 5; });
    p.changes = {};
    p.poison = 0;
    p.confused = 0;
    p.snuffed = false;
    delete p.blessing;
    p.tan = 0;
    delete p.tanStat;
    Player.recalcMaximums();
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    state.safeSteps = CONFIG.SAFE_STEPS;
    UI.showScreen('explore');
    UI.updateHud();
    UI.log('You play the Trump card — the rules simply do not apply to folks this moronic... You stagger to your feet, somehow alive. Every ability is now 5.', 'good');
    if (state.pendingLevels > 0) UI.levelUp();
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
    UI.prompt(`Leave ${state.player.name || `your ${Player.heroClass().name}`}? Anything since your last save will be lost.`,
      'Quit [Y]', 'Keep playing [N]',
      () => this.toTitle(),
      () => {});
  },

  onKey(e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'Enter' && $(e.target).is('.credit-link')) return;   // let the link work
    if ($(e.target).is('#hero-name')) {        // typing a name: letters aren't shortcuts
      if (e.key === 'Enter' && !e.repeat && !(e.originalEvent || e).isComposing) { e.preventDefault(); this.accept(); }
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    const key = e.key.toLowerCase();
    if (state.modal && state.modal.shop) return Shop.onKey(e, key);   // lets you type amounts
    if (state.modal && state.modal.slots) return Slots.onKey(e, key);
    if (KEY_MOVES[key] || key === 'enter') e.preventDefault();
    const once = !e.repeat;   // actions ignore auto-repeat; only walking repeats

    if (state.modal) {
      const modal = state.modal;       // answering may close or replace it
      if (modal.pick) {                // a menu of choices (UI.choose): number keys pick
        const i = Number(key) - 1;
        if (once && i >= 0) modal.pick(i);
        return;
      }
      if (modal.choose) {              // level-up: number keys pick a stat
        const stat = STATS[Number(key) - 1];
        if (once && stat) modal.choose(stat[0]);
        return;
      }
      const deleteKey = modal.del && (key === 'backspace' || key === 'delete');
      if (deleteKey) e.preventDefault();
      if (once && ((key === 'y' && !modal.noY) || (key === 'enter' && modal.enter))) UI.answer(true);
      else if (once && (key === 'n' || key === 'escape' || deleteKey)) UI.answer(false);
      return;
    }
    if (state.screen === 'explore') {
      if (KEY_MOVES[key]) this.step(...KEY_MOVES[key]);
      if (once && key === 'h') Magic.cast('heal');
      if (once && key === 'm') Music.toggle();
      if (once && key === 'v') Slots.open('save');
      if (once && key === 'escape') this.quit();
      return;
    }
    if (!once) return;
    if (key === 'l' && (state.screen === 'intro' || state.screen === 'dead')) return Slots.open('load');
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
      if (key === 'm') Music.toggle();
      if (state.combat && state.combat.menu) {
        if (key === 'escape') Combat.toggleSpells();
        const spell = SPELLS[Number(key) - 1];
        if (spell) Magic.cast(spell.id);
      }
      if (key === 'enter') Combat.leave();
    } else if ((state.screen === 'dead' || state.screen === 'victory') && key === 'enter') this.restart();
    else if (state.screen === 'dead' && key === 't') this.trumpCard();
  },

  loop(time) {
    if (state.screen === 'explore') GameMap.render(time);
    requestAnimationFrame(t => Game.loop(t));
  }
};

// The on-screen arrows (touch screens): a tap is one step, holding keeps walking.
const TouchMove = {
  timer: null,

  init() {
    $('.move-arrow')
      .on('pointerdown', function (e) { e.preventDefault(); TouchMove.start(this); })
      .on('click', function (e) { if (!e.originalEvent.detail) TouchMove.step(this); })   // keyboard or screen reader
      .on('contextmenu', e => e.preventDefault());                                       // no long-press menu
    $(window).on('pointerup pointercancel blur', () => this.stop());
  },

  // False once something else needs the player: a fight, a popup, another screen.
  free() { return state.screen === 'explore' && !state.modal; },

  step(button) {
    if (this.free()) Game.step(...KEY_MOVES['arrow' + button.dataset.dir]);
  },

  start(button) {
    this.stop();
    $(button).addClass('held');
    this.step(button);
    const walk = () => {
      if (!this.free()) return this.stop();
      this.step(button);
      this.timer = setTimeout(walk, 150);
    };
    this.timer = setTimeout(walk, 300);   // a short pause, so a tap stays one step
  },

  stop() {
    clearTimeout(this.timer);
    $('.move-arrow').removeClass('held');
  }
};

$(function () {
  GameMap.init($('#map-canvas')[0]);
  TouchMove.init();

  $('#death-mark svg').clone().appendTo('#dead-mark');     // one drawing, two places
  drawPortrait($('#trump-face')[0], 'lich');             // the face on the Trump card
  $('#btn-begin').on('click', () => Game.toCreation());
  $('#btn-load, #btn-dead-load').on('click', function () { this.blur(); Slots.open('load'); });
  $('#btn-save').on('click', function () { this.blur(); Slots.open('save'); });
  Slots.init();
  UI.refreshLoadButtons();
  $('#btn-sound').on('click', function () { this.blur(); Sound.toggle(); });
  Sound.init();
  $('#copyright-year').text(new Date().getFullYear());
  $('#btn-reroll').on('click', () => Game.reroll());
  $('#btn-victory-restart').on('click', function () { this.blur(); Game.restart(); });
  $('#btn-trump').on('click', function () { this.blur(); Game.trumpCard(); });
  $('#class-picker').on('click', '[data-class]', function () { Game.pickClass($(this).data('class')); this.blur(); });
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
  $('#btn-music-corner').on('click', function () { this.blur(); Music.toggle(); });
  $('[data-tune]').on('click', function () { this.blur(); Music.choose(this.dataset.tune); });
  Music.init();
  $('#btn-quit').on('click', function () { this.blur(); Game.quit(); });
  $('#btn-continue').on('click', () => Combat.leave());
  $('#btn-restart').on('click', () => Game.restart());
  $('#modal-choices').on('click', '[data-stat]', function () {
    if (state.modal && state.modal.choose) state.modal.choose($(this).data('stat'));
  });
  Shop.init();
  $('#modal-choices').on('click', '[data-pick]', function () {
    if (state.modal && state.modal.pick) state.modal.pick(Number($(this).data('pick')));
  });
  $('#modal-yes').on('click', () => UI.answer(true));
  $('#modal-no').on('click', () => UI.answer(false));
  $(document).on('keydown', e => Game.onKey(e.originalEvent));

  requestAnimationFrame(t => Game.loop(t));
});
