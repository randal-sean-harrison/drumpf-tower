/* DRUMPF TOWER — main.js
   Game flow (title -> creation -> dungeon -> death), input, and the loop. */

const KEY_MOVES = {
  arrowup: [0, -1], w: [0, -1],
  arrowdown: [0, 1], s: [0, 1],
  arrowleft: [-1, 0], a: [-1, 0],
  arrowright: [1, 0], d: [1, 0]
};

// How you rested on the way up to a new floor. All of them are shuffled and used once
// each before any comes round again (Game.restStory). Add or change lines freely.
const REST_STORIES = [
  'There is time to rest on the stairs before you go on. You bind your wounds, eat something that was probably cheese—meat? No, certainly cheese...and doze.',
  'You sit down on the stairs for just a moment. You wake hours later with your boots on the wrong feet, and no idea how.',
  'You find a quiet landing, and a blanket somebody left behind. You decide to ignore the smell.',
  'You make camp on the stairs and count your fingers. Ten. You count your toes. Also ten! You haven’t felt this good in floors.',
  'You sleep on the stairs, beneath a portrait of his lordship. Its eyes follow you all night, but it never once offers to help.',
  'You bandage your wounds with a strip of tapestry that shows a great victory that never happened.',
  'You light a small fire on the landing and boil your last turnip. It is the finest meal ever served in this tower.',
  'You rest on the stairs with one eye open. Then the other one.',
  'A mouse shares your landing, and half of your bread. It wishes you luck. It has seen what’s up there.',
  'You nap on the stairs, using your boots as a pillow. You will not be doing that again.',
  'You doze off on the landing. Something tucks you in. You decide not to look.',
  'You rest on the stairs and sing yourself a lullaby. From somewhere above, something joins in.',
  'You sit on the stairs and share your supper with a rat. The rat does most of the sharing.',
  'You find a golden chair on the landing. It is the least comfortable chair you have ever slept in.'
];

