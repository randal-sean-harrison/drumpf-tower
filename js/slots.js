/* DRUMPF TOWER — slots.js
   The save-slot picker, used both to save and to load. Each slot shows who is
   in it (name and class), their level and their floor. Storage is in save.js.
   The autosave (save.js) is listed only when loading.
   Keys: 1-4 pick a slot, Esc cancels. */

const Slots = {
  init() {
    $('#slot-list').on('click', '.slot-pick', (e) => this.choose(Number($(e.currentTarget).data('slot'))));
    $('#slot-list').on('click', '.slot-delete', (e) => this.confirmDelete(Number($(e.currentTarget).data('slot'))));
    $('#slots-close').on('click', () => this.close());
  },

  // mode: 'save' (from the dungeon) or 'load' (title and death screens).
  open(mode) {
    if (state.modal) return;
    if (mode === 'save' && state.screen !== 'explore') return;
    if (mode === 'load' && !Save.exists()) return;
    state.modal = { slots: mode };       // freezes walking and other shortcuts
    this.render(mode);
    $('#slots').removeClass('hidden');
    if (document.activeElement) document.activeElement.blur();
  },

  close() {
    state.modal = null;
    $('#slots').addClass('hidden');
    if (document.activeElement) document.activeElement.blur();
  },

  onKey(e, key) {
    if (key === 'escape') { e.preventDefault(); if (!e.repeat) this.close(); return; }
    const slot = SAVE_KEYS.findIndex((k, i) => key === String(i + 1));
    if (slot >= 0 && !e.repeat) { e.preventDefault(); this.choose(slot); }
  },

  where(data) { return `LVL ${data.player.level} &middot; Floor ${data.depth}`; },

  render(mode) {
    $('#slots-title').text(mode === 'save' ? 'Save your game' : 'Choose a saved game');
    $('#slot-list').html(SAVE_KEYS.map((k, i) => {
      const auto = i === AUTO_SLOT;
      if (auto && mode === 'save') return '';
      const data = Save.read(i);
      const current = mode === 'save' && data && Save.sameHero(i, data);
      const who = data ? `<strong>${UI.nameTag(data.player)}</strong><small>${auto ? 'Autosave &middot; ' : ''}${this.where(data)}${current ? ' &middot; this hero' : ''}</small>`
        : auto ? '<strong>Autosave</strong><small>Made each time you reach a new floor</small>'
        : '<strong>Empty slot</strong><small>Nothing saved here</small>';
      const remove = mode === 'load' && data
        ? `<button class="btn slot-delete" data-slot="${i}" aria-label="Delete slot ${i + 1}" title="Delete this saved game">&#10005;</button>` : '';
      return `<div class="slot${current ? ' current' : ''}">
        <button class="btn slot-pick" data-slot="${i}" ${mode === 'load' && !data ? 'disabled' : ''}><span class="num">[${i + 1}]</span><span>${who}</span></button>${remove}</div>`;
    }).join(''));
  },

  choose(slot) {
    const mode = state.modal && state.modal.slots, data = Save.read(slot);
    if (!mode || (mode === 'save' && slot === AUTO_SLOT)) return;
    if (mode === 'load') {
      if (!data) return;
      this.close();
      return Save.load(slot);
    }
    const save = () => { this.close(); Save.write(slot); };
    if (!data || Save.sameHero(slot, data)) return save();
    this.confirm(mode, `Slot ${slot + 1} holds ${this.describe(data)}. Replace that saved game?`, 'Replace [Y]', save);
  },

  confirmDelete(slot) {
    const data = Save.read(slot);
    if (!data) return;
    this.confirm('load', `Do you wish to delete ${this.describe(data)}?`, 'Yes [Y]', () => {
      Save.remove(slot);
      this.open('load');                 // stays closed if that was the last one
    });
  },

  // Plain text for the yes/no popups.
  describe(data) {
    const p = data.player, cls = Classes.find(p.classId).name;
    return `${p.name ? `${p.name} (${cls})` : `a ${cls}`}, LVL ${p.level}, floor ${data.depth}`;
  },

  // Swap the picker for a yes/no popup; "No" brings the picker back.
  confirm(mode, text, yesLabel, onYes) {
    this.close();
    UI.prompt(text, yesLabel, 'No [N]', onYes, () => this.open(mode));
  }
};
