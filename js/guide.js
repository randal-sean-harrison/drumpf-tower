/* DRUMPF TOWER — guide.js
   The guide pages (about, bestiary, features, strategies): draws their pictures,
   builds the bestiary, adds the button back to the top and sets the copyright year.
   The game itself doesn't use this.
   The pictures come from sprites.js and the monsters from monsters.js, so the
   guide always matches the game. */

const Guide = {
  // Every <canvas data-sprite="name"> gets that picture.
  drawAll() {
    document.querySelectorAll('canvas[data-sprite]').forEach(canvas => {
      if (canvas.dataset.sprite === 'cobweb') this.drawCobweb(canvas);
      else drawPortrait(canvas, canvas.dataset.sprite);
    });
  },

  // The map draws its own cobwebs (map.js), so there's no sprite for one. This is the same
  // web, drawn finer: threads fanning out from a corner, crossed by sagging rings.
  drawCobweb(canvas) {
    const ctx = canvas.getContext('2d'), size = 32, px = canvas.width / size, threads = 5;
    ctx.fillStyle = '#c4c0d2';
    const dot = (x, y) => ctx.fillRect(Math.round(x) * px, Math.round(y) * px, px, px);
    const at = (thread, r) => { const a = thread * Math.PI / 2 / (threads - 1); return [r * Math.cos(a), r * Math.sin(a)]; };
    const line = ([x0, y0], [x1, y1]) => { for (let t = 0; t <= 1; t += 0.02) dot(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t); };
    for (let i = 0; i < threads; i++) line([0, 0], at(i, 29));
    [9, 17, 25].forEach(r => { for (let i = 1; i < threads; i++) line(at(i - 1, r), at(i, r)); });
  },

  // Where you meet a monster. A headliner has a lair on its own floor; the rest only wander,
  // on the five floors above theirs (WANDER_FLOORS in state.js, which isn't loaded here).
  whereabouts(m) {
    if (m.boss) return 'Penthouse';
    if (m.trapOnly) return 'Trap';               // (it only springs out of a trapped chest)
    const top = MONSTERS.find(b => b.boss).floor - 1;                    // nothing wanders in the penthouse
    return m.headliner ? `Floor ${m.floor}` : `Floors ${m.floor + 1}–${Math.min(m.floor + 5, top)}`;
  },

  // Everything you can meet, as { name, sprite, where, kinds: [{ latin, description }] }. A
  // monster that stands for more than one person has more than one kind.
  creatures() {
    const list = MONSTERS.map(m => ({
      name: m.personalName || m.name, sprite: m.sprite, where: this.whereabouts(m), kinds: [m, ...(m.shared || [])]
    }));
    list.push({ name: 'Turncoat Soldier', sprite: 'knight', where: 'Any floor', kinds: TURNCOATS });   // prisoners.js
    list.push({ name: 'Deva', sprite: 'deva', where: 'When summoned', kinds: DEVAS });                    // deva.js
    return list.sort((a, b) => a.name.localeCompare(b.name));
  },

  bestiary() {
    const box = document.getElementById('bestiary');
    if (!box) return;
    const add = (parent, tag, className, text) => {
      const el = document.createElement(tag);
      if (className) el.className = className;
      if (text) el.textContent = text;
      return parent.appendChild(el);
    };
    this.creatures().forEach(({ name, sprite, where, kinds }) => {
      const card = add(box, 'article', 'card');
      const picture = add(card, 'div', 'card-picture');
      const canvas = add(picture, 'canvas', 'sprite');
      canvas.width = canvas.height = 128;
      canvas.dataset.sprite = sprite;
      canvas.setAttribute('aria-hidden', 'true');
      add(picture, 'div', 'card-floor', where);
      const words = add(card, 'div', 'card-text');
      add(words, 'h2', '', name);
      kinds.forEach(kind => {
        add(words, 'p', 'genus', kind.latin);
        add(words, 'p', '', kind.description);
        if (kind.boon) {
          const line = add(words, 'p', 'tip', '');
          add(line, 'strong', '', 'Blessing:');
          line.append(` ${Deva.blessing(kind)}.`);
        }
      });
    });
    this.filter(box);
  },

  // The search box. A card stays if it contains every word typed, in any order and
  // anywhere on the card. Parts of words count too, so results narrow as you type.
  filter(box) {
    const plain = text => text.toLowerCase().replace(/[‘’]/g, "'");
    const cards = [...box.children].map(card => ({
      card, text: plain([...card.querySelectorAll('h2, p')].map(el => el.textContent).join(' '))
    }));
    const input = document.getElementById('filter-box'), count = document.getElementById('filter-count');
    const update = () => {
      const words = plain(input.value).split(/\s+/).filter(Boolean);
      let shown = 0;
      cards.forEach(({ card, text }) => {
        const match = words.every(word => text.includes(word));
        card.hidden = !match;
        if (match) shown++;
      });
      count.textContent = !words.length ? `${cards.length} monsters`
        : shown ? `${shown} of ${cards.length} monsters` : 'No such monster. Not yet.';
    };
    input.addEventListener('input', update);
    document.getElementById('filter').hidden = false;
    update();                              // (the browser may bring back an earlier search)
  },

  // The button back to the top of the page. It appears once you're TO_TOP pixels down.
  TO_TOP: 180,
  toTop() {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'to-top';
    button.title = 'Back to top';
    button.setAttribute('aria-label', 'Back to top');
    button.innerHTML = '<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true"><path d="M5 15.5l7-7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="square"/></svg>';
    button.addEventListener('click', () => {
      const still = matchMedia('(prefers-reduced-motion: reduce)').matches;     // some people ask for no moving pages
      window.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' });
    });
    document.body.append(button);
    const update = () => button.classList.toggle('show', window.scrollY > this.TO_TOP);
    window.addEventListener('scroll', update, { passive: true });
    update();                              // (the browser may bring you back halfway down)
  }
};

Guide.toTop();
Guide.bestiary();
Guide.drawAll();
document.getElementById('copyright-year').textContent = new Date().getFullYear();