const Game = {
  toCreation() {
    $('#hero-name').val('');          // a new hero, a new name (re-rolling keeps it)
    UI.updateNameCount();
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
    Player.washOff();                    // all of these end before the new floor is drawn
    Player.relight();
    Player.giftEnds();
    Shrines.fade();
    this.enterLevel();
    Player.heal(Math.ceil(state.player.maxHp * CONFIG.REST_SHARE));      // a rest on the stairs
    if (CONFIG.REST_SHARE) state.player.poison = 0;
    Player.restoreMana(Math.ceil(state.player.maxMp * CONFIG.REST_SHARE));
    UI.updateHud();
    this.arrive();
  },

  // The next resting story from this hero's shuffled pile (kept with the hero, so it's saved).
  // When the pile runs out it's reshuffled, never starting with the one just used.
  restStory() {
    const p = state.player;
    p.rests = (p.rests || []).filter(i => i < REST_STORIES.length);
    if (!p.rests.length) {
      p.rests = shuffle(REST_STORIES.map((story, i) => i));
      if (p.rests[0] === p.lastRest) p.rests.push(p.rests.shift());
    }
    p.lastRest = p.rests.shift();
    return REST_STORIES[p.lastRest];
  },

  // What you're told on reaching a new floor.
  arrive() {
    if (CONFIG.REST_SHARE) UI.log(`${this.restStory()} Your health and mana return.`, 'good');
    if (Penthouse.is()) {
      UI.log(`The Penthouse. Everything is gold, even the things that shouldn't be. At the end of the red carpet, Drumpf the Lich waits on his throne.`, 'bad');
      UI.log('He hasn’t noticed you yet. This would be a very good moment to save...');
      return;
    }
    UI.log(`Floor ${state.depth}. The air grows grumpier.`);
    if (GameMap.hasMonk(state.depth)) {
      Sound.abbey();
      UI.log('An abbey bell rings twice. A wandering monk is resting on this floor.', 'good');
    }
    this.announceLairs();
    UI.log('All is quiet on the stairs. A good moment to save, before something notices you...');
  },

  // Said at the stairs while chests are still unopened on this floor.
  chestReminder() {
    const left = GameMap.chestsLeft();
    if (!left) return '';
    return ` ${left} ${left === 1 ? 'coffer remains. Clear it' : 'coffers remain. Clear them'} for ${Treasure.clearBonus(state.depth)} gold.`;
  },

  // And if you'd be leaving without this floor's page of the story.
  journalReminder() {
    if (!state.level.fallen || !Fallen.journal() || Fallen.pages().includes(state.depth)) return '';
    return ' Somewhere on this floor, a fallen adventurer’s journal lies unread.';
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
    Fallen.notice();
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
    if (tile === TILES.FALLEN) return Fallen.visit();
    if (tile === TILES.STAIRS && Lairs.guard()) return Lairs.barred();
    if (tile === TILES.STAIRS) {
      const top = Penthouse.is(state.depth + 1);
      return UI.prompt(top
        ? `A golden staircase glides upward all by itself, by some lazy enchantment, to a sign: PENTHOUSE, FLOOR 68. (It is floor ${CONFIG.PENTHOUSE}.)${this.chestReminder()}${this.journalReminder()} Ride it up to face Drumpf?`
        : `A stairwell stretches up into the dark.${this.chestReminder()}${this.journalReminder()} Go higher?`,
        'Ascend [Y]', 'Stay [N]',
        () => this.descend(),
        () => UI.log('You decide this floor still has charm.'));
    }

    if (Lairs.update()) return;                    // a headliner caught up with you

    if (state.safeSteps > 0) state.safeSteps--;
    else if (!state.level.penthouse && Math.random() < (state.depth <= CONFIG.EARLY_FLOORS ? CONFIG.EARLY_ENCOUNTER : CONFIG.ENCOUNTER_CHANCE) * (Shrines.has('crowd') || 1)) return Combat.start();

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
    const played = !!state.player.trumped;                 // the Trump Card works once: after that, it's a new hero
    $('#trump-offer, #btn-trump').toggleClass('hidden', played);
    $('#btn-restart').toggleClass('hidden', !played);
    TrumpCard.reset();
    UI.showScreen('dead');
    Sound.boom();                        // your own skull pops up
  },

  // Death screen, once per hero: get up again, but every ability becomes TRUMP_SCORE.
  // The drop can't be bought back from the monk; later bonuses count from there.
  // The card turns over first (trumpcard.js), then resurrect() does the rest in the dark.
  trumpCard() {
    if (state.screen === 'dead' && state.player && !state.player.trumped) TrumpCard.play();
  },

  resurrect() {
    const p = state.player;
    p.trumped = true;
    STATS.forEach(([key]) => { p.stats[key] = CONFIG.TRUMP_SCORE; });
    p.changes = {};
    p.poison = 0;
    p.confused = 0;
    p.snuffed = false;
    delete p.blessing;
    p.tan = 0;
    delete p.tanStat;
    delete p.gift;                       // a Deva's, or it would be taken off again upstairs
    Player.recalcMaximums();
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    state.safeSteps = CONFIG.SAFE_STEPS;
    GameMap.revealAroundPlayer();        // (your torch may have just come back)
    UI.showScreen('explore');
    UI.updateHud();
    UI.log('You play the Trump card — the rules simply do not apply to folks this moronic... You stagger to your feet, somehow alive. Every ability is now ' + CONFIG.TRUMP_SCORE + '.', 'good');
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
    if (e.key === 'Enter' && $(e.target).is('.journal a, #irl a')) return;   // let the link work
    if ($(e.target).is('#hero-name')) {        // typing a name: letters aren't shortcuts
      if (e.key === 'Enter' && !e.repeat && !(e.originalEvent || e).isComposing) { e.preventDefault(); this.accept(); }
      if (e.key === 'Escape') e.target.blur();
      return;
    }
    const key = e.key.toLowerCase();
    if (TrumpCard.playing) return e.preventDefault();                  // nothing to press while the card is played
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
      if (modal.irl && once && key === 'i') return UI.irl();             // the real story, over a journal
      if (modal.irl && UI.irlOpen()) {                                   // while it's open, it gets the keys
        if (once && (key === 'enter' || key === 'escape')) return UI.irl();
        if (key === 'arrowup' || key === 'arrowdown') return $('#irl-story')[0].scrollBy(0, key === 'arrowup' ? -70 : 70);
      }
      if (modal.sheet && (key === 'arrowup' || key === 'arrowdown')) modal.sheet.scrollBy(0, key === 'arrowup' ? -70 : 70);   // a long journal
      if (modal.turn && (key === 'arrowleft' || key === 'arrowright')) return modal.turn(key === 'arrowleft' ? -1 : 1);   // your collected journals
      if (modal.relics && once && (key === 'e' || key === 'b')) return Relics.use(key === 'e' ? 'bread' : 'clapper');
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
      if (once && key === 'j') Fallen.open();
      if (once && key === 't') Voice.toggle();
      if (once && key === 'r') Relics.open();
      if (once && key === 'escape') this.quit();
      return;
    }
    if (!once) return;
    if (key === 'l' && state.screen === 'intro') return Slots.open('load');
    if (state.screen === 'intro' && key === 'm') return Sound.toggle();
    if (state.screen === 'intro' && key === 'enter') this.toCreation();
    else if (state.screen === 'create') {
      if (key === 'r') this.reroll();
      if (key === 'enter') this.accept();
      if (key === 'escape') this.toTitle();   // nothing to lose yet
    } else if (state.screen === 'combat') {
      if (key === 'f') Combat.fight();
      if (key === 'q') Abilities.use();
      if (key === 'b') Combat.brace();
      if (key === 'r') Combat.flee();
      if (key === 'c') Combat.toggleSpells();
      if (key === 'd') Deva.summon();
      if (key === 'a') Relics.shoot();
      if (key === 'e') Relics.eat();
      if (key === 'm') Music.toggle();
      if (state.combat && state.combat.menu) {
        if (key === 'escape') Combat.toggleSpells();
        const spell = SPELLS[Number(key) - 1];
        if (spell) Magic.cast(spell.id);
      }
      if (key === 'enter') Combat.leave();
    } else if (state.screen === 'dead' && key === 'escape') this.toTitle();
    else if (state.screen === 'dead' && key === 'enter' && !state.player.trumped) this.trumpCard();
    else if ((state.screen === 'dead' || state.screen === 'victory') && key === 'enter') this.restart();
  },

  loop(time) {
    if (state.screen === 'explore') {
      GameMap.render(time);
      UI.ink(time);
    }
    requestAnimationFrame(t => Game.loop(t));
  }
};

