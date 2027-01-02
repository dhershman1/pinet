/** Something that can move around */
class Mover {
  /** Moves it */
  move () {}
}

/**
 * Moves on wheels
 * @extends Mover
 */
class Car extends Mover {
  /**
   * Makes a car
   * @param {Number} wheels How many wheels it has
   */
  constructor (wheels) {
    super()

    /**
     * How many wheels it has
     * @type {Number|String}
     */
    this.wheels = wheels
  }

  /** Drives it */
  move () {}

  /**
   * Goes past every stop
   * @yields {String} The name of a stop
   */
  * stops () {}
}

module.exports = { Car, Mover }
