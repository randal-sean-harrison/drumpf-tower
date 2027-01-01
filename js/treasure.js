/* DRUMPF TOWER — treasure.js
   The take-it-or-leave-it prompt and the random boon / trap tables.
   Every class gets a spin of the wheel to dodge a trap. Thieves dodge more
   often, and loot the coffer when they do (they also find more: see map.js).
   Opening every chest on a floor earns a bonus (checkCleared).
   Two traps start a fight: the Mimic (in monsters.js) and the alarm bell.
   To add an outcome, push another function that returns a message. Give it a
   `pointless()` test if there are times it shouldn't be offered, and a `chance`
   if it should turn up a set share of the time (pickFind in state.js). */

// What you see when you step onto a chest: one is picked at random. Add your own.
const CHEST_SIGHTS = [
  'A battered coffer sits here. Looks innocent enough...',
  'A gilded chest squats in the corner, monogrammed with a gaudy gold ‘D’.',
  'The chest is wrapped in a bright red sash that reads "Chest of the Year."',
  'A dusty strongbox flaps its lid at you, as if making a very important point. You wait. There is no point.',
  'A coffer sits here, surrounded by portraits of the same coffer.',
  'A chest sits here, sulking. It says the last adventurer opened it very unfairly. Very unfairly!',
  'A coffer sits here. Its lock seems to grin at you...wanly?',
  'An iron-banded trunk sits here. Someone has scratched "THIS IS MOST DEFINITELY NOT A TRAP" into the lid.',
  'A squat little chest with tiny handles. Very small handles. You pretend not to notice.',
  'A chest sits in a puddle of something. You hold your nose and lift the lid.',
  'A lacquered box gleams under your torch, far too polished for this filthy place.',
  'A crate stamped "Tremendous Valuables (Do Not Audit)".',
  'An old sea chest, miles from any sea, smelling faintly of herring.',
  'A coffer wrapped in red tape. Somebody really did not want this opened.',
  'A heavy chest with gold-plated corners, a gold-plated lock, a gold-plated top...Somebody sure loves gold!',
  'A small casket with a note: "A perfect chest. Many people are saying it’s not trapped."'
];

// What a purse of gold smells of: one line from either list, at random.
// Each finishes the sentence "It smells of ...", unless it starts with "There is", which
// is used just as it stands. Add or change lines freely.
const PURSE_SMELLS = {
 good: [
   "Elderberry pie cooling on a witch’s windowsill.",
   "Warm bread with a hint of cinnamon.",
   "Honey cakes fresh from the abbey oven.",
   "Orange peel and cloves. Someone spends Yule in style.",
   "The cedar chest where a halfling keeps his good waistcoats.",
   "Garlic butter sizzling in a tavern skillet.",
   "Peppermint strong enough to wake the dead.",
   "Roast apples stuffed with brown sugar and a generous splash of brandy.",
   "Pipe tobacco with a sweet curl of cherry smoke.",
   "Wild lavender crushed under a ranger’s bedroll.",
   "Rosemary potatoes. No one’s around... You nibble on it a little.",
   "Sea salt and tarred rope from a pirate’s sea chest.",
   "Cinnamon buns. There’s even a little icing on the drawstring.",
   "Fresh ink on a royal pardon. With no strings attached... Ahem!",
   "Fresh pine and the first clean breath outside a dungeon."
 ],
 bad: [
   "Cheese old enough to remember the king’s grandfather.",
   "A knight’s left boot after a six-month siege.",
   "Troll breath... with just a hint of spearmint.",
   "Pickled herring in a distinctly unpickled state.",
   "A wet owlbear. Both halves.",
   "The last inch of ale in the communal tankard.",
   "Whatever woke up.",
   "There is a whiff of boiled egg the previous adventurer packed for luck.",
   "The rag the goblin cook uses to clean his other rag.",
   "A saddle blanket peeled off a rented mule.",
   "Garbage soup on a hot summer’s day.",
   "A salt bog at low tide.",
   "Mushrooms growing inside something that ought to be hollow.",
   "A privy with excellent acoustics and very poor ventilation.",
   "A skunk. Judging by the knots, it tied the sack itself."
 ]
};

