/* DRUMPF TOWER — map.js
   Random level generation, tile queries, fog of war, and canvas rendering.
   A level is: { tiles[y][x], seen[y][x], start: {x, y}, rooms[] } */

const TILES = { WALL: 0, FLOOR: 1, TREASURE: 2, STAIRS: 3, MERCHANT: 4, TRAP: 5, HOARD: 6, SHRINE: 7, FOUNTAIN: 8, PRISONER: 9, STATUE: 10, FALLEN: 11 };   // TRAP: hidden floor trap; HOARD: a headliner's (lairs.js); SHRINE, FOUNTAIN: shrines.js; PRISONER: prisoners.js; STATUE: statues.js; FALLEN: journals.js

// A cobweb in the top-left corner of a tile, as [x, y] art pixels (16x16): five threads fanning
// out from the corner, crossed by three rings. Other corners are drawn mirrored (see drawTile).
const WEB_PIXELS = (() => {
  const set = new Set();
  const add = (x, y) => { x = Math.round(x); y = Math.round(y); if (x < 16 && y < 16) set.add(`${x},${y}`); };
  for (let i = 0; i <= 4; i++) {                       // threads, from along the top wall to down the side wall
    const a = i * Math.PI / 8;
    for (let d = 0; d <= 11; d += 0.5) add(d * Math.cos(a), d * Math.sin(a));
  }
  [4, 7, 10].forEach(r => { for (let a = 0; a <= Math.PI / 2; a += 0.04) add(r * Math.cos(a), r * Math.sin(a)); });
  return [...set].map(k => k.split(',').map(Number));
})();

