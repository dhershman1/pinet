/**
 * @name first
 * @function
 * @since v1.0.0
 * @category List
 * @sig
 * [a] -> a | Undefined
 * String -> String | Undefined
 * @description Gets the first value of an array, or the first character of a string
 * @param {Array|String} list The list to look in
 * @return {*} The first value, undefined when the list is empty
 * @example
 * first([1, 2, 3]) // => 1
 * first('abc') // => 'a'
 * first([]) // => undefined
 */
const first = list => list[0]

/**
 * @name keep
 * @function
 * @since v1.0.0
 * @category List
 * @sig (a -> Boolean) -> [a] -> [a]
 * @description Keeps the values that pass the function, and leaves out the rest
 * @param {Function} fn The function to check each value with
 * @param {Array} list The values to go through
 * @return {Array} A new array of the values that passed
 * @example
 * const people = [
 *   { name: 'Abby', age: 31, languages: ['English', 'French'] },
 *   { name: 'Fred', age: 12, languages: ['English'] },
 *   { name: 'Rusty', age: 47, languages: ['English', 'German', 'Spanish'] }
 * ]
 *
 * keep(person => person.age > 18 && person.languages.length > 1 && person.name.startsWith('R'), people) // => [{ name: 'Rusty', age: 47, languages: ['English', 'German', 'Spanish'] }]
 * @example
 * // Nothing passes
 * keep(x => x > 5, [1, 2, 3]) // => []
 */
const keep = (fn, list) => list.filter(x => fn(x))

module.exports = { first, keep }
