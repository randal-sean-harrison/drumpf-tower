/* DRUMPF TOWER — prisoners.js
   A prisoner chained to a room's wall (TILES.PRISONER), on about half the
   floors (CONFIG.PRISONER_CHANCE). Step on them and choose: free them, or
   leave them where they are (they'll still be there if you come back).
   Who they are is picked when the floor is built, and only their words hint
   at it. Four kinds:
     - a wealthy person: pays you well (now and then, only "exposure")
     - a cleric: grants a blessing of your choice
     - a thief: robs you and scarpers (a thief hero gets a gift instead)
     - a fighter: promises the world, then turns on you
   To add a kind, add an entry to `KINDS`: its free() returns the message, and
   may set Prisoners.fight to a monster, or Prisoners.offer = true to hand you
   the cleric's menu. `weight` is how often it turns up, against the others. */

const KINDS = [
  { id: 'noble', weight: 30, good: true,
    sights: [
      'A man in a ruined velvet coat hangs by his wrists, a signet ring glinting on one finger. "Get me down from here, friend, and you will be very, very well paid."',
      'A woman in a torn silk gown dangles from the wall, her diamond choker somehow still on. "Free me and my family’s fortune is yours."'
    ],
    free() {
      if (Math.random() < 0.2) return 'He dusts himself off. "You will be paid in exposure. Enormous exposure. Everybody will hear about you!" Nobody ever does. He strolls off without a coin.';
      const gold = Treasure.purse() * 2;
      state.player.gold += gold;
      return `He straightens his coat. "A gentleman always pays his debts. Tremendous people, you and I." He presses ${gold} gold into your hand.`;
    } },

  { id: 'cleric', weight: 30, good: true,
    sights: [
      'A weary cleric in a torn holy robe hangs in her chains, lips moving in silent prayer. "Free me, child, and I will bless you for it."',
      'A bald, bruised priest is shackled to the wall, humming a hymn off-key. "Release me, and the gods will smile upon you."'
    ],
    free() {
      Prisoners.offer = true;
      return 'The chains fall away. She rubs her wrists and presses her palms together. "Bless you, friend. Name your blessing."';
    } },

  { id: 'thief', weight: 20, good: false,
    sights: [
      'A hooded figure dangles from the wall, grinning. "Pssst. Friend. Get me down and I will make it worth your while."',
      'A lanky man in a patched cloak is chained to the wall, picking at his manacle with a bent nail. "Honest, I am the victim here."'
    ],
    free() {
      const p = state.player;
      if (p.classId === 'thief') {                // honour among thieves
        const gold = Treasure.purse();
        p.gold += gold;
        this.good = true;
        return `He sizes you up and laughs. "Professional courtesy," he whispers, pressing a purse into your hand: ${gold} gold. Honour among thieves!`;
      }
      this.good = false;
      if (!p.gold) return 'The shackles drop. He pats down your pockets, finds nothing, and gives you a look of deep pity. Then he is gone.';
      const stolen = Math.max(1, Math.ceil(p.gold / 2));
      p.gold -= stolen;
      return `The shackles drop. He bows, grins, and darts down the corridor. So does half your purse: ${stolen} gold, gone.`;
    } },

  { id: 'fighter', weight: 20, good: false,
    sights: [
      'A scarred soldier in dented armour hangs from the wall. "Free me, and I swear on my honour I will fight beside you."',
      'A broad warrior is chained to the wall, an empty scabbard at his hip. "Get these off me, and my sword is yours."'
    ],
    free() {
      Prisoners.fight = Prisoners.turncoat();
      return 'The chains fall. He snatches a sword from the floor and his smile goes sour. "Thanks, sucker. Nobody leaves with the good stuff."';
    } }
];

// Who turns on you: one is picked at random. Latin name and description, as in monsters.js.
const TURNCOATS = [
  { latin: "Michaelus cohenius",
    description: "A sellsword once loyal enough to swear to anything. Now it swears against its old master just as loudly." },
  { latin: "Mikeus pencius",
    description: "The most loyal blade in the company, until the one order it would not follow. Now they call it traitor." }
];

