/* DRUMPF TOWER — prisoners.js
   A prisoner chained to a room's wall (TILES.PRISONER), on about half the
   floors (CONFIG.PRISONER_CHANCE). Step on them and choose: free them, or
   leave them where they are (they'll still be there if you come back).
   Who they are is picked when the floor is built, and only their words hint
   at it. Each kind has one good outcome and one bad one, and `luck` is how
   often you get the good one:
                    good                             bad
     wealthy        pays you well                    runs off without paying
     cleric         a blessing of your choice        blesses you to the wrong god: a curse
     thief          slips you a purse                takes half your gold
     fighter        a healing potion                 turns on you
     stonemason     marks every trap on the floor    brings some of the ceiling down
     scullion       a headliner's weakness           the last of the soup: poison
     mapmaker       draws you the whole floor        a wrong map: you end up elsewhere
     peasant        gilded boots, for a Ward         wakes the guard
     guildmaster    sells you a lesson, for XP       sells you a worthless scroll
     tallyman       knows where gold is hidden       something else is hidden there
   To add a kind, add an entry to `KINDS`: keeps() and breaks() do the good and the
   bad outcome and return the message. Either may set Prisoners.fight to a
   monster, or Prisoners.then to a function that takes the message and shows its
   own popup. `weight` is how often the kind turns up, against the others (they add
   up to 100). `women` lists which of its sights are women, counting from 0, so the
   message gets the right he or she. */

const PRONOUNS = {
  he:  { he: 'he',  He: 'He',  him: 'him', his: 'his', His: 'His', self: 'himself' },
  she: { he: 'she', He: 'She', him: 'her', his: 'her', His: 'Her', self: 'herself' }
};

