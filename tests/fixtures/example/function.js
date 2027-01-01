/**
 * @name retry
 * @function
 * @since v1.3.0
 * @category Function
 * @sig Number -> (() -> Promise a) -> Promise a
 * @description Runs an async function again when it fails, up to a number of times
 * @param {Number} times How many times to try before giving up
 * @param {Function} fn The async function to run
 * @return {Promise} The result of the first run that works, or the error of the last one
 * @example
 * retry(3, () => fetch('https://example.com')).then(console.log)
 */
const retry = (times, fn) => fn().catch(err => {
  if (times <= 1) {
    throw err
  }

  return retry(times - 1, fn)
})

/**
 * @name noop
 * @function
 * @description Does nothing, it only has a description to show what the smallest entry looks like
 */
const noop = () => {}

module.exports = { noop, retry }