// The on-screen arrows (touch screens): one tap, one step. No holding.
const TouchMove = {
  init() {
    $('.move-arrow')
      // Move on 'click', the very last thing a tap does. Moving any earlier lets the same
      // tap land on a popup that has just opened under the finger, and press its buttons.
      .on('click', function () { this.blur(); if (!ArrowDock.dragged) TouchMove.step(this); })
      .on('pointerdown', function () { $(this).addClass('held'); })                        // lights up while touched
      .on('pointerup pointercancel pointerleave', function () { $(this).removeClass('held'); });
  },

  step(button) {
    if (state.screen === 'explore' && !state.modal) Game.step(...KEY_MOVES['arrow' + button.dataset.dir]);
  }
};

// Left-handed or right: hold the arrows, slide them, let go. They settle left, centre or
// right, and the choice is remembered. A quick tap still just moves.
const ArrowDock = {
  KEY: 'drumpfTower.arrows',
  HOLD: 350,          // ms before a press becomes a drag
  dragged: false,     // true once this press has become a drag, so it doesn't also take a step

  init() {
    const keys = document.querySelector('.move-keys');
    let timer = null, startX = 0, startLeft = 0, dragging = false;
    const room = () => keys.parentElement.clientWidth - keys.offsetWidth - 2;   // furthest left edge
    const place = left => {
      keys.style.left = `${left}px`;
      $(keys).toggleClass('can-left', left > 12).toggleClass('can-right', left < room() - 10);
    };

    try { this.dock(keys, localStorage.getItem(this.KEY)); } catch (e) { /* storage blocked: stay put */ }

    $(keys)
      .on('pointerdown', e => {
        this.dragged = false;
        startX = e.clientX;
        clearTimeout(timer);
        timer = setTimeout(() => {
          const box = keys.parentElement;
          startLeft = keys.getBoundingClientRect().left - box.getBoundingClientRect().left - box.clientLeft;
          dragging = this.dragged = true;
          $(keys).addClass('dragging').find('.move-arrow').removeClass('held');
          keys.style.right = 'auto';
          place(startLeft);
        }, this.HOLD);
      })
      .on('contextmenu', e => e.preventDefault());   // no long-press menu

    $(window)
      .on('pointermove', e => {
        if (dragging) place(Math.max(2, Math.min(room(), startLeft + e.clientX - startX)));
      })
      .on('pointerup pointercancel blur', () => {
        clearTimeout(timer);
        if (!dragging) return;
        dragging = false;
        const at = parseFloat(keys.style.left) / room();        // 0 = far left, 1 = far right
        const side = at < 0.25 ? 'left' : at > 0.75 ? 'right' : 'center';
        $(keys).removeClass('dragging can-left can-right');
        keys.style.left = keys.style.right = '';
        this.dock(keys, side);
        try { localStorage.setItem(this.KEY, side); } catch (e) { /* not remembered, no harm */ }
      });
  },

  dock(keys, side) {
    if (['left', 'center', 'right'].includes(side)) keys.dataset.side = side;
  }
};

