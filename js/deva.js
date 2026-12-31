/* DRUMPF TOWER — deva.js
   The silver pendant, and the Deva it summons.

   Every hero wears the pendant from the start: it was holding the journal shut, on the
   title page (index.html), and nothing in the game takes it away.

   In a fight it adds a button, Deva, which works ONCE ON EACH FLOOR and then disappears
   until the next. The game never says so out loud: it's in the journal (features.html). One blow from her:
     a wandering monster   is slain outright
     a headliner in a lair loses CONFIG.DEVA_LAIR of its full HP
     Drumpf                loses CONFIG.DEVA_BOSS of his, never past the end of the
                           stage he's in, and never his last hit point: that's yours
   She also spoils whatever special it was getting ready, and it lets go of you. */

/* ---- WHO MAY COME: one is picked at random each time. Add your own. ----
   latin         the mock scientific name, shown under "Deva" as they come down
   description   a sentence or two, for the Bestiary (guide.js)
   who           'she' or 'he'
   sprite        optional: which picture in sprites.js: 'deva' (long hair, if left out)
                 'devahe' (short hair), 'devagrey' (short and grey) or 'devabald'
   boon          what they leave you with: one of the names in BOONS, or an ability
                 ('str', 'int', 'wis', 'con', 'dex', 'cha'), which is raised by
                 DEVA_GIFT until you climb the stairs, even past 18
   gift          optional: how many points, if not DEVA_GIFT
   arrives       optional: a line of their own for the fight log, instead of the usual one */
const DEVAS = [
  {
    latin: "Peteicus buttigiegicus",
    description:
      "A celestial messenger who speaks every tongue in the tower, he never raises his voice in any of them. He has a mace for that.",
    who: 'he',
    sprite: 'devahe',
    boon: 'renewal',
  },
  {
    latin: "Rachelicus maddowlicus",
    description:
      "An angel with ink on her fingers. She has read every scroll in the tower, including the ones Drumpf burned.",
    who: 'she',
    sprite: 'devahe',
    boon: 'int',
  },
  {
    latin: "Coryicus bookericus",
    description:
      "An angel who leads armies of angels against the onslaught without bending.",
    who: 'he',
    sprite: 'devabald',
    boon: 'str',
  },
  {
    latin: "Alexandricus ocasio-cortezicus",
    description:
      "An angel of might and grace. She meets mercy with charity but suffers no fools.",
    who: 'she',
    boon: 'cha',
    gift: 3,
  },
  {
    latin: "Jamicus raskinicus",
    description:
      "Angel guardian of the first laws. Drumpf sought to burn them. He has them by heart.",
    who: 'he',
    sprite: 'devagrey',
    boon: 'wis',
  },
  {
    latin: "Julicus brownicus",
    description:
      "The Angel of Keys. There is no truth she cannot unlock.",
    who: 'she',
    boon: 'dex',
  },
  {
    latin: "Stephenicus colberticus",
    description:
      "The Angel of Iron. He heralds a truth that cannot be silenced.",
    who: 'he',
    sprite: 'devahe',
    boon: 'con',
  },
];

/* ---- WHAT THEY MAY LEAVE YOU WITH ----
   about    for the Bestiary: finishes "Blessing: ..."
   give()   do it, and return a line for the fight log */
const DEVA_GIFT = 2;                               // points added to an ability, for this floor only
const BOONS = {
  mana: { about: 'restores all of your mana', give() {
    const p = state.player, gained = p.maxMp - p.mp;
    p.mp = p.maxMp;
    return gained ? `Your head is suddenly clear. +${gained} mana.` : 'Your head was clear already. Now it is positively sparkling.';
  } },
  renewal: { about: 'restores all of your health and mana', give() {
    const p = state.player, hp = p.maxHp - p.hp, mp = p.maxMp - p.mp;
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    const gained = [hp && `+${hp} HP`, mp && `+${mp} mana`].filter(Boolean).join(', ');
    return gained ? `Your wounds close and your head clears. ${gained}.` : 'You were perfectly well already. Now you are positively glowing.';
  } },
  health: { about: 'restores half of your health', give() {
    return `Your wounds close. +${Player.heal(Math.ceil(state.player.maxHp / 2))} HP.`;
  } },
  might: { about: 'you hit more often until you climb the stairs', give: () =>
    Shrines.bless('might', 'Your arm feels lighter and your aim truer. Blessed with Might on this floor.') },
  ward: { about: 'monsters find you harder to hit until you climb the stairs', give: () =>
    Shrines.bless('ward', 'A faint silver shell shimmers around you. Blessed with a Ward on this floor.') }
};
const BOON_ABILITIES = { str: 'Strength', int: 'Intelligence', wis: 'Wisdom', con: 'Constitution', dex: 'Dexterity', cha: 'Charisma' };

