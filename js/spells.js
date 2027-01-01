/* DRUMPF TOWER — spells.js
   The spell book and the casting rules.
   Intelligence powers offence, Wisdom powers healing (Charisma stands in for
   one of them for Sorcerers and Paladins: see classes.js).

   To add a spell, push an entry onto SPELLS. Its combat button and number key
   appear automatically.
     cost        mana spent
     combatOnly  false = can also be cast while exploring
     blocker()   optional; return a reason string to refuse (no mana spent)
     effect()    do the thing and return { text, kind } for the log */

const SPELLS = [
  {
    id: 'ember', name: 'Ember Bolt', cost: 3, combatOnly: true,
    effect() {
      const p = state.player;
      const dmg = Combat.damageMonster(dice(2 + Player.magicDice(), 6) + Player.castBonus() + p.level - 1, 'fire');
      return { text: `A spiteful spark leaps from your hand: ${dmg} damage.`, kind: 'good' };
    }
  },
  {
    id: 'heal', name: 'Heal', cost: 3, combatOnly: false,
    blocker() {
      return state.player.hp >= state.player.maxHp ? 'You are already in one piece.' : null;
    },
    effect() {
      const p = state.player;
      const healed = Player.heal(Math.max(1, die(8) + Player.healBonus() + p.level + 1));
      return { text: `You mutter a kindly word. +${healed} HP.`, kind: 'good' };
    }
  },
  {
    id: 'befuddle', name: 'Befuddle', cost: 2, combatOnly: true,
    blocker() {
      return state.combat.monster.dazed ? 'It is already thoroughly confused.' : null;
    },
    effect() {
      const p = state.player, m = state.combat.monster;
      const wits = m.weak === 'wits';
      if (die(20) + Player.castBonus() + p.level + (wits ? CONFIG.WITS_BONUS : 0) < 9 + m.level) {
        return { text: `${Combat.it(m)} sees through your riddle.`, kind: 'bad' };
      }
      m.dazed = m.boss ? 1 : wits ? 3 : 2;       // loses this many turns, starting now
      if (wits) Combat.learn(m);
      const forgot = state.combat.windup ? ' Whatever it was about to do is quite forgotten.' : '';
      state.combat.windup = null;
      return { text: `You ask ${m.boss ? m.personalName : `the ${m.name}`} a very hard riddle.${forgot}`, kind: 'good' };
    }
  }
];

const Magic = {
  find(id) { return SPELLS.find(s => s.id === id); },

  cost(spell) { return spell.cost + (Shrines.has('mana') || 0); },   // Rambling makes them dearer

  cast(id) {
    const spell = this.find(id);
    const inCombat = state.screen === 'combat' && Combat.active();
    const exploring = state.screen === 'explore' && !state.modal;
    if (!inCombat && !(exploring && !spell.combatOnly)) return;

    const say = (text, kind) => inCombat ? UI.combatLog(text, kind) : UI.log(text, kind);
    const refusal = (spell.blocker && spell.blocker()) ||
      (state.player.mp < this.cost(spell) ? `Not enough mana for ${spell.name}.` : null);
    if (refusal) return say(refusal);             // costs neither mana nor a turn

    state.player.mp -= this.cost(spell);
    if (inCombat) state.combat.menu = false;
    const result = spell.effect();
    say(result.text, result.kind);

    if (!inCombat) return UI.updateHud();
    if (state.combat.monster.hp <= 0) return Combat.win();
    Combat.endTurn();
  }
};