const Treasure = {
  // Gold found in a coffer (how much: see state.js).
  purse() { return Shrines.gold(CONFIG.PURSE_START + die(20) * 2 + CONFIG.PURSE_STEP * (state.depth - 1)); },

  // "It smells of ...", from PURSE_SMELLS.
  smell() {
    const line = pick(pick([PURSE_SMELLS.good, PURSE_SMELLS.bad]));
    if (line.startsWith('There is')) return line;
    return `It smells of ${line[0].toLowerCase() + line.slice(1)}`;
  },

  boons: [
    () => {
      const gold = Treasure.purse();
      state.player.gold += gold;
      return `A purse of ${gold} gold! ${Treasure.smell()}`;
    },
    Object.assign(
      () => `A warm cordial. You recover ${Player.heal(die(8) + 4)} HP.`,
      { pointless: () => state.player.hp >= state.player.maxHp }),   // no healing the healthy
    Object.assign(() => {                     // rare: +1 to an ability
      const [key, name] = pick(STATS.filter(([k]) => state.player.stats[k] < Player.highest(k)));
      Player.adjustStat(key, 1);
      return `A glowing trinket hums. ${name} +1!`;
    }, { chance: CONFIG.TRINKET_CHANCE, pointless: () => STATS.every(([k]) => state.player.stats[k] >= Player.highest(k)) }),
    Object.assign(() => Treasure.trade(),     // common: move a point from one ability to another
      { chance: CONFIG.TRADE_CHANCE, pointless: () => !STATS.some(([k]) => Treasure.canGive(k)) })
  ],

  traps: [
    () => {
      const dmg = trapDamage(6);
      Player.hurt(dmg);
      return `Needle trap! You take ${dmg} damage.`;
    },
    () => {
      const [key, name] = pick(STATS);
      return Player.adjustStat(key, -1) ? `A sour curse wafts out. ${name} -1.` : `A sour curse wafts out, finds nothing left in your ${name}, and leaves.`;
    },
    () => {
      const spot = GameMap.randomFloor(state.level, state.player);
      Player.whisk(spot);
      return 'The lid yawns, the floor lurches... you find you are somewhere else!';
    },
    () => {                                   // mimic: the chest itself attacks
      Treasure.fight = Combat.make(MONSTERS.find(m => m.trapOnly));
      return 'The coffer yawns wide, showing rows of teeth. It was never a chest at all!';
    },
    () => {                                   // alarm: a random monster comes running
      Treasure.fight = Combat.spawn();
      return 'A shrill little bell clangs inside the lid. Something heard it...';
    },
    () => {
      const steps = poisonSteps();
      state.player.poison = Math.max(state.player.poison || 0, steps);
      return `A green cloud puffs out. You feel queasy: poisoned for ${steps} steps.`;
    },
    Object.assign(() => {
      state.player.mp = 0;
      return 'A golden glow slurps up every last drop of your Mana.';
    }, { pointless: () => state.player.mp === 0 }),
    Object.assign(() => {
      const gold = Math.min(state.player.gold, die(20) + 5 * state.depth);   // grows with the floor, like the purses do
      state.player.gold -= gold;
      return `A grubby little hand darts out and snatches ${gold} gold.`;
    }, { pointless: () => state.player.gold === 0 }),
    () => {
      const dmg = trapDamage(6);
      Player.hurt(dmg);
      if (state.player.hp > 0) {
        Player.whisk(GameMap.randomFloor(state.level, state.player));
      }
      return `A trapdoor! You drop through, take ${dmg} damage, and land somewhere else.`;
    },
    Object.assign(() => {
      const p = state.player;
      const key = pick(Player.tannable());    // one of the class's two key stats, at random
      const before = p.stats[key];
      p.stats[key] = Math.max(3, before - CONFIG.TAN_LOSS);
      p.tan = before - p.stats[key];          // given back on the next floor (Player.washOff)
      p.tanStat = key;
      Player.recalcMaximums();
      return `A bellows wheezes and coats you in streaky orange powder. ${Player.statName(key)} -${p.tan} on this floor.`;
    }, { pointless: () => state.player.tan > 0 || !Player.tannable().length }),
    Object.assign(() => {
      const p = state.player, xp = Math.min(p.xp, die(10) + 5 * state.depth);
      p.xp -= xp;                             // never below this level's start
      return `A spiteful mirror shows you with a comb-over. An awful, almost painful-looking comb-over. You lose ${xp} XP.`;
    }, { pointless: () => state.player.xp === 0 }),
    Object.assign(() => {                     // snuffed torch: you see much less until the next floor
      state.player.snuffed = true;
      return 'A gust from the lid snuffs your torch to a sputter. You can barely see past your nose on this floor.';
    }, { pointless: () => state.player.snuffed }),
    Object.assign(() => {                     // alternative facts: directions reversed for a while (Game.step)
      const steps = CONFIG.CONFUSED_STEPS;
      state.player.confused = steps;
      return `A scroll of Alternative Facts unfurls, full of "social" truths. Left is right. Up is down. Your feet believe it for ${steps} steps.`;
    }, { pointless: () => state.player.confused > 0 })
  ],

  // Is the coffer here trapped? Settled the first time anybody needs to know: when you open it,
  // or when you look at it through Nim's lens (relics.js), which marks the trapped ones on the map.
  trapped(x, y) {
    const fates = state.level.fates = state.level.fates || {}, key = `${x},${y}`;
    if (fates[key] === undefined) fates[key] = Math.random() >= CONFIG.BOON_CHANCE;
    return fates[key];
  },

  offer() {
    const p = state.player;
    const lens = !Relics.has('lens') ? '' : this.trapped(p.x, p.y) ? ' Through Nim’s lens, you can see the trap waiting under the lid.' : ' Through Nim’s lens, the lock is only a lock.';
    UI.prompt(pick(CHEST_SIGHTS) + lens,
      'Open it [Enter]', 'Leave it [Del]',
      () => this.open(),
      () => UI.log('You leave the coffer alone. It looks disappointed.'));
    state.modal.enter = true;   // Enter opens it
    state.modal.del = true;     // Delete (Backspace on a Mac) leaves it
  },

  open() {
    const p = state.player;
    state.level.tiles[p.y][p.x] = TILES.FLOOR;   // used up (before any teleport)
    if (!this.trapped(p.x, p.y)) return this.reward();

    const thief = p.classId === 'thief';
    const target = thief || Shrines.has('lucky') ? CONFIG.THIEF_EVADE_ROLL : CONFIG.EVADE_ROLL;
    // A thief who dodges also comes away with a few coins, never a whole purse: decided now, so the
    // wheel's result can say so.
    const gold = thief ? Shrines.gold(die(CONFIG.THIEF_LOOT)) : 0;
    const loot = { gold, text: `You slip past the trap and pocket ${gold} gold. ${this.smell()}` };
    // The words only ever talk about the trap: the wheel speaks for itself.
    UI.wheelCheck(`A trap! Something clicks inside the lid. ${thief ? 'Your nimble fingers go to work on it...' : 'You snatch your hand back...'}`,
      target,
      { win: `...just in time! ${thief ? loot.text : 'The trap snaps shut on empty air.'}`,
        lose: () => `...not fast enough! ${this.spring()}` },   // goes off as the wheel stops, so it can say what happened
      (dodged) => dodged ? this.dodge(loot) : this.aftermath('a coffer with opinions'));
  },

  // A chest trap goes off: apply a random one, log it, and return its message.
  spring() {
    const useful = this.traps.filter(outcome => !(outcome.pointless && outcome.pointless()));
    this.fight = null;
    const message = pick(useful)();
    UI.log(message, 'bad');
    UI.updateHud();
    return message;
  },

  // Once you've read what the trap did: death, a fight, or carry on.
  aftermath(killer) {
    if (state.player.hp <= 0) return Game.die(killer);
    if (this.fight) return this.announce('', this.fight, () => this.checkCleared());
    this.checkCleared();
  },

  // No trap: apply a random boon, log it and show it in a popup.
  // The floor is checked once you close it.
  reward() {
    const relic = Relics.turnsUp('coffer');   // very rarely (relics.js)
    if (relic) return Relics.found(relic, { after: () => this.checkCleared() });
    const message = pickFind(this.boons)();
    if (!message) return;                     // the trading pendant shows its own popups
    UI.log(message, 'good');
    UI.updateHud();
    UI.prompt(message, 'Continue [Enter]', '', () => this.checkCleared(), null);
    state.modal.enter = true;
  },

  /* ---- the trading pendant: move 1 point from one ability to another ---- */
  // A point can come from any ability above its lowest, if another has room for it.
  canGive(key) {
    const { stats } = state.player;
    return stats[key] > Player.lowest(key) && STATS.some(([k]) => k !== key && stats[k] < Player.highest(k));
  },

  // A button for one ability: "Strength 12 → 13", and what that changes.
  tradeOption([key, name], delta, disabled, pick) {
    const score = state.player.stats[key], bonus = modifier(score + delta);
    const note = key === 'con' ? `${delta > 0 ? '+' : '-'}1 max HP`
      : bonus !== modifier(score) ? `bonus ${delta > 0 ? 'rises' : 'falls'} to ${bonus >= 0 ? '+' : ''}${bonus}` : statUse(key);
    return { label: disabled ? `${name} ${score}` : `${name} ${score} → ${score + delta}`, note, disabled, pick,
      key: Classes.keyStats(Player.heroClass()).includes(key) };
  },

  // First popup: which ability gives up the point (or leave the pendant alone).
  trade() {
    UI.choose('A gold-plated pendant, engraved "The Art of the Deal." It will move one point from one ability to another. Which one gives up a point?', [
      ...STATS.map(stat => this.tradeOption(stat, -1, !this.canGive(stat[0]), () => this.tradeTo(stat))),
      { label: 'No deal', note: 'Leave the pendant alone', pick: () => {
        UI.log('You walk away from the deal. The pendant calls you a loser.');
        this.checkCleared();
      } }
    ]);
  },

  // Second popup: which ability gets it.
  tradeTo([from, fromName]) {
    UI.choose(`${fromName} gives up a point. Which ability gets it?`, [
      ...STATS.map(stat => this.tradeOption(stat, 1, stat[0] === from || state.player.stats[stat[0]] >= Player.highest(stat[0]), () => {
        const [to, toName] = stat;
        Player.adjustStat(from, -1, true);
        Player.adjustStat(to, 1, true);
        const message = `A tremendous deal! ${fromName} drops to ${state.player.stats[from]}, and ${toName} rises to ${state.player.stats[to]}. The pendant claims the win, calls it the greatest deal in history, and crumbles to dust.`;
        UI.log(message, 'good');
        UI.updateHud();
        UI.prompt(message, 'Continue [Enter]', '', () => this.checkCleared(), null);
        state.modal.enter = true;
      })),
      { label: 'Back', note: 'Choose a different ability to give', pick: () => this.trade() }
    ]);
  },

  // A trap has called up a monster: say so before the fight begins.
  // `after` runs once you walk away from the fight (chests pass checkCleared).
  announce(message, monster, after) {
    UI.prompt(`${message ? message + ' ' : ''}${AOrAn(monster.name)} attacks!`, 'To arms! [Enter]', '',
      () => Combat.start(monster, after), null);
    state.modal.enter = true;
    state.modal.noY = true;                   // Enter, like the trap wheel
  },

  // Beating the trap means no harm. Only a thief also loots the coffer.
  // `loot` is the thief's haul from open(), shown on the wheel and paid here.
  dodge(loot) {
    if (state.player.classId === 'thief') {
      state.player.gold += loot.gold;
      UI.log(loot.text, 'good');
    } else {
      UI.log('You leap clear of the trap, empty-handed but unharmed.', 'good');
    }
    UI.updateHud(true);                       // the wheel has already told you
    this.checkCleared();
  },

  // Gold for emptying a floor: starts low and climbs gently.
  clearBonus(depth) { return Shrines.gold(CONFIG.CLEAR_BONUS_START + CONFIG.CLEAR_BONUS_STEP * (depth - 1)); },

  // Called after each opened chest: was that the last one on this floor?
  checkCleared() {
    if (GameMap.chestsLeft()) return;
    const gold = this.clearBonus(state.depth);
    state.player.gold += gold;
    Sound.royal();
    const message = `Every coffer on floor ${state.depth} is yours! Bonus: ${gold} gold.`;
    UI.log(message, 'good');
    UI.updateHud();
    if (state.modal) return;                  // a level-up popup is open: the log will do
    UI.prompt(message, 'Continue [Enter]', '', () => {}, null);
    state.modal.enter = true;
  }
};
