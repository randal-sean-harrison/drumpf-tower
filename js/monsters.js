/* DRUMPF TOWER — monsters.js
   Every monster in the tower. This file is just the list, so it is the only
   one you need to open to rename them or rewrite their descriptions.
   How they fight is in combat.js; where they appear is Combat.spawn() and
   GameMap.placeLairs().

   HOW STOREYS WORK
     - Each storey has two HEADLINERS (headliner: true, storey: N), shown on
       the map of storey N. The first guards the stairs (beat it to go up);
       the second sits on a hoard. They wake and chase you once they see you
       (lairs.js).
     - WANDERING monsters (the random fights as you walk) come from the five
       storeys below you: on storey 21 you meet monsters from storeys 16-20.
       So a headliner turns up again as an ordinary wanderer later on.
     - The small fry at the top (storeys 0-4) only wander the first few storeys.
     - Each monster's picture is in sprites.js, under its sprite name. */

/* ---- EDIT YOUR MONSTERS HERE ----
   name          the type of monster, e.g. 'Sewer Rat' (shown in parentheses)
   personalName  what this one is called
   description   a sentence or two, shown under the name
   sprite        which picture in sprites.js
   storey        its storey (see above)
   headliner     true: it has a lair on its own storey
   level         optional: the storey its hp and attack are meant for (if left
                 out, its storey). It toughens up on higher storeys.
   hp, attack    hit points, and the sides of its attack die
   curse         optional: chance that a hit also drains 1 point from an ability
   intro         finishes the line "A Sewer Rat ..." when a fight starts
   trapOnly      optional: true means it only appears from a trapped chest
   Keep personalName and description inside double quotes, so apostrophes are
   fine. To use a double quote inside them, write \" instead. */