const KINDS = [
  { id: 'noble', weight: 18, luck: 0.6, women: [1],
    sights: [
      'A man in a ruined velvet coat hangs by his wrists, a signet ring glinting on one finger. "Get me down from here, friend, and you will be very, very well paid."',
      'A woman in a torn silk gown dangles from the wall, her diamond choker somehow still on. "Free me and my family’s fortune is yours."'
    ],
    keeps({ He, his }) {
      const gold = Treasure.purse() * 2;
      state.player.gold += gold;
      return `${He} straightens ${his} sleeves. "A noble house always pays its debts. Tremendous people, you and I." ${He} presses ${gold} gold into your hand.`;
    },
    breaks({ He, he }) {
      return `${He} is off down the corridor before the chains hit the floor. "You will be paid in renown!" ${he} calls back. "Enormous renown!" You are not paid in anything.`;
    } },

  { id: 'cleric', weight: 18, luck: 0.7, women: [0],
    sights: [
      'A weary cleric in a torn holy robe hangs in her chains, lips moving in silent prayer. "Free me, child, and I will bless you for it."',
      'A bald, bruised priest is shackled to the wall, humming a hymn off-key. "Release me, and the gods will smile upon you."'
    ],
    keeps({ He, his }) {
      Prisoners.then = (message) => Prisoners.blessing(message);
      return `The chains fall away. ${He} rubs ${his} wrists and presses ${his} palms together. "Bless you, friend. Name your blessing."`;
    },
    breaks({ He, his }) {
      return Shrines.bless('exposed', `${He} lifts ${his} hands and blesses you at great length, in the name of entirely the wrong god. The right one is listening, and takes offense. Cursed with Exposure: monsters on this floor hit you more easily.`);
    } },

  { id: 'thief', weight: 9, luck: 0.4, thiefLuck: 1,
    sights: [
      'A hooded figure dangles from the wall, grinning. "Pssst. Friend. Get me down and I will make it worth your while."',
      'A lanky man in a patched cloak is chained to the wall, picking at his manacle with a bent nail. "Honest, I am the victim here."'
    ],
    keeps() {
      const gold = Treasure.purse();
      state.player.gold += gold;
      if (state.player.classId === 'thief') return `He sizes you up and laughs. "Professional courtesy," he whispers, pressing a purse into your hand: ${gold} gold. Honour among thieves!`;
      return `He pats you on the back, winks, and is gone. You check your pockets at once. He has left you ${gold} gold that wasn’t there before, and somebody upstairs is about to miss it.`;
    },
    breaks() {
      const p = state.player;
      if (!p.gold) return 'The shackles drop. He pats down your pockets, finds nothing, and gives you a look of deep pity. Then he is gone.';
      const stolen = Math.max(1, Math.ceil(p.gold / 2));
      p.gold -= stolen;
      return `The shackles drop. He bows, grins, and darts down the corridor. So does half your purse: ${stolen} gold, gone.`;
    } },

  { id: 'fighter', weight: 15, luck: 0.5,
    sights: [
      'A scarred soldier in dented armour hangs from the wall. "Free me, and I swear on my honour I will fight beside you."',
      'A broad warrior is chained to the wall, an empty scabbard at his hip. "Get these off me, and my sword is yours."'
    ],
    keeps() {
      const p = state.player;
      if (p.hp === p.maxHp) {                     // nothing to heal: he gives you what he has instead
        const gold = Treasure.purse();
        p.gold += gold;
        return `The chains fall. He offers you his last healing potion, sees that there isn’t a scratch on you, and drinks it himself. "Take my pay instead," he says: ${gold} gold. He keeps his word, this one.`;
      }
      const healed = Player.heal(die(8) + die(8) + CONFIG.POTION_STEP * state.depth);
      return `The chains fall. He bows his head and presses a small red flask into your hands. "I swore on my honour." You drink it down, and it tastes of iron and cherries (+${healed} HP).`;
    },
    breaks() {
      Prisoners.fight = Prisoners.turncoat();
      return 'The chains fall. He snatches a sword from the floor and his smile goes sour. "Many thanks, good sirrah. As sharing is caring, I must insist you share your gold with me, all of it."';
    } },

  { id: 'stonemason', weight: 8, luck: 0.7, women: [1],
    sights: [
      'A stout man white with stone dust hangs in the chains, still inspecting the mortar. "I built half this tower, friend, and never saw a copper for it. His lordship said my bill was very unfair to him."',
      'A broad-shouldered mason in a leather apron is chained to a wall she plainly built herself. "Good chains, these. I should know. I am still owed for them."'
    ],
    keeps({ He, he }) {
      if (state.player.classId === 'thief') {     // sees the traps already
        const gold = Treasure.purse();
        state.player.gold += gold;
        return `${He} starts to point out the traps, then sees you have spotted them all. "A professional! Take this, then." It is the only wage ${he} ever got out of the place: ${gold} gold.`;
      }
      Object.values(state.level.traps || {}).forEach(trap => { trap.found = true; });
      return `${He} chalks a cross on the flagstones, then another, and another. "I laid every trap on this floor and was paid for none, so you may have the secret for nothing." Every trap on this floor is marked.`;
    },
    breaks({ he }) {
      const dmg = trapDamage(6);
      Player.hurt(dmg);
      return `"Look at the workmanship," ${he} says, and proudly slides one brick out of the wall. It was holding up the ceiling. You take ${dmg} damage.`;
    } },

  { id: 'scullion', weight: 8, luck: 0.7, women: [1],
    sights: [
      'A skinny kitchen lad dangles from the wall, watching the tapestries. "Keep your voice down. I carried the soup to every council they held, and I wrote it all on the inside of my apron."',
      'A scullery maid in a gravy-stained apron hangs from the wall, whispering. "I know things. I was only ever the one holding the ladle, so nobody thought to stop talking."'
    ],
    keeps({ He, he }) {
      // The guard's weakness, else the hoard keeper's, else Drumpf's: the first you don't know.
      const base = (lair) => lair && Lairs.monster(lair);
      const guard = base(Lairs.guard()), keeper = base(Lairs.keeper()), boss = MONSTERS.find(m => m.boss);
      const about = [guard, keeper, boss].find(m => m && m.hint && !Combat.known(m));
      if (!about) {
        const gold = Treasure.purse();
        state.player.gold += gold;
        return `${He} tells you everything ${he} knows, and you know it all already. ${He} looks crushed, and gives you the spoons ${he} was saving: worth ${gold} gold.`;
      }
      state.player.known = state.player.known || {};
      state.player.known[about.name] = true;
      const who = about === guard ? `The ${about.name} by the stairs?` : about === keeper ? `The ${about.name} on the hoard?` : 'His lordship himself?';
      return `${He} looks behind a tapestry, then leans in close. "${who} ${about.hint}" You learn ${about === boss ? 'his' : 'its'} weakness: ${WEAKNESSES[about.weak]}.`;
    },
    breaks({ He, he, his }) {
      const steps = poisonSteps();
      state.player.poison = Math.max(state.player.poison || 0, steps);
      return `${He} has no secrets left, so ${he} thanks you with the last of the soup. It has been in ${his} apron for some time. Poisoned for ${steps} steps.`;
    } },

  { id: 'mapmaker', weight: 7, luck: 0.7, women: [1],
    sights: [
      'An old man with ink to his elbows is chained beside a map of the tower. Somebody has improved it with a fat stick of charcoal. "It was accurate when I handed it over. I want that remembered."',
      'A mapmaker hangs from the wall, her quills snapped in two at her feet. "I drew the storm where the storm was. His lordship drew it where he had said it would be."'
    ],
    keeps({ He, he, his }) {
      const stairs = GameMap.revealAll();
      return `${He} sketches the whole floor from memory on the back of ${his} sleeve, and every line is true.` +
        (stairs ? ` "The stairs are to the ${stairs}," ${he} adds. "Do not let anybody correct it."` : '');
    },
    breaks({ He }) {                              // the improved map
      Player.whisk(GameMap.randomFloor(state.level, state.player));
      return `${He} hands you a map, and you follow it with confidence. It is the one with the charcoal on it. You step through a door that was never there, and land somewhere else entirely.`;
    } },

  { id: 'peasant', weight: 7, luck: 0.6, women: [1],
    sights: [
      'A sunburnt peasant in a bright red cap hangs from the wall, beaming. "Oh, I am no prisoner. These are the GOOD chains. I sold my cow to be here."',
      'A farmer in a bright red shawl waves as far as her manacles allow. "His lordship is coming down to thank us all in person. Any year now."'
    ],
    keeps({ He, his }) {
      return Shrines.bless('ward', `${He} is sorry to leave the chains, but presses ${his} dearest treasure on you: a pair of gilded boots, blessed by his lordship himself. They pinch terribly. Blessed with a Ward: monsters on this floor find you harder to hit.`);
    },
    breaks({ he }) {
      const lair = [Lairs.guard(), Lairs.keeper()].find(l => l && !l.awake);
      if (!lair) {                                // everyone is up already (or dead): something else hears
        Prisoners.fight = Combat.spawn();
        return `"A visitor for his lordship!" ${he} bellows down the corridor, delighted for you. Something was listening.`;
      }
      lair.awake = true;
      return `"A visitor for his lordship!" ${he} bellows down the corridor, delighted for you. Somewhere on this floor, the ${lair.name} wakes up and comes to see.`;
    } },

  { id: 'guildmaster', weight: 5, luck: 0.7, women: [1],
    sights: [
      'A man in a tasselled gown hangs from the wall, clutching a scroll with an enormous gold seal. "Master of Wizardry, from his lordship\'s own Academy. It taught no wizardry, and then it closed."',
      'A lecturer in threadbare robes is shackled beneath a gilded sign: HIS LORDSHIP\'S ACADEMY OF WIZARDRY. "Free me, and I will share the secret of success. There is a small fee."'
    ],
    keeps({ He, his }) {
      Prisoners.then = (message) => Prisoners.lesson(message, true);
      return `${He} straightens ${his} gown and holds out a hand. It is not for shaking.`;
    },
    breaks({ He, his }) {
      Prisoners.then = (message) => Prisoners.lesson(message, false);
      return `${He} straightens ${his} gown and holds out a hand. It is not for shaking.`;
    } },

  { id: 'tallyman', weight: 5, luck: 0.6, women: [1],
    sights: [
      'A thin man with an abacus around his neck hangs from the wall. "I counted the treasury and got a smaller number than his lordship did. I was in chains by nightfall."',
      'A tallywoman hangs from the wall, muttering sums. "It does not add up. It has never added up. I was told to stop adding."'
    ],
    keeps({ he }) {
      const gold = Treasure.purse() * 2;
      state.player.gold += gold;
      return `"Third flagstone from the left," ${he} says, and there it is: ${gold} gold that was never in the books. "I would not mention it to anybody. I did."`;
    },
    breaks({ He, he }) {
      Prisoners.fight = Combat.spawn();
      return `"Third flagstone from the left," ${he} says. You heave it up. There is no gold. ${He} must have miscounted, for once, because there is something else under there.`;
    } }
];

