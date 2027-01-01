/* DRUMPF TOWER — trumpcard.js
   Playing the Trump Card on the "You have perished!" screen: the card turns over, and a
   phrase for each ability, in the order of the character sheet, rises from the bottom of
   the card to its place under his picture, waits, and drifts on up out of sight before the
   next one replaces it. After the last, the screen goes black, and the hero is back where they fell
   (Game.resurrect in main.js). All the words and timings are here. The look is in style.css. */

const TRUMP_CARD = {
  lines: [
    'Strength is sapped...',
    'Intelligence dims...',
    'Wisdom wanes...',
    'Constitution craters...',
    'Dexterity diminishes...',
    'Charisma crumbles...'
  ],
  last: 'Resurrected.\nAt what cost...?',      // \n starts a new row
  // All in ms. It comes to 10 seconds: flip, six times (rise + stay + next), rise, hold, dark, black, light.
  flip: 700,     // the card turns over
  rise: 400,     // a phrase rises into place, appearing as it goes
  stay: 400,     // it waits there
  leave: 300,    // it drifts up and fades away
  next: 220,     // when the next one sets off, counted from when this one starts to leave
  hold: 1000,    // the last phrase waits this long before the dark
  dark: 800,     // fading to black
  black: 150,    // nothing at all
  light: 700     // and back to the tower
};

const TrumpCard = {
  playing: false,      // while it is, nothing else on the screen can be pressed

  // Face up again, with nothing on the back: for the next time somebody dies.
  reset() {
    $('#trump-card').removeClass('turned');
    $('#trump-fates').empty();
    $('#screen-dead .buttons').removeClass('gone');
  },

  wait(ms) { return new Promise(done => setTimeout(done, ms)); },

  // A phrase rises into place.
  rise(text, last) {
    $('<p>').text(text).toggleClass('last', !!last).addClass('rising')
      .css('animation-duration', `${TRUMP_CARD.rise}ms`).appendTo('#trump-fates');
    return this.wait(TRUMP_CARD.rise);
  },

  // It drifts on up and out of sight. By the time the next one sets off, it has all but gone.
  leave() {
    const $old = $('#trump-fates p').removeClass('rising').addClass('leaving').css('animation-duration', `${TRUMP_CARD.leave}ms`);
    setTimeout(() => $old.remove(), TRUMP_CARD.leave);
    return this.wait(TRUMP_CARD.next);
  },

  async play() {
    if (this.playing) return;
    const T = TRUMP_CARD;
    this.playing = true;
    this.reset();
    $('#screen-dead .buttons').addClass('gone');
    $('.trump-turn').css('transition-duration', `${T.flip}ms`);
    $('#blackout').css('transition-duration', `${T.dark}ms`);

    $('#trump-card').addClass('turned');
    await this.wait(T.flip);
    for (const text of T.lines) {
      await this.rise(text);
      await this.wait(T.stay);
      await this.leave();
    }
    await this.rise(T.last, true);
    await this.wait(T.hold);

    $('#blackout').addClass('on');
    await this.wait(T.dark);
    Game.resurrect();                    // behind the dark
    await this.wait(T.black);
    $('#blackout').css('transition-duration', `${T.light}ms`).removeClass('on');
    this.playing = false;
    this.reset();
  }
};