const MONSTERS = [
  /* ---- SMALL FRY: wander the first few storeys ---- */
  {
    name: 'Belfry Bat',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'bat', storey: 0, level: 1, hp: 6, attack: 4,
    intro: 'flaps at your face.'
  },
  {
    name: 'Cellar Pudding',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'slime', storey: 0, level: 1, hp: 9, attack: 4,
    intro: 'wobbles menacingly.'
  },
  {
    name: 'Sewer Rat',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'rat', storey: 0, level: 1, hp: 7, attack: 4,
    intro: 'eyes your bootlaces hungrily.'
  },
  {
    name: 'Cobweb Spider',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'spider', storey: 0, level: 1, hp: 8, attack: 4, curse: 0.08,
    intro: 'drops in on a very smug thread.'
  },
  {
    name: 'Candle Imp',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'imp', storey: 1, level: 2, hp: 11, attack: 6, curse: 0.10,
    intro: 'would love to set you alight.'
  },
  {
    name: 'Mildew Goblin',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'goblin', storey: 1, level: 2, hp: 12, attack: 6,
    intro: 'demands a toll.'
  },
  {
    name: 'Sulking Skeleton',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'skeleton', storey: 2, level: 3, hp: 16, attack: 8, curse: 0.12,
    intro: 'rattles with resentment.'
  },
  {
    name: 'Gravel Ogre',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'ogre', storey: 3, level: 4, hp: 26, attack: 10,
    intro: 'was having a nap.'
  },
  {
    name: 'Rent Wraith',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'wraith', storey: 4, level: 5, hp: 30, attack: 12, curse: 0.20,
    intro: 'says you owe back-rent.'
  },
  {
    name: 'Coffer Mimic',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'mimic', storey: 0, level: 1, hp: 10, attack: 6, trapOnly: true,
    intro: 'was never a chest at all.'
  },

  /* ---- ACT 1: THE CELLARS (storeys 1-6) ---- */
  {
    name: 'Kobold',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'kobold', storey: 1, headliner: true, hp: 8, attack: 5,
    intro: 'yips and brandishes a very small spear.'
  },
  {
    name: 'Goblin',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'goblinraider', storey: 1, headliner: true, hp: 10, attack: 4,
    intro: 'wants your boots. And your lunch.'
  },
  {
    name: 'Grimlock',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'grimlock', storey: 2, headliner: true, hp: 15, attack: 5,
    intro: 'sniffs you out, eyeless and eager.'
  },
  {
    name: 'Zombie',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'zombie', storey: 2, headliner: true, hp: 20, attack: 4,
    intro: 'shambles toward you, moaning about brains.'
  },
  {
    name: 'Blight',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'blight', storey: 3, headliner: true, hp: 20, attack: 6,
    intro: 'creaks out of the shadows like a hateful shrub.'
  },
  {
    name: 'Rust Monster',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'rustmonster', storey: 3, headliner: true, hp: 15, attack: 7,
    intro: 'twitches its feelers at your belt buckle.'
  },
  {
    name: 'Gnome',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'gnome', storey: 4, headliner: true, hp: 19, attack: 7,
    intro: 'insists this storey is under new management.'
  },
  {
    name: 'Satyr',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'satyr', storey: 4, headliner: true, hp: 19, attack: 7,
    intro: 'pipes a tune you will never forget. Sadly.'
  },
  {
    name: 'Orc',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'orc', storey: 5, headliner: true, hp: 30, attack: 6,
    intro: 'roars something unflattering about your mother.'
  },
  {
    name: 'Hobgoblin',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'hobgoblin', storey: 5, headliner: true, hp: 30, attack: 6,
    intro: 'snaps to attention and charges.'
  },
  {
    name: 'Gnoll',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'gnoll', storey: 6, headliner: true, hp: 35, attack: 7,
    intro: 'cackles like a hyena with a secret.'
  },
  {
    name: 'Cockatrice',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'cockatrice', storey: 6, headliner: true, hp: 26, attack: 8, curse: 0.10,
    intro: 'clucks with petrifying intent.'
  },

  /* ---- ACT 2: THE SERVANTS' QUARTERS (storeys 7-12) ---- */
  {
    name: 'Wererat',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'wererat', storey: 7, headliner: true, hp: 40, attack: 8,
    intro: 'scurries in, half man and all rat.'
  },
  {
    name: 'Ghoul',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'ghoul', storey: 7, headliner: true, hp: 40, attack: 8, curse: 0.08,
    intro: 'licks its lips. You are on the menu.'
  },
  {
    name: 'Harpy',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'harpy', storey: 8, headliner: true, hp: 34, attack: 10,
    intro: 'shrieks a song that is mostly insults.'
  },
  {
    name: 'Will-o\'-Wisp',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'willowisp', storey: 8, headliner: true, hp: 34, attack: 10, curse: 0.10,
    intro: 'bobs closer, glowing smugly.'
  },
  {
    name: 'Bugbear',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'bugbear', storey: 9, headliner: true, hp: 50, attack: 8,
    intro: 'was hiding behind that door the whole time.'
  },
  {
    name: 'Lizardfolk Shaman',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'lizardshaman', storey: 9, headliner: true, hp: 50, attack: 8, curse: 0.10,
    intro: 'hisses a curse and rattles its bones.'
  },
  {
    name: 'Mimic',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'wardrobe', storey: 10, headliner: true, hp: 72, attack: 7,
    intro: 'was only pretending to be furniture.'
  },
  {
    name: 'Gibbering Mouther',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'mouther', storey: 10, headliner: true, hp: 72, attack: 7, curse: 0.10,
    intro: 'babbles from a dozen mouths at once.'
  },
  {
    name: 'Gargoyle',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'gargoyle', storey: 11, headliner: true, hp: 78, attack: 8,
    intro: 'peels itself off the cornice.'
  },
  {
    name: 'Ogre',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'ogrebrute', storey: 11, headliner: true, hp: 78, attack: 8,
    intro: 'wants to know what you are looking at.'
  },
  {
    name: 'Doppelganger',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'doppelganger', storey: 12, headliner: true, hp: 65, attack: 10,
    intro: 'looks exactly like you, only smugger.'
  },
  {
    name: 'Hag',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'hag', storey: 12, headliner: true, hp: 65, attack: 10, curse: 0.15,
    intro: 'cackles and offers you an apple.'
  },

  /* ---- ACT 3: THE CASINO FLOORS (storeys 13-18) ---- */
  {
    name: 'Owlbear',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'owlbear', storey: 13, headliner: true, hp: 91, attack: 8,
    intro: 'hoots and growls at the same time.'
  },
  {
    name: 'Minotaur',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'minotaur', storey: 13, headliner: true, hp: 70, attack: 10,
    intro: 'lowers its horns. This maze is its home.'
  },
  {
    name: 'Mummy',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'mummy', storey: 14, headliner: true, hp: 98, attack: 9, curse: 0.15,
    intro: 'unwinds, furious at being disturbed.'
  },
  {
    name: 'Wight',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'wight', storey: 14, headliner: true, hp: 75, attack: 11, curse: 0.15,
    intro: 'draws a blade, and your warmth with it.'
  },
  {
    name: 'Basilisk',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'basilisk', storey: 15, headliner: true, hp: 80, attack: 12, curse: 0.12,
    intro: 'fixes you with a stony glare.'
  },
  {
    name: 'Hell Hound',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'hellhound', storey: 15, headliner: true, hp: 80, attack: 12,
    intro: 'breathes smoke and growls.'
  },
  {
    name: 'Manticore',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'manticore', storey: 16, headliner: true, hp: 85, attack: 12,
    intro: 'bristles its tail of spikes.'
  },
  {
    name: 'Ettin',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'ettin', storey: 16, headliner: true, hp: 110, attack: 10,
    intro: 'argues with itself about who hits you first.'
  },
  {
    name: 'Banshee',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'banshee', storey: 17, headliner: true, hp: 68, attack: 15, curse: 0.20,
    intro: 'wails a note that curdles your blood.'
  },
  {
    name: 'Ghost',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'ghost', storey: 17, headliner: true, hp: 68, attack: 15, curse: 0.15,
    intro: 'drifts through the wall, deeply annoyed.'
  },
  {
    name: 'Succubus',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'succubus', storey: 18, headliner: true, hp: 71, attack: 16, curse: 0.15,
    intro: 'smiles far too sweetly.'
  },
  {
    name: 'Lamia',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'lamia', storey: 18, headliner: true, hp: 95, attack: 13, curse: 0.12,
    intro: 'beckons you closer. Do not go closer.'
  },

  /* ---- ACT 4: THE GILDED HALLS (storeys 19-24) ---- */
  {
    name: 'Black Pudding',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'blackpudding', storey: 19, headliner: true, hp: 130, attack: 11,
    intro: 'oozes forward, dissolving the carpet.'
  },
  {
    name: 'Shambling Mound',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'shamblingmound', storey: 19, headliner: true, hp: 130, attack: 11,
    intro: 'squelches out of the compost.'
  },
  {
    name: 'Wraith',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'wraithlord', storey: 20, headliner: true, hp: 105, attack: 14, curse: 0.20,
    intro: 'rises from the dark, hungry for life.'
  },
  {
    name: 'Revenant',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'revenant', storey: 20, headliner: true, hp: 105, attack: 14, curse: 0.10,
    intro: 'has come back for revenge. Possibly on you.'
  },
  {
    name: 'Troll',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'troll', storey: 21, headliner: true, hp: 143, attack: 12,
    intro: 'grins with far too many teeth.'
  },
  {
    name: 'Cyclops',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'cyclops', storey: 21, headliner: true, hp: 110, attack: 14,
    intro: 'squints at you with its one eye.'
  },
  {
    name: 'Medusa',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'medusa', storey: 22, headliner: true, hp: 115, attack: 15, curse: 0.15,
    intro: 'hisses from every head at once.'
  },
  {
    name: 'Couatl',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'couatl', storey: 22, headliner: true, hp: 86, attack: 18,
    intro: 'unfurls its feathered wings in judgement.'
  },
  {
    name: 'Chimera',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'chimera', storey: 23, headliner: true, hp: 120, attack: 16,
    intro: 'roars, bleats and hisses all together.'
  },
  {
    name: 'Wyvern',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'wyvern', storey: 23, headliner: true, hp: 90, attack: 19,
    intro: 'swoops down, stinger first.'
  },
  {
    name: 'Drider',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'drider', storey: 24, headliner: true, hp: 125, attack: 16, curse: 0.10,
    intro: 'skitters down from the ceiling.'
  },
  {
    name: 'Cloaker',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'cloaker', storey: 24, headliner: true, hp: 94, attack: 19,
    intro: 'unfolds from the shadows like a cape.'
  },

  /* ---- ACT 5: THE EXECUTIVE SUITES (storeys 25-30) ---- */
  {
    name: 'Hydra',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'hydra', storey: 25, headliner: true, hp: 169, attack: 13,
    intro: 'grows another head just to glare at you.'
  },
  {
    name: 'Dinosaur',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'dinosaur', storey: 25, headliner: true, hp: 169, attack: 13,
    intro: 'thunders in. On storey 25. Somehow.'
  },
  {
    name: 'Golem',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'golem', storey: 26, headliner: true, hp: 176, attack: 14,
    intro: 'grinds to life, following orders.'
  },
  {
    name: 'Genie',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'genie', storey: 26, headliner: true, hp: 135, attack: 17,
    intro: 'refuses to grant you any wishes.'
  },
  {
    name: 'Rakshasa',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'rakshasa', storey: 27, headliner: true, hp: 140, attack: 18, curse: 0.15,
    intro: 'adjusts its cuffs and bares its claws.'
  },
  {
    name: 'Vampire',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'vampire', storey: 27, headliner: true, hp: 140, attack: 18, curse: 0.20,
    intro: 'would like a quick word with your neck.'
  },
  {
    name: 'Green Dragon',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'greendragon', storey: 28, headliner: true, hp: 145, attack: 18, curse: 0.10,
    intro: 'exhales a cloud of poison and contempt.'
  },
  {
    name: 'Purple Worm',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'purpleworm', storey: 28, headliner: true, hp: 188, attack: 14,
    intro: 'bursts through the floor, mouth first.'
  },
  {
    name: 'Dragon Turtle',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'dragonturtle', storey: 29, headliner: true, hp: 195, attack: 15,
    intro: 'snaps its jaws and steams.'
  },
  {
    name: 'Death Knight',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'deathknight', storey: 29, headliner: true, hp: 150, attack: 18, curse: 0.15,
    intro: 'raises a blade that burns with hellfire.'
  },
  {
    name: 'Demilich',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'demilich', storey: 30, headliner: true, hp: 116, attack: 23, curse: 0.25,
    intro: 'floats up, a skull full of grudges.'
  },
  {
    name: 'Demon',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'demon', storey: 30, headliner: true, hp: 155, attack: 19, curse: 0.20,
    intro: 'rises in fire and very bad manners.'
  },

  /* ---- THE PENTHOUSE (storey 31, CONFIG.PENTHOUSE): the final boss ----
     He waits on his throne at the end of the hall (penthouse.js has his
     tricks). Like a headliner in a lair he gets LAIR_HP and LAIR_REWARD. */
  {
    name: 'Lich',
    personalName: "Drumpf the Lich",
    description: "So consumed by his own narcissism that his body shrivelled and bloated, he rules the tower from a golden throne while sycophants applaud his every wheeze.",
    sprite: 'lich', storey: 31, boss: true, hp: 220, attack: 22,
    intro: 'rises from his golden throne. "Tremendous of you to come. Truly tremendous."'
  }
];