const Prisoners = {
  fight: null,
  offer: false,

  // Who a new prisoner is: a kind (by weight) and which of its sights they get.
  make() {
    let roll = rand(KINDS.reduce((sum, k) => sum + k.weight, 0));
    const kind = KINDS.find(k => (roll -= k.weight) < 0);
    return { kind: kind.id, look: rand(kind.sights.length) };
  },

  // The fighter who turns on you: as tough as a headliner of this floor.
  turncoat() {
    const depth = state.depth;
    return Combat.make({
      name: 'Turncoat Soldier', ...pick(TURNCOATS),
      sprite: 'knight', floor: depth, level: depth,
      hp: 8 + 6 * depth, attack: 4 + Math.round(depth * 0.6),
      intro: 'shakes off the last of his chains and comes for you.',
      tell: 'puts a hand on his heart and swears he would never hurt you...',
      blow: 'hurts you',
      weak: 'wits', hint: 'He will consider any deal at all, even in the middle of a fight.'
    });
  },

  /* ---- stepping onto one ---- */
  visit() {
    const prisoner = state.level.prisoner;
    if (!prisoner) return;
    if (prisoner.freed) return UI.log('Open manacles hang from the wall. Whoever was in them is long gone.');
    const kind = KINDS.find(k => k.id === prisoner.kind);
    UI.prompt(kind.sights[prisoner.look], 'Free them [Enter]', 'Leave them [Del]',
      () => this.free(kind),
      () => UI.log('You leave the prisoner to their chains. "Wait! Come back!" echoes behind you.'));
    state.modal.enter = true;
    state.modal.del = true;
  },

  free(kind) {
    state.level.prisoner.freed = true;
    this.fight = null;
    this.offer = false;
    const message = kind.free();
    const good = kind.good;                       // the thief may turn out kind to a fellow thief
    UI.log(message, good ? 'good' : 'bad');
    UI.updateHud();
    if (this.fight) return Treasure.announce(message, this.fight);
    if (this.offer) return this.blessing(message);
    this.popup(message, good);
  },

  popup(message, good) {
    UI.prompt(message, good ? 'Continue [Enter]' : 'Soldier bravely on [Enter]', '', () => {}, null);
    state.modal.enter = true;
    state.modal.noY = true;
  },

  /* ---- the cleric's blessing: you choose ---- */
  // Curses a cleric can lift: a bad blessing, alternative facts, a snuffed torch, the spray tan.
  cursed() {
    const p = state.player, b = Shrines.current();
    return !!((b && !b.good) || p.confused || p.snuffed || p.tan);
  },

  liftCurses() {
    const p = state.player, b = Shrines.current(), lifted = [];
    if (b && !b.good) { delete p.blessing; lifted.push(`the curse of ${b.name}`); }
    if (p.confused) { p.confused = 0; lifted.push('the lies'); }
    if (p.snuffed) { p.snuffed = false; lifted.push('the dark'); }
    if (p.tan) { Player.washOff(); lifted.push('the spray tan'); }
    return `Her hand rests on your brow, warm and steady. Lifted: ${lifted.join(', ')}.`;
  },

  blessing(greeting) {
    const p = state.player;
    const options = [
      { label: 'Heal my wounds', note: 'All your HP back, and the poison out', disabled: Shrines.unhurt(),
        pick: () => this.grant(() => {
          const healed = Player.heal(p.maxHp);
          p.poison = 0;
          return `Warm light floods through you. Wounds close, poison fades${healed ? ` (+${healed} HP)` : ''}.`;
        }) },
      { label: 'Restore my mana', note: 'All your mana back', disabled: p.mp === p.maxMp,
        pick: () => this.grant(() => {
          p.mp = p.maxMp;
          return 'Her blessing hums through you like a struck bell. Your mana is fully restored.';
        }) },
      { label: 'Lift my curses', note: 'Ends any curse, lies, snuffed torch or spray tan', disabled: !this.cursed(),
        pick: () => this.grant(() => this.liftCurses()) }
    ];
    if (options.every(o => o.disabled)) {         // nothing wrong with you: a ward, for the road
      const ward = Shrines.bless('ward', 'You are in rude health, so she blesses you with a Ward instead: monsters on this floor find you harder to hit.');
      UI.log(ward, 'good');
      return this.popup(`${greeting} ${ward}`, true);
    }
    UI.choose(greeting, options);
  },

  // Apply the chosen blessing, then show what it did.
  grant(apply) {
    const message = apply();
    UI.log(message, 'good');
    UI.updateHud();
    this.popup(message, true);
  }
};
