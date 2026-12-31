/* DRUMPF TOWER — relics.js
   Rare things that belonged to the fallen (journals.js), plus one bargain from the king.
   There is only one of each: once a hero has met it, it never turns up again. They are kept
   with the hero (player.relics), saved, and listed under the Relics button, or R. The guide
   pages don't mention them: they're a secret.

   RELICS, one entry each:
     name, sprite   sprites.js has the pictures
     place          where it turns up: web, coffer (one that isn't trapped), hoard, prisoner
                    (a grateful one), fountain (a good drink), statue (when it gives you
                    something) or altar (when you make an offering)
     odds           how often one of those holds it. They are set so that each turns up in
                    about one climb in four, for somebody who explores but not everything.
     skip()         optional: true for a hero who should never find it
     found()        what you read when you do. who: he or she, for a prisoner
     note           what it does, for the Relics window
     used           for something that works once: what the window says afterwards */

const RELICS = {
  annabel: {
    name: 'The Ring of Sister Annabel', sprite: 'relic_ring', place: 'web', odds: 1 / 400,       // floor 16, a healer
    skip: () => state.player.classId === 'cleric',             // it gives you the Cleric's healing (Abilities.mend)
    found: () => 'Deep in the silk hangs a plain silver ring, worn thin by a healer’s washing. Inside it is scratched: “Annabel. For whoever comes after.” ' +
      'You put it on, and every old ache goes quiet. The ring of Sister Annabel is yours for good. From now on, your special skill heals you whenever it hits.',
    note: 'Your special skill heals you whenever it hits.'
  },
  lens: {
    name: 'Nim’s Lens', sprite: 'relic_lens', place: 'web', odds: 1 / 600,                      // floor 4, one lens of his spectacles gone
    found: () => 'A round of glass hangs in the silk, set in a twist of brass wire: the lens missing from Nim Copperlens’s spectacles. ' +
      'You hold it to your eye, and every trick in the tower looks like a trick. Nim’s lens is yours for good. From now on, a trapped coffer shows red.',
    note: 'Trapped coffers show red.'
  },
  raven: {
    name: 'Ivar’s Raven', sprite: 'relic_raven', place: 'coffer', odds: 1 / 350,                // floor 9, the ravenmaster
    found: () => 'A dead raven lies in the coffer, muttering. The tag on its leg reads: “Shot down by Ivar. Still talking.” ' +
      'You tuck it into your satchel. It knows everybody’s secrets. Ivar’s raven is yours for good. From now on, it tells you each monster’s weakness as the fight begins.',
    note: 'Tells you every monster’s weakness.'
  },
  arrow: {
    name: 'Olena’s Last Arrow', sprite: 'relic_arrow', place: 'coffer', odds: 1 / 350,          // floor 15: "The last is yours."
    found: () => 'There is no gold in the coffer. There is one arrow, fletched in blue and gold, and a scrap of parchment: “The last is yours. Olena.” ' +
      'It will not miss. Loose it once, in any fight you choose. Choose well.',
    note: 'One shot that never misses, in any fight you choose.', used: 'You have loosed it.'
  },
  shield: {
    name: 'Hale’s Shield', sprite: 'relic_shield', place: 'hoard', odds: 1 / 60,                // floor 18, the Hall Guard
    found: () => 'Under the gold lies half a shield. The other half is still facing a door. The name on the strap is Hale, and he held it longer than anybody had a right to ask. ' +
      'Hale’s shield is yours for good. From now on, when you Brace against a heavy blow, it takes all of it.',
    note: 'Bracing stops all of a heavy blow.'
  },
  whistle: {
    name: 'Britta’s Whistle', sprite: 'relic_whistle', place: 'prisoner', odds: 1 / 18,         // floor 26, the baker
    found: ({ He, he, his }) => `${He} takes a willow whistle from around ${his} neck and hangs it around yours. “A baker gave me this,” ${he} says. “Her whole street had one. Blow it, and somebody always comes.” ` +
      'Britta’s whistle is yours for good. From now on, once on each floor, you can blow it and get clean away from any fight, without dropping a coin.',
    note: 'Once on each floor, fleeing always works and costs no gold.'
  },
  bread: {
    name: 'The Bread of the Mercy', sprite: 'relic_bread', place: 'fountain', odds: 1 / 56,     // floor 25, the ship's master
    found: () => 'A little barrel bobs in the basin, stamped with a clasp of two hands. Inside, dry and whole, is one loaf from the Mercy. ' +
      'Somebody a long way off baked it for whoever was hungriest. Eat it whenever you like, even in the middle of a fight, and you will be completely restored. There is only the one.',
    note: 'Restores you completely, once.', used: 'You have eaten it.'
  },
  clapper: {
    name: 'Osric’s Clapper', sprite: 'relic_clapper', place: 'statue', odds: 1 / 13,            // floor 2: his bell has none
    found: () => 'It coughs, and an iron clapper drops out of its mouth. So that is what became of Osric’s bell. ' +
      'Strike it once, on any floor, and the wandering monk will hear it and come. The statue says it never swallowed anything.',
    note: 'Calls the wandering monk to any floor, once.', used: 'You have rung it.'
  },
  comb: {                                                      // the king's own: you may refuse it (Relics.tempt)
    name: 'The King’s Golden Comb', sprite: 'relic_comb', place: 'altar', odds: 1 / 50,
    note: 'Doubles all the gold you find. No Deva will ever come to you.'
  }
};

