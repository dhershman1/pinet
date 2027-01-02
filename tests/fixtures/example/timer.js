/**
 * Counts up until it's stopped, here to show what a class looks like
 * @category Time
 */
class Timer {
  /**
   * @param {Number} [step=1] How much to add every time
   */
  constructor (step = 1) {
    /**
     * How far it got
     * @type {Number}
     * @category Time
     */
    this.total = 0
    this.step = step
  }

  /**
   * Adds another step
   * @category Time
   * @return {Number} The new total
   * @example
   * new Timer(5).tick() // => 5
   */
  tick () {
    this.total += this.step

    return this.total
  }
}

/**
 * A timer that stops by itself
 * @category Time
 * @extends Timer
 */
class Countdown extends Timer {
  /**
   * Goes through every number that is left
   * @category Time
   * @yields {Number} The next number
   */
  * left () {
    for (let i = this.total; i > 0; i -= this.step) {
      yield i
    }
  }
}

module.exports = { Countdown, Timer }
