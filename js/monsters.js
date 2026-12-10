/* DRUMPF TOWER — monsters.js
   Every monster in the tower. This file is just the list, so it is the only
   one you need to open to rename them or rewrite their descriptions.
   How they fight is in combat.js; where they appear is Combat.spawn() and
   GameMap.placeLairs().

   HOW FLOORS WORK
     - Each floor has two HEADLINERS (headliner: true, floor: N), shown on
       the map of floor N. The first guards the stairs (beat it to go up);
       the second sits on a hoard. They wake and chase you once they see you
       (lairs.js).
     - WANDERING monsters (the random fights as you walk) come from the five
       floors below you: on floor 21 you meet monsters from floors 16-20.
       So a headliner turns up again as an ordinary wanderer later on.
     - The small fry at the top (floors 0-4) only wander the first few floors.
     - Each monster's picture is in sprites.js, under its sprite name. */

/* ---- EDIT YOUR MONSTERS HERE ----
   name          the type of monster, e.g. 'Sewer Rat': the heading in a fight
   latin         its mock scientific name, shown faintly under the heading
   description   a sentence or two, shown under that
   personalName  the boss only: used in place of his type
   shared        optional: more { latin, description } pairs for a monster that
                 stands for more than one person; one is picked each fight
   sprite        which picture in sprites.js
   floor         its floor (see above)
   headliner     true: it has a lair on its own floor
   level         optional: the floor its hp and attack are meant for (if left
                 out, its floor). It toughens up on higher floors.
   hp, attack    hit points, and the sides of its attack die
   curse         optional: chance that a hit also drains 1 point from an ability
   intro         finishes the line "A Sewer Rat ..." when a fight starts
   trapOnly      optional: true means it only appears from a trapped chest
   Keep latin and description inside double quotes, so apostrophes are
   fine. To use a double quote inside them, write \" instead. */