$(function () {
  GameMap.init($('#map-canvas')[0]);
  TouchMove.init();
  ArrowDock.init();

  $('#death-mark svg').clone().appendTo('#dead-mark');     // one drawing, two places
  $('#trump-score').text(CONFIG.TRUMP_SCORE);
  $('.trump-face').each((n, face) => drawPortrait(face, 'lich'));   // on both sides of the Trump card
  $('#btn-begin').on('click', () => Game.toCreation());
  $('#btn-load').on('click', function () { this.blur(); Slots.open('load'); });
  $('#btn-dead-quit').on('click', function () { this.blur(); if (!TrumpCard.playing) Game.toTitle(); });
  $('#btn-relics').on('click', function () { this.blur(); Relics.open(); });
  $('#modal-text').on('click', '[data-relic]', function () { Relics.use($(this).data('relic')); });
  $('#btn-arrow').on('click', function () { this.blur(); Relics.shoot(); });
  $('#btn-bread').on('click', function () { this.blur(); Relics.eat(); });
  $('#btn-pages').on('click', function () { this.blur(); Fallen.open(); });
  $('#irl-link, #irl-close, #irl-x').on('click', function () { this.blur(); UI.irl(); });
  $('[data-turn]').on('click', function () { this.blur(); if (state.modal && state.modal.turn) state.modal.turn(Number(this.dataset.turn)); });
  $('#btn-save').on('click', function () { this.blur(); Slots.open('save'); });
  Slots.init();
  UI.refreshLoadButtons();
  $('#btn-sound').on('click', function () { this.blur(); Sound.toggle(); });
  Sound.init();
  $('#btn-reroll').on('click', () => Game.reroll());
  $('#hero-name').on('input', () => UI.updateNameCount());
  $('#btn-victory-restart').on('click', function () { this.blur(); Game.restart(); });
  $('#btn-trump').on('click', function () { this.blur(); Game.trumpCard(); });
  $('#class-picker').on('click', '[data-class]', function () { Game.pickClass($(this).data('class')); this.blur(); });
  $('#btn-accept').on('click', () => Game.accept());
  $('#btn-create-quit').on('click', () => Game.toTitle());
  $('#btn-fight').on('click', () => Combat.fight());
  $('#btn-ability').on('click', () => Abilities.use());
  $('#btn-brace').on('click', () => Combat.brace());
  $('#btn-flee').on('click', () => Combat.flee());
  $('#btn-cast').on('click', () => Combat.toggleSpells());
  $('#btn-deva').on('click', function () { this.blur(); Deva.summon(); });
  UI.buildSpellBar();
  $('#spell-bar').on('click', '[data-spell]', function () { Magic.cast($(this).data('spell')); });
  $('#spell-bar').on('click', '#btn-spell-back', () => Combat.toggleSpells());
  $('#btn-heal').on('click', function () { this.blur(); Magic.cast('heal'); });
  $('#btn-music-corner').on('click', function () { this.blur(); Music.toggle(); });
  $('[data-tune]').on('click', function () { this.blur(); Music.choose(this.dataset.tune); });
  Music.init();
  $('#btn-voice').on('click', function () { this.blur(); Voice.toggle(); });
  Voice.init();
  $('#message-log').on('animationend', 'p', function () { $(this).removeClass('fresh push'); });   // or it would play again after every fight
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
