/* DRUMPF TOWER — save.js
   Four save slots, kept in this browser's localStorage. Saving is manual, and
   only possible while exploring (not in a fight or at a yes/no prompt).
   The picker you see on screen is in slots.js.
   Slot 1 uses the original single-save name, so an older save shows up there.
   For another slot, add its name to SAVE_KEYS: the picker and its keys follow.
   If you add something to `state` that should survive a reload, add its name
   to SAVED_FIELDS. */

const SAVE_KEYS = ['drumpfTower.save', 'drumpfTower.save2', 'drumpfTower.save3', 'drumpfTower.save4'];
const SAVE_VERSION = 1;
// Monsters renamed since some games were saved: old name -> new. (Saves know them by name.)
const RENAMED = {
  'Beholder': 'Argus',
  'Mind Flayer': 'Mind Leech',
  'Displacer Beast': 'Flicker Cat',
  'Kenku': 'Cloaked Crow',
  'Bullywug': 'Bog Bellower',
  'Demilich': 'Whispering Skull',
  'Vargouille': 'Talking Head',
  'Ringwraith': 'Fallen King'
};
const SAVED_FIELDS = ['player', 'level', 'depth', 'log', 'steps', 'safeSteps'];

const Save = {
  // The game stored in a slot (counting from 0), or null if it's empty or no longer fits the code.
  read(slot) {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEYS[slot]));
      const usable = data && data.version === SAVE_VERSION &&
        Classes.find(data.player.classId) &&
        Array.isArray(data.level.tiles) && Array.isArray(data.level.tiles[0]);
      return usable ? data : null;
    } catch (e) {
      return null;
    }
  },

  exists() { return SAVE_KEYS.some((key, slot) => this.read(slot) !== null); },

  // Is the game in this slot an earlier save of the hero you're playing?
  sameHero(slot, data) {
    return data.player.id ? data.player.id === state.player.id : slot === state.slot;
  },

  write(slot) {
    if (state.screen !== 'explore' || state.modal) return;
    try {
      const data = { version: SAVE_VERSION };
      SAVED_FIELDS.forEach(key => { data[key] = state[key]; });
      localStorage.setItem(SAVE_KEYS[slot], JSON.stringify(data));
      state.slot = slot;
      UI.log(`Game saved to slot ${slot + 1}. The bats have taken note.`, 'good');
    } catch (e) {
      UI.log('Could not save: this browser is blocking storage.', 'bad');
    }
  },

  remove(slot) {
    try { localStorage.removeItem(SAVE_KEYS[slot]); } catch (e) { /* storage blocked */ }
    if (state.slot === slot) state.slot = null;
    UI.refreshLoadButtons();
  },

  load(slot) {
    const data = this.read(slot);
    if (!data) return;
    resetState();
    SAVED_FIELDS.forEach(key => { state[key] = data[key]; });
    state.slot = slot;
    this.rename();
    if (!state.level.fallen && !Penthouse.is()) GameMap.placeFallen(state.level);   // a floor saved before there were journals
    GameMap.snapCamera();
    UI.showScreen('explore');
    UI.updateHud();
    UI.log('Your adventure resumes.');
  },

  // Bring an older save's monsters up to date: those in lairs, and the weaknesses you've learned.
  rename() {
    (state.level.lairs || []).forEach(lair => { lair.name = RENAMED[lair.name] || lair.name; });
    const known = state.player.known || {};
    Object.keys(known).filter(name => RENAMED[name]).forEach(name => {
      known[RENAMED[name]] = known[name];
      delete known[name];
    });
  }
};
