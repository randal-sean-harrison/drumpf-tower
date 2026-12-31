/* DRUMPF TOWER — cobwebs.js
   Searching cobwebs (placed by map.js, drawn there too). The first time you walk
   into one you search it, and there is no telling beforehand what's inside:
     - half the time something good (WEB_LOOT_CHANCE): a fat purse, an elixir,
       a tome of XP, a rare ability charm, or a ring that blesses or curses you if
       you choose to put it on (leave it and it stays for another visit);
     - a quarter of the time, nothing (WEB_EMPTY_CHANCE);
     - otherwise trouble: usually a spider, straight into a fight, and sometimes
       something sharp or foul that just hurts you (WEB_SPIDER_SHARE).
   And very rarely, a relic: the ring of Sister Annabel, or Nim's lens (relics.js).
   Every search gets a popup and a line in the Chronicle. The odds are in state.js.
   Floor traps are never in a cobweb. */

// What a ring does once it's on: one of the lasting blessings or curses (shrines.js).
const RINGS = {
  good: {
    might: 'The ring settles warmly on your finger. Blessed with Might: +2 to hit on this floor.',
    ward:  'The ring hums and a faint shell shimmers around you. Blessed with a Ward: monsters on this floor find you harder to hit.',
    sight: "The ring's stone blinks open like an eye. Blessed with Sight: you can see every trap on this floor."
  },
  bad: {
    fumble:  'The ring turns icy and your fingers go numb. Cursed with Fumbling: -2 to hit on this floor.',
    exposed: 'The ring whispers your weak spots to the whole tower. Cursed with Exposure: monsters on this floor hit you more easily.'
  }
};

