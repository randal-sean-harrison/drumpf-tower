/* DRUMPF TOWER — abilities.js
   One signature combat ability per class. It is ready when a fight starts,
   then recharges so it can be used every CONFIG.ABILITY_EVERY turns.
   Keys match the class ids in classes.js.

     name, hint   shown on the creation screen and the combat button
     effect()     do the thing and return { text, kind } for the combat log

   The dice helpers they share with a normal attack (rollToHit, weaponDamage,
   damageMonster) live in combat.js. */

const bonusFor = (stat) => modifier(state.player.stats[stat]);

const ABILITIES = {
  fighter: {
    name: 'Mighty Blow',
    hint: 'A careful swing (+2 to hit) for double damage.',
    effect() {
      if (!Combat.rollToHit(2)) return { text: 'Your Mighty Blow flattens only the air.' };
      const dmg = Combat.damageMonster(2 * Combat.weaponDamage('str'), 'steel');
      return { text: `MIGHTY BLOW! ${dmg} damage.`, kind: 'good' };
    }
  },

  paladin: {
    name: 'Holy Smite',
    hint: 'Never misses. Weapon damage plus 1d8 and your CHA bonus.',
    effect() {
      const dmg = Combat.damageMonster(Combat.weaponDamage('str') + die(8) + bonusFor('cha'), 'steel');
      return { text: `Your hammer blazes with righteous irritation: ${dmg} damage.`, kind: 'good' };
    }
  },

  ranger: {
    name: 'Twin Shot',
    hint: 'Two arrows in one turn, each using your DEX for damage.',
    effect() {
      const shots = [1, 2].map(() => Combat.rollToHit() ? Combat.weaponDamage('dex') : 0);
      const landed = shots.filter(Boolean).length;
      if (!landed) return { text: 'Twin Shot: two arrows, zero targets.' };
      const dmg = Combat.damageMonster(shots[0] + shots[1], 'steel');
      return { text: `Twin Shot: ${landed} of 2 arrows hit for ${dmg}.`, kind: 'good' };
    }
  },

  thief: {
    name: 'Backstab',
    hint: 'A sneaky strike (+4 to hit): 1.5 times your DEX damage, and you pinch some gold.',
    effect() {
      if (!Combat.rollToHit(4)) return { text: 'They turned around. How rude.' };
      const dmg = Combat.damageMonster(Math.round(CONFIG.BACKSTAB * Combat.weaponDamage('dex')), 'steel');
      const gold = Shrines.gold(die(6) * state.depth);
      state.player.gold += gold;
      return { text: `Backstab for ${dmg}! You also pocket ${gold} gold.`, kind: 'good' };
    }
  },

  wizard: {
    name: 'Arcane Darts',
    hint: 'Darts that never miss: 3d4 + INT bonus, and one more dart every 5 levels.',
    effect() {
      const darts = 3 + Player.magicDice();
      const dmg = Combat.damageMonster(dice(darts, 4) + bonusFor('int') + state.player.level - 1);
      const count = ['Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][darts - 3] || darts;
      return { text: `${count} smug little darts hit for ${dmg}.`, kind: 'good' };
    }
  },

  sorcerer: {
    name: 'Wild Surge',
    hint: 'Raw magic: 3d6 + CHA bonus, and 1d6 more every 5 levels. It can backfire.',
    effect() {
      if (Math.random() < 0.07) {                 // backfires 7% of the time
        const dmg = die(6);
        Player.hurt(dmg);
        UI.flash('#panel-hero', 'bad');
        if (state.player.hp <= 0) state.combat.cause = 'your own wild magic';
        return { text: `The surge backfires! You take ${dmg}.`, kind: 'bad' };
      }
      const dmg = Combat.damageMonster(dice(3 + Player.magicDice(), 6) + bonusFor('cha') + state.player.level - 1);
      return { text: `Wild magic erupts for ${dmg} damage!`, kind: 'good' };
    }
  },

  cleric: {
    name: 'Sacred Flame',
    hint: 'Never misses: 1d8 + WIS bonus damage, and you heal half as much.',
    effect() {
      const dmg = Combat.damageMonster(die(8) + bonusFor('wis') + state.player.level, 'fire');
      const healed = Player.heal(Math.ceil(dmg / 2));
      return { text: `Sacred Flame sears for ${dmg}. You recover ${healed} HP.`, kind: 'good' };
    }
  }
};

const Abilities = {
  current() { return ABILITIES[state.player.classId]; },

  // The ring of Sister Annabel (relics.js): when your skill hits, you heal as much as a
  // Cleric's Sacred Flame would heal them, whatever your class.
  mend() {
    const p = state.player;
    if (!Relics.has('annabel') || !state.combat.struck || p.hp <= 0) return '';
    const best = Math.max(...Classes.keyStats(Player.heroClass()).map(bonusFor));
    const healed = Player.heal(Math.max(1, Math.ceil((die(8) + best + p.level) / 2)));
    return healed ? ` Sister Annabel’s ring glows, and you recover ${healed} HP.` : '';
  },

  use() {
    if (!Combat.active()) return;
    const ability = this.current();
    const wait = state.combat.abilityCooldown;
    if (wait > 0) {                                // refused: costs no turn
      return UI.combatLog(`${ability.name} is recharging. Turns to wait: ${wait}.`);
    }
    state.combat.abilityCooldown = Shrines.has('recharge') || CONFIG.ABILITY_EVERY;  // this turn counts as one
    state.combat.menu = false;
    const result = ability.effect();
    UI.combatLog(result.text + this.mend(), result.kind);
    Player.sayRescued(UI.combatLog);          // (a surge can backfire)

    if (state.combat.monster.hp <= 0) return Combat.win();
    if (state.player.hp <= 0) return Combat.finish();
    Combat.endTurn();
  }
};
