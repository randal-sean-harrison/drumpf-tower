/* DRUMPF TOWER — sprites.js
   Original 16x16 pixel art stored as text. Each character is a palette key,
   "." is transparent. Edit the strings to redraw anything. */

const PALETTE = {
  k: '#0b0b0f', w: '#f1eee2', s: '#b9bcc8', d: '#6c7080',
  r: '#d9534f', g: '#7bc67e', G: '#3f7d4a', y: '#f2c14e',
  b: '#8a5a33', B: '#5a3820', p: '#9d7bd8', P: '#5d4490',
  u: '#5b8fd9', U: '#35588f', f: '#e8b890', e: '#444a60',
  n: '#e8909a', o: '#dd6d3c', R: '#8f2f35'
};

const SPRITES = {
  knight: [
    '................',
    '.....rr.........',
    '.....wr.........',
    '....wwww.....w..',
    '...wwwwww....w..',
    '...wkkkkw....w..',
    '...wwwwww....w..',
    '....wssw.....w..',
    '..sswwwwss..yyy.',
    '.sdswwwwwwwwwb..',
    '.sds.wwww....b..',
    '.sds.yyyy.......',
    '..s..wssw.......',
    '.....w..w.......',
    '.....w..w.......',
    '....ss..ss......'
  ],
  paladin: [
    '................',
    '.....yyyy.......',
    '....yssssy..ssss',
    '....ssssss..ssss',
    '....skyyks..ssss',
    '....skkkks...b..',
    '....ssyyss...b..',
    '.....syys....b..',
    '.yyysssyssss.b..',
    '.yuyssyyysssfb..',
    '.yyy.ssys....b..',
    '.yuy.yyyy....b..',
    '..y..syys.......',
    '.....s..s.......',
    '.....y..y.......',
    '....yy..yy......'
  ],
  ranger: [
    '................',
    '.....GGGG.......',
    '....GGGGGG..b...',
    '...GGffffGG.sb..',
    '...GGfkfkGG.s.b.',
    '...GGffffGG.s.b.',
    '....GGffGG..s.b.',
    '..bGGGGGGGG.s.b.',
    '..bGGGggGGGGffb.',
    '..bGGGggGGG.s.b.',
    '..b.bbyybb..sb..',
    '....GGGGGG..b...',
    '....GG..GG......',
    '....gg..gg......',
    '....bb..bb......',
    '...BBB..BBB.....'
  ],
  thief: [
    '................',
    '................',
    '.....eeee.......',
    '....eeeeee......',
    '...eeffffee.....',
    '...eefkfkee..w..',
    '...eerrrree..w..',
    '....errrre...w..',
    '....dddddd...w..',
    '...ddbbbbdd.yyy.',
    '..ddddbbddddfb..',
    '..f.dddddd......',
    '....bbyybb......',
    '....dd..dd......',
    '....dd..dd......',
    '...BBB..BBB.....'
  ],
  wizard: [
    '................',
    '.......u........',
    '......uu.....y..',
    '.....uuu....yyy.',
    '.....uyuu....y..',
    '....uuuuu....b..',
    '..UUUUUUUUU..b..',
    '.....fkfk....b..',
    '.....ffff....b..',
    '....wwwwww...b..',
    '...uuwwwwuu..b..',
    '..uuuuwwuuuuff..',
    '..u.uuuuuu...b..',
    '....uuyyuu...b..',
    '...uuuuuuuu..b..',
    '..UUUUUUUUUU.b..'
  ],
  sorcerer: [
    '................',
    '.....rrrr.......',
    '....rrrrrr......',
    '...rrffffrr.....',
    '...rfkffkfr..uu.',
    '...rrffffrr.uwwu',
    '....rffffr..uwwu',
    '.....PPPP....uu.',
    '...pPPyyPPp..f..',
    '..ppPPPPPPppff..',
    '..f.PPyyPP......',
    '....PPPPPP......',
    '....PPPPPP......',
    '...PPPPPPPP.....',
    '...PPyPPyPP.....',
    '..yyyyyyyyyy....'
  ],
  cleric: [
    '................',
    '......yyyy......',
    '.....wwwwww..ss.',
    '.....wffffw.ssss',
    '.....fkffkf.ssss',
    '.....ffffff..ss.',
    '......ffff...b..',
    '....wwyyyyww.b..',
    '...wwwwyywwwwb..',
    '..wwwyyyyyywff..',
    '..f.wwwyywww.b..',
    '....wwwyyww..b..',
    '....wwwwwww.....',
    '...wwwwwwwww....',
    '...wwwwwwwww....',
    '..yyyyyyyyyyy...'
  ],
  rat: [
    '................',
    '................',
    '................',
    '................',
    '.........nn.....',
    '........dnnd.nn.',
    '.......dddddddd.',
    '....ssssssddrdd.',
    '...ssssssssddddd',
    '..ssssssssssdddn',
    '.nsssssssssssww.',
    'n.sssssssssss...',
    'n..ss.ss..ss.ss.',
    '.n.nn.nn..nn.nn.',
    '..nnn...........',
    '................'
  ],
  spider: [
    '.......s........',
    '.......s........',
    '.......s........',
    '......dddd......',
    '.....ddPPdd.....',
    '.d..ddPPPPdd..d.',
    'd.d..ddPPdd..d.d',
    'd..d..dddd..d..d',
    '....dddddddd....',
    '..ddddrddrdddd..',
    '.d..dddddddd..d.',
    'd..d.drwwrd.d..d',
    'd.d..dddddd..d.d',
    '..d...w..w...d..',
    '.d............d.',
    '................'
  ],
  imp: [
    '.......y........',
    '......yoy.......',
    '......yoy.......',
    '.......w........',
    '...R.wwwww.R....',
    '...RRrrrrrRR....',
    '....rryrryrr....',
    '....rrrrrrrr....',
    '.....rkwwkr.....',
    '..RR..rrrr..RR..',
    '.R.RRrrrrrrRR.R.',
    '.....rroorr...R.',
    '.....rrrrrr..R..',
    '......r..rRRR...',
    '.....rr..rr.....',
    '....RR....RR....'
  ],
  monk: [
    '................',
    '.....ffff....g..',
    '....BBffBB..gwg.',
    '....BffffB...g..',
    '....fkffkf...B..',
    '....ffffff...B..',
    '.....fwwf....B..',
    '...bbbwwbbb..B..',
    '..bbbbbbbbbb.B..',
    '..bbbbbbbbbbbf..',
    '..fbyyyyyyyb.B..',
    '...bbbybbbb..B..',
    '...bbbybbbb..B..',
    '...bbbbbbbb..B..',
    '..bbbbbbbbbb.B..',
    '....ff..ff......'
  ],
  bat: [
    '................', '................', '................',
    'P..............P', 'PP....P..P....PP', 'PPP...PPPP...PPP',
    'PPPPPPPrPrPPPPPP', 'PPPPPPPPPPPPPPPP', 'PP.PPPPwwPPPP.PP',
    'P...PPPPPPPP...P', '.....P.PP.P.....', '................',
    '................', '................', '................', '................'
  ],
  slime: [
    '................', '................', '................', '................',
    '................', '......gggg......', '....gggggggg....', '...ggwggggggg...',
    '..ggwggggggggg..', '..gggkkgggkkgg..', '.ggggkkgggkkggg.', '.gggggggggggggg.',
    '.gggggkkkkggggg.', 'ggggggggggggggGG', 'GGGGGGGGGGGGGGGG', '................'
  ],
  goblin: [
    '................', '................', 'G.....gggg.....G', 'GG...gggggg...GG',
    '.GGggggggggggGG.', '...ggyggggygg...', '...gggggggggg...', '....ggkwwkgg....',
    '.....gggggg.....', '...bbbbbbbbbb.s.', '..g.bbbbbbbb.gs.', '..g.bbyybbbb.gs.',
    '....bbbbbbbb..b.', '.....gg..gg.....', '.....gg..gg.....', '....ggg..ggg....'
  ],
  skeleton: [
    '................', '.....wwwwww.....', '....wwwwwwww....', '....wkkwwkkw....',
    '....wkkwwkkw....', '....wwwkkwww....', '.....wkwkww.....', '.......ww.......',
    '...wwwwwwwwww...', '..w..wkwwkw..w..', '..w...wwww...w..', '..w..wkwwkw..w..',
    '......wwww......', '.....ww..ww.....', '.....w....w.....', '....ww....ww....'
  ],
  ogre: [
    '................', '.....bbbbbb.....', '....bbbbbbbb....', '....bkybbykb....',
    '....bbbbbbbb....', '....bwkkkkwb....', '.bbbbbbbbbbbbbb.', 'bbbbbbbbbbbbbbbb',
    'bb.bbBBBBBBbb.bb', 'bb.bBBBBBBBBb.bb', 'bb.bBBBBBBBBb.bb', 'yy.BBByyyyBBB.yy',
    '....BBBBBBBB....', '....bbb..bbb....', '....bbb..bbb....', '...BBBB..BBBB...'
  ],
  wraith: [
    '................', '......PPPP......', '....PPPPPPPP....', '...PPPkkkkPPP...',
    '...PPkkkkkkPP...', '...PPkykkykPP...', '...PPkkkkkkPP...', '..pPPPkkkkPPPp..',
    '.ppPPPPPPPPPPpp.', 'pp.PPPPyyPPPP.pp', 'w..PPPPPPPPPP..w', '...PPPPPPPPPP...',
    '..PPPPPPPPPPPP..', '..PP.PPPPPP.PP..', '..P...PP.P...P..', '................'
  ],
  chest: [
    '................', '................', '................', '................',
    '....bbbbbbbb....', '...bbbbbbbbbb...', '..bBBBBBBBBBBb..', '..yyyyyyyyyyyy..',
    '..bbbbbyybbbbb..', '..bbbbbykbbbbb..', '..bbbbbbbbbbbb..', '..bBBBBBBBBBBb..',
    '..yy........yy..', '................', '................', '................'
  ],
  mimic: [
    '................', '..BBBBBBBBBBBB..', '.BbbbbbbbbbbbbB.', '.ByyyyyyyyyyyyB.',
    '.BbrkbbbbbbrkbB.', '.BbbbbbbbbbbbbB.', '.BwkwkwkwkwkwkB.', '.BkkkkkkkkkkkkB.',
    '.BkkkkrrrrkkkkB.', '.BkkkrrrrrrkkkB.', '.BkwkwkwkwkwkwB.', '.BbbbbbyybbbbbB.',
    '.ByyyyyyyyyyyyB.', '.BbbbbbbbbbbbbB.', '..BBBBBBBBBBBB..', '................'
  ],
  floortrap: [
    '................', '................', '..RRRRRRRRRRRR..', '..R..........R..',
    '..R.s..s..s..R..', '..R.d..d..d..R..', '..R..........R..', '..R..s..s..s.R..',
    '..R..d..d..d.R..', '..R..........R..', '..R.s..s..s..R..', '..R.d..d..d..R..',
    '..R..........R..', '..RRRRRRRRRRRR..', '................', '................'
  ],
  stairs: [
    'dddddddddddddddd', 'dkkkkkkkkkkkkkkd', 'dsssssssssssssdd', 'dkdddddddddddddd',
    'dkkkksssssssssdd', 'dkkkkddddddddddd', 'dkkkkkkssssssssd', 'dkkkkkkddddddddd',
    'dkkkkkkkkssssssd', 'dkkkkkkkkddddddd', 'dkkkkkkkkkkssssd', 'dkkkkkkkkkkddddd',
    'dkkkkkkkkkkkkssd', 'dkkkkkkkkkkkkddd', 'dkkkkkkkkkkkkkkd', 'dddddddddddddddd'
  ]
};

// Draw a sprite into a canvas context, scaled to `size` x `size` pixels.
function drawSprite(ctx, name, x, y, size, flip) {
  const rows = SPRITES[name];
  const px = size / 16;
  rows.forEach((row, ry) => {
    for (let rx = 0; rx < 16; rx++) {
      const color = PALETTE[row[rx]];
      if (!color) continue;
      const col = flip ? 15 - rx : rx;
      ctx.fillStyle = color;
      // Round both edges so neighbouring pixels meet exactly at any scale.
      const x0 = Math.round(x + col * px), y0 = Math.round(y + ry * px);
      ctx.fillRect(x0, y0, Math.round(x + (col + 1) * px) - x0, Math.round(y + (ry + 1) * px) - y0);
    }
  });
}

// Fill a whole portrait canvas with one sprite.
function drawPortrait(canvas, name, flip) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawSprite(ctx, name, 0, 0, canvas.width, flip);
}