const Cobwebs = {
  // The good things (besides the ring). Each gives it to you and returns its
  // message; `pointless()` skips one that would do nothing right now.
  loot: [
    () => Cobwebs.purse(),
    () => Cobwebs.purse(),                        // listed twice: gold turns up most
    Object.assign(() => {
      const p = state.player;
      p.hp = p.maxHp;
      p.mp = p.maxMp;
      p.poison = 0;
      p.confused = 0;
      return 'A little blue vial hangs in the silk. You drink it: fully restored—every ache and pain vanishes!';
    }, { pointless: () => Shrines.unhurt() && state.player.mp === state.player.maxMp && !state.player.confused }),
    () => {
      const xp = 15 + 5 * state.depth;
      Player.gainXp(xp);
      return `You find a tome of adventuring tactics. You skim the good parts, but, well, no good parts... +${xp} XP.`;
    },
    Object.assign(() => {
      const [key, name] = pick(STATS.filter(([k]) => state.player.stats[k] < Player.highest(k)));
      Player.adjustStat(key, 1);
      return `An enchanted charm dangles from a single thread. It melts into your palm as you reach for it: ${name} +1!`;
    }, { chance: CONFIG.CHARM_CHANCE, pointless: () => STATS.every(([k]) => state.player.stats[k] >= Player.highest(k)) })   // rare
  ],

  // Harm without a spider.
  hurts: [
    () => {
      const dmg = trapDamage(4);
      Player.hurt(dmg);
      return `A rusty needle hidden in the threads jabs your thumb for ${dmg} damage.`;
    },
    () => {
      const dmg = trapDamage(4);
      Player.hurt(dmg);
      return `The silk is strung with tiny barbed hooks. They rake your arm for ${dmg} damage.`;
    },
    () => {
      const steps = poisonSteps();
      state.player.poison = Math.max(state.player.poison || 0, steps);
      return `A shrivelled egg sac bursts in a puff of foul dust. Poisoned for ${steps} steps.`;
    }
  ],

  empty: [
    'You search the cobweb. No spider at home, just dust and a very old fly.',
    'Just a cobweb. A very fine cobweb, some people say. The spider? It’s just sitting there. May be asleep? The horrible thing has checked out, it seems.',
    'You rummage through the threads and come up with sticky fingers and nothing else.',
    'Empty. The spider has clearly moved its treasure to a friendlier kingdom.'
  ],

  // Search the web at x,y, if there is one with anything left to find out. True
  // if it did: a popup is up, and that's the step.
  search(x, y) {
    const level = state.level, key = `${x},${y}`;
    if (!level.webs || level.webs[key] === undefined) return false;
    level.searched = level.searched || {};
    level.rings = level.rings || {};             // "x,y" -> true: a ring left behind
    if (level.searched[key]) return false;

    // (A floor saved before this rule may have a floor trap under a web: take it out.)
    if (level.tiles[y][x] === TILES.TRAP) {
      level.tiles[y][x] = TILES.FLOOR;
      delete level.traps[key];
    }

    if (level.rings[key]) {                      // back for the ring you left
      this.ring(key, 'The ring is still there in the web, waiting. Put it on?');
      return true;
    }

    const relic = Relics.turnsUp('web');         // very rarely (relics.js)
    if (relic) {
      level.searched[key] = true;
      Relics.found(relic);
      return true;
    }

    const roll = Math.random(), loot = CONFIG.WEB_LOOT_CHANCE;
    if (roll < loot && Math.random() < CONFIG.WEB_RING_SHARE) {   // not "searched" until you put it on
      level.rings[key] = true;
      this.ring(key, 'Something glints in the cobweb: an old ring. It hums faintly. Put it on?');
    } else {
      level.searched[key] = true;                // the web stays, but you've been through it
      if (roll < loot) this.reward();
      else if (roll < loot + CONFIG.WEB_EMPTY_CHANCE) this.tell(pick(this.empty));
      else if (Math.random() < CONFIG.WEB_SPIDER_SHARE) this.spider();
      else this.harm();
    }
    UI.updateHud();
    return true;
  },

  reward() {
    this.tell(pickFind(this.loot)(), 'good');
  },

  purse() {
    const gold = Treasure.purse();               // as much as a chest holds
    state.player.gold += gold;
    return `Wrapped up tight in the silk is a fat purse: ${gold} gold!`;
  },

  harm() {
    const message = pick(this.hurts)();
    if (state.player.hp <= 0) {
      UI.log(message, 'bad');
      return Game.die('a cobweb');
    }
    this.tell(message, 'bad', 'Soldier bravely on [Enter]');
  },

  // Offer the ring: yours to put on, or not.
  ring(key, message) {
    UI.log(message);
    UI.prompt(message, 'Put it on [Y]', 'Leave it [N]',
      () => this.wear(key),
      () => UI.log('You leave the ring in the web. Some jewellery is best admired from a distance.'));
  },

  wear(key) {
    state.level.searched[key] = true;
    delete state.level.rings[key];
    const good = Math.random() < CONFIG.RING_BLESS_CHANCE;
    const list = good ? RINGS.good : RINGS.bad;
    // Sight is wasted on a thief, who sees traps already.
    const id = pick(Object.keys(list).filter(k => !(k === 'sight' && state.player.classId === 'thief')));
    this.tell(Shrines.bless(id, list[id]), good ? 'good' : 'bad', good ? 'Continue [Enter]' : 'Soldier bravely on [Enter]');
    UI.updateHud();
  },

  // The spider is home: straight into a fight. (It does its biting there.)
  spider() {
    const message = 'The web trembles, and its owner drops down to meet you.';
    UI.log(message, 'bad');
    Treasure.announce(message, Combat.make(MONSTERS.find(m => m.name === 'Cobweb Spider')));
  },

  // Say what the search turned up: in the Chronicle and in a popup.
  tell(message, kind, button = 'Continue [Enter]') {
    UI.log(message, kind);
    UI.prompt(message, button, '', () => {
      if (state.pendingLevels) UI.levelUp();     // a tome can level you up
    }, null);
    state.modal.enter = true;
    state.modal.noY = true;
  }
};
