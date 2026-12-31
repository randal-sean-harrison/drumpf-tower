/* DRUMPF TOWER — shop.js
   The shop: an itinerant healing monk found on
   every fourth floor (CONFIG.MONK_EVERY in state.js).
   Step onto the monk to trade.
   Prices are per point and live in CONFIG (state.js).
   To sell something new, add an entry to WARES.
     room()    how many points can still be bought (before checking gold)
     give(n)   hand them over */

const WARES = [
  { id: 'heal', name: 'Healing', unit: 'HP', price: () => CONFIG.HEAL_PRICE,
    status: () => `HP ${state.player.hp}/${state.player.maxHp}`,
    room: () => state.player.maxHp - state.player.hp,
    give: (n) => Player.heal(n) },
  { id: 'mana', name: 'Mana', unit: 'Mana', price: () => CONFIG.MANA_PRICE,
    status: () => `Mana ${state.player.mp}/${state.player.maxMp}`,
    room: () => state.player.maxMp - state.player.mp,
    give: (n) => Player.restoreMana(n) },
  { id: 'train', name: 'Training', unit: 'XP', price: () => CONFIG.TRAIN_PRICE,
    status: () => `XP ${state.player.xp}/${Player.xpToLevel()}`,
    room: () => 999,
    give: (n) => Player.gainXp(n) }
];