// Who turns on you: one is picked at random. Latin name and description, as in monsters.js.
const TURNCOATS = [
  { latin: "Michaelicus cohenicus",
    description: "A sellsword once loyal enough to swear to anything. Now it swears against its old master just as loudly." },
  { latin: "Mikeus pencius",
    description: "The most loyal blade in the company, until the one order it would not follow. Now they call it traitor." }
];

const Prisoners = {
  fight: null,
  then: null,
  who: PRONOUNS.he,        // he or she: whoever you're freeing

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
      special: 'crush',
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
    this.then = null;
    this.who = (kind.women || []).includes(state.level.prisoner.look) ? PRONOUNS.she : PRONOUNS.he;
    const luck = (state.player.classId === 'thief' && kind.thiefLuck) || kind.luck;   // honour among thieves
    const good = Math.random() < luck;
    const relic = good && Relics.turnsUp('prisoner');            // rarely (relics.js)
    if (relic) return Relics.found(relic, { who: this.who });
    const message = good ? kind.keeps(this.who) : kind.breaks(this.who);
    UI.log(message, good ? 'good' : 'bad');
    UI.updateHud();
    if (state.player.hp <= 0) return Game.die('gratitude');
    if (this.fight) return Treasure.announce(message, this.fight);
    if (this.then) return this.then(message);
    this.popup(message, good);
  },

  popup(message, good) {
    UI.prompt(message, good ? 'Continue [Enter]' : 'Soldier bravely on [Enter]', '', () => {
      if (state.pendingLevels) UI.levelUp();       // a lesson can level you up
    }, null);
    state.modal.enter = true;
    state.modal.noY = true;
  },

  /* ---- the guildmaster's lesson: XP, for a price ---- */
  // good: whether it's worth anything (settled when you freed them, not shown).
  lesson(greeting, good) {
    const p = state.player, { He, he } = this.who;
    const price = 10 + 5 * state.depth, xp = 25 + 10 * state.depth;
    UI.choose(`${greeting} "One lesson, ${price} gold. Many people are saying it is worth twice that."`, [
      { label: 'Pay for the lesson', note: p.gold < price ? `You only have ${p.gold || 'no'} gold` : `${price} gold`, disabled: p.gold < price,
        pick: () => this.grant(() => {
          p.gold -= price;
          if (!good) return `${He} talks for an hour about ${he === 'he' ? 'himself' : 'herself'}, then awards you a handsome scroll with your name spelled wrong. You have learned not to do that again.`;
          Player.gainXp(xp);
          return `To your surprise, ${he} knows a thing or two about staying alive in here. You learn a great deal (+${xp} XP).`;
        }) },
      { label: 'No, thank you', note: 'Keep your gold', pick: () => {
        UI.log(`You decline the lesson. ${He} says you will regret it, and that everybody does.`);
      } }
    ]);
  },

  /* ---- the cleric's blessing: you choose ---- */
  // Curses a cleric can lift: a bad blessing, alternative facts, a snuffed torch, the orange powder.
  cursed() {
    const p = state.player, b = Shrines.current();
    return !!((b && !b.good) || p.confused || p.snuffed || p.tan);
  },

  liftCurses() {
    const p = state.player, b = Shrines.current(), lifted = [];
    if (b && !b.good) { delete p.blessing; lifted.push(`the curse of ${b.name}`); }
    if (p.confused) { p.confused = 0; lifted.push('the lies'); }
    if (p.snuffed) { p.snuffed = false; GameMap.revealAroundPlayer(); lifted.push('the dark'); }
    if (p.tan) { Player.washOff(); lifted.push('the orange powder'); }
    return `${this.who.His} hand rests on your brow, warm and steady. Lifted: ${lifted.join(', ')}.`;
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
          return `${this.who.His} blessing hums through you like a struck bell. Your mana is fully restored.`;
        }) },
      { label: 'Lift my curses', note: 'Ends any curse, lies, snuffed torch or orange powder', disabled: !this.cursed(),
        pick: () => this.grant(() => this.liftCurses()) }
    ];
    if (options.every(o => o.disabled)) {         // nothing wrong with you: a ward, for the road
      const ward = Shrines.bless('ward', `You are in rude health, so ${this.who.he} blesses you with a Ward instead: monsters on this floor find you harder to hit.`);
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
