/* DRUMPF TOWER — ui.js
   All DOM work (jQuery): screens, HUD, message log, prompts,
   character-creation table, and combat panels. */

// What each stat does, shown on the level-up choices.
const STAT_USES = {
  str: 'weapon damage', int: 'spell power and mana', wis: 'healing and mana',
  con: '+1 max HP', dex: 'hitting and dodging', cha: 'Holy Smite and Wild Surge'
};

// The same, for this hero: Sorcerers cast, and Paladins heal, with Charisma.
const statUse = (key) => {
  const cls = Player.heroClass();
  if (key === 'cha' && cls.casts) return 'spell power, mana and Wild Surge';
  if (key === 'cha' && cls.heals) return 'healing, mana and Holy Smite';
  if ((key === 'int' && cls.casts) || (key === 'wis' && cls.heals)) return `little use to a ${cls.name}`;
  if (key === 'cha') return `little use to a ${cls.name}`;
  return STAT_USES[key];
};

const UI = {
  inkDry: 0,           // when the next line may be written in the Chronicle (ink)
  showScreen(name) {
    state.screen = name;
    $('.screen').addClass('hidden');
    $(`#screen-${name}`).removeClass('hidden');
    if (name === 'intro') this.refreshLoadButtons();
    if (name === 'explore') this.fitHud();
    Sound.update();
    Music.update();
    if (name !== 'explore' && name !== 'combat') Voice.hush();   // the climb is over, or hasn't begun
    if (document.activeElement) document.activeElement.blur();  // so Enter can't re-click a hidden button
  },

  // Only offer to load when there is something to load.
  refreshLoadButtons() {
    const saved = Save.exists();
    $('.load-game').toggleClass('hidden', !saved);
    $('#screen-intro').toggleClass('has-save', saved);   // leaves room for the extra row
  },

  /* ---- message log ---- */
  // A new line for the Chronicle. It waits its turn in the inkwell, and ink() puts it on the page.
  log(text, kind) {
    const entry = { text, kind };
    state.log.push(entry);
    if (state.log.length > 60) state.log.shift();
    if (this.chronicle !== state.log) {            // a new or loaded game: set out what's already written
      this.chronicle = state.log;
      this.inkwell = [];
      Voice.hush();
      const $log = $('#message-log').empty();
      state.log.slice(0, -1).forEach(e => this.entry(e).prependTo($log));   // newest first
    }
    this.inkwell.push(entry);
  },

  entry(e) { return $('<p>').addClass(e.kind || '').text(e.text); },

  // Called on every frame of the map (Game.loop). Whatever is waiting goes in at the top together, and
  // gently pushes the older lines down. Never behind a popup, where you'd miss it.
  ink(time) {
    if (!this.inkwell || !this.inkwell.length || state.modal || time < this.inkDry) return;
    this.inkDry = time + 400;                      // ms: one push finishes before the next
    const $log = $('#message-log'), old = $log.children()[0];
    const top = () => old.offsetTop + old.clientTop + parseFloat(getComputedStyle(old).paddingTop);   // where its words start
    const before = old ? top() : 0;
    for (const entry of this.inkwell.splice(0)) {
      this.entry(entry).addClass('fresh').prependTo($log);
      Voice.say(entry.text);                       // only if the player has asked for it (voice.js)
    }
    if (old) $log.children().first().addClass('push').css('--up', `${before - top()}px`);
    $log.children().slice(60).remove();
    if ($log[0].scrollTop) $log[0].scrollTo({ top: 0, behavior: 'smooth' });
  },

  bar(value, max, kind) {
    return `<div class="bar ${kind}"><span style="width:${100 * value / max}%"></span></div>`;
  },

  rows(pairs) {
    return '<table>' + pairs.map(([k, v]) => `<tr><td>${k}</td><td class="num">${v}</td></tr>`).join('') + '</table>';
  },

  // Names are typed by the player, so never drop them into HTML unescaped.
  escape(text) { return $('<i>').text(text).html(); },

  // "Sarah (Cleric)", or just the class for a hero without a name.
  nameTag(player) {
    const cls = Classes.find(player.classId).name;
    return player.name ? `${this.escape(player.name)} <span class="hero-class">(${cls})</span>` : cls;
  },

  // Name, class and the hero's own level. The side panel stacks them.
  heroTitle() {
    const p = state.player, cls = Player.heroClass().name;
    const level = `<span class="lvl">LVL ${p.level}</span>`;
    if (!p.name) return cls + level;
    return `<span class="hero-name">${this.escape(p.name)}</span> <span class="hero-sub"><span class="hero-role">${cls}</span>${level}</span>`;
  },

  // `extra` rows (the fight screen's Attack) go under Gold. A thin line comes before the stats.
  heroRows(extra = []) {
    const p = state.player;
    const vitals = this.rows([['HP', `${p.hp}/${p.maxHp}`]]) + this.bar(p.hp, p.maxHp, 'hp') +
      this.rows([['Mana', `${p.mp}/${p.maxMp}`]]) + this.bar(p.mp, p.maxMp, 'mp');
    const top = [['XP', `${p.xp}/${Player.xpToLevel()}`], ['Gold', p.gold], ...extra];
    const stats = STATS.map(([key, name]) => {
      // Every lasting bonus and penalty added into one green (+n) or red (-n), left of the score.
      // Orange powder has a tag of its own, or it could cancel out points you've gained and not show.
      const tan = p.tan && key === Player.tanStat() ? p.tan : 0;
      const gift = p.gift && p.gift.key === key ? p.gift.n : 0;      // a Deva's, until the next floor
      const net = Player.netChange(key) + gift;
      const tag = net ? `<span class="${net > 0 ? 'gained' : 'lost'}">(${net > 0 ? '+' : ''}${net})</span> ` : '';
      const powder = tan ? `<span class="tanned" title="Orange powder, on this floor">(-${tan})</span> ` : '';
      return [name, tag + powder + p.stats[key]];
    });
    return `<div class="vitals">${vitals}</div>` + this.rows(top) + '<hr class="stat-rule">' + this.rows(stats);
  },

  // Something in the side panel has changed. The new numbers go up as soon as whatever changed them
  // is done. But if it ended in an alert ("A heap of 40 gold coins!"), they wait until you have read
  // that and closed it. now: don't wait.
  updateHud(now) {
    this.hudStale = true;
    Player.sayRescued(this.log);
    if (now) this.showHud(true);
    else queueMicrotask(() => this.showHud());
  },

  showHud(now) {
    if (!this.hudStale || !state.player || !state.level) return;
    if (!now && state.modal && state.modal.alert) return;
    this.hudStale = false;
    $('#hud-stats').html(this.rows([['Floor', Penthouse.is() ? 'Penthouse' : state.depth], ['Chests left', GameMap.chestsLeft()], ['Pendant', Deva.spent() ? 'Spent' : 'Charged'], ...(state.player.poison ? [['Poisoned', `${state.player.poison} steps`]] : []), ...(state.player.confused ? [['Confused', `${state.player.confused} steps`]] : []), ...(state.player.snuffed ? [['Torch', 'Sputtering']] : []), ...(state.player.tan ? [['Powdered', `${Player.tanStat().toUpperCase()} -${state.player.tan}`]] : []), ...(Shrines.current() ? [[Shrines.current().good ? 'Blessed' : 'Cursed', Shrines.current().name]] : [])]) + this.heroRows());   // floor of the tower
    $('#hud-name').html(this.heroTitle());
    const heal = Magic.find('heal');
    $('#btn-heal').text(`${heal.name} · ${Magic.cost(heal)} Mana [H]`).toggleClass('unaffordable', state.player.mp < Magic.cost(heal));
    const pages = Fallen.pages().length;               // the journals you've collected (journals.js)
    $('#btn-pages').text(pages ? `Journals (${pages}) [J]` : 'Journals [J]').prop('disabled', !pages);
    const relics = Relics.list().length;                // rare things (relics.js): no button until you have one
    $('#btn-relics').text(`Relics (${relics}) [R]`).toggleClass('hidden', !relics);
    this.fitHud();
  },

  // The hero panel should never need scrolling: if everything doesn't fit (a short window, or
  // several blessings and ailments at once), its lines close up, and then a little more.
  fitHud() {
    const panel = $('#hud-stats').parent()[0];
    panel.classList.remove('snug', 'snugger');
    for (const size of ['snug', 'snugger']) {
      if (panel.scrollHeight <= panel.clientHeight) return;
      panel.classList.add(size);
    }
  },

  /* ---- yes / no prompt ---- */
  prompt(text, yesLabel, noLabel, onYes, onNo) {
    state.modal = { onYes, onNo, alert: !!onYes && !onNo };   // an alert only has one way out
    queueMicrotask(() => this.showHud());
    $('#modal-wheel, #modal-choices, .pager, #irl-link, #irl').addClass('hidden');
    $('.modal-box').removeClass('wide reading relics');
    $('#modal-text').text(text);
    $('#modal-yes').text(yesLabel).toggleClass('hidden', !onYes);
    $('#modal-no').text(noLabel).toggleClass('hidden', !onNo);
    $('#modal').removeClass('hidden');
  },

  // A fallen adventurer's journal (journals.js): their picture and what you see, then the page
  // itself. A long one scrolls (arrow keys too). Enter or Escape closes it.
  // book: when it's one of your collected pages: { floor, at, of, turn(step) } to leaf through them.
  // #IRL, at the bottom right, lays the real story over it (irl.js).
  journal(entry, sprite, book) {
    const { title, year, sight, page } = entry, floor = JOURNALS.indexOf(entry) + 1;
    const close = () => {};
    this.prompt('', book ? 'Close [Enter]' : 'Close the journal [Enter]', '', close, null);
    Object.assign(state.modal, { enter: true, noY: true, onNo: close });
    $('#modal .modal-box').addClass('wide reading');
    $('#modal-text').html('<span class="fallen-sight"><canvas width="64" height="64" aria-hidden="true"></canvas><span></span></span>' +
      `<span class="sheet"><strong>${title}</strong><em>Set down in ${year}${book ? ` &middot; Floor ${book.floor}` : ''}</em>${page.map(p => `<span>${p}</span>`).join('')}</span>`);
    $('.fallen-sight > span').text(sight);
    drawPortrait($('.fallen-sight canvas')[0], sprite);
    state.modal.sheet = $('.sheet')[0];
    if (IRL[floor - 1]) {
      state.modal.irl = floor;
      $('#irl-link').removeClass('hidden');
    }
    if (!book) return;
    state.modal.turn = book.turn;
    $('.pager').removeClass('hidden');
    $('#page-count').text(`${book.at} of ${book.of}`);
    $('[data-turn="-1"]').prop('disabled', book.at === 1);
    $('[data-turn="1"]').prop('disabled', book.at === book.of);
  },

  // What the journal is really about: a second card, laid over the first and a little to one side. Ask
  // again (or Enter, Escape) and it goes, leaving the journal as it was.
  irl() {
    if (!state.modal || !state.modal.irl) return;
    if (this.irlOpen()) return $('#irl').addClass('hidden');
    const { when, title, text, sources } = IRL[state.modal.irl - 1];
    $('#irl-story').html(`<p class="irl-when">In real life, ${when}</p><h3>${title}</h3>${text.map(p => `<p>${p}</p>`).join('')}` +
      `<p class="irl-sources">Sources: ${sources.map(([who, link]) => `<a href="${link}" target="_blank" rel="noopener">${who}</a>`).join(' &middot; ')}</p>`).scrollTop(0);
    $('#irl').removeClass('hidden');
  },
  irlOpen() { return !$('#irl').hasClass('hidden'); },

  // A relic turns up (relics.js): its picture, then the words.
  relic(sprite, text, yesLabel, noLabel, onYes, onNo) {
    this.prompt('', yesLabel, noLabel, onYes, onNo);
    $('#modal-text').html('<canvas class="relic-picture" width="96" height="96" aria-hidden="true"></canvas><span></span>');
    $('#modal-text > span').text(text);
    drawPortrait($('.relic-picture')[0], sprite);
  },

  // Everything you've found, with a button for anything you can use from here.
  relics(list) {
    const close = () => {};
    this.prompt('', 'Close [Enter]', '', close, null);
    Object.assign(state.modal, { enter: true, noY: true, onNo: close, relics: true });
    $('#modal .modal-box').addClass('wide relics');
    $('#modal-text').html('<span class="relic-title">Relics</span><span class="relic-list">' + list.map(r =>
      `<span class="relic${r.spent ? ' spent' : ''}"><canvas width="64" height="64" aria-hidden="true"></canvas><span><strong>${r.name}</strong><small>${r.spent ? r.used : r.note}</small>` +
      `${r.use ? `<button class="btn small" data-relic="${r.id}">${r.use}</button>` : ''}</span></span>`).join('') + '</span>');
    $('#modal-text canvas').each((i, canvas) => drawPortrait(canvas, list[i].sprite));
  },

  // A popup with one button per option ({ label, note, disabled, key, pick }; key: orange); number keys choose too.
  choose(text, options) {
    this.prompt(text, '', '', null, null);
    $('.modal-box').addClass('wide');
    $('#modal-choices').removeClass('hidden').html(options.map((o, i) =>
      `<button class="btn choice${o.key ? ' key' : ''}" data-pick="${i}" ${o.disabled ? 'disabled' : ''}><span>${o.label} [${i + 1}]</span><small>${o.note}</small></button>`).join(''));
    state.modal.pick = (i) => {
      if (!options[i] || options[i].disabled) return;
      state.modal = null;
      $('#modal').addClass('hidden');
      options[i].pick();
    };
  },

  answer(yes) {
    const modal = state.modal;
    const action = modal && (yes ? modal.onYes : modal.onNo);
    if (!action) return;               // no such choice right now
    state.modal = null;
    $('#modal').addClass('hidden');
    if (document.activeElement) document.activeElement.blur();
    Player.land();                     // what the alert was about happens now, as far as you can see
    this.showHud();
    action();
  },

  /* ---- wheel of chance popup ---- */
  // Six equal slices numbered 1-6 clockwise, with 1 starting at the top.
  // Winning numbers are green, losing ones red.
  wheelSvg(target) {
    const point = (deg) => {
      const rad = (deg - 90) * Math.PI / 180;
      return `${(96 * Math.cos(rad)).toFixed(2)} ${(96 * Math.sin(rad)).toFixed(2)}`;
    };
    const slices = [1, 2, 3, 4, 5, 6].map(n => {
      const mid = (n - 1) * 60;
      return `<path d="M0 0 L${point(mid - 30)} A96 96 0 0 1 ${point(mid + 30)} Z" class="${n >= target ? 'good' : 'bad'}"/>
        <text transform="rotate(${mid}) translate(0 -62)">${n}</text>`;
    }).join('');
    return `<svg viewBox="-100 -100 200 200" aria-hidden="true">${slices}<circle r="16"/></svg>`;
  },

  // Spin the wheel straight away, then call onDone(true) if it stops on
  // `target` or higher. There's no backing out; Enter (Return) closes the result.
  wheelCheck(text, target, results, onDone) {
    const stage = (message, label, onYes) => {
      this.prompt(message, label, '', onYes, null);
      state.modal.enter = true;
      state.modal.noY = true;                    // this popup answers to Enter, not Y
      $('#modal-wheel').removeClass('hidden');
    };
    const spin = () => {
      stage(text, '', null);                      // no buttons while it spins
      const roll = die(6), success = roll >= target;
      // Several full turns, then stop with slice `roll` under the pointer,
      // a little off-centre so it doesn't look rigged.
      const angle = 360 * CONFIG.WHEEL_TURNS + (360 - (roll - 1) * 60) + (Math.random() * 44 - 22);
      const $wheel = $('#modal-wheel .wheel');
      void $wheel[0].offsetWidth;                 // start from rest
      $wheel.css({ transition: `transform ${CONFIG.WHEEL_TIME}ms cubic-bezier(.12, .62, .12, 1)`,
        transform: `rotate(${angle}deg)` });
      const spinning = state.modal;
      setTimeout(() => {
        if (state.modal !== spinning) return;
        const lose = success ? '' : (typeof results.lose === 'function' ? results.lose() : results.lose);
        // Just say what happened in the story, not what the wheel did.
        stage(success ? results.win : lose, success ? 'Phew! [Enter]' : 'Soldier bravely on [Enter]', () => onDone(success));
        $('#modal-wheel').addClass(success ? 'win' : 'lose');
      }, CONFIG.WHEEL_TIME + 150);
    };
    $('#modal-wheel').removeClass('win lose').find('.wheel').removeAttr('style').html(this.wheelSvg(target));
    spin();
  },

  /* ---- level up ---- */
  // One popup per level gained: see what improved, then raise a stat by 1.
  // It can't be dismissed without choosing (unless every stat is as high as it goes).
  levelUp() {
    const p = state.player;
    const level = p.level - state.pendingLevels + 1;
    const options = STATS.filter(([key]) => p.stats[key] < Player.highest(key));
    this.prompt(`LEVEL UP! You reach level ${level}. +${Player.hpPerLevel(Player.heroClass())} max HP, +${Player.mpPerLevel(Player.heroClass())} max Mana, and you are fully restored.` +
      (options.length ? ' Choose a stat to raise:' : ''),
      options.length ? '' : 'Continue [Y]', '',
      options.length ? null : () => this.finishLevelUp(), null);
    if (!options.length) return;

    const keyStats = Classes.keyStats(Player.heroClass());   // orange, as on the roll screen
    $('.modal-box').addClass('wide');
    $('#modal-choices').removeClass('hidden').html(STATS.map(([key, name], i) => {
      const score = p.stats[key], maxed = score >= Player.highest(key);
      const better = key !== 'con' && modifier(score + 1) > modifier(score);
      const effect = better ? `bonus rises to ${modifier(score + 1) >= 0 ? '+' : ''}${modifier(score + 1)}!` : statUse(key);
      return `<button class="btn choice${better ? ' better' : ''}${keyStats.includes(key) ? ' key' : ''}" data-stat="${key}" ${maxed ? 'disabled' : ''}>
        <span>${name} ${score}${maxed ? ' (max)' : ` → ${score + 1}`} [${i + 1}]</span>
        <small>${effect}</small></button>`;
    }).join(''));
    state.modal.choose = (key) => {
      if (!options.some(o => o[0] === key)) return;
      state.modal = null;
      $('#modal').addClass('hidden');
      Player.adjustStat(key, 1);
      this.log(`${STATS.find(s => s[0] === key)[1]} rises to ${p.stats[key]}.`, 'good');
      this.finishLevelUp();
    };
  },

  finishLevelUp() {
    const p = state.player;
    p.hp = p.maxHp;                     // include anything the new point added
    p.mp = p.maxMp;
    state.pendingLevels--;
    this.updateHud();
    if (state.pendingLevels > 0) return this.levelUp();
    if (state.shopAfterLevel) {
      state.shopAfterLevel = false;
      Shop.open();
    }
  },

  /* ---- character creation ---- */
  // The little badge in the name box: how many more letters will fit.
  updateNameCount() {
    const box = $('#hero-name')[0], left = box.maxLength - box.value.length;
    $('#name-count').text(left).toggleClass('full', left <= 0);
  },

  renderRoll() {
    const roll = state.roll, cls = state.rollClass, best = Classes.keyStats(cls);
    $('#class-picker').html(CLASSES.map(c =>
      `<button class="btn${c.id === cls.id ? ' selected' : ''}" data-class="${c.id}" aria-pressed="${c.id === cls.id}">${c.name}</button>`).join(''));
    $('#roll-role').text(cls.role);
    $('#hero-name').attr('placeholder', `Name your ${cls.name} (optional)`);
    $('#roll-why').text(`Best fit: ${best.map(k => STATS.find(s => s[0] === k)[1]).join(' + ')}`);
    // The table holds both spellings; the CSS shows STR, INT... on touch screens only.
    const label = (key, name) => `<span class="full-name">${name}</span><span class="short-name">${key.toUpperCase()}</span>`;
    $('#roll-table').html(STATS.map(([key, name]) => {
      const mod = modifier(roll[key].total);
      return `<tr class="${best.includes(key) ? 'key' : ''}"><td>${label(key, name)}</td><td class="num">${roll[key].total}</td>
        <td>(${mod >= 0 ? '+' : ''}${mod})</td></tr>`;
    }).join(''));
    const totals = {};
    STATS.forEach(([key]) => { totals[key] = roll[key].total; });
    $('#roll-hp').html(`Hit Points: ${Player.maxHpFor(cls, totals, 1)}  (${8 + (cls.hp ? cls.hp[0] : 0)} + CON)<br>` +
      `Mana: ${Player.maxMpFor(cls, totals, 1)}  (4 + ${Classes.castStat(cls).toUpperCase()} &amp; ${Classes.healStat(cls).toUpperCase()} bonuses)`);
    const ability = ABILITIES[cls.id];
    $('#roll-ability').html(`<strong>Special Skill: ${ability.name} (every ${CONFIG.ABILITY_EVERY} turns)</strong><br>${ability.hint}`);
    drawPortrait($('#create-portrait')[0], cls.sprite);
  },

  /* ---- combat ---- */
  // One button per entry in SPELLS, plus Back. Built once at startup.
  buildSpellBar() {
    const buttons = SPELLS.map((s, i) =>
      `<button class="btn small" data-spell="${s.id}">${s.name} · ${s.cost} Mana [${i + 1}]</button>`);
    buttons.push('<button class="btn small" id="btn-spell-back">Back [C]</button>');
    $('#spell-bar').html(buttons.join(''));
  },

  openCombat() {
    $('#combat-log').empty();
    $('#death-mark, #deva-visit').removeClass('show');   // no leftovers from the last fight
    drawPortrait($('#monster-portrait')[0], state.combat.monster.sprite);
    drawPortrait($('#hero-portrait')[0], Player.heroClass().sprite, true);   // face the monster
    this.updateCombat();
  },

  updateCombat() {
    const m = state.combat.monster, { over, menu } = state.combat;
    const winding = !!state.combat.windup && !over;
    $('#panel-monster').toggleClass('winding', winding);
    // Light up whatever answers this kind of special (specials.js).
    const type = winding && SPECIAL_TYPES[state.combat.windup.type || 'blow'];
    $('#btn-fight, #btn-ability, #btn-brace, #btn-flee, #btn-cast').removeClass('urge');
    if (type) $(type.urge).addClass('urge');
    // What it's up to, in a box of its own under its HP.
    const status = m.dazed ? 'Befuddled' : winding ? state.combat.windup.status || type.status
      : state.combat.held ? 'Has hold of you!' : state.combat.opening ? 'Wide open' : '';
    $('#panel-monster .card').html(`<h3>${this.escape(m.personalName || m.name)}</h3>` +
      (m.latin ? `<p class="monster-type monster-latin">${this.escape(m.latin)}</p>` : `<p class="monster-type">${m.name}</p>`) +
      `<p class="monster-about">${this.escape(m.description)}</p>` +
      '<div class="monster-stats">' +
      this.rows([['Level', m.level], ['Attack', `1d${m.attack}`]]) +
      `<div class="monster-hp"><span>HP</span>${this.bar(m.hp, m.maxHp, 'hp')}<span class="num" style="min-width:${`${m.maxHp}/${m.maxHp}`.length / 2}em">${m.hp}/${m.maxHp}</span></div>` +
      this.rows([
        ...(m.boss ? [['Stage', `${m.stage} of 3: ${Penthouse.stageName(m)}`]] : []),
        ...(Combat.known(m) ? [['Weakness', WEAKNESSES[m.weak]]] : [])
      ]) +
      (status ? `<div class="monster-status"><span>Status</span><strong>${status}</strong></div>` : '') +
      '</div>');
    const bonus = modifier(state.player.stats.str) + state.player.level - 1 + (Shrines.has('weapon') || 0);
    $('#panel-hero .card').html(`<h3>${this.heroTitle()}</h3>` +
      this.heroRows([['Attack', `1d8${bonus < 0 ? '' : '+'}${bonus}`]]));
    const ability = Abilities.current();
    const busy = !!state.combat.busy;       // waiting for the monster to reply
    const wait = state.combat.abilityCooldown - (busy && state.combat.abilityCooldown ? 1 : 0);
    $('#btn-ability').text(`${ability.name}${wait ? ` (${wait})` : ''} [Q]`).attr('title', ability.hint)
      .toggleClass('unaffordable', wait > 0);
    $('#btn-fight, #btn-ability, #btn-brace, #btn-flee, #btn-cast').toggleClass('hidden', over || menu);
    $('#btn-deva').toggleClass('hidden', over || menu || Deva.spent()).prop('disabled', busy);
    $('#spell-bar').toggleClass('hidden', over || !menu);
    SPELLS.forEach((s, i) => $(`[data-spell="${s.id}"]`).text(`${s.name} · ${Magic.cost(s)} Mana [${i + 1}]`)
      .toggleClass('unaffordable', state.player.mp < Magic.cost(s)));
    $('#btn-brace').toggleClass('unaffordable', !!Shrines.has('noBrace'));
    $('#btn-flee').toggleClass('unaffordable', !!Shrines.has('noFlee') && !Relics.whistles());
    $('#btn-arrow').toggleClass('hidden', over || menu || !Relics.has('arrow')).prop('disabled', busy);      // relics.js
    $('#btn-bread').toggleClass('hidden', over || menu || !Relics.has('bread')).prop('disabled', busy);
    $('#btn-continue').toggleClass('hidden', !over);
    $('#btn-fight, #btn-ability, #btn-brace, #btn-flee, #btn-cast').prop('disabled', busy);
  },

  combatLog(text, kind) {
    const $log = $('#combat-log');
    $('<p>').addClass(kind || '').text(text).appendTo($log);
    $log.scrollTop($log[0].scrollHeight);
  },

  // The Deva flies down, strikes the monster, blesses you and leaves (deva.js).
  devaVisit(deva) {
    const $visit = $('#deva-visit');
    drawPortrait($visit.find('canvas')[0], deva.sprite || 'deva');
    $visit.find('.deva-latin').text(deva.latin || '');
    $visit.removeClass('show');
    void $visit[0].offsetWidth;                    // start the animation again
    // Take the class off once she's gone, or she'd fly down again whenever the fight screen reopens.
    $visit.off('animationend').addClass('show').one('animationend', () => $visit.removeClass('show'));
  },

  // The monster is dead: a bell tolls, and flash the skull and crossbones, then let it fade.
  deathMark() {
    Sound.toll();
    const $mark = $('#death-mark').removeClass('show');
    void $mark[0].offsetWidth;                  // restart the CSS animation
    $mark.addClass('show').one('animationend', () => $mark.removeClass('show'));
  },

  // kind: 'good' (green, you landed a blow) or 'bad' (red, you took one).
  flash(selector, kind) {
    const $el = $(selector).removeClass('hit good bad');
    void $el[0].offsetWidth;            // restart the CSS animation
    $el.addClass(`hit ${kind}`).one('animationend', () => $el.removeClass('hit good bad'));
  }
};
