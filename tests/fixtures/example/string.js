/**
 * @name pad
 * @function
 * @since v1.2.0
 * @category String
 * @sig Number -> String -> String -> String
 * @description Adds characters to the start of a string until it's long enough
 * @param {!Number} size How long the string should be
 * @param {?String} [fill=' '] The character to add, null uses a space
 * @param {String} str The string to add them to
 * @return {String} The longer string
 * @example
 * pad(5, '0', '42') // => '00042'
 */
const pad = (size, fill, str) => str.padStart(size, fill ?? ' ')

/**
 * @name wrapTag
 * @function
 * @since v1.2.0
 * @category String
 * @sig String -> String -> String
 * @description Wraps some text in an html tag
 * @param {String} tag The name of the tag
 * @param {String} str The text to wrap
 * @return {String} The text inside of the tag
 * @example
 * wrapTag('b', 'hi') // => '<b>hi</b>'
 */
const wrapTag = (tag, str) => `<${tag}>${str}</${tag}>`

module.exports = { pad, wrapTag }
