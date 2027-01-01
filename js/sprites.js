/* DRUMPF TOWER — sprites.js
   Original 16x16 pixel art stored as text. Each character is a palette key,
   "." is transparent. Edit the strings to redraw anything. */

const PALETTE = {
  k: '#0b0b0f', w: '#f1eee2', s: '#b9bcc8', d: '#6c7080',
  r: '#d9534f', g: '#7bc67e', G: '#3f7d4a', y: '#f2c14e',
  b: '#8a5a33', B: '#5a3820', p: '#9d7bd8', P: '#5d4490',
  u: '#5b8fd9', U: '#35588f', f: '#e8b890', e: '#444a60',
  n: '#e8909a', o: '#dd6d3c', R: '#8f2f35',
  c: '#4fb3a5', m: '#8a9a3c', l: '#c8a165'   // teal, moss, tan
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
    '................', '...R......R.....', '...RR....RR..y..', '....wwwwww..yyR.',
    '...rwwwwwwr...R.', '..rrrrrrrrrr..R.', '..r.ryrryr.r..R.', '....rrrrrr....R.',
    '....rkwwkr...R..', '.RR..rrrr..R.R..', 'RRRRrrrrrrRRRR..', 'RR.RrroorrR.RR..',
    '....rrrrrr.RR...', '.....r..rRRR....', '....rr..rr......', '...RR....RR.....'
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
  kenku: [
    '................', '.....eeeee......', '....eeeeeee.....', '...eeewkeee.....',
    '.yyyeeeeeee.....', 'yyyyyeeeeee.....', '....BeeeeeBB....', '...BBBeeeBBBB...',
    '..bBBBBBBBBBBb..', '..bbBBBBBBBBbb..', '.ebbbBBBBBBbbbyy', '.e.bbbBBBBbbbyyy',
    '...bbbbBBbbbb.y.', '...bb.bbbb.bb...', '.....y....y.....', '....yyy..yyy....'
  ],
  goblin: [
    '................', '................', 'G.....gggg.....G', 'GG...gggggg...GG',
    '.GGggggggggggGG.', '...ggyggggygg...', '...gggggggggg...', '....ggkwwkgg....',
    '.....gggggg.....', '...bbbbbbbbbb.s.', '..g.bbbbbbbb.gs.', '..g.bbyybbbb.gs.',
    '....bbbbbbbb..b.', '.....gg..gg.....', '.....gg..gg.....', '....ggg..ggg....'
  ],
  animatedarmor: [   // a gap where the neck should be: nobody is in there
    '..s.............', '.sss..ssssss....', '.sss.ssssssss...', '.ss..skkkkkks...',
    '..b..ssssssss...', '..b..sdsdsdss...', '..b.............', '..bsssssssssss..',
    '..sssdssssdsss..', '..b.sdssssds.ss.', '..b..ssddss..ss.', '..b..dddddd.....',
    '..b..ss..ss.....', '..b..ss..ss.....', '..b..dd..dd.....', '..b.sss..sss....'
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
  cultfanatic: [
    '................', '.....yyyyyy.....', '....yyyyyyyy..f.', '....yffffffy..f.',
    '....yfkffkfy.PP.', '....yffffffy.PP.', '....yyfkkfyy.PP.', '....yyffffyy.PP.',
    '...PPPPPPPPPPPP.', '..PPPPPyyPPPPP..', '.yyyPPPyyPPP....', 'sssssPPyyPPP....',
    '.sss.PPyyPPP....', '....PPPyyPPPP...', '....PPPyyPPPP...', '...PPPPPPPPPPP..'
  ],
  wraith: [   // not used at the moment
    '................', '......PPPP......', '....PPPPPPPP....', '...PPPkkkkPPP...',
    '...PPkkkkkkPP...', '...PPkykkykPP...', '...PPkkkkkkPP...', '..pPPPkkkkPPPp..',
    '.ppPPPPPPPPPPpp.', 'pp.PPPPyyPPPP.pp', 'w..PPPPPPPPPP..w', '...PPPPPPPPPP...',
    '..PPPPPPPPPPPP..', '..PP.PPPPPP.PP..', '..P...PP.P...P..', '................'
  ],
  /* ---- the floor headliners (monsters.js), in floor order ---- */
  kobold: [
    '................', '................', '..s.....B..B....', '.sss....oooo....',
    '..d....oooooo...', '..d...ooyooyoo..', '..d...oooooooo..', '..d....okwwko...',
    '..d.....oooo....', '..ddoobbbbbboo..', '..d..obbbbbb.o..', '..d...bbbbbb..o.',
    '..d...oo..oo...o', '..d...oo..oo..o.', '.....ooo..ooo...', '................'
  ],
  goblinraider: [
    '................', '.....GGGGGG.....', '....GGGGGGGG....', 'G..GGggggggGG..G',
    'GGGGgrggggrgGGGG', '...GggggggggG...', '....gkwkwkkg....', '.....gggggg.....',
    '...BBBBBBBBBB...', '..gBBBBBBBBBBg..', '..g.BBByyBBB.gs.', '.....BBBBBB...s.',
    '.....gg..gg.....', '.....gg..gg.....', '....ggg..ggg....', '................'
  ],
  grimlock: [
    '................', '....dddddddd....', '...skskssksks...', '...ssksssskss...',
    '...skskssksks...', '...ssssssssss...', '....sskkkkss....', '....sswwwwss....',
    '..ssdddddddds...', '.ss.dddddddd.ss.', '.s..dddddddd..BB', '.s..eeeeeeee.BB.',
    '....dddddddd....', '....ss....ss....', '....ss....ss....', '...sss....sss...'
  ],
  zombie: [
    '................', '.....mmmmm......', '....mGmmmmm.....', '....mkmmkmm.....',
    '....mmmmmmm.....', '.....mRRmm......', '......mmm.......', '...uuuuuuu......',
    '..uuuuuuummmmm..', '..uuUuuuu.......', '..uuuuUuu.......', '...uuuuuu.......',
    '...BBB.BB.......', '...mm..mm.......', '...mm...mm......', '..mmm...mmm.....'
  ],
  blight: [
    '................', '..B....B....B...', '...B..BB...B....', '....BBbBB.B.....',
    '.....BbbbB......', '....mBbbbBm.....', '...mmbrbrbmm....', '...mbbbbbbbm....',
    '..B.bbkkkbb.B...', '.B..bbbbbbb..B..', 'B...BbbbbbB...B.', '.....bbbbb......',
    '.....B.B.B......', '....B..B..B.....', '...B...B...B....', '................'
  ],
  rustmonster: [
    '................', '................', '.o............o.', '..o..........o..',
    '...o........o...', '....o.oooo.o....', '.....oooooo.....', '....ookookoo....',
    '...oRoRoRoRoo...', '..ooRoRoRoRooo..', '..oooooooooooo..', '..RRRRRRRRRRRRo.',
    '...R.R...R.R..o.', '...R.R...R.R.ooo', '................', '................'
  ],
  gnome: [
    '................', '.......r........', '......rrr.......', '......rrr.......',
    '.....rrrrr......', '....rrrrrrr.....', '.....fkffkf.....', '.....ffnfff.....',
    '....wwwwwww.....', '....wwwwwww.....', '...uuwwwwwuu....', '..f.uuuwuuu.f...',
    '....uuuuuuu.....', '....bb...bb.....', '...bbb...bbb....', '................'
  ],
  satyr: [
    '................', '....d......d....', '....dd....dd....', '.....dbbbbd.....',
    '.....ffffff.....', '.....fkffkf.....', '.....ffkkff.....', '......bbbb......',
    '....ffffffff....', '...ff.ffff.yy...', '...f..ffff.yy...', '.....bbbbbb.....',
    '.....bb..bb.....', '......b..b......', '.....bb..bb.....', '.....kk..kk.....'
  ],
  orc: [
    '................', '.....GGGGGG.....', '....GGGGGGGG....', '....GrGGGGrG....',
    '....GGGGGGGG....', '....GwGkkGwG....', '.....GGGGGG.....', '...GBBBBBBBBG...',
    '..GGBBBBBBBBGG..', '..GGBBBRRBBBGGss', '..G.BBBBBBBB.Gds', '....BBBBBBBB..d.',
    '....GGG..GGG..d.', '....GGG..GGG....', '...BBBB..BBBB...', '................'
  ],
  hobgoblin: [
    '................', '.....ssssss.....', '....ssssssss....', '....soooooos....',
    '....oyooooyo....', '....oooooooo....', '.....okkkko.....', '...ssssssssss...',
    '..ossdssssdsso..', '..o.ssssssss.ow.', '....ssRRRRss..w.', '....ssssssss..w.',
    '....ooo..ooo..y.', '....sss..sss....', '...ssss..ssss...', '................'
  ],
  gnoll: [
    '................', '....ll....ll....', '....lll..lll....', '.....llllll.....',
    '....llkllkll....', '....llllllll....', '.....lBBBBl.....', '.....lBkkBl.....',
    '......lwwl......', '...lllbllblll...', '..ll.lbllbll.ll.', '..l..BBBBBBB..l.',
    '.....lll.lll....', '.....ll...ll....', '....lll...lll...', '................'
  ],
  cockatrice: [
    '................', '....rr..........', '...rrr..........', '...yyyy.........',
    '.oyykyy.........', '..yyyyy...P..P..', '...yyyy..PP.PP..', '...ywwww.PPPPP..',
    '...wwwwwwwPPPP..', '....wwwwwwwPP...', '....wwwwwwwww...', '.....wwwwwwwgg..',
    '......o..o..ggg.', '......o..o...gg.', '.....oo.oo......', '................'
  ],
  wererat: [
    '................', '....nn....nn....', '....nb....bn....', '.....bbbbbb.....',
    '....bbrbbrbb....', '....bbbbbbbb....', '......bbbb......', '.......nn.......',
    '...bbbbbbbbbb...', '..bb.BBBBBBb.bb.', '..f..BBBBBBB..f.', '.....BBBBBBB....',
    '.....bb...bb....', '.....bb...bbnnn.', '....bbb..bbb...n', '..............n.'
  ],
  fallenking: [   // the Fallen King: a faded king, crown askew, dripping a little
    '................', '....y.yy.y......', '....yyyyyy......', '....ssssss......',
    '...Bsrssrs......', '...BssssssB.....', '...B.skks.B.....', '......ss..B.....',
    '...eeeeeeee.....', '..eeePyyPeee....', '..ee.PPPP.ee....', '.ss.PPPPPP.ssy..',
    '.y..PPPPPP..s...', '...ePPPPPPe.....', '...e.PP.PPe.....', '.....P...P......'
  ],
  ghoul: [
    '................', '.....eeeeee.....', '....eeeeeeee....', '....eyeeeeye....',
    '....eeeeeeee....', '....ekwkwkwe....', '.....eRRRRe.....', '......eRRe......',
    '...eeeeeeeeee...', '..e.eeeeeeee.e..', '.e..eeeeeeee..e.', 'ww..BBBBBBBB..ww',
    '....BBBBBBBB....', '....ee....ee....', '....ee....ee....', '...eee....eee...'
  ],
  harpy: [
    '................', '......BBBB......', '.....BffffB.....', '.....fkffkf.....',
    '.....ffRRff.....', '......ffff......', 'bb...bffffb...bb', 'bbb.bbbffbbb.bbb',
    'bbbbbbbbbbbbbbbb', '.bbbbbBBBBbbbbb.', '..bb..BBBB..bb..', '......BBBB......',
    '.......BB.......', '......y..y......', '.....yy..yy.....', '................'
  ],
  willowisp: [
    '................', '................', '................', '.......cc.......',
    '.....cuuuuc.....', '....cuwwwwuc....', '...cuwwwwwwuc...', '...cuwwkwkwuc...',
    '...cuwwwwwwuc...', '....cuwwwwuc....', '.....cuuuuc.....', '......cuuc......',
    '.......cc.......', '........c.......', '.......c........', '................'
  ],
  bugbear: [
    '................', '...b........b...', '...bb.bbbb.bb...', '....bbbbbbbb....',
    '....bybbbbyb....', '....bbBBBBbb....', '....bBkwwkBb....', '...bbbbbbbbbb...',
    '..bbbbbbbbbbbb..', '.bb.bbbBBbbb.bb.', '.bb.bbbbbbbb.bbs', '.b..BBBBBBBB..ds',
    '....bbbbbbbb..d.', '....bbb..bbb....', '....bbb..bbb....', '...BBBB..BBBB...'
  ],
  lizardshaman: [
    '..ww..w......w..', '.wkkw.ww....ww..', '..ww..wbBBBBbw..', '..b...bBBBBBBb..',
    '..b..bBrrwwuuBb.', '..b..bBrywwyuBb.', '..b...bgkkkkgb..', '..b.....gggg....',
    '..bg.ggllllgg...', '..bggggllllgggg.', '..b...gllllg.g..', '..b...BBBBBBG...',
    '..b...gg..ggGG..', '..b...gg..gg.GG.', '..b..ggg..gggGG.', '................'
  ],
  wardrobe: [
    '...BBBBBBBBBB...', '...BbbbBBbbbB...', '...BbrbBBbrbB...', '...BbbbBBbbbB...',
    '...BbbyBBybbB...', '...BwkwkwkwkB...', '...BkkkrrkkkB...', '...BkkrrrrkkB...',
    '...BkwkwkwkwB...', '...BbbbBBbbbB...', '...BbbbBBbbbB...', '...BbbbBBbbbB...',
    '...BBBBBBBBBB...', '...B........B...', '..BB........BB..', '................'
  ],
  mouther: [
    '................', '................', '................', '......nnnn......',
    '....nnwknnnn....', '...nnnnnnwkn....', '..nnRwRnnnnnnn..', '..nwknnnnwknnn..',
    '.nnnnnRwwRnnnnn.', '.nnwknnnnnnnwkn.', 'nnnnnnnRwRnnnnnn', 'nnwknnnnnnwknnnn',
    'RnnnnnnnnnnnnnnR', 'RRRnnnnnnnnnnRRR', '.RRRRRRRRRRRRRR.', '................'
  ],
  bridgetroll: [
    '................', '.....BBBBBB.....', '....mmmmmmmm....', '..mmmmmmmmmmmm..',
    '..m.mwkmmkwm.m..', '....mmmmmmmm....', '....mkkkkkkm....', '....mkwkkwkm....',
    '...mmmmmmmmmm...', '..mmUUUUUUUUmm..', '..mmmmmmmmmmmm..', 'bb..UUUUUUUU..bb',
    'rrwwrrwwrrwwrrww', 'bb..UUU..UUU..bb', 'bb..mmm..mmm..bb', 'bb.mmmm..mmmm.bb'
  ],
  gargoyle: [
    '................', '..d..........d..', '..dd..dddd..dd..', '.ddd.dssssd.ddd.',
    'ddd..srssrs..ddd', 'dddd.ssssss.dddd', 'ddddd.skks.ddddd', 'dddddssssssddddd',
    '.dddssssssssddd.', '..d.ssssssss.d..', '....ssddddss....', '...ssssssssss...',
    '...ss.ssss.ss...', '..sss.s..s.sss..', '..dddddddddddd..', '..eeeeeeeeeeee..'
  ],
  berserker: [
    '................', '.....BBBBBB..ss.', '....BBBBBBBB.sss', '....BffffffB.sss',
    '....fwkffkwf.sb.', '....ffffffff..b.', '....ffkwwkff..b.', '.....ffkkff...b.',
    '..ffffffffff..b.', '.ffffffkkffffff.', '.ff.ffkkkkff.ff.', '.fe.fffkkfff..b.',
    '....RRRRRRRR..b.', '....bbbbbbbb....', '....bbb..bbb....', '...BBBB..BBBB...'
  ],
  ogrebrute: [   // not used at the moment
    '................', '....llllllll....', '...llllllllll...', '...llkllllkll...',
    '...llllllllll...', '...llwllllwll...', '...lllkkkklll...', '..BBBBBBBBBBBB..',
    '.lBBBBBBBBBBBBl.', 'llBBBBBBBBBBBBll', 'll.BBBBBBBBBB.ll', 'l..bbbbbbbbbb.BB',
    '...bbbbbbbbbb.BB', '....lll..lll..B.', '....lll..lll....', '...BBBB..BBBB...'
  ],
  doppelganger: [
    '................', '.....sssBBB.....', '....ssssBBBB....', '....swwsfkff....',
    '....ssssffff....', '....ssskkfff....', '.....sssfff.....', '...ssssssuuuu...',
    '..ss.sssuuu.uu..', '..s..sssuuu..f..', '..s..sssuuu..f..', '.....sssuuu.....',
    '.....ss..uu.....', '.....ss..uu.....', '....sss..BBB....', '................'
  ],
  plaguedoctor: [
    '................', '.....eeeeee.....', '.....eeeeee.....', '.....dddddd.....',
    '..eeeeeeeeeeee..', '....ewwwwwwe....', '....wwrrwwwe....', '.wwwwwwwwwwe....',
    'wwwwwwwwwwe.....', 'wsss.eeeeee.....', 's..eeeeeeeeee.g.', '..eeeeddeeeeesgg',
    '..se.eddeee..ggg', '....eeddeee.....', '...eeeddeeee....', '...eeeeeeeee....'
  ],
  hag: [
    '................', '....dddddddd....', '...ddddddddddd..', '..dddggggggddd..',
    '..ddgygggyggd...', '...dggggGgggd...', '....ggkkkkgg....', '.....gggggg.....',
    '...PPPPPPPPPP...', '..PPPPPPPPPPPP..', '..gPPPPPPPPPPrr.', '...PPPPPPPPPPrr.',
    '...PPPPPPPPPP...', '..PPPPPPPPPPPP..', '..PP.PPPPPP.PP..', '................'
  ],
  owlbear: [
    '................', '...b........b...', '...bbbbbbbbbb...', '..bwwwwbbwwwwb..',
    '..bwykwbbwkywb..', '..bwwwwyywwwwb..', '..bbbbbyybbbbb..', '.bbbbbbbbbbbbbb.',
    'bbbllllllllllbbb', 'bbbllllllllllbbb', 'yy.llllllllll.yy', '...llllllllll...',
    '...bbbbbbbbbb...', '...bbbb..bbbb...', '..yybbb..bbbyy..', '................'
  ],
  minotaur: [
    '................', '.w............w.', '.ww..........ww.', '..ww.BBBBBB.ww..',
    '...wwBBBBBBww...', '....BrBBBBrB....', '....BBBBBBBB....', '.....bbkkbb.....',
    '.....bbyybb.....', '..BBBBBBBBBBBB..', '.BB.BBBBBBBB.BBs', '.B..BBBBBBBB.Bss',
    '....RRRRRRRR..d.', '....BBB..BBB..d.', '....BBB..BBB....', '...kkkk..kkkk...'
  ],
  mummy: [
    '................', '.....wwwwww.....', '....wsswwssw....', '....wywwwwyw....',
    '....sswwwssw....', '....wwwsswww....', '.....wwssww.....', '...wwwwsswwww...',
    '..wwssswwwssww..', '.ww.wwwssswwwwww', '.s..wwsswwww....', '....wwwwssww....',
    '....sswwwwss....', '....ww....ww....', '....ws....ws....', '...www....www...'
  ],
  wight: [
    '................', '.....eeeeee.....', '....edddddde....', '....duddddud....',
    '....dddddddd....', '....dkwkwkwd....', '.....dddddd.....', '...eeeeeeeeee...',
    '..eeeUeeeeUeee..', '..d.eeeeeeee.du.', '..d.eeeeeeee..u.', '....eeeeeeee..u.',
    '....ddd..ddd..y.', '....eee..eee....', '...eeee..eeee...', '................'
  ],
  basilisk: [
    '................', '................', '................', '................',
    '................', '...........ggg..', '..........gyggg.', '..........ggggkk',
    '...gggggggggggg.', 'gggGGGGGGGGGGg..', '.gGGgGGgGGgGGgg.', '..gggggggggggg..',
    '..g.g.g.g.g.g...', '.gg.gg.gg.gg.gg.', '................', '................'
  ],
  hellhound: [
    '................', '................', '.........R..R...', '.........RR.RR..',
    '.o......oRRRRR..', 'oyo....oyRRyRRR.', '.RR....oyRRRRRRR', '.RRo.ooyoRRRwkwo',
    '..RRRRRRRRRRkooy', '..RRRRRRRRRRRwo.', '..RRRRRRRRRR....', '..RRRR..RRRR....',
    '..RRR....RRR....', '..R.RR...R.RR...', '..R..R...R..R...', '..oo.oo..oo.oo..'
  ],
  manticore: [
    '................', 'PP............PP', 'PPP..oooooo..PPP', 'PPP.oooooooo.PPP',
    'PPPPooffffooPPPP', '.PPPofkffkfoPPP.', '..PPoffkkffoPP..', '....oooffooo....',
    '...llllllllll...', '..llllllllllll.d', '..llllllllllll.d', '..ll.llllll.lldd',
    '..ll.l....l.ll.d', '..ll......ll..ss', '.lll.....lll....', '................'
  ],
  siren: [
    '................', '.....BBBBBB.....', '....BBBBBBBB....', '....BffffffB....',
    '....BfkffkfB....', '.f..BffffffB..f.', '.f..BffRRffB..f.', '.ff.BfRkkRfB.ff.',
    '..ffBBfRRfBBff..', '...fffuuuufff...', '....BffffffB....', '.....cccccc.....',
    '....cccccccc....', '....cccccccc.c..', '.....ccccccccc..', '..dddddddddddcc.'
  ],
  ettin: [
    '................', '..bbbb..bbbb....', '.bffffb.bffffb..', '.fkffkf.fkffkf..',
    '.ffkkff.ffkkff..', '..ffff...ffff...', '.BBBBBBBBBBBBB..', 'fBBBBBBBBBBBBBf.',
    'fBBBBBBBBBBBBBf.', 'f.BBByyyyBBBB.f.', 'f.BBBBBBBBBBB.f.', '..BBBBBBBBBBB...',
    '...fff...fff....', '...fff...fff....', '..BBBB...BBBB...', '................'
  ],
  banshee: [
    '................', '....wwwwwww.....', '...wwsssssww....', '..ww.skssks.ww..',
    '.ww..ssssss..ww.', '.w...sskkss...w.', '.w...sskkss...w.', '.....ssssss.....',
    '...ssssssssss...', '..ss.ssssss.ss..', '.s...ssssss...s.', '....ssssssss....',
    '...ssssssssss...', '...s.ss.ss.s....', '..s..s...s..s...', '.....s....s.....'
  ],
  ghost: [
    '................', '.....uuuuuu.....', '....uwwwwwwu....', '...uwwwwwwwwu...',
    '...uwkkwwkkwu...', '...uwkkwwkkwu...', '...uwwwwwwwwu...', '...uwwwkkwwwu...',
    '..uwwwwkkwwwwu..', '..uwwwwwwwwwwu..', 'uuwwwwwwwwwwwwuu', '..uwwwwwwwwwwu..',
    '..uwwwwwwwwwwu..', '..uwwuuwwuuwwu..', '..uu..uu..uu....', '................'
  ],
  succubus: [
    '................', '....d......d....', '.....dkkkkd.....', '.....knnnnk.....',
    '.....nknnkn.....', 'R....nnrrnn....R', 'RR...knnnnk...RR', 'RRR.kknnnnkk.RRR',
    'RRRRRnnnnnnRRRRR', '.RRR.PPPPPP.RRR.', '..R..nPPPPn..R..', '.....PPPPPP.....',
    '.....nn..nn..R..', '.....nn..nn.R...', '....kkk..kkkRR..', '................'
  ],
  lamia: [
    '................', '....yyyy........', '...yffffy.......', '...yfkfky.......',
    '...yffrfy.......', '....ffff........', '...uuuuuu.......', '..f.ffff.f......',
    '..f.llllllllll..', '...llllllllllll.', '...llllllllllll.', '...ll.ll..ll.ll.',
    '...ll.ll..ll.ll.', '..lll.ll.lll.ll.', '................', '................'
  ],
  blackpudding: [   // slate rather than black, or it vanishes against the background
    '................', '................', '.....dddddd.....', '....deeeeeed....',
    '...deseeeeeed...', '...deeyeeyeed...', '..ddeekeekeedd..', '.deeeeeeeeeeeed.',
    'deeekkkkkkkkeeed', 'deeeekwkkwkeeeed', 'dekeeekkkkeeeked', 'dekeeeeeeeeeeked',
    'deekkeeeeeekkeed', 'eeeeeekeekeeeeee', 'eeekeeeeeeeekeee', '.ee.eee..eee.ee.'
  ],
  shamblingmound: [
    '................', '................', '......mmmm......', '....mmGmmGmm....',
    '...mGmmmmmmGm...', '..mmmmymmymmmm..', '..mGmmmmmmmmGm..', '.mmmmbmmmmbmmmm.',
    '.mGmmmmGmmmmmGm.', 'mmmmmmmmmmmmmmmm', 'GmmbmmmmmGmmmbmG', 'mmmmGmmmmmmmGmmm',
    '.mmmm.mmmm.mmmm.', '.G.m..m..m..m.G.', 'G..G..G..G..G..G', '................'
  ],
  wraithlord: [
    '................', '......eeee......', '....eeeeeeee....', '...eekkkkkkee...',
    '...ekkukkukke...', '...ekkkkkkkke...', '..eeekkkkkkeee..', '.eeeeekkkkeeeee.',
    'ee.eeeeeeeeee.ee', 'ss.eeeeeeeeee.ss', 's..eeeeeeeeee..s', '...eeeeeeeeee...',
    '..eeeeeeeeeeee..', '..ee.eeee.ee.e..', '..e...e...e..e..', '................'
  ],
  revenant: [
    '................', '.....mmmmmm.....', '....mmmmmmmm....', '....mymmmmym....',
    '....mmmmmmmm....', '....mmkwwkmm....', '.....mmmmmm.....', '...ssssssssss...',
    '..ssRRRRRRRRss..', '..m.RRRwwRRR.mw.', '..m.RRRRRRRR..w.', '....RRRRRRRR..w.',
    '....sss..sss..y.', '....mmm..mmm....', '...ssss..ssss...', '................'
  ],
  troll: [
    '................', '......GGGG......', '.....GggggG.....', '....GgrggrgG....',
    '....gggggGggg...', '.....gwkkwgg....', '......gggg......', '...ggGGGGGGgg...',
    '..gg.GGGGGG.gg..', '..g..GGGGGG..g..', '.g...bbbbbb...g.', '.g...bbbbbb...g.',
    'ww...GG..GG...ww', '.....GG..GG.....', '.....gg..gg.....', '....ggg..ggg....'
  ],
  cyclops: [
    '................', '.....ffffff.....', '....ffffffff....', '....ffwwwwff....',
    '....ffwkkwff....', '....ffwwwwff....', '....ffffffff....', '.....fkkkkf.....',
    '..ffffffffffff..', '.ffbbbbbbbbbbff.', '.f.bbbbbbbbbb.f.', '.f.bbbbbbbbbb.BB',
    '...bbbbbbbbbb.BB', '....fff..fff..B.', '....fff..fff....', '...bbbb..bbbb...'
  ],
  medusa: [
    '................', '..g..g.g.g..g...', '...gg.gggg.gg...', '..gggggggggggg..',
    '.g.gffffffg.g...', '...gfrffrfg.....', '...gffkkffg.....', '....ffffff......',
    '...GGGGGGGG.....', '..fGGGGGGGGf....', '..f.GGGGGG.f....', '....GGGGGG......',
    '...GGGGGGGG.....', '...GGGGGGGG.....', '..GGGGGGGGGG....', '................'
  ],
  spiritnaga: [
    '................', '.....PPPPPP.....', '....PPkkkkPP....', '...PPkffffkPP...',
    '...PPkrffrkPP...', '...PPkffffkPP...', '....PPkffkPP....', '.....PprrpP.....',
    '......prrp......', '......prrp....p.', '..PPPPprrpPPP.p.', '.PpppppyypppPPp.',
    '.PpPPPPPPPPpPP..', '..PPppppppppPPP.', '.PppPPPPPPPPppP.', '..PPPPPPPPPPPP..'
  ],
  couatl: [
    '................', 'r..............r', 'ry............yr', 'ryu...cccc...uyr',
    '.ryu.ccyccc.uyr.', '..ryuccccccuyr..', '...ryucrrcuyr...', '....ryccccyr....',
    '......cccc......', '....cccccc......', '...cc....cc.....', '...cc.ccccc.....',
    '...ccccc..cc....', '....ccccccc.....', '..........ccc...', '................'
  ],
  chimera: [
    '................', '................', '................', '........d..d....',
    '........ssss....', '.oooo....sks....', 'oooooo...ss...g.', 'ollllo..llll.gyg',
    'olkllolllllll.g.', 'olwwllllllllllg.', '.oollllllllllgg.', '..llllllllllll..',
    '..ll.ll..ll.ll..', '..ll.ll..ll.ll..', '.lll.lll.lll.lll', '................'
  ],
  wyvern: [
    '................', 'BB............BB', 'BbB....GG....BbB', 'BbbB..GyyG..BbbB',
    'BbbbB.GGGG.BbbbB', 'BbbbbBGkkGBbbbbB', '.BbbbbGGGGbbbbB.', '..BbbGGGGGGbbB..',
    '...BB.GGGG.BB...', '......GGGGG.....', '......G..GGG....', '......G...GGG...',
    '.....yy....GGd..', '............dd..', '................', '................'
  ],
  drider: [
    '................', '......wwww......', '.....wPPPPw.....', '.....wrPPrw.....',
    '.....wPPPPw.....', '......PPPP......', '....PPPPPPPP....', '...P.PPPPPP.P...',
    '...P.eeeeee.P...', '..d.eeeddeee.d..', '.d.eeeerreeee.d.', 'd.d.eeerreee.d.d',
    'd.d..eeeeee..d.d', 'd..d..d..d..d..d', '..d..........d..', '................'
  ],
  cloaker: [   // a cloak spread wide, with a face in its red lining
    '................', 'p..............p', 'PP....pppp....PP', 'PPP..pPPPPp..PPP',
    'PRPPpPPPPPPpPPRP', 'PRRPPRRRRRRPPRRP', 'PRRRRRyRRyRRRRRP', 'PRRRRRkRRkRRRRRP',
    '.PRRRkkkkkkRRRP.', '.PRRRkwkkwkRRRP.', '..PRRRkkkkRRRP..', '..PRPRRRRRRPRP..',
    '...P.PRRRRP.P...', '......PRRP......', '.......PP.......', '.......P........'
  ],
  hydra: [
    '................', '.ggg..ggg..ggg..', '.gyg..gyg..gyg..', '.ggk..ggk..ggk..',
    '..g....g....g...', '..g....g....g...', '..gg...g...gg...', '...gg..g..gg....',
    '....GGGGGGG.....', '...GGGGGGGGG....', '..GGgGGGGGgGG...', '..GGGGGGGGGGGG..',
    '..GG.GG..GG.GGg.', '..GG.GG..GG.GG.g', '.ggg.ggg.ggg.ggg', '................'
  ],
  dinosaur: [
    '................', '................', '..GGGGG.........', '.GGyGGGG........',
    '.GGGGGGGG.......', '.GwkwkGGG.......', '..GGGGGGG.......', '.....GGGGG......',
    '....GGgGGGGG....', '...G.GgggGGGGG..', '.....GggggGGGGGG', '.....GGGGGGG..GG',
    '......GG..GG....', '......GG..GG....', '.....GGG.GGG....', '................'
  ],
  golem: [
    '................', '.....dddddd.....', '....dssssssd....', '....dsossosd....',
    '....dssssssd....', '....ddssssdd....', '..dddddddddddd..', '.ddssssssssssdd.',
    '.ddssessssessdd.', '.dd.ssssssss.dd.', '.ss.ssssssss.ss.', '.ss.dddddddd.ss.',
    '....sss..sss....', '....sss..sss....', '...dddd..dddd...', '................'
  ],
  genie: [
    '................', '.......kk.......', '.....uuuuuu.....', '....uuuuuuuu....',
    '....uyuuuuyu....', '....uuuuuuuu....', '.....ukkkku.....', '..uuuuuuuuuuuu..',
    '.uu.uuuuuuuu.uu.', '.yy.uuuuuuuu.yy.', '....yyyyyyyy....', '.....uuuuuu.....',
    '......uuuuu.....', '.......uuu......', '........uu......', '.........u......'
  ],
  rakshasa: [
    '................', '....o......o....', '....oooooooo....', '...okooooooko...',
    '...ooyooooyoo...', '...okowwwwoko...', '....oowkkwoo....', '.....owwwwo.....',
    '...PPPPPPPPPP...', '..PPPyPPPPyPPP..', '.o.PPPyyyyPPP.o.', '...PPPPPPPPPP...',
    '...PPPPPPPPPP...', '..PPPPPPPPPPPP..', '..yyyyyyyyyyyy..', '................'
  ],
  vampire: [
    '................', '.....eeeeee.....', '....eeeeeeee....', 'R...ewweewwe...R',
    'RR..wrwwwwrw..RR', 'RRR.wwwwwwww.RRR', 'RRRR.wkkkkw.RRRR', 'RRRReewkkweeRRRR',
    'RRRReeewweeeRRRR', 'RRRReeerreeeRRRR', '.RRReeewweeeRRR.', '.RRReeeeeeeeRRR.',
    '..RReeeeeeeeRR..', '..RReee..eeeRR..', '...Reee..eeeR...', '....ddd..ddd....'
  ],
  greendragon: [
    '................', '.G............G.', 'GgG....dd....GgG', 'GggG..gggg..GggG',
    'GgggG.gyyg.GgggG', 'GggggGggggGggggG', '.GgggggkkgggggG.', '..GggggwwggggG..',
    '....GggggggG....', '...GggyyyyggG...', '..GggggyyggggG..', '..Ggg.yyyy.gggG.',
    '...GG.gggg.GG.G.', '...gg......gg.G.', '..ggg......gggG.', '................'
  ],
  purpleworm: [
    '......pppp......', '....pppppppp....', '...ppkkkkkkpp...', '..ppkwkwkwkkpp..',
    '..pkkkRRRRkkkp..', '..pkwkwkwkwkkp..', '..ppkkkkkkkkpp..', '...PppppppppP...',
    '...PPppppppPP...', '....PppppppP....', '....PPppppPP....', '....PppppppP....',
    '...PPppppppPP...', '..PPPPppppPPPP..', 'BBBBBBBBBBBBBBBB', 'bbBbbBbbbBbbBbbB'
  ],
  dragonturtle: [
    '................', '................', '................', '................',
    '.....d.d.d......', '....UUUUUUU.....', '...UuUuUuUuU....', '..UuuUuuUuuUU.cc',
    '.UuuUuuUuuUuuUcy', '.UUUUUUUUUUUUUcc', '..cccccccccccckw', '..cc.cc..cc.cc..',
    '..cc.cc..cc.cc..', '................', '................', '................'
  ],
  deathknight: [
    '................', '.....eeeeee.....', '....eeeeeeee....', '....ewowwowe....',
    '....ewwwwwwe....', '....ewkwkwke....', '.....eeeeee.....', 'R..eeeeeeeeee..o',
    'RRekkeeeeeekkeoy', 'RRe.eeeeeeee.eo.', 'RR..eeeeeeee..o.', 'RR..eekkkkee..s.',
    'R...eeeeeeee..y.', '....eee..eee....', '...kkkk..kkkk...', '................'
  ],
  homunculus: [
    '................', '................', '.....BBBBBB.....', '....BBBBBBBB....',
    '.b..BllllllB..b.', '.bb.lrrllrrl.bb.', '.bbbllllllllbbb.', '.bbbBBllllBBbbb.',
    '..bbBBwkkwBBbb..', '...b.BBBBBB.b...', '....llllllll....', '...l.llrrll.l...',
    '...l.llrrll.l...', '.....llllll.....', '.....ll..ll.....', '....lll..lll....'
  ],
  demon: [
    '................', 'kk....k..k....kk', 'kkk...kRRk...kkk', 'kkkk.RRRRRR.kkkk',
    'kkkkkRyRRyRkkkkk', '.kkkkRRRRRRkkkk.', '..kkkRwkkwRkkk..', '...RRRRRRRRRR...',
    '..RRRRRRRRRRRR..', '.oRR.RRRRRR.RRs.', 'o.RR.RRRRRR.RRs.', '.o..RRRRRRRR..s.',
    'o...RRR..RRR..y.', '.o..RRR..RRR....', '...kkkk..kkkk...', '................'
  ],
  lich: [                                  // Drumpf himself, the penthouse boss
    '................', '....yyyyyyy.....', '..yyyyyyyyyy....', '.yyy.oooooo.y...',
    '.....kroork.....', '.....oooooo.....', '.....owkwko.....', '......oooo......',
    '...UUUwrrwUUU...', '..UUUUwrrwUUUU..', '.UU.UUUrrUUU.UU.', '.oo.UUUrrUUU.oo.',
    '....UUUrrUUU....', '....UUUUrUUU....', '....UUU..UUU....', '...kkkk..kkkk...'
  ],
  chest: [
    '................', '................', '................', '................',
    '....bbbbbbbb....', '...bbbbbbbbbb...', '..bBBBBBBBBBBb..', '..yyyyyyyyyyyy..',
    '..bbbbbyybbbbb..', '..bbbbbykbbbbb..', '..bbbbbbbbbbbb..', '..bBBBBBBBBBBb..',
    '..yy........yy..', '................', '................', '................'
  ],
  hoard: [   // a headliner's hoard: never trapped (lairs.js)
    '................', '................', '....yyyyyyyy....', '...yyyyyyyyyy...',
    '..yRyyyyyyyyRy..', '..yyyyyyyyyyyy..', '..oooooooooooo..', '..yyyyyuuyyyyy..',
    '..yyyyykkyyyyy..', '..yryyyyyyyygy..', '..yyyyyyyyyyyy..', '..oooooooooooo..',
    '..yy.y..y.y.yy..', '................', '................', '................'
  ],
  shrine: [  // a shrine (shrines.js): candles lit until you pray
    '................', '.......yy.......', '......yyyy......', '.......yy.......',
    '..o...yyyy...o..', '..y..yyyyyy..y..', '..w...yyyy...w..', '..w...y..y...w..',
    '.ssssssssssssss.', '.dddddddddddddd.', '..ddRRRRRRRRdd..', '..ddRyyyyyyRdd..',
    '..ddRRRRRRRRdd..', '..dddddddddddd..', '.eeeeeeeeeeeeee.', '................'
  ],
  shrine_spent: [  // after praying: candles snuffed and smoking, the glow gone grey, the gold dulled
    '................', '.......dd.......', '...s..dddd..s...', '..s....dd....s..',
    '...s..dddd..s...', '..k..dddddd..k..', '..w...dddd...w..', '..w...d..d...w..',
    '.ssssssssssssss.', '.dddddddddddddd.', '..ddRRRRRRRRdd..', '..ddRbbbbbbRdd..',
    '..ddRRRRRRRRdd..', '..dddddddddddd..', '.eeeeeeeeeeeeee.', '................'
  ],
  fountain: [  // a fountain (shrines.js): two tiers, spilling into the basin; dries up once you drink
    '................', '.......wu.......', '......u..u......', '...sccccccccs...',
    '...ussssssssu...', '...u...dd...u...', '...u...ss...u...', '...u...dd...u...',
    '.ssssssssssssss.', 'sccwccccccccwccs', 'scccccuccccccccs', '.ssssssssssssss.',
    '.dddddddddddddd.', '..dddddddddddd..', '..eeeeeeeeeeee..', '................'
  ],
  fountain_dry: [
    '................', '................', '................', '...seeeeeeees...',
    '....ssssssss....', '.......dd.......', '.......ss.......', '.......dd.......',
    '.ssssssssssssss.', 'seeeeeeeeeeeeees', 'seeeeeeeeeeeeees', '.ssssssssssssss.',
    '.dddddddddddddd.', '..dddddddddddd..', '..eeeeeeeeeeee..', '................'
  ],
  prisoner: [  // a prisoner shackled to the wall (prisoners.js)
    '.dd..........dd.', '..s..........s..', '..d..........d..', '..dd..bbbb..dd..',
    '...f..kffk..f...', '....f.fkkf.f....', '.....fbbbbf.....', '......bbbb......',
    '......bbbb......', '......BBBB......', '......bbbb......', '......f..f......',
    '......d..d......', '.....BB..BB.....', '................', '................'
  ],
  prisoner_freed: [  // the empty manacles, and a heap of rags
    '.dd..........dd.', '..s..........s..', '..d..........d..', '..s..........s..',
    '..dd........dd..', '..d.d......d.d..', '................', '................',
    '................', '................', '................', '................',
    '................', '.....bBbBb......', '....BbbBbbB.....', '................'
  ],
  /* ---- wanderers with no lair, in floor order ---- */
  bullywug: [
    '................', '...gg....gg...w.', '..gykg..gykg..w.', '..gggggggggg..b.',
    '.gggggggggggg.b.', '.grRRRRRRRRrg.b.', '.gRkkkkkkkkRg.b.', '.ggRRRRRRRRgg.b.',
    '..gggggggggg.gb.', '.ggmmmmmmmmgggb.', 'ggmmmmmmmmmmg.b.', 'ggmmmmmmmmmmg.b.',
    'g.mmmmmmmmmm..b.', '..gggmmmmggg..b.', '.ggg......ggg.b.', 'gggg......gggg..'
  ],
  rug: [
    '................', '..l.l.l.l.l.l...', '..RRRRRRRRRRRR..', '..RyyyyyyyyyyR..',
    '..RyRRRRRRRRyR..', '..RyRwkRRwkRyR..', '..RyRRRRRRRRyR..', '..RyRkkkkkkRyR..',
    '..RyRRuuuuRRyR..', '..RyRuuyyuuRyR..', '..RyRRuuuuRRyR..', '..RyyyyyyyyyyR..',
    '..RRRRRRRRRRRRR.', '...RRRRRRRRRRRRR', '....l.l.l.l.l.l.', '................'
  ],
  flickercat: [   // a panther, its back half flickering away
    '................', '................', '.............ee.', '.ee..ee........e',
    '.eeeeee.........', 'eeeeeeeeeeee...e', 'eykeekyedeed.ee.', 'eeenneeeeedeed..',
    'ewwkkwwedeed.ee.', '.wkrrkweedeede..', '..wwww.eeeee.ee.', '.....eee....ee.e',
    '....ee.ee..e..e.', '....ee..ee.ee..e', '...eee..ee.e..e.', '................'
  ],
  werewolf: [
    '....d......d....', '....dd....dd....', '....dddddddd....', '....ddyddydd....',
    '....dddssddd....', '....dsskkssd....', '.....swrrws.....', '......ssss......',
    '...dyyyyyyyyd...', '..ddddddyddddd..', '.ddd.ddddyd.ddd.', '.dd..ddssdy..dd.',
    'w.w..ddssdd.w.w.', '.....dddddd.....', '....dd....dd....', '...ddd....ddd...'
  ],
  otyugh: [
    '......www.......', '.....wkwkw......', '......www.......', 'g......b......g.',
    'gg.....b.....gg.', '.b...bbbbbb..b..', '.bb.bbbbbbbbbb..', '..bbbbbbbbbbbb..',
    '..bwkwkwkwkwbb..', '..bkrrrrrrrkbb..', '..bkkrrrrrkkbb..', '..bwkwkwkwkwbb..',
    '..bbbmbbbbmbbb..', '...bbbbbbbbbb...', '...bb..bb..bb...', '..bbb..bb..bbb..'
  ],
  invisiblestalker: [
    '................', '......e.e.e.....', '.....e.....e....', '....e.w..w..e...',
    '.....e.....e....', '......e...e.....', '...e.e..e..e.e..', '..e..........w..',
    '.e.wwwwww...ww..', '.e.wddddw..ww...', '...wrrrrw.wk....', '.e.wddddw..e....',
    '...wrrrrw.......', '...wddddw.e.....', '...wwwwww.......', '....dd....dd....'
  ],
  argus: [   // a giant with eyes all over him
    '.....bbbbbb.....', '...bbbbbbbbbb...', '..bbbwwbbwwbbb..', '..bbbwkbbkwbbb..',
    '..wwbbbbbbbbww..', '..wkbbbwwbbbkw..', '..bbbbbwkbbbbb..', '..bwwbbbbbbwwb..',
    '..bwkbbbbbbkwb..', '...bbbbbbbbbb...', '...bbBkkkkBbb...', '....BBBBBBBB....',
    '.bbbbbbbbbbbbbb.', 'bwwbbwwbbwwbbwwb', 'bwkbbwkbbkwbbkwb', 'bbbbbbbbbbbbbbbb'
  ],
  foxconfessor: [
    '..o..........o..', '..oo........oo..', '..ono......ono..', '..oooooooooooo..',
    '..oooooooooooo..', '..ooykooookyoo..', '..wwwoooooowww..', '...wwwoooowww...',
    '....wwwwwwww....', '......wkkw......', '.....eewwee.....', '...eeeewweeee...',
    '..eeeeeeeeeeee..', '..eeeeeyyeeeee..', '..eeeeeyyeeeee..', '.eeeeeeeeeeeeee.'
  ],
  intellectdevourer: [
    '................', '................', '.....nnnnnn.....', '...nnrnnrnnnn...',
    '..nnrnnnnrnrnn..', '.nnrnnrrnnnnrnn.', '.nrnnrnnnrrnnrn.', '.nnnrnnnrnnnrnn.',
    '.nrnnnrrnnrnnnn.', '..nnrnnnnrnnrn..', '..RnnnnnnnnnnR..', '.RR.RR....RR.RR.',
    'RR..RR....RR..RR', 'R...R......R...R', 'R...R......R...R', 'w...w......w...w'
  ],
  vargouille: [
    '................', '.....BBBBBB.....', 'P...BBBBBBBB...P', 'PP..BBBBBBff..PP',
    'PPPpffffffffpPPP', 'PPPPfyyffyyfPPPP', 'PpPPfykffkyfPPpP', 'P.PPffffffffPP.P',
    '..P.fkkkkkkf.P..', '....fwkwwkwf....', '....fkrrrrkf....', '....fkrrrrkf....',
    '....fwkwwkwf....', '.....ffffff.....', '.....n.nn.n.....', '....n..n...n....'
  ],
  mindleech: [   // fanged and slithering, feelers up
    '.y...y..........', '..R.R...........', '..RRRR..........', '.RRRRRR.........',
    '.RyRRyR.........', '.RRRRRRR........', '.kkkkkRR........', '.wkwkwRRR.......',
    '.kkkkkRRR....RR.', '..RRRRRRRR..RRRR', '...RrRRrRRRRRrRR', '...RRRrRRRrRRRRR',
    '..RRrRRRrRRRrRR.', '.RRRRRRRRRRRRR..', '.nRnnRnnRnnRnn..', '..nnnnnnnnnnn...'
  ],
  demilich: [
    '....p......p....', '.....wwwwww.....', '...wwwwwwwwww...', '..wwwwwwwwwwww..',
    '..wwwwswwwwwww..', '..wkkkwwwwkkkw..', '..wkrkwwwwkrkw..', '..wkkkwkkwkkkw..',
    '..wwwwwkkwwwww..', '...wwwwwwwwww...', '....wkwkwkww....', '................',
    '....wkykwkyw....', '....ssssssss....', '..P...PPPP...P..', '....PP....PP....'
  ],
  /* ---- the silver pendant, and who answers it (deva.js) ---- */
  deva: [
    '.....yyyyyy.....', '................', '......BBBB......', 'w....BffffB....w',
    'ww...BkffkB...ww', 'www..BffffB..www', 'wwwww.ffff.wwwww', 'wwwwwsssssswwwww',
    'wwwwfssssssfwwww', 'www.fssssssf.www', 'ww..fyyyyyyf..ww', 'w....ssssssd...w',
    '.....ssssssd....', '....sssssssyyy..', '....sssssssyyy..', '......f..f.y....'
  ],
  devahe: [
    '.....yyyyyy.....', '................', '......BBBB......', 'w....BffffB....w',
    'ww...fkffkf...ww', 'www..ffffff..www', 'wwwww.ffff.wwwww', 'wwwwwsssssswwwww',
    'wwwwfssssssfwwww', 'www.fssssssf.www', 'ww..fyyyyyyf..ww', 'w....ssssssd...w',
    '.....ssssssd....', '....sssssssyyy..', '....sssssssyyy..', '......f..f.y....'
  ],
  devagrey: [
    '.....yyyyyy.....', '................', '......ssss......', 'w....sffffs....w',
    'ww...fkffkf...ww', 'www..ffffff..www', 'wwwww.ffff.wwwww', 'wwwwwsssssswwwww',
    'wwwwfssssssfwwww', 'www.fssssssf.www', 'ww..fyyyyyyf..ww', 'w....ssssssd...w',
    '.....ssssssd....', '....sssssssyyy..', '....sssssssyyy..', '......f..f.y....'
  ],
  devabald: [
    '.....yyyyyy.....', '................', '......bbbb......', 'w....bbbbbb....w',
    'ww...bkbbkb...ww', 'www..bbbbbb..www', 'wwwww.bbbb.wwwww', 'wwwwwsssssswwwww',
    'wwwwbssssssbwwww', 'www.bssssssb.www', 'ww..byyyyyyb..ww', 'w....ssssssd...w',
    '.....ssssssd....', '....sssssssyyy..', '....sssssssyyy..', '......b..b.y....'
  ],
  pendant: [
    '..s..........s..', '..d..........d..', '...s........s...', '...d........d...',
    '....s......s....', '.....d....d.....', '......s..s......', '.......dd.......',
    '......ssss......', '.....swwwws.....', '....swwuuwws....', '....swuuuuws....',
    '....swwuuwws....', '.....swwwws.....', '......ssss......', '................'
  ],
  /* the relics (relics.js) */
  relic_ring: [
    '................', '................', '.....ssssss.....', '....sswwwwss....',
    '...ssw....wss...', '...sw......ws...', '..ssw......dss..', '..sw........ds..',
    '..sw........ds..', '..ss........ds..', '...sd......ds...', '...ssd....dds...',
    '....ssddddss....', '.....dddddd.....', '................', '................'
  ],
  relic_lens: [
    '................', '................', '.....yyyyyy.....', '....yuuuuuuy....',
    '...yuwwuuuuuy...', '..yuwwuuuuuuuy..', '..yuwuuuuuuuuy..', '..yuuuuuuuuuuyll',
    '..yuuuuuuuuuuy.l', '..yuuuuuuuuuUy.l', '..yuuuuuuuuUUy..', '...yuuuuuuUUy...',
    '....yuuUUUUy....', '.....yyyyyy.....', '................', '................'
  ],
  relic_raven: [
    '................', '................', '....eeee........', '...eewwee.......',
    '.yyeewkee.......', 'yyyeeeeeee......', '....eeeeeee.....', '....eeddeeee....',
    '....eeedddeee...', '....eeeeddddee..', '.....eeeedddeee.', '......eeeeeeeeee',
    '.......y..y..eee', '.......y..y.....', '......yy.yy.....', '................'
  ],
  relic_arrow: [
    '................', '...........ssss.', '............sss.', '............sss.',
    '...........l..s.', '..........l.....', '.........l......', '........l.......',
    '.......l........', '......l.........', '..uu.l..........', '.uuul...........',
    '..uluyy.........', '..lyyyy.........', '.l..yy..........', '................'
  ],
  relic_shield: [
    '................', '..sssss..sssss..', '..suuuu.kuuuus..', '..suuuuk.uuuus..',
    '..suuuu.kuuuus..', '..syyyyk.yyyys..', '..syyyy.kyyyys..', '..suuuuk.uuuus..',
    '..suuuu.kuuuus..', '...suuuk.uuus...', '...suuu.kuuus...', '....suuk.uus....',
    '.....su.kus.....', '......sk.s......', '.......s........', '................'
  ],
  relic_whistle: [
    '................', '....bb....bb....', '...b........b...', '...b........b...',
    '....b......b....', '.....bb..bb.....', '.......bb.......', '.......bb.......',
    '..gllllllllllg..', '.glllkkklllllbg.', '.glllkkklllllbg.', '..gbbbbbbbbbbg..',
    '................', '................', '................', '................'
  ],
  relic_bread: [
    '................', '................', '................', '.....llllll.....',
    '...llllllllll...', '..llwllwllwlll..', '..lwllwllwllll..', '.llwllwllwllllb.',
    '.lwllwllwlllllb.', '.llllllllllllbb.', '.bllllllllllbbb.', '..bbbbbbbbbbbb..',
    '...BBBBBBBBBB...', '................', '................', '................'
  ],
  relic_clapper: [
    '................', '......dddd......', '.....dd..dd.....', '.....dd..dd.....',
    '......dddd......', '.......sd.......', '.......sd.......', '.......sd.......',
    '.......sd.......', '......ssdd......', '.....sssddd.....', '.....swsddd.....',
    '.....sssddd.....', '......sddd......', '.......dd.......', '................'
  ],
  relic_comb: [
    '................', '................', '................', '..yyyyyyyyyyyy..',
    '.yywwwyyyyyyyyy.', '.ywyyyyyyyyyyyl.', '.yyyyyyyyyyylll.', '.yy.y.y.y.y.yyl.',
    '.yy.y.y.y.y.yyl.', '.yy.y.y.y.y.yyl.', '.yy.y.y.y.y.yyl.', '.yl.l.l.l.l.lll.',
    '.l..l.l.l.l..ll.', '................', '................', '................'
  ],
  statue: [  // a golden statue, mid-sentence (statues.js)
    '................', '.......yyy..y...', '......yyyyy.y...', '......ykyky.y...',
    '......ykkky.y...', '.....yyyyyyyy...', '.....yyyyyyy....', '.....yyllyyy....',
    '.....yyyyyyy....', '......yyyyy.....', '....ssssssss....', '....dddddddd....',
    '...sssyyyyssss..', '...dddddddddd...', '..eeeeeeeeeeee..', '................'
  ],
  fallen: [  // a fallen adventurer sitting in a corner with a journal (journals.js swaps G, g, B and f for each one's own colors)
    '................', '................', '....BBBB........', '...BBBBBB.......',
    '...BBffff.......', '...BBfbbf.......', '....BBff........', '...GGGGG........',
    '..GGGGGGG.......', '..GGgGGGGG......', '..GGgGGGwwewwl..', '..GGGggffwewwl..',
    '..GGGGGgwwewwf..', '.GGGGGGGGGGGGGee', '.GgGGgGGGgGGGGee', '................'
  ],
  chains: [  // drawn over the stairs while the guard lives
    'sd............ds', '.ds..........sd.', '..sd........ds..', '...ds......sd...',
    '....sd....ds....', '.......ss.......', '......s..s......', '.....yyyyyy.....',
    '.....yyykyy.....', '.....yyyyyy.....', '....sd....ds....', '...ds......sd...',
    '..sd........ds..', '.ds..........sd.', 'sd............ds', '................'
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
  trumpcard: [   // the Trump Card, for the Timeline (change-log.html)
    '..yyyyyyyyyyyy..', '..ywwwwwwwwwwy..', '..yRwwwwwwwwwy..', '..ywkkkkkkkkwy..',
    '..ywkkyyyyykwy..', '..ywkyyyyyykwy..', '..ywkyoooookwy..', '..ywkkokokokwy..',
    '..ywkkoooookwy..', '..ywkkowkwokwy..', '..ywkkkoookkwy..', '..ywkUUwrwUUwy..',
    '..ywUUUwrwUUwy..', '..ywwwwwwwwwwy..', '..ywwwwwwwwwRy..', '..yyyyyyyyyyyy..'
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
