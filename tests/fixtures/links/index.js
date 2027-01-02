/**
 * Makes an animal, see {@link Animal#speak} or [the shape]{@link Shape}
 *
 * Also {@link https://example.com/a%20b?x=1&y=2|this site}, {@link nope}, and `{@link Shape}` as code
 * @class
 */
function Animal () {}

/**
 * Says something
 * @see Shape
 * @see https://example.com/docs
 * @see [The guide](https://example.com/guide)
 * @see {@link Animal} for more
 * @deprecated use {@linkcode Animal} instead
 * @param {Shape} shape A {@link Shape}
 * @throws {TypeError} When it is not a {@link Shape}
 * @throws {RangeError}
 * @example <caption>Making a sound, see {@link Shape}</caption>
 * new Animal().speak({ sides: 3 })
 */
Animal.prototype.speak = function (shape) {}

/**
 * A shape
 * @typedef {Object} Shape
 * @property {Number} sides How many sides it has
 * @property {String} [color=red] The color
 */

/**
 * How many legs most animals have
 * @constant {Number}
 * @default
 */
const LEGS = 4

module.exports = { Animal, LEGS }