const Deva = {
  // Used on this floor already? (Kept with the floor, so it is saved too.)
  // (Or bargained away for good: the king's comb, relics.js.)
  spent() { return Relics.has('comb') || !!(state.level && state.level.deva); },

  // What a Deva's boon does, in words (also used by the Bestiary, so nothing here needs a game).
  blessing(deva) {
    return BOONS[deva.boon] ? BOONS[deva.boon].about : `+${deva.gift || DEVA_GIFT} ${BOON_ABILITIES[deva.boon]} until you climb the stairs`;
  },

  // Leave it with the hero, and return a line about it.
  bless(deva) {
    if (BOONS[deva.boon]) return BOONS[deva.boon].give();
    const p = state.player, key = deva.boon, n = deva.gift || DEVA_GIFT;
    p.gift = { key, n };                           // taken back on the next floor (Player.giftEnds)
    p.stats[key] += n;                             // 18 is no limit to an angel (Player.highest)
    Player.recalcMaximums();
    return `You feel it at once. ${BOON_ABILITIES[key]} +${n} on this floor.`;
  },

  /* ---- the summons ---- */
  summon() {
    if (!Combat.active()) return;
    if (Relics.has('comb')) return UI.combatLog('You close your hand around the pendant. Nobody comes. Nobody will.');
    if (this.spent()) return UI.combatLog('You close your hand around the pendant. It is spent until you climb the stairs.');   // costs no turn
    const combat = state.combat, m = combat.monster, deva = pick(DEVAS);
    const he = deva.who === 'he', her = he ? 'his' : 'her', Her = he ? 'His' : 'Her';
    state.level.deva = true;
    combat.menu = false;
    combat.busy = true;                            // nobody moves until the Deva has gone
    UI.combatLog(deva.arrives || 'The pendant blazes in your hand. The ceiling fills with light, and a Deva comes down through it on white wings.', 'holy');
    UI.updateCombat();
    UI.devaVisit(deva);
    Sound.angel();

    const later = (ms, then) => setTimeout(() => { if (state.combat === combat) then(); }, ms);
    later(CONFIG.DEVA_STRIKE, () => {
      const dmg = this.strike(m);
      UI.flash('#panel-monster', 'good');
      Sound.boom();
      UI.combatLog(m.hp <= 0 ? `${Her} mace falls like a cathedral bell, and there is no more ${m.name}.`
        : m.boss ? `Drumpf says he has never met ${he ? 'him' : 'her'}. ${Her} mace falls like a cathedral bell: ${dmg} damage!`
        : `${Her} mace falls like a cathedral bell: ${dmg} damage!`, 'holy');
      UI.updateCombat();
    });
    later(CONFIG.DEVA_BLESS, () => {
      UI.combatLog(`Before you can say thank you, ${her} lips brush your forehead in blessing, and ${he ? 'he' : 'she'} is gone. ${this.bless(deva)}`, 'holy');
      UI.updateCombat();
    });
    later(CONFIG.DEVA_GONE, () => {
      combat.busy = false;
      if (m.hp <= 0) return Combat.win();
      Combat.endTurn();
    });
  },

  // The blow itself: returns the damage done.
  strike(m) {
    const combat = state.combat, before = m.hp;
    const least = m.boss ? Math.max(1, Penthouse.floorHp(m)) : 0;
    const share = m.boss ? CONFIG.DEVA_BOSS : m.lair ? CONFIG.DEVA_LAIR : 1;
    m.hp = Math.max(Math.min(least, before), before - Math.ceil(m.maxHp * share));
    combat.windup = null;
    combat.held = false;
    combat.struck = true;
    return before - m.hp;
  }
};
