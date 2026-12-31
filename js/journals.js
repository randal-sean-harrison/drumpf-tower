/* DRUMPF TOWER — journals.js
   The fallen: on every floor below the penthouse, an adventurer who got no further sits
   in the corner of a room (TILES.FALLEN) with a journal. Step up to read it, as often as
   you like. The first page in JOURNALS is floor 1 and the last is floor 29.
   Read from the bottom of the tower to the top, they are one tale: how Drumpf the king
   became a wizard, and then a lich. Each is an allegory of something that really happened,
   in the year at its head. The comment above it says what.
   Every page you read is kept with your hero (player.pages), and you can leaf through them
   all again from the button under the Chronicle, or with J.
     name    who wrote it, as the Chronicle gives it
     sight   what you see as you step up
     look    four palette letters (sprites.js): cloak, its folds, hair, skin
     page    the journal, one string to a paragraph (all are about 200 words or fewer) */

const JOURNALS = [

  /* ---- floors 1 to 10: the king ---- */
  // 1: the housing discrimination suit
  { title: 'The King’s Roll', year: 'the seventy-third year', name: 'Ysolde, ranger of the dusk elves', look: 'Ggeb',
    sight: 'A dusk elf in a ranger’s cloak sits in the corner beside a burnt-out lantern. You might think her asleep. A journal lies open in her lap.',
    page: [
      'I am Ysolde of the dusk elves, once a ranger. My lantern gutters, so I shall tell only how it began.',
      'When Drumpf was a young king, cottages stood empty along his river, and heralds rode out calling for serfs to fill them. My people asked leave to till his fields and pay his tithe. “Alas,” said the steward, “every hearth is taken.” Within the hour a fair-haired family came up the same road, and he gave them their choice of three.',
      'That night I crept into the hall and read the king’s roll by moonlight. Beside the name of every dusk elf was a small black crescent, like a dying moon.',
      'The Paladins of the Law summoned him to answer. He came with a counselor at his shoulder, a pale man with jewels for teeth, who whispered, “Never kneel. Never confess. Strike back.” So the king set his seal to a promise, owned to no wrong, and had it sung in the taverns as a victory.',
      'He was no monster then. But he had learned that a king may do wrong and be sung for it.',
      'I climbed this tower to burn that roll. They say it has grown very long.'
    ] },

  // 2: the Central Park Five
  { title: 'Five Boys', year: 'the eighty-ninth year', name: 'Osric, called the Bell', look: 'Rrsf',
    sight: 'An old crier in a faded red coat sits in the corner, a handbell with no clapper at his side. His journal rests on his knees.',
    page: [
      'I am Osric, called the Bell, once the finest crier in the king’s city. I pray you, read this softly.',
      'A lady was set upon by night in the King’s Wood and left for dead. The watch seized five boys of the dusk elves, none older than sixteen, and kept them from sleep until they owned to the deed. No two told the same tale.',
      'The king would not wait upon a judge. He summoned four criers and weighed out eighty-five purses of gold among us. “Go into every square,” he commanded, “and cry for the gallows.” I cried it so well that fathers lifted their children to hear.',
      'The boys were not hanged. They went down into the dungeons, and it was men who came up.',
      'Then a murderer long in irons confessed that the deed was his alone. The clerics questioned the blood, and the blood agreed. I knelt before the king and begged leave to cry the truth, for no gold at all.',
      '“They confessed, did they not?” said he, and called for his supper.',
      'So I have cried it on every stair of this tower. That is how the monsters found me.'
    ] },

  // 3: the Atlantic City casinos
  { title: 'The Palace of Dice', year: 'the ninetieth year', name: 'Dagna Ironhand, dwarf mason', look: 'edof',
    sight: 'A red-haired dwarf in a mason’s apron sits in the corner, a trowel in her belt and an unpaid bill pinned to her chest. A journal lies in her lap.',
    page: [
      'I am Dagna Ironhand, dwarf, of the Guild of Masons. I am owed eleven hundred crowns, and I came to collect.',
      'Down where the land meets the sea, King Drumpf raised a palace of dice, the greatest in the world, with bright domes and stone elephants at the gate. He raised it on gold borrowed from usurers. We laid his marble by day and by night. When the trumpets blew and the doors were opened, two hundred and fifty-three guilds stood outside with their bills in their hands.',
      '“The king will pay in full,” said his steward. Later he said, “The king will pay in part.” Later still, there was no steward.',
      'You must understand such places. The dice are the king’s. The tables are the king’s. The house cannot lose. Yet before three winters were out he had lost it, and the palace beside it, and the palace beside that.',
      'My guild was broken. My brother sold his tools. The king strode out of the ruin in a new cloak.',
      'I saw him learn it, there upon the sand. When a palace falls, it falls on those who stand beneath it. One need only be the king.'
    ] },

  // 4: The Apprentice
  { title: 'The Enchanted Mirror', year: 'the fourth year of the new age', name: 'Nim Copperlens, gnome illusionist', look: 'Ppwf',
    sight: 'A white-haired gnome in a violet robe is propped in the corner, one lens of his spectacles gone. A journal lies open on his knees.',
    page: [
      'I beg pardon of whoever finds this. I am Nim Copperlens, gnome, illusionist to the court, and I made him.',
      'The king’s treasury was near empty. His chairs were chipped and his carpets stank. So I was hired to build a false throne room, all gilt and shadow, and in it I hung an enchanted mirror. One night in each week, the folk of every village gathered at the well to gaze into the water, and whatever the mirror saw, they saw.',
      'They saw no bankrupt. They saw a wise and terrible king, who made petitioners tremble, and who sent them away one by one with three words: “You are banished.” When he chose foolishly, I sat up until dawn mending the vision, so that he had chosen well. Fourteen winters it ran. The gold came back by the cartload.',
      'I made but one mistake. An illusionist must never let his subject look into the glass. The king took to gazing at himself, each night a little longer. Then one evening he turned round and asked me why the man in the mirror was not High King of all the realms.'
    ] },

  // 5: Trump University
  { title: 'The False Academy', year: 'the fifth year of the new age', name: 'Pella Goodbarrel, halfling widow', look: 'blBf',
    sight: 'A halfling in a patched shawl sits in the corner, a cheap little portrait clasped in one hand. In the other is a journal.',
    page: [
      'I am Pella Goodbarrel, halfling and widow. I had a mill once.',
      'The heralds came to our valley to say that King Drumpf had founded an academy, where common folk might learn the spell by which he turned all things to gold. The masters, they said, were chosen by his own hand. On the third day of lessons we were told that the true secret was kept for the inner circle, and that the inner circle cost five-and-thirty purses more.',
      'I had not so much. “Then borrow it,” said the masters kindly. “Do you not wish to be rich?” So I sold the mill.',
      'There was no secret. The masters had never met the king. We were promised his likeness beside our own, and they stood each of us next to a painted board. I have the portrait still. He is smiling.',
      'There were six thousand of us. Years after, the magistrates declared he must return five-and-twenty chests of gold. He owned to no wrong.',
      'I have since studied true magic—at some cost—and I know now that a spell was cast that first day. It is called Charm Person, and it is the only spell he ever mastered.'
    ] },

  // 6: the birther lie
  { title: 'The Stranger on the Throne', year: 'the eleventh year of the new age', name: 'Brother Corwin, keeper of the birth rolls', look: 'Bbwf',
    sight: 'An old monk sits in the corner, ink to his elbows, his arms wrapped around a rolled parchment. His journal has slipped to the floor beside him.',
    page: [
      'I am Brother Corwin. Forty years I kept the birth rolls in the Temple of Names.',
      'In those days the High King of all the realms was a dusk elf, the first ever to wear that crown. Drumpf was but king of one city, and it galled him. He never swore that the High King was false. He was more cunning. “I hear he was born across the sea,” he told the heralds. “I hear his name is in no roll. Many folk are saying it.” By midsummer, many folk were.',
      'So the High King bade me fetch his leaf, and I held it up to the sun before them all: the seal, the day, the healer’s mark. “Forged,” said Drumpf. He had sent riders to the isles, he said, and they could not believe what they were finding. No one ever saw those riders.',
      'Five winters on, he owned in a single breath that the leaf was true, and bade the realm thank him for settling the matter.',
      'It no longer signified. I tell you this, as a keeper of rolls: a lie cannot be struck out. One can only write the truth beside it, smaller.'
    ] },

  // 7: the escalator
  { title: 'The Golden Stair', year: 'the fifteenth year of the new age', name: 'Jessamy Lark, a player', look: 'oyBl',
    sight: 'A young bard in a bright tabard sits in the corner, a small stack of coppers beside her, neatly counted. A journal lies open on her lap.',
    page: [
      'They paid me fifty coppers to cheer. I set that down first, for I am ashamed of it.',
      'I am Jessamy Lark, a player, and that summer I was hungry. They gave us painted tabards and banners, and bade us stand in King Drumpf’s hall and shout. There is a golden stair there that moves of itself. Down it he came, slowly, one hand raised, like a statue being lowered into a tomb.',
      'He said that he would be High King. He said that the folk who came over the southern river were thieves and ravishers, and that he would raise a great wall against them, and that they should pay for it themselves.',
      'My mother crossed that river with me upon her back. I looked at my fifty coppers. I cheered.',
      'Then I saw the woman beside me. No one had paid her. She was weeping for joy, and she was louder than I was.',
      'He has had little need of players since.',
      'They have carried the golden stair to the top of this tower. I came to give him back his coppers. They are all here. Take them up for me.'
    ] },

  // 8: the buried stories, and the women who spoke
  { title: 'The Tale-Buyer', year: 'the sixteenth year of the new age', name: 'Morga, half-orc gravedigger', look: 'edBm',
    sight: 'A half-orc gravedigger sits in the corner with her spade across her boots and a heavy pack behind her. A journal lies on top of it.',
    page: [
      'I am Morga, half-orc, a digger of graves. I never buried a body for King Drumpf. I buried tales.',
      'There was a gossip-merchant in the city, an old friend of the king. When a woman came to market with a tale about him, the merchant bought it of her with gold and a sealed oath. Then he gave it to me in a small box, and I put it in the ground. One the king’s own counselor paid for: a hundred and thirty purses, in the last days before a High King was chosen.',
      'But another tale got loose. The king was overheard, boasting that a great man may lay hands on any woman he pleases, and she will let him.',
      'After that they came for no gold at all. One woman, then three, then a dozen, each alone, each giving her own name in the open square. He called every one of them a liar.',
      'There is no grave deep enough for a dozen. The whole realm heard them. Then the realm made him High King.',
      'I have gone back since and dug up every box. They are in my pack. Someone should read them aloud.'
    ] },

  // 9: Russian interference
  { title: 'The Tsar’s Ravens', year: 'the sixteenth year of the new age', name: 'Ivar, ravenmaster of the northern watch', look: 'Uudf',
    sight: 'A gray ranger sits in the corner with black feathers in his beard. Something in his satchel is muttering. His journal lies open beside it.',
    page: [
      'I am Ivar, ravenmaster of the northern watch, and I know a strange bird when I see one.',
      'They came down that year from the Tsar of the Frozen Lands, thousands upon thousands. They perched in every village and spoke in the voices of neighbors. “The rival queen is dying,” said one. “The rival queen is a thief,” said another. Folk who had shared a well for thirty years ceased to speak. By night, other birds stole into her chambers and carried off her letters.',
      'And King Drumpf stood up before us all and called into the north: “Tsar, if you are listening, I hope you find the rest of them!” That same night, they flew for her windows.',
      'An inquisitor was sent, a gray and careful man. He swore that the Tsar’s hand was in it from end to end. He could not prove that the king had struck a bargain. Nor would he say that the king was clean.',
      'It was the best year the Tsar ever had, and it cost him only birdseed.',
      'I shot one of them down. It is in my satchel. It has been dead a long while, and it has not stopped talking.'
    ] },

  // 10: the inauguration crowd
  { title: 'The Coronation', year: 'the seventeenth year of the new age', name: 'Tobben Reed, halfling teller', look: 'mgbf',
    sight: 'A halfling sits in the corner with a string of counting beads wound about his fist. His coat is buttoned to the chin. A journal rests against it.',
    page: [
      'I am Tobben Reed, halfling, teller of heads to the High Court. It is dull work and I am proud of it.',
      'On the day they crowned Drumpf High King of all the realms, I stood upon the roof with my beads and counted the crowd. It was a fair crowd, with a good deal of grass in it.',
      'By nightfall a herald came to say it was the greatest host ever gathered, in any kingdom, in any age. I held up my beads. He said he had other beads.',
      'I laughed. Then I looked down upon the square, and the grass was gone. There were folk standing on it, as far as the river. I blinked, and it was grass. I blinked again.',
      'So he had learned it at last. All those years of mirrors and heralds were but practice. A king can only lie to you. A wizard makes you see it.',
      'He did not stay to the end of the feast. A crown was not enough. He had sent for every book of sorcery in the realm, and for someone to read them to him.',
      'I have the true count. It is sewn into my coat.'
    ] },

  /* ---- floors 11 to 20: the wizard ---- */
  // 11: the travel ban
  { title: 'The Closed Gate', year: 'the seventeenth year of the new age', name: 'Idris of the Sunlit Lands, a guide', look: 'lwBb',
    sight: 'A traveler in desert robes sits in the corner, his wrists still marked by rope. A pass with a great wax seal is tucked into his journal.',
    page: [
      'I am Idris of the Sunlit Lands. Ten years I served the High Realm’s knights in the desert wars. I spoke for them. I found them water. Twice I carried one home upon my back. For this they gave me a pass under the High Seal, and a promise that I might come and be safe.',
      'I was yet upon the sea when Drumpf cast his first great working. He wrote the names of seven kingdoms on a scroll, and the harbor gate swung shut upon every soul born in one of them. There were grandmothers. There were folk who had dwelt twenty years in the realm, and gone home only to bury a father.',
      '“It is a very good pass,” said the gatekeeper, turning it over. Then he bound my hands.',
      'That night scribes of the law sat upon the harbor stones, writing writs by candlelight, and beyond the gate thousands were singing. The realm’s own advocate would not defend the spell, so he cast her out.',
      'I was let go. He cast it again, and again, until it held.',
      'I have the pass still. The stair on this floor would not open for it either.'
    ] },

  // 12: Charlottesville
  { title: 'Torches', year: 'the seventeenth year of the new age', name: 'Wren, a bard of the college town', look: 'Gcof',
    sight: 'A red-haired bard sits in the corner, a wreath of dried flowers in her lap where a lute should be. Under it is a journal.',
    page: [
      'I am Wren, a bard, of a small town with a college in it. This is about my friend, so I shall not try to make it rhyme.',
      'They came by night, hundreds of men with torches, for the sake of a dead general’s statue. They marched under the sign of an old and murderous empire, and they chanted that they would not be replaced.',
      'In the morning we went out to stand in their way. My friend came too. She was no warrior. She was a clerk, and she would not have such things done in her street. One of them drove a wagon at full gallop into the crowd, and killed her.',
      'We waited to hear what the High King would say. First he said that there was wickedness on many sides. Then, being pressed, he condemned the torchbearers by name. The next day he did so again, and added that there had been very fine folk on both sides.',
      'I have gone back over that night with great care, face by face, looking for the fine folk. I remember only the torches.',
      'There is one on the stair above me now. It is coming down.'
    ] },

  // 13: Hurricane Maria
  { title: 'The Drowned Isle', year: 'the seventeenth year of the new age', name: 'Mateo of the Drowned Isle, a fisherman', look: 'Uueb',
    sight: 'A fisherman sits in the corner, salt-stained to the waist, though the sea is a very long way down. His journal is swollen with damp.',
    page: [
      'I am Mateo, a fisherman, of the Drowned Isle. It belongs to the High Realm, though the realm forgets it.',
      'That autumn a storm took our roofs, and then our wells, and then our light. The lamps were dark for the better part of a year. On the fourteenth day the High King came. He stood before us, quite dry, and threw bolts of linen into the crowd, one by one, like a man feeding gulls. He was told that sixteen were dead, and he said that we might be very proud. Then he went home.',
      'But the healers had no light to work by. Folk died in their beds all that winter, of fever, of thirst, of waiting. When the counting was done, it was two thousand nine hundred and seventy-five.',
      'The wizard said it was not so. His enemies had conjured the dead, he said, to make him look ill.',
      'I have seen a hedge-mage vanish a coin. I once saw one vanish a dove. I never before saw a man vanish three thousand dead.',
      'I caught one of those bolts of linen. It was good for one thing. I buried my mother in it.'
    ] },

  // 14: family separation
  { title: 'The Cages', year: 'the eighteenth year of the new age', name: 'Brannoc, once warden of the southern gate', look: 'dsBf',
    sight: 'A gaoler sits in the corner. There are no keys on his ring. In one hand is a journal, and in the other a very small shoe.',
    page: [
      'I am Brannoc, once warden of the southern gate. I do not ask to be forgiven.',
      'The order came down under the High King’s seal. When folk come to the gate begging shelter, take their children from them. I asked what for. So that others will be afraid to come, I was told.',
      'I had charge of the cages. The little ones slept upon the stone beneath sheets of silver cloth. They asked me when. I said soon.',
      'Then the whole realm cried shame, and we were bidden to give them back. I went to the ledger, to learn which child belonged to whom. The ledger did not say. We had taken them by the thousand, and no one had thought to write it down.',
      'Some were too small to know their mother’s name. They told me it was Mama.',
      'I laid down my keys that night. I have walked every road in the south since, knocking at doors, and I have brought home nineteen. I carry a small shoe. Perhaps you know whose it is.'
    ] },

  // 15: the Ukraine call
  { title: 'The Favor', year: 'the nineteenth year of the new age', name: 'Olena, archer of the Eastern March', look: 'uyyf',
    sight: 'An archer in blue and gold sits in the corner, her quiver at her side with one arrow left in it. Her journal is tucked behind it.',
    page: [
      'I am Olena, an archer, of the Eastern March. We are a small country with a wolf for a neighbor.',
      'The Tsar had already eaten one of our provinces and was gnawing on another. The High Realm’s council had promised us arrows, three hundred and ninety-one wagonloads, signed and sealed. They did not come. Each evening we counted what we had.',
      'Our young prince had been a jester before he was a prince, and he is braver than he looks. He spoke with Drumpf by seeing-stone and asked for the arrows. The wizard asked for a small favor first. There was an old man at home who might challenge him for the crown. Let the prince but announce that the old man was a thief. It need not be proved. It need only be announced.',
      'One honest clerk in the wizard’s own court overheard, and blew a horn. After that, the wagons rolled.',
      'They tried him for it before the lords of the realm. The lords let him go. It had been a perfect bargain, he told them.',
      'We had eleven arrows left. I have used ten. The last is yours.'
    ] },

  // 16: Covid
  { title: 'The Plague', year: 'the twentieth year of the new age', name: 'Sister Annabel, a healer', look: 'swyf',
    sight: 'A healer sits in the corner in a robe made of old sacks, a round glass cupped in her hands. Her journal has been set a careful six feet off.',
    page: [
      'Stand back from me a little. I am Sister Annabel, a healer, and I have not been well.',
      'In the deep of winter the High King told a chronicler, in private, that a plague was coming, that it rode upon the air, and that it was deadly. He told the folk it would vanish by spring, like a miracle. When the chronicler asked him why, he said he liked to play it down.',
      'By spring the dying lay upon the chapel floor. We had no robes left, so we wore sacks. The wizard wondered aloud, before his court, whether something like lye might be put inside the sick. I have been a healer for thirty years. I had to sit down.',
      'No kin could come near. So I held a scrying glass before each face, while daughters and husbands said farewell through it. I have held that glass two hundred and six times.',
      'He caught it himself, and was given potions no village ever saw. Then he told the realm not to fear it. By the end of that reign it had taken four hundred thousand.',
      'I have the glass still. Some nights it lights up on its own.'
    ] },

  // 17: the 2020 election
  { title: 'The Count', year: 'the twentieth year of the new age', name: 'Bram Orchard, steward of the Peach Vale', look: 'RoBf',
    sight: 'A steward sits in the corner with his arm around a large clay jar, as if it might be taken from him. A journal is propped against it.',
    page: [
      'I am Bram Orchard, steward of the Peach Vale, and I cast my own pebble for Drumpf. I would have that known.',
      'In the High Realm the folk choose their king with pebbles, one to each soul, and that autumn they chose another. In my vale the wizard lost by eleven thousand seven hundred and seventy-nine. I counted the pebbles. I counted them again by hand. I counted them a third time.',
      'He sent threescore pleas to the magistrates, saying that the jars were bewitched. The magistrates, some of whom he had raised up himself, asked him for proof. He won but once.',
      'Then my seeing-stone woke. He spoke for an hour. The dead had cast pebbles, he said. At last he told me that he wanted only for me to find eleven thousand seven hundred and eighty. One more, you see, than he had lost by.',
      '“Sire,” I said, “the pebbles are what they are.”',
      'After that, folk stood about my house by night, and wrote to my wife to tell her how she would die.',
      'I would do it again. The jar is beside me. Count it, if you doubt me. Everyone else has.'
    ] },

  // 18: January 6
  { title: 'The Storming of the Great Hall', year: 'the twenty-first year of the new age', name: 'Hale, shield-bearer of the Hall Guard', look: 'Usbb',
    sight: 'A guardsman sits in the corner behind a split shield, still facing the door. His journal has been nailed to the back of it.',
    page: [
      'Hear me, for I am told that it did not happen.',
      'I am Hale, shield-bearer, of the watch upon the Great Hall, where the pebbles are sealed and a new High King is named. On the sixth day of the year, the wizard, who had lost, gathered a host in the fields and told them that their realm was being stolen. He bade them march, and fight like fiends. So they came.',
      'They had spears and stinging poisons, and they had built a gallows. They beat me with the pole of my own realm’s banner. They hunted the wizard’s own second through the halls and called for his neck.',
      'The wizard sat at his table and watched it in a glass. His captains begged him to call them off. His own kin begged him. He watched for three hours and seven minutes. Then he told them that they were very special, and that they might go home.',
      'A hundred and forty of us were broken that day. We held the last door. By dawn the lords had crept back and sealed the count.',
      'They call it a visit now. I have the splinters in me. I would gladly show you.'
    ] },

  // 19: 30,573 false or misleading claims
  { title: 'Thirty Thousand Spells', year: 'the twenty-first year of the new age', name: 'Quill Underleaf, abjurer of the College of True Seeing', look: 'Ppsf',
    sight: 'A tired-looking scholar sits in the corner, half buried in parchment. Every sheet is covered in tally marks. The top one is a journal.',
    page: [
      'I am Quill Underleaf, abjurer, of the College of True Seeing. It was my task to count the wizard’s spells.',
      'He cast six a day in his first year, sixteen in his second, and two-and-twenty in his third. In his last it was nine-and-thirty, and on one day alone, five hundred and three. We wore out four scribes. When he left the high seat, the tally stood at thirty thousand five hundred and seventy-three.',
      'I had been taught that to name a false spell is to break it. So I would write, “This is untrue, and here is the proof,” and nail it to the college door. When I turned round there would be six more.',
      'It took me four years to see the craft of it. He never needed you to believe any one of them. He needed you to grow tired. He needed you to say, “Who can know what is true?” and go home. That is the whole of the spell. The rest is noise.',
      'On his last morning he bade the realm farewell, and I hoped to rest my hand. There were ten more.',
      'I grow tired myself, and I must not. Take the pen.'
    ] },

  // 20: the classified documents
  { title: 'The Scrolls in the Privy', year: 'the twenty-third year of the new age', name: 'Odalys Vane, archivist of the Vault', look: 'Rndl',
    sight: 'An archivist sits in the corner in white gloves, her spectacles straight, her skirts folded. Even now, her journal is perfectly level.',
    page: [
      'I am Odalys Vane, archivist of the Vault of Secrets. In twenty years I never lost so much as a recipe for soup.',
      'When a High King leaves the high seat, his scrolls come to the Vault. It is the law. Drumpf took his home, to his palace by the warm sea. I wrote to ask for them, politely. I wrote again. After a year he sent fifteen boxes, with war-plans folded in among the old news-sheets. His servants swore there were no more.',
      'So the Paladins went in. The scrolls were heaped upon a stage in the ballroom, where strangers danced. They were in the bathhouse. They were in the privy, beneath a chandelier, stacked about the throne. Not that throne. There were secrets there that men had died to fetch. They were beside the washbasin.',
      'But I count things. When the last box came home I went through it by candlelight, twice. One scroll was missing, and it was not a scroll of war. It was the oldest in the Vault. We kept it chained, for it tells how a wizard may put off dying.'
    ] },

  /* ---- floors 21 to 29: the lich ---- */
  // 21: the Carroll verdicts, and 34 felony counts
  { title: 'The Judgments', year: 'the twenty-fourth year of the new age', name: 'a candlemaker, one of twelve', look: 'lydf',
    sight: 'A plain man in a tallow-stained smock sits in the corner, his right hand raised a little, as though to swear. His journal lies under the left.',
    page: [
      'I am no adventurer. I make candles. My name does not matter, and is safer unwritten. I was one of twelve.',
      'That was the season of judgments. Two juries had believed a woman whom he had laid hands upon, long ago, in a merchant’s dressing chamber, and had called a liar ever since. They bade him pay her, and pay her again. A magistrate had found that he lied for years about the worth of his castles. Then it was our turn. He had buried a tale to win his crown, and written falsely in his books to hide the price of the grave.',
      'We sat six weeks, and we were afraid. Then our foreman stood and said the word four-and-thirty times. Guilty.',
      'No High King had ever been so judged. I watched his face. I had looked for wrath, but he had the air of a man doing a sum. All his life the law had been for others, and here it was with its hand upon his sleeve.',
      'Any mortal may be judged. I believe that was the hour he resolved to be mortal no longer.',
      'They say he went home and called for the old scroll.'
    ] },

  // 22: the immunity ruling
  { title: 'The Six Priests', year: 'the twenty-fourth year of the new age', name: 'Perrin, acolyte of the High Temple', look: 'edyf',
    sight: 'A young acolyte in black sits in the corner, a cold censer in his lap. The candles around him have all burned out. His journal is singed.',
    page: [
      'I am Perrin, an acolyte. I carried the incense in the High Temple of the Law.',
      'Nine priests sit there, robed in black, and what they say is law until they unsay it. The wizard stood accused of raising the storm upon the Great Hall, and his trial drew near. So he sent to ask the nine a question. Can a High King be punished for a crime?',
      'I thought that they would laugh. They thought about it until summer. Three of the nine he had raised up himself.',
      'Then six of them answered: for what he does as king, he may not be tried.',
      'The eldest of the other three read her reply aloud. What if he sends assassins after a rival? What if he takes gold for a pardon? They had set him above the law, she said. It is the custom to sign such a thing with respect. She signed it with fear.',
      'The trial never came.',
      'I have since read what can be known of the rite of lichdom. It has three seals. The first is that no law of the living may bind him.',
      'I held the incense for it.'
    ] },

  // 23: the 2024 campaign
  { title: 'The Bargain', year: 'the twenty-fourth year of the new age', name: 'Orsik Goldvein, dwarf goldsmith', look: 'byrf',
    sight: 'A dwarf goldsmith sits in the corner with both hands pressed over his ears. You have to lift one of them to free the journal.',
    page: [
      'I am Orsik Goldvein, dwarf and goldsmith. I made the box.',
      'He wanted it small enough to hold, and gilded on the inside, where no one would see. “For safekeeping,” he said.',
      'The second seal of the rite is a bargain. All that summer great lords climbed the stair with chests, the richest man in the world among them, and each went away with a promise. To the common folk he made a promise too. “I am your vengeance,” he told them. No one asked for what.',
      'The third seal is the soul. On the night the pebbles fell his way, he went out upon the balcony and opened the box. I stood near. He felt about inside himself for some time, as a man feels for his keys. Whatever he drew out was very small, and it rattled. So he held the box up to the crowd, and they roared, and he let the roar pour in on top until it was full. Then he shut the lid.',
      'I heard his heart stop.',
      'He straightened his robe and asked us how it had looked.',
      'The box is far below, and I can hear it from here. It hums.'
    ] },

  // 24: the January 6 pardons
  { title: 'The Dungeons Opened', year: 'the twenty-fifth year of the new age', name: 'Isolde Marsh, captain of the Hall Guard', look: 'Udof',
    sight: 'A captain of the guard sits in the corner with her back to the wall and her eyes on the stair. A journal lies beside her sword hand.',
    page: [
      'I am Isolde Marsh, captain of the Hall Guard. Hale was my shield-brother. He came up ahead of me. If you sat with him a while, I thank you.',
      'The folk had chosen Drumpf again. I shall not say otherwise. I stood guard while the pebbles were sealed, and the count was true, and no one stormed the hall that year.',
      'He took his oath in that same hall, beneath the roof we had bled to hold. I was near enough to see that he was not breathing. By nightfall he had opened the dungeons.',
      'A lich raises an army. We had thought he would use the dead. But he had near sixteen hundred living, and he called them hostages, and let them out: the man with the spear, the man with the poison, the captains who had planned it.',
      'I had stood before the magistrates and pointed to the one who crushed me in the door. They gave him seven years. I had begun to sleep.',
      'Within the week he was at the end of my street. He wished me a good morning.',
      'I have heard his boots on the stair behind me since the twentieth floor.'
    ] },

  // 25: DOGE and USAID
  { title: 'The Worm in the Granary', year: 'the twenty-fifth year of the new age', name: 'Yara Saltmarsh, master of the Mercy', look: 'cwBb',
    sight: 'A ship’s master sits in the corner, leaning on a small barrel that is stamped with a clasp of two hands. Her journal is on the lid.',
    page: [
      'I am Yara Saltmarsh, master of the grain ship Mercy.',
      'For sixty years and more the High Realm sent out ships like mine, with grain, and with physic for the wasting sickness, to lands so poor that they knew us only by the mark upon the sacks. It cost less than one coin in every hundred.',
      'Then the richest man in the world lent the lich a worm. It is purple, and it has no eyes, and it is always hungry. They loosed it in the granaries to eat up waste. A worm cannot tell waste from wheat. Before winter was out it had eaten the storehouses, and the healers, and the clerks who knew which ship went where.',
      'I had five hundred barrels of hard biscuit for starving children. I was forbidden to land them. When they spoiled, they were burned.',
      'The wise reckon the dead at six hundred thousand and more, and most of them children. The lich’s heralds say that there is not one.',
      'I brought up what I could carry. There is a barrel beside me. Eat, if you are hungry. You will need your strength. The worm is two floors above us.'
    ] },

  // 26: ICE in Minneapolis
  { title: 'The Masked Riders', year: 'the twenty-sixth year of the new age', name: 'Britta, baker of the Snow Quarter', look: 'uwyf',
    sight: 'A baker in a snow-crusted shawl sits in the corner, flour on her sleeves and a willow whistle on a cord about her neck. A journal lies in her lap.',
    page: [
      'I am Britta, a baker, of the Snow Quarter. We had willow whistles. That was all we had.',
      'The riders came to our city in the dead of winter, three thousand of them, with masks over their faces and no names. They took a roofer from his ladder. They took a father from the school gate. They took a boy not yet six.',
      'So we made a rule. When you see them, blow. When you hear it, come out.',
      'A mother of three stopped her cart to help her neighbors, and a rider shot her where she sat. Before she was cold, the lich’s heralds had named her a brigand. Seventeen days after, they killed a healer in the street, a man who tended old soldiers, and they named him a brigand too.',
      'But this time the whole street had been watching. We had seen his hands. We told it the same way, every one of us, and they could not make us see it otherwise. I want that written down. The spell did not take.',
      'I have my whistle still. If you hear one in this tower, it is one of us. Come out.'
    ] },

  // 27: the Epstein files
  { title: 'The Black Ledger', year: 'the twenty-sixth year of the new age', name: 'Edda Quillon, under-clerk of the Sealed Archive', look: 'edsf',
    sight: 'A clerk sits in the corner, her hands black to the wrist. She has washed them many times. Her journal is spotless.',
    page: [
      'I am Edda Quillon, under-clerk of the Sealed Archive. It is ink on my hands. It does not come off.',
      'There was a rich lord who preyed upon girls. Great men dined with him, and Drumpf had once called him friend. He died in his cell, and his ledger came to us, three million leaves.',
      'The lich had let the folk believe he would open it. Once upon the high seat, he said that only fools would ask. The women asked. They stood at our gate until the councils, with but one voice against, commanded him, and he signed.',
      'I was one of those set to blot it. We were told to make haste. When the leaves went out, the names of great lords were black, and the names of the girls stood bare for all to read. An error, said the heralds.',
      'His own name is there, many times. A name in a ledger is not a crime. But the councils passed a second law, to open what is shut, and this very month he struck it down with his own hand.',
      'The women are at the gate yet. They have begun to read their own names aloud.'
    ] },

  // 28: the Iran war and the ballroom
  { title: 'The Golden Hall and the Far War', year: 'the twenty-sixth year of the new age', name: 'Rolf Carrow, engineer of the Third Ballista', look: 'mdBf',
    sight: 'A soldier sits in the corner with his helmet over his eyes and an old map folded in his fist. His journal is written on the back of his orders.',
    page: [
      'I am Rolf Carrow, engineer of the Third Ballista.',
      'At winter’s end the lich sent us over the sea to break a kingdom in the east. The councils had not been asked. We asked what the war was for, and each herald told us a different thing.',
      'On the first morning I was given a mark, and I loosed upon it. The map said it was a barracks. The map was ten years old. It was a school. More than a hundred and seventy died there, and most of them were girls.',
      '“It is won,” the lich proclaimed in spring, and again in summer. Five-and-twenty of ours are dead. Theirs, no one can count.',
      'When I came home I passed the High House. He had torn down the whole east side of it, which had stood a hundred years and more, and was raising a golden hall there for dancing. He had grown very rich that year, selling coins with his own face upon them. He was showing visitors the plans.',
      'I did not go home. I turned round and climbed.',
      'I can hear them from here, hanging the chandeliers. It sounds like children, let out from their lessons.'
    ] },

  // 29: No Kings, and the midterms
  { title: 'The Last Adventurer', year: 'the twenty-sixth year of the new age', name: 'the last adventurer', look: 'dsbf',
    sight: 'You know this one, though you have never met. A pale line about her neck shows where a pendant used to hang. She has left you a page.',
    page: [
      'I am the last. That was my journal you found beside the door, and my pendant about your neck. I left them for whoever came after, thinking you would need her more than I should. I may have been wrong in that.',
      'You have read the others as you climbed, so you know of the golden box. Do you know what fills it? His soul was a small thing. The rest is ours: every cheer, every curse, every head that turned when he spoke. He cannot die while we are listening.',
      'This, then, is how it is done. When he steps out upon the balcony, the dead will chant his name, and he will wait for you to join them. Hold your tongue. When a servant kneels before him, strike before he can drink its soul. And when he points at you, stand fast, for there is fire in that finger.',
      'There is a window here. This autumn the folk took up their pebbles and turned his lords out of both the councils, and they have not gone home. There are lanterns on the road from here to the river, thousands upon thousands.',
      'No one paid them to come. They have not come to cheer.',
      'Go up.'
    ] }
];