const GameMap = {
  canvas: null,
  ctx: null,

  // Height of the view in tiles. With a panel on each side, it follows the height of the window,
  // in half tiles (40px: the page's margins and the map's border). The panels match it (style.css).
  viewRows() {
    if (this.small.matches) return CONFIG.VIEW_ROWS_SMALL;
    if (this.stacked.matches) return CONFIG.VIEW_ROWS;
    const room = Math.floor((window.innerHeight - 40) / CONFIG.TILE * 2) / 2;
    return Math.max(CONFIG.VIEW_ROWS_MIN, Math.min(room, CONFIG.VIEW_ROWS_MAX));
  },

  init(canvas) {
    this.canvas = canvas;
    // The same screens that get the arrow keys (style.css) get a shorter view.
    this.small = window.matchMedia('(pointer: coarse)');
    this.stacked = window.matchMedia('(max-width: 1024px)');   // panels under the map (style.css)
    canvas.width = CONFIG.VIEW_COLS * this.tilePx();
    canvas.height = this.viewRows() * this.tilePx();
    canvas.style.width = `${CONFIG.VIEW_COLS * CONFIG.TILE}px`;
    this.ctx = canvas.getContext('2d');
  },

  // Size of one tile on the canvas itself (see DRAW_SCALE in state.js).
  tilePx() { return CONFIG.TILE * CONFIG.DRAW_SCALE; },

  grid(fill) {
    return Array.from({ length: CONFIG.ROWS }, () => Array(CONFIG.COLS).fill(fill));
  },

  // Scatter non-overlapping rooms, then tunnel each one to the previous room.
  // Because every room links to the one before it, the whole level is reachable.
  carveLayout() {
    const tiles = this.grid(TILES.WALL);
    const rooms = [];
    const carve = (x, y) => { tiles[y][x] = TILES.FLOOR; };

    for (let i = 0; i < CONFIG.ROOM_ATTEMPTS || rooms.length < 2; i++) {
      const w = 3 + rand(3), h = 3 + rand(3);
      const x = 1 + rand(CONFIG.COLS - w - 1), y = 1 + rand(CONFIG.ROWS - h - 1);
      const overlaps = rooms.some(r =>
        x <= r.x + r.w && x + w >= r.x && y <= r.y + r.h && y + h >= r.y);
      if (overlaps) continue;

      const room = { x, y, w, h, cx: x + (w >> 1), cy: y + (h >> 1) };
      for (let ry = y; ry < y + h; ry++)
        for (let rx = x; rx < x + w; rx++) carve(rx, ry);

      const prev = rooms[rooms.length - 1];
      if (prev) {
        let { cx, cy } = prev;
        while (cx !== room.cx) { carve(cx, cy); cx += Math.sign(room.cx - cx); }
        while (cy !== room.cy) { carve(cx, cy); cy += Math.sign(room.cy - cy); }
      }
      rooms.push(room);
    }
    return { tiles, rooms };
  },

  generate() {
    if (Penthouse.is()) return Penthouse.layout();
    const thief = state.player && state.player.classId === 'thief';
    const chests = CONFIG.TREASURES + (thief ? CONFIG.THIEF_EXTRA_CHESTS : 0);

    // Each chest needs a room of its own, so re-roll the layout until there are
    // enough rooms (or settle for the roomiest one found).
    let layout = this.carveLayout();
    for (let i = 0; i < CONFIG.LAYOUT_RETRIES && layout.rooms.length < chests; i++) {
      const next = this.carveLayout();
      if (next.rooms.length > layout.rooms.length) layout = next;
    }
    const { tiles, rooms } = layout;

    const start = { x: rooms[0].cx, y: rooms[0].cy };
    const level = { tiles, seen: this.grid(false), start, rooms };

    // Stairs go in whichever room is farthest from the start.
    const dist = r => Math.abs(r.cx - start.x) + Math.abs(r.cy - start.y);
    const far = rooms.slice(1).sort((a, b) => dist(b) - dist(a))[0];
    tiles[far.cy][far.cx] = TILES.STAIRS;

    this.placeChests(level, chests);
    if (this.hasMonk(state.depth)) this.placeMerchant(level);
    level.spent = {};                         // "x,y" of shrines prayed at and fountains drunk dry (shrines.js)
    if (Math.random() < CONFIG.SHRINE_CHANCE) this.placeFeature(level, TILES.SHRINE);
    if (Math.random() < CONFIG.FOUNTAIN_CHANCE) this.placeFeature(level, TILES.FOUNTAIN);
    if (Math.random() < CONFIG.PRISONER_CHANCE) this.placePrisoner(level);
    if (Math.random() < CONFIG.STATUE_CHANCE) this.placeStatue(level);
    this.placeFallen(level);
    this.placeFloorTraps(level, CONFIG.FLOOR_TRAPS);
    this.placeLairs(level, Combat.headliners());
    this.placeCobwebs(level);
    return level;
  },

  hasMonk(depth) { return depth % CONFIG.MONK_EVERY === 0; },

  // The wandering monk (the shop), somewhere in a room: preferably not the starting room or one
  // that already holds a chest.
  placeMerchant(level) {
    const { tiles, rooms, start } = level;
    const spotsIn = (r) => {
      const spots = [];
      for (let y = r.y; y < r.y + r.h; y++)
        for (let x = r.x; x < r.x + r.w; x++)
          if (tiles[y][x] === TILES.FLOOR && !(x === start.x && y === start.y)) spots.push({ x, y });
      return spots;
    };
    const hasChest = (r) => tiles.slice(r.y, r.y + r.h).some(row => row.slice(r.x, r.x + r.w).includes(TILES.TREASURE));
    const quiet = rooms.slice(1).filter(r => !hasChest(r) && spotsIn(r).length);
    const spot = pick(spotsIn(quiet.length ? pick(quiet) : pick(rooms)));
    tiles[spot.y][spot.x] = TILES.MERCHANT;
  },

  // Room squares that block nothing: never in a corridor or a doorway (a room's
  // edge square that opens onto the floor outside), never by the start.
  roomSpots(level) {
    const { tiles, rooms, start } = level, spots = [];
    const inside = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    rooms.forEach(r => {
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          if (tiles[y][x] !== TILES.FLOOR || Math.abs(x - start.x) + Math.abs(y - start.y) < 4) continue;
          const doorway = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) =>
            !inside(r, x + dx, y + dy) && this.isOpenAt(tiles, x + dx, y + dy));
          if (!doorway) spots.push({ x, y });
        }
      }
    });
    return spots;
  },

  // A room's free corners, as { x, y, c }: plain floor with wall on both sides, and nothing in it.
  // c is which corner: 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right.
  corners(level, r) {
    const { tiles } = level;
    return [0, 1, 2, 3].map(c => {
      const right = c & 1, bottom = c >> 1;
      const x = right ? r.x + r.w - 1 : r.x, y = bottom ? r.y + r.h - 1 : r.y;
      const tucked = tiles[y][x + (right ? 1 : -1)] === TILES.WALL && tiles[y + (bottom ? 1 : -1)][x] === TILES.WALL;
      const taken = (level.lairs || []).some(l => l.x === x && l.y === y) || (level.webs || {})[`${x},${y}`] !== undefined;
      return tiles[y][x] === TILES.FLOOR && !taken && tucked ? { x, y, c } : null;
    }).filter(Boolean);
  },

  // Cobwebs: in a corner or two of some rooms (CONFIG.COBWEB_CHANCE). Only ever on plain floor:
  // never over a floor trap or a headliner. What's in one is found out by walking in (cobwebs.js).
  placeCobwebs(level) {
    level.webs = {};                          // "x,y" -> corner (see corners)
    level.rooms.forEach(r => {
      if (Math.random() >= CONFIG.COBWEB_CHANCE) return;
      const corners = this.corners(level, r);
      const count = Math.random() < 0.35 ? 2 : 1;
      for (let i = 0; i < count && corners.length; i++) {
        const { x, y, c } = corners.splice(rand(corners.length), 1)[0];
        level.webs[`${x},${y}`] = c;
      }
    });
  },

  // A shrine or a fountain, somewhere in a room.
  placeFeature(level, tile) {
    const spot = pick(this.roomSpots(level));
    if (spot) level.tiles[spot.y][spot.x] = tile;
  },

  // A room square for something that stands against a wall: one with wall beside it, if there is one.
  wallSpot(level) {
    const { tiles } = level, spots = this.roomSpots(level);
    const walled = spots.filter(({ x, y }) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => tiles[y + dy][x + dx] === TILES.WALL));
    return pick(walled.length ? walled : spots);
  },

  // A prisoner chained to a room's wall. level.prisoner keeps who they are and
  // whether they've been freed (prisoners.js).
  placePrisoner(level) {
    const spot = this.wallSpot(level);
    if (!spot) return;
    level.tiles[spot.y][spot.x] = TILES.PRISONER;
    level.prisoner = { x: spot.x, y: spot.y, ...Prisoners.make(), freed: false };
  },

  // A golden statue that never stops talking. level.statue remembers whether you've met it
  // and whether it has given you anything (statues.js).
  placeStatue(level) {
    const spot = this.wallSpot(level);
    if (!spot) return;
    level.tiles[spot.y][spot.x] = TILES.STATUE;
    level.statue = { x: spot.x, y: spot.y, met: false, rewarded: false, last: -1 };
  },

  // The fallen adventurer (journals.js): in the corner of a room, never the one you start in.
  // level.fallen remembers whether you've seen them and read their journal. `flip` turns them
  // to face the room.
  placeFallen(level) {
    const here = state.player || {};
    const spots = level.rooms.slice(1).flatMap(r => this.corners(level, r)).filter(s => !(s.x === here.x && s.y === here.y));
    const spot = pick(spots) || this.wallSpot(level);
    if (!spot) return;
    level.tiles[spot.y][spot.x] = TILES.FALLEN;
    level.fallen = { x: spot.x, y: spot.y, flip: !!(spot.c & 1), seen: false, read: false };
  },

  // Floor traps go inside rooms only (see roomSpots).
  placeFloorTraps(level, count) {
    const { tiles } = level, spots = this.roomSpots(level);
    level.traps = {};                         // "x,y" -> { kind, found } (see floortraps.js)
    for (let i = 0; i < count && spots.length; i++) {
      const spot = spots.splice(rand(spots.length), 1)[0];
      tiles[spot.y][spot.x] = TILES.TRAP;
      level.traps[`${spot.x},${spot.y}`] = { kind: rand(FloorTraps.kinds.length), found: false };
    }
  },

  // This floor's headliners wait in lairs (monsters.js, lairs.js): the first
  // guards the stairs, the next sits on a hoard in the biggest other room.
  // Like traps, never in a doorway (so no corridor is blocked) and never right
  // by the start.
  placeLairs(level, monsters) {
    const { tiles, rooms, start } = level;
    level.lairs = [];                         // { x, y, name, role, hp?, awake? } (see lairs.js)
    const inside = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
    const spotsIn = (r) => {
      const spots = [];
      for (let y = r.y; y < r.y + r.h; y++) {
        for (let x = r.x; x < r.x + r.w; x++) {
          if (tiles[y][x] !== TILES.FLOOR || Math.abs(x - start.x) + Math.abs(y - start.y) < 4) continue;
          if (level.lairs.some(l => l.x === x && l.y === y)) continue;
          const doorway = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) =>
            !inside(r, x + dx, y + dy) && this.isOpenAt(tiles, x + dx, y + dy));
          if (!doorway) spots.push({ x, y });
        }
      }
      return spots;
    };
    const stairsRoom = rooms.find(r => tiles.slice(r.y, r.y + r.h).some(row => row.slice(r.x, r.x + r.w).includes(TILES.STAIRS)));
    const others = rooms.filter(r => r !== rooms[0] && r !== stairsRoom).sort((a, b) => b.w * b.h - a.w * a.h);
    const order = [stairsRoom, ...others].filter(Boolean);
    monsters.forEach((monster, i) => {
      const role = i === 0 ? 'guard' : 'hoard';
      for (const room of order) {
        const spots = spotsIn(room);
        if (!spots.length) continue;
        const byStairs = spots.filter(s => [-1, 0, 1].some(dy => [-1, 0, 1].some(dx => (tiles[s.y + dy] || [])[s.x + dx] === TILES.STAIRS)));
        const spot = pick(byStairs.length ? byStairs : spots);
        level.lairs.push({ x: spot.x, y: spot.y, name: monster.name, role });
        if (role === 'hoard') tiles[spot.y][spot.x] = TILES.HOARD;   // it sits on its hoard
        order.splice(order.indexOf(room), 1);   // one lair to a room
        return;
      }
    });
  },

  lairAt(x, y) { return (state.level.lairs || []).find(l => l.x === x && l.y === y); },

  isOpenAt(tiles, x, y) { return y >= 0 && y < tiles.length && x >= 0 && x < tiles[0].length && tiles[y][x] !== TILES.WALL; },

  // Chests go only in rooms, and never more than one to a room.
  placeChests(level, count) {
    const { tiles, rooms, start } = level;
    const unused = [...rooms];
    let placed = 0;
    while (unused.length && placed < count) {
      const r = unused.splice(rand(unused.length), 1)[0];   // a random room
      const spots = [];
      for (let y = r.y; y < r.y + r.h; y++)
        for (let x = r.x; x < r.x + r.w; x++)
          if (tiles[y][x] === TILES.FLOOR && !(x === start.x && y === start.y)) spots.push({ x, y });
      if (!spots.length) continue;
      const spot = pick(spots);
      tiles[spot.y][spot.x] = TILES.TREASURE;
      placed++;
    }
  },

  randomFloor(level, avoid) {
    const open = [];
    level.tiles.forEach((row, y) => row.forEach((t, x) => {
      if (t === TILES.FLOOR && !(avoid && avoid.x === x && avoid.y === y) &&
          !(level.lairs || []).some(l => l.x === x && l.y === y)) open.push({ x, y });
    }));
    return open.length ? pick(open) : null;
  },

  // Size of the level in play (an older saved level may be smaller than CONFIG).
  cols() { return state.level.tiles[0].length; },
  rows() { return state.level.tiles.length; },

  chestsLeft() {
    return state.level.tiles.reduce((n, row) => n + row.filter(t => t === TILES.TREASURE).length, 0);
  },

  tileAt(x, y) {
    if (x < 0 || y < 0 || x >= this.cols() || y >= this.rows()) return TILES.WALL;
    return state.level.tiles[y][x];
  },

  isWalkable(x, y) { return this.tileAt(x, y) !== TILES.WALL; },

  // How far your torch reaches: much less once a trap has snuffed it (until the next floor).
  torchRadius() { return state.player.snuffed ? CONFIG.SNUFFED_RADIUS : CONFIG.TORCH_RADIUS; },

  // Within torch range and no wall in the way (walls themselves can be seen).
  isVisible(x, y) {
    const p = state.player;
    const dx = x - p.x, dy = y - p.y;
    if (Math.hypot(dx, dy) > this.torchRadius()) return false;
    const steps = Math.max(Math.abs(dx), Math.abs(dy)) * 2;
    for (let i = 1; i < steps; i++) {
      const tx = Math.round(p.x + dx * i / steps), ty = Math.round(p.y + dy * i / steps);
      if ((tx !== x || ty !== y) && this.tileAt(tx, ty) === TILES.WALL) return false;
    }
    return true;
  },

  revealAroundPlayer() {
    for (let y = 0; y < this.rows(); y++)
      for (let x = 0; x < this.cols(); x++)
        if (this.isVisible(x, y)) state.level.seen[y][x] = true;
  },

  // The mapmaker's sketch: show every open square and the walls around it. Returns which
  // way the stairs are ("north-east"), or '' if you're standing on them.
  revealAll() {
    let stairs = null;
    state.level.tiles.forEach((row, y) => row.forEach((tile, x) => {
      if (tile === TILES.WALL) return;
      if (tile === TILES.STAIRS) stairs = { x, y };
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -1; dx <= 1; dx++) state.level.seen[y + dy][x + dx] = true;
    }));
    if (!stairs) return '';
    const dx = stairs.x - state.player.x, dy = stairs.y - state.player.y;
    const ns = Math.abs(dy) * 2 > Math.abs(dx) ? (dy < 0 ? 'north' : 'south') : '';
    const ew = Math.abs(dx) * 2 > Math.abs(dy) ? (dx < 0 ? 'west' : 'east') : '';
    return [ns, ew].filter(Boolean).join('-');
  },

  // Camera target: player centred, clamped to the map edges.
  cameraTarget() {
    // Phones: the view runs on past the top wall, so the hero never walks under the music buttons.
    const rows = this.viewRows();
    const clamp = (v, max, above = 0) => Math.max(-above, Math.min(v, Math.max(0, max)));
    return {
      x: clamp(state.player.x - (CONFIG.VIEW_COLS - 1) / 2, this.cols() - CONFIG.VIEW_COLS),
      y: clamp(state.player.y - (rows - 1) / 2, this.rows() - rows, this.small.matches ? 2 : 0)
    };
  },

  snapCamera() { Object.assign(state.camera, this.cameraTarget()); },

  drawTile(type, x, y, sx, sy) {
    const ctx = this.ctx, T = this.tilePx();
    // Fill a rectangle given in 16x16 art pixels, snapped to whole screen pixels.
    const art = (ax, ay, w, h) => {
      const u = T / 16, x0 = Math.round(ax * u), y0 = Math.round(ay * u);
      ctx.fillRect(sx + x0, sy + y0, Math.round((ax + w) * u) - x0, Math.round((ay + h) * u) - y0);
    };
    const gold = state.level.penthouse;                  // the penthouse is gilded
    if (type === TILES.WALL) {
      ctx.fillStyle = gold ? '#9a7b2c' : '#5a5466'; ctx.fillRect(sx, sy, T, T);
      ctx.fillStyle = gold ? '#5c4614' : '#2f2b38';       // mortar lines
      art(0, 7, 16, 1);
      art(0, 15, 16, 1);
      art(5, 0, 1, 7);
      art(11, 8, 1, 7);
      ctx.fillStyle = gold ? '#e0bd5a' : '#77708a'; art(0, 0, 16, 1);
      return;
    }
    const carpet = gold && x === state.level.carpet;     // red carpet up to the throne
    ctx.fillStyle = carpet ? '#8f2f35' : gold ? '#4a3d1c' : '#3b3643'; ctx.fillRect(sx, sy, T, T);
    ctx.fillStyle = carpet ? '#a8414a' : gold ? '#6b5826' : '#524c5c';   // floor pebbles
    const seed = (x * 7 + y * 13) % 11;
    art(seed, (seed * 5) % 13, 2, 1);
    art((seed * 3) % 14, 12, 1, 1);
    const web = state.level.webs && state.level.webs[`${x},${y}`];
    if (web !== undefined) {                             // a cobweb, mirrored into its corner
      ctx.fillStyle = 'rgba(196, 192, 210, 0.55)';
      WEB_PIXELS.forEach(([px, py]) => art(web & 1 ? 15 - px : px, web >> 1 ? 15 - py : py, 1, 1));
    }
    if (type === TILES.TREASURE) drawSprite(ctx, 'chest', sx, sy, T);
    if (type === TILES.TREASURE && Relics.has('lens') && Treasure.trapped(x, y)) {      // Nim's lens: a red frame (relics.js)
      ctx.fillStyle = '#d9534f';
      art(1, 1, 14, 1); art(1, 14, 14, 1); art(1, 1, 1, 14); art(14, 1, 1, 14);
    }
    if (type === TILES.STAIRS) drawSprite(ctx, 'stairs', sx, sy, T);
    if (type === TILES.STAIRS && Lairs.guard()) drawSprite(ctx, 'chains', sx, sy, T);   // until the guard is beaten
    if (type === TILES.HOARD) drawSprite(ctx, 'hoard', sx, sy, T);
    if (type === TILES.MERCHANT) drawSprite(ctx, 'monk', sx, sy, T);
    if (type === TILES.SHRINE) drawSprite(ctx, Shrines.spent(x, y) ? 'shrine_spent' : 'shrine', sx, sy, T);
    if (type === TILES.STATUE) drawSprite(ctx, 'statue', sx, sy, T);
    if (type === TILES.FALLEN && Fallen.journal()) drawSprite(ctx, Fallen.sprite(Fallen.journal().look), sx, sy, T, state.level.fallen && state.level.fallen.flip);
    if (type === TILES.PRISONER) drawSprite(ctx, state.level.prisoner && state.level.prisoner.freed ? 'prisoner_freed' : 'prisoner', sx, sy, T);
    if (type === TILES.FOUNTAIN) drawSprite(ctx, Shrines.spent(x, y) ? 'fountain_dry' : 'fountain', sx, sy, T);
    if (type === TILES.TRAP && FloorTraps.visible(x, y)) drawSprite(ctx, 'floortrap', sx, sy, T);   // thieves, or once found
  },

  render(time) {
    if (!state.level || !state.player) return;
    // Checked every frame: the window may have been resized, or switched to phone view.
    const height = this.viewRows() * this.tilePx();
    if (this.canvas.height !== height) {
      this.canvas.height = height;
      this.snapCamera();
      UI.fitHud();
    }
    const ctx = this.ctx, T = this.tilePx(), cam = state.camera;

    const target = this.cameraTarget();                   // smooth scroll
    cam.x += (target.x - cam.x) * 0.2;
    cam.y += (target.y - cam.y) * 0.2;

    ctx.fillStyle = '#0d0d10';
    ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    const camX = Math.round(cam.x * T), camY = Math.round(cam.y * T);
    for (let y = Math.floor(cam.y); y <= cam.y + this.viewRows() && y < this.rows(); y++) {
      for (let x = Math.floor(cam.x); x <= cam.x + CONFIG.VIEW_COLS && x < this.cols(); x++) {
        if (x < 0 || y < 0 || !state.level.seen[y][x]) continue;
        const sx = x * T - camX, sy = y * T - camY;
        this.drawTile(state.level.tiles[y][x], x, y, sx, sy);
        const lair = this.lairAt(x, y), base = lair && Lairs.monster(lair);
        if (base) drawSprite(ctx, base.sprite, sx, sy, T);   // a headliner in its lair

        // Remembered tiles are dim; lit tiles fade with distance and flicker.
        const d = Math.hypot(x - state.player.x, y - state.player.y);
        const flicker = Math.sin(time / 110) * 0.025 + Math.sin(time / 47) * 0.015;
        const unlit = state.level.penthouse ? 0.3 : 0.68;     // the penthouse is lit by chandeliers
        const dark = this.isVisible(x, y) ? Math.max(0, Math.min(unlit, d / this.torchRadius() * 0.45 + flicker)) : unlit;
        ctx.fillStyle = `rgba(5,4,10,${dark})`;
        ctx.fillRect(sx, sy, T, T);
      }
    }
    Player.draw(ctx, camX, camY, time);
  }
};