const ARROW_LAIR = 0.75;       // Olena's arrow takes this share of a headliner's full HP (wandering monsters: all of it)...
const ARROW_BOSS = 0.34;       // ...and this share of Drumpf's: a whole stage of him, if he has just begun it

const Relics = {
  /* ---- what you have ---- */
  // id -> 1 (yours), or 0 (used up, or refused). Anything in here is never offered again.
  kept() {
    const p = state.player;
    p.relics = p.relics || {};
    if (p.amabel || p.relics.amabel) {                      // the ring, as heroes who found it early on have it saved
      p.relics.annabel = 1;
      delete p.amabel;
      delete p.relics.amabel;
    }
    return p.relics;
  },
  has(id) { return !!this.kept()[id]; },
  list() { return Object.keys(RELICS).filter(id => this.has(id) || (id in this.kept() && RELICS[id].used)); },

  /* ---- finding one ---- */
  // Is there a relic in this web, coffer, hoard...? Its id, or undefined (nearly always).
  turnsUp(place) {
    const kept = this.kept();
    return Object.keys(RELICS).find(id => {
      const r = RELICS[id];
      return r.place === place && !(id in kept) && !(r.skip && r.skip()) && Math.random() < r.odds;
    });
  },

  // It's yours. before: words to put in front. after(): what happens once you've read about it.
  found(id, { who, before = '', after = () => {} } = {}) {
    const message = before + RELICS[id].found(who);
    this.kept()[id] = 1;
    Sound.angel();
    UI.log(message, 'good');
    UI.updateHud();
    UI.relic(RELICS[id].sprite, message, 'Continue [Enter]', '', after, null);
    state.modal.enter = true;
    state.modal.noY = true;
  },

  // The king's bargain, at an altar: gold for good, and the Devas gone for good. Refuse it,
  // and somebody better was watching.
  tempt() {
    const message = 'The candles gutter. A golden hand reaches down out of the smoke, holding a golden comb. “All the gold you find, doubled, forever,” says a voice you know very well. ' +
      '“And those winged people never bother you again. The best deal. Take it.”';
    UI.log(message, 'warn');
    UI.updateHud();
    UI.relic(RELICS.comb.sprite, message, 'Take the comb [Y]', 'Refuse it [N]', () => {
      this.kept().comb = 1;
      Sound.grim();
      const taken = 'You take the comb. It is warm, and it weighs nothing at all. At your neck, the silver pendant goes dark. Every coin you find is doubled from now on. No Deva will ever come to you again.';
      UI.log(taken, 'bad');
      UI.updateHud();
      UI.prompt(taken, 'Continue [Enter]', '', () => {}, null);
      state.modal.enter = true;
      state.modal.noY = true;
    }, () => {
      this.kept().comb = 0;
      Shrines.result(Shrines.blessings, true, '', { before: 'You shake your head. The hand stays where it is for a long moment. Nobody has ever said no to it. Then the smoke clears, and something kinder leans in. ' });
    });
  },

  /* ---- using one ---- */
  // Britta's whistle, when you flee: it always works, but only once on each floor. (Every time
  // was too much: nobody who had it ever died.)
  whistles() { return this.has('whistle') && !state.level.whistled; },

  // Olena's arrow: a fight's turn, once in a climb.
  shoot() {
    if (!Combat.active() || !this.has('arrow')) return;
    const combat = state.combat, m = combat.monster, before = m.hp;
    const share = m.boss ? ARROW_BOSS : m.lair ? ARROW_LAIR : 1;
    this.kept().arrow = 0;
    combat.menu = false;
    m.hp = Math.max(m.boss ? Penthouse.floorHp(m) : 0, before - Math.ceil(m.maxHp * share));
    combat.struck = true;
    UI.flash('#panel-monster', 'good');
    Sound.boom();
    UI.combatLog(`You set Olena’s last arrow to the string, and the whole tower holds its breath. It flies as if it had always been going there: ${before - m.hp} damage!`, 'holy');
    if (m.hp <= 0) return Combat.win();
    Combat.endTurn();
  },

  // The bread of the Mercy: in a fight it takes your turn.
  eat() {
    const fighting = state.screen === 'combat', p = state.player;
    if (!this.has('bread') || (fighting ? !Combat.active() : state.screen !== 'explore')) return;
    const say = (text, kind) => fighting ? UI.combatLog(text, kind) : UI.log(text, kind);
    if (p.hp === p.maxHp && p.mp === p.maxMp && !p.poison && !p.confused) return say('You are perfectly well. Somebody baked that. Save it.');   // costs nothing
    this.kept().bread = 0;
    p.hp = p.maxHp;
    p.mp = p.maxMp;
    p.poison = 0;
    p.confused = 0;
    say('You break the bread of the Mercy and eat. It tastes of salt, and of somebody else’s kindness. You are completely restored.', 'good');
    if (!fighting) return UI.updateHud();
    state.combat.menu = false;
    Combat.endTurn();
  },

  // Osric's clapper: the monk comes to you, once.
  ring() {
    if (!this.has('clapper') || state.screen !== 'explore' || state.modal) return;
    this.kept().clapper = 0;
    Sound.abbey();
    const message = 'You strike the clapper on the stone. Far below, a bell with no tongue answers it. Before long the wandering monk comes up out of the dark, a little out of breath, and unrolls his mat.';
    UI.log(message, 'good');
    UI.prompt(message, 'See what he has [Enter]', '', () => Shop.open(), null);
    state.modal.enter = true;
    state.modal.noY = true;
  },

  /* ---- the Relics window ---- */
  open() {
    if (state.screen !== 'explore' || state.modal || !this.list().length) return;
    UI.relics(this.list().map(id => ({ id, ...RELICS[id], spent: !this.has(id),
      use: !this.has(id) ? '' : id === 'bread' ? 'Eat it [E]' : id === 'clapper' ? 'Ring it [B]' : '' })));
  },

  // From the window: close it, then use the thing.
  use(id) {
    if (!state.modal || !state.modal.relics || !this.has(id)) return;
    UI.answer(true);
    if (id === 'bread') this.eat();
    if (id === 'clapper') this.ring();
  }
};
