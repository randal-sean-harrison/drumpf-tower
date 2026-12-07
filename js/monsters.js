/* DRUMPF TOWER — monsters.js
   Every monster in the tower. This file is just the list, so it is the only
   one you need to open to rename them or rewrite their descriptions.
   How they fight is in combat.js. */

/* ---- EDIT YOUR MONSTERS HERE ----
   name          the type of monster, e.g. 'Sewer Rat' (shown in parentheses)
   personalName  what this one is called
   description   a sentence or two, shown under the name
   sprite        which picture in sprites.js
   level         also the earliest depth-tier it shows up
   hp, attack    hit points, and the sides of its attack die
   curse         optional: chance that a hit also drains 1 point from an ability
   intro         finishes the line "A Sewer Rat ..." when a fight starts
   trapOnly      optional: true means it only appears from a trapped chest
   Keep personalName and description inside double quotes, so apostrophes are
   fine. To use a double quote inside them, write \" instead. */
const MONSTERS = [
  {
    name: 'Belfry Bat',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'bat', level: 1, hp: 6, attack: 4,
    intro: 'flaps at your face.'
  },
  {
    name: 'Cellar Pudding',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'slime', level: 1, hp: 9, attack: 4,
    intro: 'wobbles menacingly.'
  },
  {
    name: 'Sewer Rat',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'rat', level: 1, hp: 7, attack: 4,
    intro: 'eyes your bootlaces hungrily.'
  },
  {
    name: 'Cobweb Spider',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'spider', level: 1, hp: 8, attack: 4, curse: 0.08,
    intro: 'drops in on a very smug thread.'
  },
  {
    name: 'Candle Imp',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'imp', level: 2, hp: 11, attack: 6, curse: 0.10,
    intro: 'would love to set you alight.'
  },
  {
    name: 'Mildew Goblin',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'goblin', level: 2, hp: 12, attack: 6,
    intro: 'demands a toll.'
  },
  {
    name: 'Sulking Skeleton',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'skeleton', level: 3, hp: 16, attack: 8, curse: 0.12,
    intro: 'rattles with resentment.'
  },
  {
    name: 'Gravel Ogre',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'ogre', level: 4, hp: 26, attack: 10,
    intro: 'was having a nap.'
  },
  {
    name: 'Rent Wraith',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'wraith', level: 5, hp: 30, attack: 12, curse: 0.20,
    intro: 'says you owe back-rent.'
  },
  {
    name: 'Coffer Mimic',
    personalName: "John Smith",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore.",
    sprite: 'mimic', level: 1, hp: 10, attack: 6, trapOnly: true,
    intro: 'was never a chest at all.'
  }
];