const Shop = {
  init() {
    drawPortrait($('#shop-portrait')[0], 'monk');
    const $wares = $('#shop-wares');
    $wares.on('input', 'input', (e) => this.refreshRow($(e.target).closest('.shop-ware')));
    $wares.on('click', '[data-step]', (e) => {
      const $row = $(e.target).closest('.shop-ware');
      this.setAmount($row, this.amount($row) + Number($(e.target).data('step')));
    });
    $wares.on('click', '[data-max]', (e) => {
      const $row = $(e.target).closest('.shop-ware');
      this.setAmount($row, this.most(this.ware($row)));
    });
    $wares.on('click', '.buy', (e) => this.buy($(e.target).closest('.shop-ware')));
    $('#shop-curses').on('click', '[data-restore]', (e) => this.restore($(e.currentTarget).data('restore')));
    $('#shop-curses').on('click', '[data-lift]', (e) => this.lift($(e.currentTarget).data('lift')));
    $('#shop-leave').on('click', () => this.close());
  },

  open() {
    state.modal = { shop: true };          // freezes walking, saving and quitting
    this.say('“For a small offering, I mend what is broken.”');
    this.render();
    $('#shop').removeClass('hidden');
    if (document.activeElement) document.activeElement.blur();
  },

  close() {
    state.modal = null;
    $('#shop').addClass('hidden');
    if (document.activeElement) document.activeElement.blur();
  },

  // While the shop is open: Esc leaves, Enter in an amount box buys.
  onKey(e, key) {
    if (key === 'escape') { e.preventDefault(); if (!e.repeat) this.close(); }
    if (key === 'enter' && $(e.target).is('#shop input')) {
      e.preventDefault();
      if (!e.repeat) this.buy($(e.target).closest('.shop-ware'));
    }
  },

  ware($row) { return WARES.find(w => w.id === $row.data('ware')); },

  // The most that can be bought right now: limited by need and by gold.
  most(ware) {
    return Math.max(0, Math.min(ware.room(), Math.floor(state.player.gold / ware.price())));
  },

  amount($row) { return parseInt($row.find('input').val(), 10) || 0; },

  setAmount($row, n) {
    const clamped = Math.max(0, Math.min(n, this.most(this.ware($row))));
    $row.find('input').val(clamped || '');       // blank reads better than 0
    this.refreshRow($row);
  },

  // Keep the typed amount affordable and show what it would cost.
  refreshRow($row) {
    const ware = this.ware($row), most = this.most(ware);
    if (this.amount($row) > most) $row.find('input').val(most || '');
    const n = Math.max(0, this.amount($row));
    $row.find('.buy').text(n ? `Buy: ${n * ware.price()} gold` : 'Buy').prop('disabled', !n);
    $row.find('input, [data-step], [data-max]').prop('disabled', !most);
  },

  render() {
    const p = state.player;
    $('#shop-gold').text(`Your gold: ${p.gold || 'none'}`);
    $('#shop-wares').html(WARES.map(w => `
      <div class="shop-ware" data-ware="${w.id}">
        <div><strong>${w.name}</strong><small>${w.price()} gold each &middot; ${w.status()}</small></div>
        <div class="qty">
          <button class="btn" data-step="-1" aria-label="Less">&minus;</button>
          <input type="number" min="0" inputmode="numeric" placeholder="&ndash;" aria-label="Amount of ${w.unit}">
          <button class="btn" data-step="1" aria-label="More">+</button>
          <button class="btn" data-max>Max</button>
        </div>
        <button class="btn primary buy"></button>
      </div>`).join(''));
    $('#shop-wares .shop-ware').each((i, row) => this.refreshRow($(row)));
    this.renderCurses();
  },

  // What's on you only until the next floor: orange powder, and a curse from a shrine or a ring.
  // Each has a name, what it costs you, and a lift() that ends it and returns the monk's words.
  passing() {
    const p = state.player, curse = Shrines.current(), list = [];
    if (p.tan) {
      const key = Player.tanStat();
      list.push({ id: 'powder', name: 'Orange powder', cost: `${Player.statName(key)} -${p.tan}`,
        lift() { Player.washOff(true); return `The monk scrubs off the orange powder. ${Player.statName(key)} is back to ${p.stats[key]}.`; } });
    }
    if (curse && !curse.good) list.push({ id: 'curse', name: curse.name, cost: 'cursed',
      lift() { delete p.blessing; return `The monk lifts the curse of ${curse.name}.`; } });
    return list;
  },

  // One button for each of those, then one per cursed ability: each click on an ability wins
  // back a single point.
  renderCurses() {
    const price = CONFIG.RESTORE_PRICE, poor = state.player.gold < price ? 'disabled' : '';
    const button = (attr, name, cost) => `<button class="btn" ${attr} ${poor}>${name} <span class="lost">(${cost})</span></button>`;
    const buttons = [
      ...this.passing().map(c => button(`data-lift="${c.id}"`, c.name, c.cost)),
      ...STATS.filter(([key]) => Player.lostPoints(key)).map(([key, name]) => button(`data-restore="${key}"`, name, `-${Player.lostPoints(key)}`))
    ];
    $('#shop-curses').html(`<strong>Lift curses</strong><small>${price} gold each. A lost ability comes back 1 point at a time.</small>
      <div class="buttons">${buttons.join('') || '<small>You carry no curses.</small>'}</div>`);
  },

  lift(id) {
    const p = state.player, price = CONFIG.RESTORE_PRICE, curse = this.passing().find(c => c.id === id);
    if (!curse || p.gold < price) return;
    p.gold -= price;
    const receipt = `${curse.lift()} (${price} gold)`;
    UI.log(receipt, 'good');
    UI.updateHud();
    this.render();
    this.say(receipt, 'good');
  },

  restore(key) {
    const p = state.player, price = CONFIG.RESTORE_PRICE;
    if (!Player.lostPoints(key) || p.gold < price) return;
    p.gold -= price;
    Player.adjustStat(key, 1);
    const name = STATS.find(s => s[0] === key)[1];
    const receipt = `The monk lifts a curse for ${price} gold. ${name} is back to ${p.stats[key]}.`;
    UI.log(receipt, 'good');
    UI.updateHud();
    this.render();
    this.say(receipt, 'good');
  },

  say(text, kind) {
    $('#shop-note').attr('class', kind || '').text(text);
  },

  buy($row) {
    const ware = this.ware($row), p = state.player;
    const n = Math.min(this.amount($row), this.most(ware));
    if (n <= 0) return;
    const cost = n * ware.price();
    p.gold -= cost;
    ware.give(n);
    const receipt = `You offer ${cost} gold. The monk grants you ${n} ${ware.unit}.`;
    UI.log(receipt, 'good');
    UI.updateHud();
    if (state.pendingLevels > 0) {          // training paid off: level up, then return
      this.close();
      state.shopAfterLevel = true;
      return UI.levelUp();
    }
    this.render();
    this.say(receipt, 'good');
    if (document.activeElement) document.activeElement.blur();
  }
};
