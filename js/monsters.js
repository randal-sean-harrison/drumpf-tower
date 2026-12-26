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
                 (all of them are scaled by CURSE_RATE in state.js)
   intro         finishes the line "A Sewer Rat ..." when a fight starts
   tell          the warning before its big attack: finishes "The Sewer Rat ..."
   blow          the big attack itself: finishes "The Sewer Rat ..." (no full stop)
   weak          its weakness: 'fire', 'steel', 'wits' or 'patience' (see combat.js)
   hint          a clue to that weakness (whispered by the scullion: see prisoners.js)
   trapOnly      optional: true means it only appears from a trapped chest
   Keep latin and description inside double quotes, so apostrophes are
   fine. To use a double quote inside them, write \" instead. */
const MONSTERS = [
  /* ---- SMALL FRY: wander the first few floors ---- */
  {
    name: 'Belfry Bat',
    latin: "Katicus zacharianicus",
    description: "Flaps in with great commotion and is gone before you can raise your torch.",
    sprite: 'bat', floor: 0, level: 1, hp: 6, attack: 4,
    intro: 'flaps at your face.',
    tell: "flutters up to the rafters for a running start...",
    blow: "dives straight into your face",
    weak: 'steel', hint: "One solid swat usually settles it."
  },
  {
    name: 'Cellar Pudding',
    latin: "Reincius priebius",
    description: "Soft, wobbly and easily pushed about. It takes the shape of whoever leaned on it last.",
    sprite: 'slime', floor: 0, level: 1, hp: 12, attack: 5,
    intro: 'wobbles menacingly.',
    tell: "leans back, gathering every wobble it has...",
    blow: "flops onto you with its full weight",
    weak: 'fire', hint: "It dries out badly near an open flame."
  },
  {
    name: 'Sewer Rat',
    latin: "Coreyus lewandowskius",
    description: "Scrappy, sharp of tooth and impossible to be rid of. Chase it out one hole and it returns by another.",
    sprite: 'rat', floor: 0, level: 1, hp: 7, attack: 4,
    intro: 'eyes your bootlaces hungrily.',
    tell: "backs up, tail twitching, for a flying shove...",
    blow: "barges straight through your knees",
    weak: 'wits', hint: "Show it two exits and it cannot pick one."
  },
  {
    name: 'Cobweb Spider',
    latin: "Danicus scavinicus",
    description: "Tends a vast web day and night, and sends every tremor of its master along each strand.",
    sprite: 'spider', floor: 0, level: 1, hp: 11, attack: 5, curse: 0.08,
    intro: 'drops in on a very smug thread.',
    tell: "starts plucking furiously at its web with all eight legs...",
    blow: "flings the whole lot at you at once",
    weak: 'fire', hint: "Its web is as dry as old parchment."
  },
  {
    name: 'Candle Imp',
    latin: "Jefficus sessionicus",
    description: "A small, mannerly flame that stays politely lit, however often its master tries to snuff it out.",
    sprite: 'imp', floor: 1, level: 2, hp: 11, attack: 6, curse: 0.10,
    intro: 'would love to set you alight.',
    tell: "puffs itself up until its flame turns blue...",
    blow: "spits a faceful of hot wax",
    weak: 'patience', hint: "Let it huff and puff: it always burns low afterward."
  },
  {
    name: 'Mildew Goblin',
    latin: "Marcus meadowsicus",
    description: "Eager to please whoever is at the door. It promises everyone passage, then collects the toll twice.",
    sprite: 'goblin', floor: 1, level: 2, hp: 12, attack: 6,
    intro: 'demands a toll.',
    tell: "promises you safe passage and hides something behind its back...",
    blow: "collects the toll with a very large club",
    weak: 'wits', hint: "Ask which promise it meant and watch it squirm."
  },
  {
    name: 'Sulking Skeleton',
    latin: "Williamus barrus",
    description: "An old servant that quit its post but not its grumbling. It rattles on about how things ought to be done.",
    sprite: 'skeleton', floor: 2, level: 3, hp: 16, attack: 8, curse: 0.12,
    intro: 'rattles with resentment.',
    tell: "clears its throat to summarize a very long scroll...",
    blow: "summarizes it, misleadingly, with a thighbone",
    weak: 'steel', hint: "Old bones, brittle joints."
  },
  {
    name: 'Rent Wraith',
    latin: "Paula whitecainia",
    description: "A spirit that insists you owe it, and that your fortune will surely turn once you pay.",
    sprite: 'wraith', floor: 4, level: 5, hp: 30, attack: 12, curse: 0.20,
    intro: 'says you owe back-rent.',
    tell: "unrolls an invoice that reaches the floor...",
    blow: "collects, with interest",
    weak: 'wits', hint: "Nobody has ever asked it to explain the bill."
  },
  {
    name: 'Coffer Mimic',
    latin: "Alinicus habbacus",
    description: "It looks the part of something valuable and important. Lift the lid and judge for yourself.",
    sprite: 'mimic', floor: 0, level: 1, hp: 10, attack: 6, trapOnly: true,
    intro: 'was never a chest at all.',
    tell: "creaks its lid open wider, and wider still...",
    blow: "slams shut on you",
    weak: 'patience', hint: "After a big bite, its lid hangs open."
  },

  /* ---- ACT 1: THE CELLARS (floors 1-6) ---- */
  {
    name: 'Kobold',
    latin: "Marconius rubicus",
    description: "A small, eager spear-carrier that once yapped at the great dragon, and now serves it faithfully.",
    sprite: 'kobold', floor: 1, headliner: true, hp: 8, attack: 5,
    intro: 'yips and brandishes a very small spear.',
    tell: "scoots back for a run-up in boots several sizes too big...",
    blow: "arrives spear first",
    weak: 'steel', hint: "It is mostly spear. There is not much kobold behind it."
  },
  {
    name: 'Goblin',
    latin: "Ericus drumpfuccius",
    description: "Second in line to the family hoard, though nobody has told it there is a line. It guards the gold proudly, loudly, and facing the wrong way (toward the gold).",
    sprite: 'goblinraider', floor: 1, headliner: true, hp: 10, attack: 4,
    intro: 'wants your boots. And your lunch.',
    tell: "sneaks around behind you, stepping on every squeaky board...",
    blow: "yells \"Surprise!\" and hits you with the family ledger",
    weak: 'wits', hint: "Ask it to count the gold and it will lose track of you."
  },
  {
    name: 'Grimlock',
    latin: "Danius bonginus",
    description: "Blind, restless and certain something is lurking. It hunts by noise, and makes most of the noise itself.",
    sprite: 'grimlock', floor: 2, headliner: true, hp: 15, attack: 5,
    intro: 'sniffs you out, eyeless and eager.',
    tell: "hushes everyone, certain it has heard a conspiracy...",
    blow: "tackles the noise, which turns out to be you",
    weak: 'wits', hint: "Give it a strange enough sound and it will investigate for hours."
  },
  {
    name: 'Zombie',
    latin: "Rickius perryus",
    description: "Shambles cheerfully onward, friendly enough, though it has quite forgotten why it came.",
    sprite: 'zombie', floor: 2, headliner: true, hp: 20, attack: 4,
    intro: 'shambles toward you, moaning about brains.',
    tell: "has a plan with three steps, and has remembered two...",
    blow: "says \"Oops\" and falls on top of you",
    weak: 'fire', hint: "Dry, shuffling and terribly flammable."
  },
  {
    name: 'Rust Monster',
    latin: "Russellus voughtus",
    description: "Eats the iron that holds a kingdom together: hinges, gears, locks and all. It considers this housekeeping.",
    sprite: 'rustmonster', floor: 3, headliner: true, hp: 15, attack: 7,
    intro: 'twitches its feelers at your belt buckle.',
    tell: "rubs its feelers together over a very long list of cuts...",
    blow: "cuts your armor nearly in half, by order of nobody in particular",
    weak: 'fire', hint: "It eats iron. It does not eat embers."
  },
  {
    name: 'Gravel Ogre',
    latin: "Tomus homanius",
    description: "Gruff, heavy and hard to move. It growls like a rockslide and throws out whatever wanders into its cave.",
    sprite: 'ogre', floor: 3, level: 4, headliner: true, hp: 26, attack: 10,
    intro: 'was having a nap.',
    tell: "lowers its head and rumbles like a landslide...",
    blow: "comes down on you like one",
    weak: 'patience', hint: "Once a landslide has slid, it takes a while to climb back up."
  },
  {
    name: 'Gnome',
    latin: "Tuckericus carlsonicus",
    description: "A tireless talker with a permanently puzzled brow, who is only asking questions and never waits for answers.",
    sprite: 'gnome', floor: 4, headliner: true, hp: 19, attack: 7,
    intro: 'insists this floor is under new management.',
    tell: "furrows its brow and says it is just asking questions...",
    blow: "answers one of them with a mallet",
    weak: 'wits', hint: "Nobody has ever asked it a question back."
  },
  {
    name: 'Satyr',
    latin: "Mattus gaetzus",
    description: "A grinning mischief-maker that pipes everyone into a quarrel, then strolls off while the chairs are flying.",
    sprite: 'satyr', floor: 4, headliner: true, hp: 19, attack: 7,
    intro: 'pipes a tune you will never forget. Sadly.',
    tell: "blows one long rising note and picks up a chair...",
    blow: "lets the chair do the talking",
    weak: 'patience', hint: "It never thinks about what comes after."
  },
  {
    name: 'Orc',
    latin: "Anthonius scaramuccius",
    description: "Charges in bellowing words no bard will repeat. Its campaigns are famously short.",
    sprite: 'orc', floor: 5, headliner: true, hp: 30, attack: 6,
    intro: 'roars something unflattering about your mother.',
    tell: "counts how many days it has left at court, and sees red...",
    blow: "spends all eleven of them on you at once",
    weak: 'patience', hint: "Its rages are over almost before they begin."
  },
  {
    name: 'Hobgoblin',
    latin: "Tedlicus cruzilius",
    description: "A drilled debater that once raised its blade against the throne, and now salutes it very smartly.",
    sprite: 'hobgoblin', floor: 5, headliner: true, hp: 30, attack: 6,
    intro: 'snaps to attention and charges.',
    tell: "begins a very, very long speech...",
    blow: "reaches the end of it, and throws the lectern",
    weak: 'wits', hint: "Drilled for debate, helpless at riddles."
  },
  {
    name: 'Cockatrice',
    latin: "Paulus manafortus",
    description: "A strutting creature of splendid plumage. Admire the feathers from a distance and count your coins afterward.",
    sprite: 'cockatrice', floor: 6, headliner: true, hp: 26, attack: 8, curse: 0.10,
    intro: 'clucks with petrifying intent.',
    tell: "fluffs up every feather of its ostrich-leather finest...",
    blow: "hits you with the entire wardrobe",
    weak: 'fire', hint: "Splendid plumage. Extremely singeable."
  },

  /* ---- ACT 2: THE SERVANTS' QUARTERS (floors 6-12) ---- */
  {
    name: 'Wererat',
    latin: "Ronnacus mcdanielicus",
    description: "Changes its shape, and even its name, to please its master. The cellar door is shut on it all the same.",
    sprite: 'wererat', floor: 6, headliner: true, hp: 40, attack: 8,
    intro: 'scurries in, half man and all rat.',
    tell: "sniffs the air to learn which shape its master wants today...",
    blow: "settles on the one with the biggest teeth",
    weak: 'steel', hint: "Halfway through a change, it has no guard at all."
  },
  {
    name: 'Ghoul',
    latin: "Rudius giulianicus",
    description: "Once the toast of the city, now it lurks among old bones, gnawing on past glories and passersby.",
    sprite: 'ghoul', floor: 7, headliner: true, hp: 40, attack: 8, curse: 0.08,
    intro: 'licks its lips. You are on the menu.',
    tell: "begins to drip something dark, and summons the heralds for an announcement...",
    blow: "makes it in entirely the wrong place: on top of you",
    weak: 'fire', hint: "It melts a little near a hot flame."
  },
  {
    name: 'Harpy',
    latin: "Karolina leavitticus",
    description: "Swoops in shrieking and answers every question with an attack on whoever asked it.",
    shared: [{ latin: "Kayleigha mcenanius",
      description: "Preens its feathers and sweetly sings that every note is true, while sharpening its talons on doubters." }],
    sprite: 'harpy', floor: 7, headliner: true, hp: 34, attack: 10,
    intro: 'shrieks a song that is mostly insults.',
    tell: "unrolls a proclamation and draws a very deep breath...",
    blow: "shrieks that yours was a stupid question",
    weak: 'steel', hint: "Its armor is all noise. A plain blow goes right through."
  },
  {
    name: 'Will-o\'-Wisp',
    latin: "Vivekus ramaswamius",
    description: "A dazzling, quick-talking light that darts every way at once. Follow it and you get nowhere very fast.",
    sprite: 'willowisp', floor: 8, headliner: true, hp: 34, attack: 10, curse: 0.10,
    intro: 'bobs closer, glowing smugly.',
    tell: "talks faster and faster until it is one solid streak of light...",
    blow: "finishes with a rap, directly on your skull",
    weak: 'patience', hint: "It burns so fast that it always flickers out for a moment."
  },
  {
    name: 'Bugbear',
    latin: "Markwaynia mullinius",
    description: "A burly brawler that takes any hard question as an invitation to settle matters outside.",
    sprite: 'bugbear', floor: 8, headliner: true, hp: 50, attack: 8,
    intro: 'was hiding behind that door the whole time.',
    tell: "stands, rolls up its sleeves and says you can finish this right here...",
    blow: "finishes this right here",
    weak: 'patience', hint: "It throws everything it has into the first swing."
  },
  {
    name: 'Lizardfolk Shaman',
    latin: "Jacobia chanselicus",
    description: "Painted, horned and howling prophecies only it understands. It insists the spirits have chosen it.",
    sprite: 'lizardshaman', floor: 9, headliner: true, hp: 50, attack: 8, curse: 0.10,
    intro: 'hisses a curse and rattles its bones.',
    tell: "adjusts its horns and bangs its spear on the floor...",
    blow: "howls, and brings the banner pole down on you",
    weak: 'wits', hint: "Its prophecies fall apart if you ask what happens next."
  },
  {
    name: 'Mimic',
    latin: "Mikeus johnsonius",
    description: "Sits mild and quiet as a chapel pew, and swears it has not heard a thing. Lean on it and find out.",
    sprite: 'wardrobe', floor: 9, headliner: true, hp: 72, attack: 7,
    intro: 'was only pretending to be furniture.',
    tell: "sits very still and says it has not read the decree...",
    blow: "snaps shut on you like a hymnbook",
    weak: 'fire', hint: "Old, dry and very well polished wood."
  },
  {
    name: 'Gibbering Mouther',
    latin: "Peterus navarrocus",
    description: "Many mouths, one theory. Each mouth cites another as proof, and all of them are very sure.",
    sprite: 'mouther', floor: 10, headliner: true, hp: 72, attack: 7, curse: 0.10,
    intro: 'babbles from a dozen mouths at once.',
    tell: "has every mouth quote the mouth beside it...",
    blow: "slaps a tariff on your entire body",
    weak: 'wits', hint: "Offer it a new fact and the mouths start arguing."
  },
  {
    name: 'Gargoyle',
    latin: "Chrisus christius",
    description: "Perches on high and heckles everyone below, old friends included. It enjoys the view too much to leave.",
    shared: [{ latin: "Saracus sandericus",
      description: "A stern stone sentry that glowers down from its ledge, unmoved by any question you shout up at it." }],
    sprite: 'gargoyle', floor: 10, headliner: true, hp: 78, attack: 8,
    intro: 'peels itself off the cornice.',
    tell: "settles its great stone weight at the very edge of the ledge...",
    blow: "closes the bridge, with you on it",
    weak: 'steel', hint: "Old stone, and full of cracks."
  },
  {
    name: 'Ogre',
    latin: "Peticus hegsethicus",
    description: "Brutish, loud and fond of the biggest club. An ogre charges first and thinks later, if later ever comes.",
    sprite: 'ogrebrute', floor: 11, headliner: true, hp: 78, attack: 8,
    intro: 'wants to know what you are looking at.',
    tell: "announces its battle plan to the whole room, including you...",
    blow: "does exactly what it said it would",
    weak: 'patience', hint: "After a big swing it always stops to admire itself."
  },
  {
    name: 'Doppelganger',
    latin: "Omarosicus manigaulticus",
    description: "A shapeshifter that plays your devoted friend to your face, and remembers every word for later.",
    sprite: 'doppelganger', floor: 11, headliner: true, hp: 65, attack: 10,
    intro: 'looks exactly like you, only smugger.',
    tell: "uncorks a little jar of captured whispers and smiles...",
    blow: "gives you back your own best blow",
    weak: 'wits', hint: "Describe something impossible and it will try to become it."
  },
  {
    name: 'Hag',
    latin: "Mehmetius ozicus",
    description: "A kindly healer with a basket of apples and miracle roots. Results are not guaranteed, or likely.",
    sprite: 'hag', floor: 12, headliner: true, hp: 65, attack: 10, curse: 0.15,
    intro: 'cackles and offers you an apple.',
    tell: "stirs something that cures everything and smokes...",
    blow: "gives you the full dose",
    weak: 'fire', hint: "Everything in its basket is labeled KEEP AWAY FROM FLAME."
  },

  /* ---- ACT 3: THE CASINO FLOORS (floors 12-18) ---- */
  {
    name: 'Owlbear',
    latin: "Betsya devosia",
    description: "Half owl, half bear and wholly certain. It fiercely guards its own den and shuns the village school.",
    sprite: 'owlbear', floor: 12, headliner: true, hp: 91, attack: 8,
    intro: 'hoots and growls at the same time.',
    tell: "rears up and warns you about grizzlies...",
    blow: "turns out to be the grizzly",
    weak: 'steel', hint: "It is mostly fluff. Swing hard."
  },
  {
    name: 'Minotaur',
    latin: "Lindacus mcmahonicus",
    description: "Raised for the arena, it loves a staged grudge. Now it prowls a maze it seems determined to knock down.",
    sprite: 'minotaur', floor: 13, headliner: true, hp: 70, attack: 10,
    intro: 'lowers its horns. This maze is its home.',
    tell: "climbs a toppled pillar and plays to the crowd...",
    blow: "drops off the top of it, elbow first",
    weak: 'patience', hint: "After a showy leap, it lies there for a while."
  },
  {
    name: 'Mummy',
    latin: "Benicus carsonius",
    description: "Roused from long slumber, it moves slowly, speaks softly, and seems not entirely convinced that its nap is over.",
    sprite: 'mummy', floor: 13, headliner: true, hp: 98, attack: 9, curse: 0.15,
    intro: 'unwinds, furious at being disturbed.',
    tell: "closes its eyes and slowly, slowly raises one arm...",
    blow: "lets it fall on you, still half asleep",
    weak: 'fire', hint: "Several centuries of very dry linen."
  },
  {
    name: 'Wight',
    latin: "Hopeia hicksia",
    description: "Pale, quiet and ever composed. It stays close to the throne and says as little as it possibly can.",
    sprite: 'wight', floor: 14, headliner: true, hp: 75, attack: 11, curse: 0.15,
    intro: 'draws a blade, and your warmth with it.',
    tell: "goes perfectly quiet, which is somehow worse...",
    blow: "presses you flat, like a pair of trousers",
    weak: 'steel', hint: "It has endless composure and very little armor."
  },
  {
    name: 'Basilisk',
    latin: "Stevenus mnuchinus",
    description: "It fixes you with a flat, unblinking stare. Whatever it is thinking, its face will never tell.",
    sprite: 'basilisk', floor: 14, headliner: true, hp: 80, attack: 12, curse: 0.12,
    intro: 'fixes you with a stony glare.',
    tell: "holds up a tray of freshly minted coins and stares over the top...",
    blow: "stamps its own name across you",
    weak: 'patience', hint: "That stare takes everything it has. Afterward, it has to blink."
  },
  {
    name: 'Hell Hound',
    latin: "Kashius patelius",
    description: "Once it has your scent it never forgets it, and it has been collecting scents for a very long time.",
    sprite: 'hellhound', floor: 15, headliner: true, hp: 80, attack: 12,
    intro: 'breathes smoke and growls.',
    tell: "flips through a list of enemies, looking for your name...",
    blow: "finds it, and bites",
    weak: 'wits', hint: "Give it a false scent and it will chase it for weeks."
  },
  {
    name: 'Manticore',
    latin: "Scottus bessentius",
    description: "A calm, courteous face on a lion's body. Do not let the manners distract you from the tail.",
    sprite: 'manticore', floor: 15, headliner: true, hp: 85, attack: 12,
    intro: 'bristles its tail of spikes.',
    tell: "smiles politely while its tail rises behind it...",
    blow: "raises your taxes, sharply",
    weak: 'patience', hint: "The tail takes a while to reload."
  },
  {
    name: 'Ettin',
    latin: "Nikkia haleyus",
    description: "Two heads, two opinions, one body. By the time they agree, the battle has moved elsewhere.",
    sprite: 'ettin', floor: 16, headliner: true, hp: 110, attack: 10,
    intro: 'argues with itself about who hits you first.',
    tell: "gets both heads to agree on something, for once...",
    blow: "hits you from both sides of the issue",
    weak: 'wits', hint: "Try asking both heads the same question."
  },
  {
    name: 'Banshee',
    latin: "Laranicus drumpfuccius",
    description: "Her song carries through every hall, whether or not anyone requested it. Cover your ears.",
    sprite: 'banshee', floor: 16, headliner: true, hp: 68, attack: 15, curse: 0.20,
    intro: 'wails a note that curdles your blood.',
    tell: "calls for silence and breathes in for the chorus...",
    blow: "hits the high note, and then you",
    weak: 'steel', hint: "Nobody has thought to interrupt the song with a sword."
  },
  {
    name: 'Ghost',
    latin: "Susia wilesia",
    description: "Drifts silently through every closed door in the keep. You rarely see it, but it has moved all the furniture.",
    sprite: 'ghost', floor: 17, headliner: true, hp: 68, attack: 15, curse: 0.15,
    intro: 'drifts through the wall, deeply annoyed.',
    tell: "slides a chair very quietly into place behind you...",
    blow: "pulls the whole room out from under you",
    weak: 'fire', hint: "It keeps to the shadows and cannot abide a bright flame."
  },
  {
    name: 'Succubus',
    latin: "Megynicus kelliacus",
    description: "A silver-tongued charmer that can flatter or flay in the same breath, and may do both before you finish.",
    sprite: 'succubus', floor: 17, headliner: true, hp: 71, attack: 16, curse: 0.15,
    intro: 'smiles far too sweetly.',
    tell: "smiles and says there is just one more question...",
    blow: "asks it, right between your ribs",
    weak: 'wits', hint: "Answer with a riddle and it has to stop and think."
  },
  {
    name: 'Lamia',
    latin: "Melamia drumpfuccius",
    description: "Elegant, cool and half hidden in shadow. It beckons no one, and seems faintly bored that you came.",
    sprite: 'lamia', floor: 18, headliner: true, hp: 95, attack: 13, curse: 0.12,
    intro: 'beckons you closer. Do not go closer.',
    tell: "turns slowly away, long coat swinging...",
    blow: "really does not care, and says so with its tail",
    weak: 'patience', hint: "Wait out the cold shoulder, and its back will be turned."
  },

  /* ---- ACT 4: THE GILDED HALLS (floors 18-23) ---- */
  {
    name: 'Black Pudding',
    latin: "Mikeus huckabeeus",
    description: "A slow, genial ooze with a sermon for every occasion. It folds you in warmly and will not let go.",
    sprite: 'blackpudding', floor: 18, headliner: true, hp: 130, attack: 11,
    intro: 'oozes forward, dissolving the carpet.',
    tell: "folds its hands for a heartfelt sermon...",
    blow: "delivers all of it, on top of you",
    weak: 'fire', hint: "It bubbles and shrinks from a flame."
  },
  {
    name: 'Shambling Mound',
    latin: "Mitchicus mcconnellicus",
    description: "Ancient, slow and patient beyond measure. It buries what it dislikes and simply waits for you to give up.",
    sprite: 'shamblingmound', floor: 19, headliner: true, hp: 130, attack: 11,
    intro: 'squelches out of the compost.',
    tell: "quietly blocks every exit in the room...",
    blow: "buries you at the very bottom of the pile",
    weak: 'fire', hint: "A heap of very old, very dry leaves."
  },
  {
    name: 'Wraith',
    latin: "Stevus bannonicus",
    description: "It prefers the dark and says so. Whatever light and order it touches, it hopes to unmake.",
    sprite: 'wraithlord', floor: 19, headliner: true, hp: 105, attack: 14, curse: 0.20,
    intro: 'rises from the dark, hungry for life.',
    tell: "pulls on a third tunic and gathers up the dark...",
    blow: "floods the hall with darkness, and you are in the hall",
    weak: 'fire', hint: "It prefers the dark for a reason."
  },
  {
    name: 'Revenant',
    latin: "Emilius boveus",
    description: "It remembers every slight and has a very long list of calls to pay. Neither rest nor reason will turn it back.",
    sprite: 'revenant', floor: 20, headliner: true, hp: 105, attack: 14, curse: 0.10,
    intro: 'has come back for revenge. Possibly on you.',
    tell: "unrolls its list of grudges to your page...",
    blow: "dismisses you, with prejudice",
    weak: 'steel', hint: "It feels no shame, but it does feel a sword."
  },
  {
    name: 'Troll',
    latin: "Stevenus cheungius",
    description: "A mean-spirited brute that insults you as you strike it, and grows back with a nastier remark.",
    sprite: 'troll', floor: 20, headliner: true, hp: 143, attack: 12,
    intro: 'grins with far too many teeth.',
    tell: "scratches something vicious on a scrap of bark without looking up...",
    blow: "nails it to your forehead",
    weak: 'fire', hint: "Its wounds grow back, unless they are burned."
  },
  {
    name: 'Cyclops',
    latin: "Mikeus pompeicus",
    description: "One great eye, forever peering into other creatures' caves. It is less keen on being looked at.",
    sprite: 'cyclops', floor: 21, headliner: true, hp: 110, attack: 14,
    intro: 'squints at you with its one eye.',
    tell: "leans in until its one eye fills the room...",
    blow: "swings at where it is fairly sure you are",
    weak: 'steel', hint: "One very large, very soft target. Aim for it."
  },
  {
    name: 'Medusa',
    latin: "Kristia noemia",
    description: "Vain and severe. Meet its gaze too long and you will join the statues in its collection.",
    sprite: 'medusa', floor: 21, headliner: true, hp: 115, attack: 15, curse: 0.15,
    intro: 'hisses from every head at once.',
    tell: "adjusts its hat and turns toward the portrait painter...",
    blow: "strikes a pose, and then you",
    weak: 'wits', hint: "Ask it to hold that pose, and it will."
  },
  {
    name: 'Couatl',
    latin: "Ivanicus drumpfuccius",
    description: "A graceful, gleaming creature of fine intentions that flew off before anyone learned what they were.",
    sprite: 'couatl', floor: 22, headliner: true, hp: 86, attack: 18,
    intro: 'unfurls its feathered wings in judgement.',
    tell: "spreads its wings and announces that it is listening...",
    blow: "leaves without hearing a word, straight through you",
    weak: 'steel', hint: "Those feathers are only for show. A blade goes right through."
  },
  {
    name: 'Chimera',
    latin: "Howardia lutnickia",
    description: "Lion, goat and serpent sharing one body. Each head makes a confident promise, and no two promises match.",
    sprite: 'chimera', floor: 22, headliner: true, hp: 120, attack: 16,
    intro: 'roars, bleats and hisses all together.',
    tell: "has all three heads read out a different tariff...",
    blow: "charges you all three",
    weak: 'wits', hint: "Ask which head is right."
  },
  {
    name: 'Drider',
    latin: "Tulsia gabbardia",
    description: "Born to one house and remade to serve another. It is never quite clear which half is speaking.",
    sprite: 'drider', floor: 23, headliner: true, hp: 125, attack: 16, curse: 0.10,
    intro: 'skitters down from the ceiling.',
    tell: "crosses to the other side of the room, again...",
    blow: "drops on you from the side you thought was yours",
    weak: 'patience', hint: "It is always off balance just after it switches sides."
  },
  {
    name: 'Cloaker',
    latin: "Jaredus kushnerius",
    description: "Hangs so quietly among the furnishings that you forget it is there, until you find it wrapped around everything.",
    sprite: 'cloaker', floor: 23, headliner: true, hp: 94, attack: 19,
    intro: 'unfolds from the shadows like a cape.',
    tell: "says nothing, and quietly takes on another title...",
    blow: "adds you to its holdings",
    weak: 'fire', hint: "All fabric: beautifully cut and very flammable."
  },

  /* ---- ACT 5: THE EXECUTIVE SUITES (floors 24-29) ---- */
  {
    name: 'Hydra',
    latin: "Kellyannicus conwayica",
    description: "Sever one head and two more sprout, each insisting the other heads were never there.",
    sprite: 'hydra', floor: 24, headliner: true, hp: 169, attack: 13,
    intro: 'grows another head just to glare at you.',
    tell: "grows a head that has some alternative facts to share...",
    blow: "shares them, with teeth",
    weak: 'fire', hint: "Severed necks grow back. Burned ones do not."
  },
  {
    name: 'Dinosaur',
    latin: "Rexus tillersonus",
    description: "A mighty relic from a deep and oily age, bewildered to find itself in a throne room.",
    sprite: 'dinosaur', floor: 24, headliner: true, hp: 169, attack: 13,
    intro: 'thunders in. On floor 24. Somehow.',
    tell: "mutters something about its master that it will later decline to deny...",
    blow: "puts its foot down, with you under it",
    weak: 'wits', hint: "A good question takes a long time to reach its brain."
  },
  {
    name: 'Golem',
    latin: "Toddius blanchius",
    description: "A tireless servant built to obey. It guards its master and carries out each command without asking why.",
    sprite: 'golem', floor: 25, headliner: true, hp: 176, attack: 14,
    intro: 'grinds to life, following orders.',
    tell: "receives an instruction and raises both fists...",
    blow: "carries it out to the letter",
    weak: 'wits', hint: "Give it a second order that contradicts the first."
  },
  {
    name: 'Genie',
    latin: "Pamelus bondicus",
    description: "Promises your heart's desire with a flourish. Read the fine print: the wish is always still on its way.",
    sprite: 'genie', floor: 25, headliner: true, hp: 135, attack: 17,
    intro: 'refuses to grant you any wishes.',
    tell: "says your wish is sitting on its desk right now...",
    blow: "unrolls the scroll, and it is mostly fist",
    weak: 'patience', hint: "There is never much left once the big reveal is over."
  },
  {
    name: 'Rakshasa',
    latin: "Rogerus stoneus",
    description: "A dandy of a fiend, immaculately tailored. Every courtesy is a trick, and every trick is enjoyed.",
    sprite: 'rakshasa', floor: 26, headliner: true, hp: 140, attack: 18, curse: 0.15,
    intro: 'adjusts its cuffs and bares its claws.',
    tell: "throws both arms up in a V and grins...",
    blow: "plays a dirty trick, and enjoys it",
    weak: 'steel', hint: "Good tailoring is not the same thing as armor."
  },
  {
    name: 'Vampire',
    latin: "Stephenus millericus",
    description: "Cold, patient and without pity. It casts no reflection, and spares mortals nary a second thought.",
    sprite: 'vampire', floor: 26, headliner: true, hp: 140, attack: 18, curse: 0.20,
    intro: 'would like a quick word with your neck.',
    tell: "drafts a writ for your banishment...",
    blow: "banishes you, by way of a wall",
    weak: 'fire', hint: "It has never liked daylight, or anything that looks like it."
  },
  {
    name: 'Green Dragon',
    latin: "Jeaninia pirroica",
    description: "A dragon that never speaks when it can roar. Its scorn hangs in the air long after it has left.",
    sprite: 'greendragon', floor: 27, headliner: true, hp: 145, attack: 18, curse: 0.10,
    intro: 'exhales a cloud of poison and contempt.',
    tell: "swells up and turns to face the gallery...",
    blow: "gives its opening statement at full volume",
    weak: 'patience', hint: "After a good long roar, it has to stop for breath."
  },
  {
    name: 'Purple Worm',
    latin: "Elonius muskus",
    description: "Tunnels wherever it pleases and swallows things whole, without first asking what they were for.",
    sprite: 'purpleworm', floor: 27, headliner: true, hp: 188, attack: 14,
    intro: 'bursts through the floor, mouth first.',
    tell: "rears up with an enormous axe and far too much enthusiasm...",
    blow: "trims you for the good of the realm",
    weak: 'patience', hint: "It breaks things first, then has to stop and put them back."
  },
  {
    name: 'Dragon Turtle',
    latin: "Sidnia powellica",
    description: "An armored sea-beast sure of dark plots in the depths. It vents great clouds of steam, proof or none.",
    sprite: 'dragonturtle', floor: 28, headliner: true, hp: 195, attack: 15,
    intro: 'snaps its jaws and steams.',
    tell: "promises to release something enormous from the deep...",
    blow: "releases it",
    weak: 'steel', hint: "The shell is thick, but it does stick its neck out."
  },
  {
    name: 'Death Knight',
    latin: "Seanicus spicericus",
    description: "A fallen knight sworn to defend its master’s every boast, charging furiously at all who doubt them.",
    sprite: 'deathknight', floor: 28, headliner: true, hp: 150, attack: 18, curse: 0.15,
    intro: 'raises a blade that burns with hellfire.',
    tell: "declares that this will be the largest blow ever witnessed, period...",
    blow: "swings, and will be taking no questions",
    weak: 'patience', hint: "It charges so furiously that it always overshoots."
  },
  {
    name: 'Demilich',
    latin: "Donaldus juniorus drumpfuccius",
    description: "A lesser skull convinced that greatness runs in the family. It collects trophies and grudges alike.",
    sprite: 'demilich', floor: 29, headliner: true, hp: 116, attack: 23, curse: 0.25,
    intro: 'floats up, a skull full of grudges.',
    tell: "waves its hunting trophies and shouts about its father...",
    blow: "headbutts you, being all head",
    weak: 'steel', hint: "It is only a skull, after all. Skulls crack."
  },
  {
    name: 'Demon',
    latin: "Jaydeus vancius",
    description: "It once cursed the throne, now stands at its right hand, and cannot stop glancing at the seat.",
    sprite: 'demon', floor: 29, headliner: true, hp: 155, attack: 19, curse: 0.20,
    intro: 'rises in fire and very bad manners.',
    tell: "edges closer to the throne and lowers its horns...",
    blow: "demands to know if you have said thank you even once",
    weak: 'wits', hint: "Try quoting its old speeches back to it."
  },

  /* ---- THE PENTHOUSE (floor 30, CONFIG.PENTHOUSE): the final boss ----
     He waits on his throne at the end of the hall (penthouse.js has his
     tricks). Like a headliner in a lair he gets LAIR_HP and LAIR_REWARD. */
  {
    name: 'Lich',
    personalName: "Drumpf the Lich",
    latin: "Donaldicus drumpfuccius",
    description: "So consumed by his own narcissism that his body shrivelled and bloated, he rules the tower from a golden throne while sycophants applaud his every wheeze.",
    sprite: 'lich', floor: 30, boss: true, hp: 220, attack: 22,
    intro: 'rises from his golden throne. "Tremendous of you to come. Truly tremendous."',
    weak: 'patience', hint: "Nothing wounds him so deeply as being ignored."
  }
];