const Fallen = {
  // Whoever sits on this floor (nobody does in the penthouse).
  journal() { return JOURNALS[state.depth - 1]; },

  // The picture of a fallen adventurer in their own colors: SPRITES.fallen, with its cloak (G),
  // folds (g), hair (B) and skin (f) swapped for the four in `look`.
  sprite(look) {
    const name = `fallen_${look}`;
    if (!SPRITES[name]) SPRITES[name] = SPRITES.fallen.map(row => row.replace(/[GgBf]/g, c => look['GgBf'.indexOf(c)]));
    return name;
  },

  // After each of your steps: say so, once, when they come into view.
  notice() {
    const fallen = state.level.fallen;
    if (!fallen || fallen.seen || !this.journal() || !GameMap.isVisible(fallen.x, fallen.y)) return;
    fallen.seen = true;
    UI.log('In a corner of the room, a fallen adventurer sits with an open journal.');
  },

  // Step up to them: read the page.
  visit() {
    const journal = this.journal(), fallen = state.level.fallen;
    if (!journal || !fallen) return;
    if (!fallen.read) UI.log(`You read the journal of ${journal.name}, and copy out the page.`);
    fallen.read = true;
    const pages = this.pages();
    if (!pages.includes(state.depth)) {
      pages.push(state.depth);
      pages.sort((a, b) => a - b);
      UI.updateHud();
    }
    UI.journal(journal, this.sprite(journal.look));
  },

  /* ---- the pages you've collected ---- */
  // Their floors, from the bottom up. (A hero saved before pages were kept starts with this floor's, if read.)
  pages() {
    const p = state.player;
    if (!p.pages) p.pages = state.level.fallen && state.level.fallen.read ? [state.depth] : [];
    return p.pages;
  },

  // Read them: from the first page, or wherever you left off.
  open() {
    const pages = this.pages();
    if (state.screen !== 'explore' || state.modal || !pages.length) return;
    this.show(Math.max(0, pages.indexOf(state.player.bookmark)));
  },

  show(i) {
    const pages = this.pages(), floor = pages[i], journal = JOURNALS[floor - 1];
    if (!journal) return;
    state.player.bookmark = floor;
    UI.journal(journal, this.sprite(journal.look), { floor, at: i + 1, of: pages.length, turn: (step) => this.show(i + step) });
  }
};
