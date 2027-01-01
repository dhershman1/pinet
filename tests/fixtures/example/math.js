/**
 * @name add
 * @function
 * @since v1.0.0
 * @category Math
 * @sig Number -> Number -> Number
 * @description Adds two numbers together
 * @param {Number} a The first number
 * @param {Number} [b=0] The second number
 * @return {Number} The sum of both numbers
 * @example
 * add(1, 2) // => 3
 * add(1) // => 1
 */
const add = (a, b = 0) => a + b

/**
 * @name sum
 * @function
 * @since v1.1.0
 * @category Math
 * @sig Number... -> Number
 * @description Adds any amount of numbers together, use {@link add} when there are only two
 * @see add
 * @param {...Number} nums The numbers to add
 * @return {Number} The total
 * @example
 * sum(1, 2, 3) // => 6
 * sum() // => 0
 */
const sum = (...nums) => nums.reduce((total, num) => add(total, num), 0)

/**
 * @name plus
 * @function
 * @since v0.5.0
 * @deprecated since v1.0.0, use {@link add} instead
 * @category Math
 * @sig Number -> Number -> Number
 * @description The old name of add
 * @see add
 * @param {Number} a The first number
 * @param {Number} b The second number
 * @return {Number} The sum of both numbers
 */
const plus = add

module.exports = { add, plus, sum }
