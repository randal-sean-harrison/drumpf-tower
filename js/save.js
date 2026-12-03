/* DRUMPF TOWER — save.js
   One save slot, kept in this browser's localStorage. Saving is manual, and
   only possible while exploring (not in a fight or at a yes/no prompt).
   If you add something to `state` that should survive a reload, add its name
   to SAVED_FIELDS. */

const SAVE_KEY = 'drumpfTower.save';
const SAVE_VERSION = 1;
const SAVED_FIELDS = ['player', 'level', 'depth', 'log', 'steps', 'safeSteps'];

const Save = {
  // The stored game, or null if there is none or it no longer fits the code.
  read() {
    try {
      const data = JSON.parse(localStorage.getItem(SAVE_KEY));
      const usable = data && data.version === SAVE_VERSION &&
        Classes.find(data.player.classId) &&
        data.level.tiles.length === CONFIG.ROWS &&
        data.level.tiles[0].length === CONFIG.COLS;
      return usable ? data : null;
    } catch (e) {
      return null;
    }
  },

  exists() { return this.read() !== null; },

  write() {
    if (state.screen !== 'explore' || state.modal) return;
    const data = { version: SAVE_VERSION };
    SAVED_FIELDS.forEach(key => { data[key] = state[key]; });
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify(data));
      UI.log('Game saved. The bats have taken note.', 'good');
    } catch (e) {
      UI.log('Could not save: this browser is blocking storage.', 'bad');
    }
  },

  // Ask first: a deleted save cannot be brought back.
  confirmDelete() {
    if (state.modal || !this.exists()) return;
    UI.prompt('Do you wish to delete this saved game?', 'Yes [Y]', 'No [N]',
      () => this.remove(), () => {});
  },

  remove() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* storage blocked */ }
    UI.refreshLoadButtons();
  },

  load() {
    const data = this.read();
    if (!data) return;
    resetState();
    SAVED_FIELDS.forEach(key => { state[key] = data[key]; });
    GameMap.snapCamera();
    UI.showScreen('explore');
    UI.updateHud();
    UI.log('Your adventure resumes.');
  }
};
