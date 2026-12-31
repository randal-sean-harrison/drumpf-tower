/* DRUMPF TOWER — statues.js
   A golden statue (TILES.STATUE) that never stops talking, on about 40% of
   floors (CONFIG.STATUE_CHANCE). Step on it and it rambles in circles, saying
   nothing, with a big "believe me" now and then. Every time you listen there is
   a small chance (CONFIG.STATUE_REWARD_CHANCE) that, in the middle of a
   sentence, it gives you something. Each statue gives only once, so it can't
   be farmed; after that it just goes on talking.
   To add a ramble, add a line to RAMBLES. To add a reward, add a function to
   `rewards`: it returns its message (give it a `pointless` check if it could do nothing). */

// The first time you walk up to one.
const STATUE_SIGHTS = [
  'A golden statue of a very large man stands in an alcove, one finger raised mid-sentence. As you step up, its painted eyes swivel to you.',
  'A gilded statue with its mouth wide open stands on a plinth. It has clearly been talking for centuries. It sees you and takes a breath.',
  'A tall golden figure on a marble plinth, finger raised. A plaque reads: THE BEST STATUE. It begins to speak.'
];

// Every time after.
const STATUE_AGAIN = [
  'The statue spots you and picks up where it left off.',
  'The statue turns to you. "Where was I?" it asks. It never finds out.',
  'The statue clears its throat, which is solid gold.'
];

// What it says: all of it going nowhere.
const RAMBLES = [
  'Look at this room. What a gorgeous room. A very big room, one of the biggest rooms, I think. I’ve seen a lot of rooms, a lot of big rooms. This is among the rooms that are big like this. A lot of people think it’s one of the bigger ones. I’ve seen bigger, but it’s a big room.',
  'That torch. Beautiful torch. A great flame, a very hot flame, people say the best flame. Some torches flicker. This one flickers, but it’s a good flicker, a very strong flicker. I know flickers. I’ve seen so many flickers. Anyway, the torch. Tremendous. We’re doing very well on torches.',
  'These walls. Strong walls. People come up to me, they say, sir, I have never seen walls like these. And I say, I know. Walls are my thing. Everybody says it. Some walls are very tall, some are very wide, these are both. Tall and wide. Very wall-like.',
  'Stairs. Nobody does stairs like we do stairs. You go up, you go up, sometimes down, we don’t talk about down. A lot of stairs. Some of them quite steep. Not mine. Mine are very gently steep. Everybody says so. They say, it’s steep, but it’s gentle.',
  'Water. Nobody talks about the water. You go to the fountain, you’re thirsty, and it goes drip drip. I said, what is that? They said, sir, that’s the water. I said, that’s not water. We used to have water in this tower. Beautiful water, very wet, the wettest. Now you stand there ten minutes, fifteen minutes, with your little cup. We want wet water. We’re bringing it back!',
  'Gold. I love gold. Everybody loves gold, even the people who say they don’t, especially them. It’s shiny, it’s golden, it’s very gold-like. You have to like gold. I have gold you wouldn’t believe. Actually, more than that. But anyway, gold. Great stuff.',
  'A lot of people here today. A lot. I’m looking, and it’s you. One person. Tremendous person. But think of all the people who aren’t here. Thousands. They all wanted to come, I’m told. Huge numbers. The biggest not-here crowd in the history of this room. It’s a big room, by the way.',
  'Monsters. They’re coming, they say. From where? Nobody knows. Some from below, some from above, some from other places. Good people, some of them. Very good skeletons. Not all of them. Many of them. A lot of them are saying they’re skeletons. We’ll see.',
  'Very dry in here. Dust everywhere. They say the dust is a hoax. It’s not a hoax. I went and I looked at the dust, personally, and it was a lot of dust, and I thought, that’s dust. Great dust. Now they say, sir, it’s too dusty. I say, is it? Maybe it is.',
  'Chests. A great chest. Some are trapped, some aren’t. People are saying that. They say, some are, some aren’t. I say, maybe. Maybe it’s trapped, maybe it’s a beautiful chest, we’re looking at it very carefully. Open it, don’t open it. Very exciting. We’ll see what happens.'
];

const Statues = {
  /* ---- what it might give you ---- */
  rewards: [
    () => {
      const gold = Treasure.purse();
      state.player.gold += gold;
      return `Its mouth clunks open and a gold coin drops out. Then another. Then a lot of them: ${gold} gold clatters at your feet. "Best coins," it adds, and goes right back to rambling.`;
    },
    () => {
      const xp = 10 + 5 * state.depth;
      Player.gainXp(xp);
      return `It says one sentence that, against all odds, makes perfect sense. You learn from it (+${xp} XP).`;
    },
    Object.assign(() => {
      const healed = Player.heal(state.player.maxHp);
      state.player.poison = 0;
      return `A warm golden breath rolls over you, smelling of old carpet. Your wounds close${healed ? ` (+${healed} HP)` : ''} and the poison fades.`;
    }, { pointless: () => Shrines.unhurt() }),
    Object.assign(() => {
      state.player.mp = state.player.maxMp;
      return 'A golden shimmer runs up your arm. Your mana is fully restored.';
    }, { pointless: () => state.player.mp === state.player.maxMp }),
    () => Shrines.bless('might', 'It points one golden finger at you. "You. Great person. The best." A warm glow settles on your shoulders. Blessed with Might: +2 to hit on this floor.'),
    () => Shrines.bless('ward', 'It points one golden finger at you. "You. Very smart. Many people say so." A faint golden shell shimmers around you. Blessed with a Ward: monsters on this floor find you harder to hit.')
  ],

  /* ---- stepping onto it ---- */
  visit() {
    const statue = state.level.statue;
    if (!statue) return;
    let i;                                          // never the same ramble twice running
    do { i = rand(RAMBLES.length); } while (i === statue.last && RAMBLES.length > 1);
    statue.last = i;
    const intro = pick(statue.met ? STATUE_AGAIN : STATUE_SIGHTS);
    statue.met = true;
    const gives = !statue.rewarded && Math.random() < CONFIG.STATUE_REWARD_CHANCE;
    UI.prompt(`${intro} "${RAMBLES[i]}"`, 'Move along [Enter]', '', () => { if (gives) this.give(); }, null);
    state.modal.enter = true;
    state.modal.noY = true;
  },

  // In the middle of a sentence, it gives you something (once only).
  give() {
    state.level.statue.rewarded = true;
    const before = 'Suddenly, mid-sentence, the statue goes quiet. Something shifts inside it. ';
    const relic = Relics.turnsUp('statue');          // rarely (relics.js)
    if (relic) return Relics.found(relic, { before });
    const message = before +
      pick(this.rewards.filter(r => !(r.pointless && r.pointless())))();
    UI.log(message, 'good');
    UI.updateHud();
    UI.prompt(message, 'Continue [Enter]', '', () => {
      if (state.pendingLevels) UI.levelUp();       // what it teaches you can level you up
    }, null);
    state.modal.enter = true;
    state.modal.noY = true;
  }
};
