/* DRUMPF TOWER — specials.js
   Every monster's special attack. It spends one turn getting ready (its `tell`
   in monsters.js), and the special comes on its next one (its `blow`). What you
   do in between is the puzzle, and depends on the type:

     type    what it is                  what stops it
     blow    a charge, a bite, a breath  Brace: it barely hurts, and leaves the monster open
     magic   a gaze, a song, a curse     Befuddle (bracing is no help)
     trick   theft, healing, grabbing    hurt it before it can finish
     rage    works itself up             Befuddle, or leave: it hits harder from then on

   Befuddle stops any of them, and fleeing is easier while a monster is busy
   getting ready (FLEE_BUSY in state.js).

   A monster's `special` is one of the names in SPECIALS. To add one, add an entry:
     type      one of the four above
     hits      optional: its damage, as a share of a full big attack (WINDUP_DICE)
     effect(m, dmg)   what else it does: returns the end of the sentence for the log
     after(m)  optional: something that says its own piece in the log, afterwards
     can(m)    optional: false when it would do nothing. A plain big blow is used instead. */

const SPECIAL_TYPES = {
  blow:  { status: 'Winding up!',        urge: '#btn-brace',              tip: 'A heavy blow is coming. Brace for it!' },
  magic: { status: 'Casting a spell!',   urge: '#btn-cast, #btn-flee',    tip: 'That is magic, and you can’t brace against magic. Befuddle it, or run!' },
  trick: { status: 'Up to something!',   urge: '#btn-fight, #btn-ability', tip: 'It is up to something. Hurt it before it can finish!' },
  rage:  { status: 'Losing its temper!', urge: '#btn-cast, #btn-flee',    tip: 'It is working itself into a rage, and will hit harder. Befuddle it, or flee while it’s busy!' }
};

const SPECIALS = {
  /* ---- blows ---- */
  crush:  { type: 'blow', hits: 1, effect: () => '' },
  breath: { type: 'blow', hits: 1.25, effect: () => '' },
  knock:  { type: 'blow', hits: 0.7, effect() {
    state.combat.stunned = true;
    return 'It knocks you flat on your back!';
  } },
  venom:  { type: 'blow', hits: 0.75, effect() {
    const steps = poisonSteps();
    state.player.poison = Math.max(state.player.poison || 0, steps);
    return `Venom! You will be poisoned for ${steps} steps.`;
  } },

  /* ---- magic ---- */
  stone:  { type: 'magic', effect() {
    state.combat.stunned = true;
    return 'You can’t move a muscle!';
  } },
  daze:   { type: 'magic', effect() {
    state.combat.stunned = true;
    return 'You stand there, blinking!';
  } },
  song:   { type: 'magic', hits: 0.4, effect() {
    state.combat.abilityCooldown += CONFIG.SONG_TURNS;
    return `${Abilities.current().name} goes clean out of your head for a while!`;
  } },
  sap:    { type: 'magic', hits: 0.4, can: () => state.player.mp > 0, effect() {
    const p = state.player, lost = Math.min(p.mp, Math.max(2, Math.ceil(p.maxMp / 3)));
    p.mp -= lost;
    return `You lose ${lost} mana!`;
  } },
  drain:  { type: 'magic', hits: 0.6, effect(m, dmg) {
    const healed = Math.min(m.maxHp - m.hp, dmg);
    m.hp += healed;
    return healed ? `Your life flows into it: it recovers ${healed} HP!` : '';
  } },
  curse:  { type: 'magic', hits: 0.4, effect: () => '', after: (m) => Combat.curse(m) },
  plague: { type: 'magic', hits: 0.6, effect() {
    const steps = poisonSteps();
    state.player.poison = Math.max(state.player.poison || 0, steps);
    return `You have caught the plague! You will be sick for ${steps} steps.`;
  } },

  /* ---- tricks ---- */
  steal:  { type: 'trick', can: () => state.player.gold > 0, effect(m) {
    const p = state.player, lost = Math.min(p.gold, Math.max(5, Math.round(p.gold * CONFIG.STEAL_SHARE)));
    p.gold -= lost;
    m.loot = (m.loot || 0) + lost;               // win, and you get it back (Combat.win)
    return `It takes ${lost} gold! Beat it to win that back.`;
  } },
  regrow: { type: 'trick', can: (m) => (m.regrown || 0) < 3, effect(m) {
    const healed = Math.min(m.maxHp - m.hp, Math.round(m.maxHp * CONFIG.REGROW_SHARE));
    m.regrown = (m.regrown || 0) + 1;
    m.hp += healed;
    return `Its wounds close: it recovers ${healed} HP!`;
  } },
  grab:   { type: 'trick', hits: 0.3, effect() {
    state.combat.held = true;
    return 'It has hold of you! You can’t flee until you hurt it.';
  } },
  rust:   { type: 'trick', can: () => !state.combat.rusted, effect() {
    state.combat.rusted = true;
    return 'Its blows will find you more easily for the rest of this fight!';
  } },

  /* ---- rage ---- */
  rage:   { type: 'rage', can: (m) => (m.raged || 0) < 3, effect(m) {
    m.raged = (m.raged || 0) + 1;
    m.attack = Math.max(m.attack + 1, Math.round(m.attack * CONFIG.RAGE_ATTACK));
    return `Its attack grows to 1d${m.attack}!`;
  } }
};

const Specials = {
  // The one this monster would use now.
  of(m) {
    const special = SPECIALS[m.special] || SPECIALS.crush;
    return special.can && !special.can(m) ? SPECIALS.crush : special;
  },

  // It starts getting ready: say so, and on the first few of each type, what to do about it.
  begin(m) {
    const special = this.of(m);
    // (If its usual trick would do nothing, it just hits you: its own words might not fit.)
    const usual = special === (SPECIALS[m.special] || SPECIALS.crush);
    Combat.windUp({
      type: special.type,
      tell: `${Combat.it(m)} ${usual && m.tell || 'draws back for a mighty blow...'}`,
      blow: `${Combat.it(m)} ${usual && m.blow || 'brings it down on you'}`,
      resolve(monster, braced, struck) { Specials.land(monster, special, this, braced, struck); }
    });
  },

  // And here it comes.
  land(m, special, windup, braced, struck) {
    m.justSwung = true;                          // never two in a row
    if (special.type === 'trick' && struck) {
      return UI.combatLog(`You caught ${m.boss ? 'him' : 'it'} in the act! ${Combat.it(m)} loses its nerve.`, 'good');
    }
    if (special.type === 'blow') {
      return Combat.unleash(m, windup, braced, special.hits, braced ? null : special.effect);
    }
    let dmg = 0;
    if (special.hits) {
      for (let i = 0; i < CONFIG.WINDUP_DICE; i++) dmg += die(m.attack);
      dmg = Math.ceil(dmg * special.hits * (Shrines.has('thick') || 1));
      Player.hurt(dmg);
      UI.flash('#panel-hero', 'bad');
    }
    const more = special.effect(m, dmg);
    UI.combatLog([`${windup.blow}.`, dmg && `You take ${dmg} damage.`, more].filter(Boolean).join(' '), 'bad');
    if (special.after && state.player.hp > 0) special.after(m);
  }
};