const MONSTERS = [
  /* ---- SMALL FRY: wander the first few floors ---- */
  {
    name: 'Belfry Bat',
    latin: "Katia zachariana",
    description: "Flaps in with great commotion and is gone before you can raise your torch.",
    sprite: 'bat', floor: 0, level: 1, hp: 6, attack: 4,
    intro: 'flaps at your face.'
  },
  {
    name: 'Cellar Pudding',
    latin: "Reincius priebius",
    description: "Soft, wobbly and easily pushed about. It takes the shape of whoever leaned on it last.",
    sprite: 'slime', floor: 0, level: 1, hp: 12, attack: 5,
    intro: 'wobbles menacingly.'
  },
  {
    name: 'Sewer Rat',
    latin: "Coreyus lewandowskius",
    description: "Scrappy, sharp of tooth and impossible to be rid of. Chase it out one hole and it returns by another.",
    sprite: 'rat', floor: 0, level: 1, hp: 7, attack: 4,
    intro: 'eyes your bootlaces hungrily.'
  },
  {
    name: 'Cobweb Spider',
    latin: "Danius scavinus",
    description: "Tends a vast web day and night, and sends every tremor of its master along each strand.",
    sprite: 'spider', floor: 0, level: 1, hp: 11, attack: 5, curse: 0.08,
    intro: 'drops in on a very smug thread.'
  },
  {
    name: 'Candle Imp',
    latin: "Jeffus sessionus",
    description: "A small, mannerly flame that stays politely lit, however often its master tries to snuff it out.",
    sprite: 'imp', floor: 1, level: 2, hp: 11, attack: 6, curse: 0.10,
    intro: 'would love to set you alight.'
  },
  {
    name: 'Mildew Goblin',
    latin: "Marcus meadowsicus",
    description: "Eager to please whoever is at the door. It promises everyone passage, then collects the toll twice.",
    sprite: 'goblin', floor: 1, level: 2, hp: 12, attack: 6,
    intro: 'demands a toll.'
  },
  {
    name: 'Sulking Skeleton',
    latin: "Williamus barrus",
    description: "An old servant that quit its post but not its grumbling. It rattles on about how things ought to be done.",
    sprite: 'skeleton', floor: 2, level: 3, hp: 16, attack: 8, curse: 0.12,
    intro: 'rattles with resentment.'
  },
  {
    name: 'Rent Wraith',
    latin: "Paula whitecainia",
    description: "A spirit that insists you owe it, and that your fortune will surely turn once you pay.",
    sprite: 'wraith', floor: 4, level: 5, hp: 30, attack: 12, curse: 0.20,
    intro: 'says you owe back-rent.'
  },
  {
    name: 'Coffer Mimic',
    latin: "Alinicus habbacus",
    description: "It looks the part of something valuable and important. Lift the lid and judge for yourself.",
    sprite: 'mimic', floor: 0, level: 1, hp: 10, attack: 6, trapOnly: true,
    intro: 'was never a chest at all.'
  },

  /* ---- ACT 1: THE CELLARS (floors 1-6) ---- */
  {
    name: 'Kobold',
    latin: "Marcus rubius",
    description: "A small, eager spear-carrier that once yapped at the great dragon, and now serves it faithfully.",
    sprite: 'kobold', floor: 1, headliner: true, hp: 8, attack: 5,
    intro: 'yips and brandishes a very small spear.'
  },
  {
    name: 'Goblin',
    latin: "Ericus drumpfiana",
    description: "Guards the family hoard and charges you for standing near it. It wants your boots, and a fee.",
    sprite: 'goblinraider', floor: 1, headliner: true, hp: 10, attack: 4,
    intro: 'wants your boots. And your lunch.'
  },
  {
    name: 'Grimlock',
    latin: "Danius bonginus",
    description: "Blind, restless and certain something is lurking. It hunts by noise, and makes most of the noise itself.",
    sprite: 'grimlock', floor: 2, headliner: true, hp: 15, attack: 5,
    intro: 'sniffs you out, eyeless and eager.'
  },
  {
    name: 'Zombie',
    latin: "Rickius perryus",
    description: "Shambles cheerfully onward, friendly enough, though it has quite forgotten why it came.",
    sprite: 'zombie', floor: 2, headliner: true, hp: 20, attack: 4,
    intro: 'shambles toward you, moaning about brains.'
  },
  {
    name: 'Rust Monster',
    latin: "Russellus voughtus",
    description: "Eats the iron that holds a kingdom together: hinges, gears, locks and all. It considers this housekeeping.",
    sprite: 'rustmonster', floor: 3, headliner: true, hp: 15, attack: 7,
    intro: 'twitches its feelers at your belt buckle.'
  },
  {
    name: 'Gravel Ogre',
    latin: "Tomus homanius",
    description: "Gruff, heavy and hard to move. It growls like a rockslide and throws out whatever wanders into its cave.",
    sprite: 'ogre', floor: 3, level: 4, headliner: true, hp: 26, attack: 10,
    intro: 'was having a nap.'
  },
  {
    name: 'Gnome',
    latin: "Tuckericus carlsonicus",
    description: "A tireless talker with a permanently puzzled brow, who is only asking questions and never waits for answers.",
    sprite: 'gnome', floor: 4, headliner: true, hp: 19, attack: 7,
    intro: 'insists this floor is under new management.'
  },
  {
    name: 'Satyr',
    latin: "Mattus gaetzus",
    description: "A grinning mischief-maker that pipes everyone into a quarrel, then strolls off while the chairs are flying.",
    sprite: 'satyr', floor: 4, headliner: true, hp: 19, attack: 7,
    intro: 'pipes a tune you will never forget. Sadly.'
  },
  {
    name: 'Orc',
    latin: "Anthonius scaramuccius",
    description: "Charges in bellowing words no bard will repeat. Its campaigns are famously short.",
    sprite: 'orc', floor: 5, headliner: true, hp: 30, attack: 6,
    intro: 'roars something unflattering about your mother.'
  },
  {
    name: 'Hobgoblin',
    latin: "Tedlicus cruzilius",
    description: "A drilled debater that once raised its blade against the throne, and now salutes it very smartly.",
    sprite: 'hobgoblin', floor: 5, headliner: true, hp: 30, attack: 6,
    intro: 'snaps to attention and charges.'
  },
  {
    name: 'Cockatrice',
    latin: "Paulus manafortus",
    description: "A strutting creature of splendid plumage. Admire the feathers from a distance and count your coins afterward.",
    sprite: 'cockatrice', floor: 6, headliner: true, hp: 26, attack: 8, curse: 0.10,
    intro: 'clucks with petrifying intent.'
  },

  /* ---- ACT 2: THE SERVANTS' QUARTERS (floors 6-12) ---- */
  {
    name: 'Wererat',
    latin: "Ronnacus mcdanielicus",
    description: "Changes its shape, and even its name, to please its master. The cellar door is shut on it all the same.",
    sprite: 'wererat', floor: 6, headliner: true, hp: 40, attack: 8,
    intro: 'scurries in, half man and all rat.'
  },
  {
    name: 'Ghoul',
    latin: "Rudius giulianicus",
    description: "Once the toast of the city, now it lurks among old bones, gnawing on past glories and passersby.",
    sprite: 'ghoul', floor: 7, headliner: true, hp: 40, attack: 8, curse: 0.08,
    intro: 'licks its lips. You are on the menu.'
  },
  {
    name: 'Harpy',
    latin: "Karolina leavitticus",
    description: "Swoops in shrieking and answers every question with an attack on whoever asked it.",
    shared: [{ latin: "Kayleigha mcenanius",
      description: "Preens its feathers and sweetly sings that every note is true, while sharpening its talons on doubters." }],
    sprite: 'harpy', floor: 7, headliner: true, hp: 34, attack: 10,
    intro: 'shrieks a song that is mostly insults.'
  },
  {
    name: 'Will-o\'-Wisp',
    latin: "Vivekus ramaswamius",
    description: "A dazzling, quick-talking light that darts every way at once. Follow it and you get nowhere very fast.",
    sprite: 'willowisp', floor: 8, headliner: true, hp: 34, attack: 10, curse: 0.10,
    intro: 'bobs closer, glowing smugly.'
  },
  {
    name: 'Bugbear',
    latin: "Markwaynia mullinius",
    description: "A burly brawler that takes any hard question as an invitation to settle matters outside.",
    sprite: 'bugbear', floor: 8, headliner: true, hp: 50, attack: 8,
    intro: 'was hiding behind that door the whole time.'
  },
  {
    name: 'Lizardfolk Shaman',
    latin: "Jacobia chanselicus",
    description: "Painted, horned and howling prophecies only it understands. It insists the spirits have chosen it.",
    sprite: 'lizardshaman', floor: 9, headliner: true, hp: 50, attack: 8, curse: 0.10,
    intro: 'hisses a curse and rattles its bones.'
  },
  {
    name: 'Mimic',
    latin: "Mikeus johnsonius",
    description: "Sits mild and quiet as a chapel pew, and swears it has not heard a thing. Lean on it and find out.",
    sprite: 'wardrobe', floor: 9, headliner: true, hp: 72, attack: 7,
    intro: 'was only pretending to be furniture.'
  },
  {
    name: 'Gibbering Mouther',
    latin: "Peterus navarrocus",
    description: "Many mouths, one theory. Each mouth cites another as proof, and all of them are very sure.",
    sprite: 'mouther', floor: 10, headliner: true, hp: 72, attack: 7, curse: 0.10,
    intro: 'babbles from a dozen mouths at once.'
  },
  {
    name: 'Gargoyle',
    latin: "Chrisus christius",
    description: "Perches on high and heckles everyone below, old friends included. It enjoys the view too much to leave.",
    shared: [{ latin: "Saracus sandericus",
      description: "A stern stone sentry that glowers down from its ledge, unmoved by any question you shout up at it." }],
    sprite: 'gargoyle', floor: 10, headliner: true, hp: 78, attack: 8,
    intro: 'peels itself off the cornice.'
  },
  {
    name: 'Ogre',
    latin: "Peticus hegsethicus",
    description: "Brutish, loud and fond of the biggest club. An ogre charges first and thinks later, if later ever comes.",
    sprite: 'ogrebrute', floor: 11, headliner: true, hp: 78, attack: 8,
    intro: 'wants to know what you are looking at.'
  },
  {
    name: 'Doppelganger',
    latin: "Omarosicus manigaulticus",
    description: "A shapeshifter that plays your devoted friend to your face, and remembers every word for later.",
    sprite: 'doppelganger', floor: 11, headliner: true, hp: 65, attack: 10,
    intro: 'looks exactly like you, only smugger.'
  },
  {
    name: 'Hag',
    latin: "Mehmetius ozicus",
    description: "A kindly healer with a basket of apples and miracle roots. Results are not guaranteed, or likely.",
    sprite: 'hag', floor: 12, headliner: true, hp: 65, attack: 10, curse: 0.15,
    intro: 'cackles and offers you an apple.'
  },

  /* ---- ACT 3: THE CASINO FLOORS (floors 12-18) ---- */
  {
    name: 'Owlbear',
    latin: "Betsya devosia",
    description: "Half owl, half bear and wholly certain. It fiercely guards its own den and shuns the village school.",
    sprite: 'owlbear', floor: 12, headliner: true, hp: 91, attack: 8,
    intro: 'hoots and growls at the same time.'
  },
  {
    name: 'Minotaur',
    latin: "Lindacus mcmahonicus",
    description: "Raised for the arena, it loves a staged grudge. Now it prowls a maze it seems determined to knock down.",
    sprite: 'minotaur', floor: 13, headliner: true, hp: 70, attack: 10,
    intro: 'lowers its horns. This maze is its home.'
  },
  {
    name: 'Mummy',
    latin: "Benicus carsonius",
    description: "Roused from long slumber, it moves slowly, speaks softly, and seems not entirely convinced that its nap is over.",
    sprite: 'mummy', floor: 13, headliner: true, hp: 98, attack: 9, curse: 0.15,
    intro: 'unwinds, furious at being disturbed.'
  },
  {
    name: 'Wight',
    latin: "Hopeia hicksia",
    description: "Pale, quiet and ever composed. It stays close to the throne and says as little as it possibly can.",
    sprite: 'wight', floor: 14, headliner: true, hp: 75, attack: 11, curse: 0.15,
    intro: 'draws a blade, and your warmth with it.'
  },
  {
    name: 'Basilisk',
    latin: "Stevenus mnuchinus",
    description: "It fixes you with a flat, unblinking stare. Whatever it is thinking, its face will never tell.",
    sprite: 'basilisk', floor: 14, headliner: true, hp: 80, attack: 12, curse: 0.12,
    intro: 'fixes you with a stony glare.'
  },
  {
    name: 'Hell Hound',
    latin: "Kashius patelius",
    description: "Once it has your scent it never forgets it, and it has been collecting scents for a very long time.",
    sprite: 'hellhound', floor: 15, headliner: true, hp: 80, attack: 12,
    intro: 'breathes smoke and growls.'
  },
  {
    name: 'Manticore',
    latin: "Scottus bessentius",
    description: "A calm, courteous face on a lion's body. Do not let the manners distract you from the tail.",
    sprite: 'manticore', floor: 15, headliner: true, hp: 85, attack: 12,
    intro: 'bristles its tail of spikes.'
  },
  {
    name: 'Ettin',
    latin: "Nikkia haleyus",
    description: "Two heads, two opinions, one body. By the time they agree, the battle has moved elsewhere.",
    sprite: 'ettin', floor: 16, headliner: true, hp: 110, attack: 10,
    intro: 'argues with itself about who hits you first.'
  },
  {
    name: 'Banshee',
    latin: "Laranicus drumpfiana",
    description: "Her song carries through every hall, whether or not anyone requested it. Cover your ears.",
    sprite: 'banshee', floor: 16, headliner: true, hp: 68, attack: 15, curse: 0.20,
    intro: 'wails a note that curdles your blood.'
  },
  {
    name: 'Ghost',
    latin: "Susia wilesia",
    description: "Drifts silently through every closed door in the keep. You rarely see it, but it has moved all the furniture.",
    sprite: 'ghost', floor: 17, headliner: true, hp: 68, attack: 15, curse: 0.15,
    intro: 'drifts through the wall, deeply annoyed.'
  },
  {
    name: 'Succubus',
    latin: "Megynicus kelliacus",
    description: "A silver-tongued charmer that can flatter or flay in the same breath, and may do both before you finish.",
    sprite: 'succubus', floor: 17, headliner: true, hp: 71, attack: 16, curse: 0.15,
    intro: 'smiles far too sweetly.'
  },
  {
    name: 'Lamia',
    latin: "Melamia drumpfiana",
    description: "Elegant, cool and half hidden in shadow. It beckons no one, and seems faintly bored that you came.",
    sprite: 'lamia', floor: 18, headliner: true, hp: 95, attack: 13, curse: 0.12,
    intro: 'beckons you closer. Do not go closer.'
  },

  /* ---- ACT 4: THE GILDED HALLS (floors 18-23) ---- */
  {
    name: 'Black Pudding',
    latin: "Mikeus huckabeeus",
    description: "A slow, genial ooze with a sermon for every occasion. It folds you in warmly and will not let go.",
    sprite: 'blackpudding', floor: 18, headliner: true, hp: 130, attack: 11,
    intro: 'oozes forward, dissolving the carpet.'
  },
  {
    name: 'Shambling Mound',
    latin: "Mitchicus mcconnellicus",
    description: "Ancient, slow and patient beyond measure. It buries what it dislikes and simply waits for you to give up.",
    sprite: 'shamblingmound', floor: 19, headliner: true, hp: 130, attack: 11,
    intro: 'squelches out of the compost.'
  },
  {
    name: 'Wraith',
    latin: "Stevus bannonicus",
    description: "It prefers the dark and says so. Whatever light and order it touches, it hopes to unmake.",
    sprite: 'wraithlord', floor: 19, headliner: true, hp: 105, attack: 14, curse: 0.20,
    intro: 'rises from the dark, hungry for life.'
  },
  {
    name: 'Revenant',
    latin: "Emilius boveus",
    description: "It remembers every slight and has a very long list of calls to pay. Neither rest nor reason will turn it back.",
    sprite: 'revenant', floor: 20, headliner: true, hp: 105, attack: 14, curse: 0.10,
    intro: 'has come back for revenge. Possibly on you.'
  },
  {
    name: 'Troll',
    latin: "Stevenus cheungius",
    description: "A mean-spirited brute that insults you as you strike it, and grows back with a nastier remark.",
    sprite: 'troll', floor: 20, headliner: true, hp: 143, attack: 12,
    intro: 'grins with far too many teeth.'
  },
  {
    name: 'Cyclops',
    latin: "Mikeus pompeicus",
    description: "One great eye, forever peering into other creatures' caves. It is less keen on being looked at.",
    sprite: 'cyclops', floor: 21, headliner: true, hp: 110, attack: 14,
    intro: 'squints at you with its one eye.'
  },
  {
    name: 'Medusa',
    latin: "Kristia noemia",
    description: "Vain and severe. Meet its gaze too long and you will join the statues in its collection.",
    sprite: 'medusa', floor: 21, headliner: true, hp: 115, attack: 15, curse: 0.15,
    intro: 'hisses from every head at once.'
  },
  {
    name: 'Couatl',
    latin: "Ivanicus drumpfiana",
    description: "A graceful, gleaming creature of fine intentions that flew off before anyone learned what they were.",
    sprite: 'couatl', floor: 22, headliner: true, hp: 86, attack: 18,
    intro: 'unfurls its feathered wings in judgement.'
  },
  {
    name: 'Chimera',
    latin: "Howardia lutnickia",
    description: "Lion, goat and serpent sharing one body. Each head makes a confident promise, and no two promises match.",
    sprite: 'chimera', floor: 22, headliner: true, hp: 120, attack: 16,
    intro: 'roars, bleats and hisses all together.'
  },
  {
    name: 'Drider',
    latin: "Tulsia gabbardia",
    description: "Born to one house and remade to serve another. It is never quite clear which half is speaking.",
    sprite: 'drider', floor: 23, headliner: true, hp: 125, attack: 16, curse: 0.10,
    intro: 'skitters down from the ceiling.'
  },
  {
    name: 'Cloaker',
    latin: "Jaredus kushnerius",
    description: "Hangs so quietly among the furnishings that you forget it is there, until you find it wrapped around everything.",
    sprite: 'cloaker', floor: 23, headliner: true, hp: 94, attack: 19,
    intro: 'unfolds from the shadows like a cape.'
  },

  /* ---- ACT 5: THE EXECUTIVE SUITES (floors 24-29) ---- */
  {
    name: 'Hydra',
    latin: "Kellyannicus conwayica",
    description: "Sever one head and two more sprout, each insisting the other heads were never there.",
    sprite: 'hydra', floor: 24, headliner: true, hp: 169, attack: 13,
    intro: 'grows another head just to glare at you.'
  },
  {
    name: 'Dinosaur',
    latin: "Rexus tillersonus",
    description: "A mighty relic from a deep and oily age, bewildered to find itself in a throne room.",
    sprite: 'dinosaur', floor: 24, headliner: true, hp: 169, attack: 13,
    intro: 'thunders in. On floor 24. Somehow.'
  },
  {
    name: 'Golem',
    latin: "Toddius blanchius",
    description: "A tireless servant built to obey. It guards its master and carries out each command without asking why.",
    sprite: 'golem', floor: 25, headliner: true, hp: 176, attack: 14,
    intro: 'grinds to life, following orders.'
  },
  {
    name: 'Genie',
    latin: "Pamelus bondicus",
    description: "Promises your heart's desire with a flourish. Read the fine print: the wish is always still on its way.",
    sprite: 'genie', floor: 25, headliner: true, hp: 135, attack: 17,
    intro: 'refuses to grant you any wishes.'
  },
  {
    name: 'Rakshasa',
    latin: "Rogerus stoneus",
    description: "A dandy of a fiend, immaculately tailored. Every courtesy is a trick, and every trick is enjoyed.",
    sprite: 'rakshasa', floor: 26, headliner: true, hp: 140, attack: 18, curse: 0.15,
    intro: 'adjusts its cuffs and bares its claws.'
  },
  {
    name: 'Vampire',
    latin: "Stephenus millericus",
    description: "Cold, patient and without pity. It casts no reflection, and spares mortals nary a second thought.",
    sprite: 'vampire', floor: 26, headliner: true, hp: 140, attack: 18, curse: 0.20,
    intro: 'would like a quick word with your neck.'
  },
  {
    name: 'Green Dragon',
    latin: "Jeaninia pirroica",
    description: "A dragon that never speaks when it can roar. Its scorn hangs in the air long after it has left.",
    sprite: 'greendragon', floor: 27, headliner: true, hp: 145, attack: 18, curse: 0.10,
    intro: 'exhales a cloud of poison and contempt.'
  },
  {
    name: 'Purple Worm',
    latin: "Elonius muskus",
    description: "Tunnels wherever it pleases and swallows things whole, without first asking what they were for.",
    sprite: 'purpleworm', floor: 27, headliner: true, hp: 188, attack: 14,
    intro: 'bursts through the floor, mouth first.'
  },
  {
    name: 'Dragon Turtle',
    latin: "Sidnia powellica",
    description: "An armored sea-beast sure of dark plots in the depths. It vents great clouds of steam, proof or none.",
    sprite: 'dragonturtle', floor: 28, headliner: true, hp: 195, attack: 15,
    intro: 'snaps its jaws and steams.'
  },
  {
    name: 'Death Knight',
    latin: "Seanicus spicericus",
    description: "A fallen knight sworn to defend its master’s every boast, charging furiously at all who doubt them.",
    sprite: 'deathknight', floor: 28, headliner: true, hp: 150, attack: 18, curse: 0.15,
    intro: 'raises a blade that burns with hellfire.'
  },
  {
    name: 'Demilich',
    latin: "Donaldus juniorus drumpfiana",
    description: "A lesser skull convinced that greatness runs in the family. It collects trophies and grudges alike.",
    sprite: 'demilich', floor: 29, headliner: true, hp: 116, attack: 23, curse: 0.25,
    intro: 'floats up, a skull full of grudges.'
  },
  {
    name: 'Demon',
    latin: "Jaydeus vancius",
    description: "It once cursed the throne, now stands at its right hand, and cannot stop glancing at the seat.",
    sprite: 'demon', floor: 29, headliner: true, hp: 155, attack: 19, curse: 0.20,
    intro: 'rises in fire and very bad manners.'
  },

  /* ---- THE PENTHOUSE (floor 30, CONFIG.PENTHOUSE): the final boss ----
     He waits on his throne at the end of the hall (penthouse.js has his
     tricks). Like a headliner in a lair he gets LAIR_HP and LAIR_REWARD. */
  {
    name: 'Lich',
    personalName: "Drumpf the Lich",
    latin: "Donaldicus drumpfiana",
    description: "So consumed by his own narcissism that his body shrivelled and bloated, he rules the tower from a golden throne while sycophants applaud his every wheeze.",
    sprite: 'lich', floor: 30, boss: true, hp: 220, attack: 22,
    intro: 'rises from his golden throne. "Tremendous of you to come. Truly tremendous."'
  }
];
