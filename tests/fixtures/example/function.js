/**
 * @typedef {Object} RetryOptions
 * @category Function
 * @description The options of {@link retry}
 * @property {Number} times How many times to try before giving up
 * @property {Number} [wait=0] How many milliseconds to wait in between
 */

/**
 * @constant {Number} MAX_TRIES
 * @category Function
 * @description The most times {@link retry} can try
 * @default 10
 */
const MAX_TRIES = 10

/**
 * @name retry
 * @function
 * @since v1.3.0
 * @category Function
 * @sig RetryOptions -> (() -> Promise a) -> Promise a
 * @description Runs an async function again when it fails, up to a number of times
 * @param {RetryOptions} options How many times to try, and how long to wait, see {@link RetryOptions}
 * @param {Function} fn The async function to run
 * @return {Promise} The result of the first run that works, or the error of the last one
 * @throws {TypeError} When fn is not a function
 * @example <caption>Try three times, with a short break in between</caption>
 * retry({ times: 3, wait: 100 }, () => fetch('https://example.com')).then(console.log)
 */
const retry = ({ times, wait = 0 }, fn) => {
  if (typeof fn !== 'function') {
    throw new TypeError('fn has to be a function')
  }

  return fn().catch(err => {
    if (times <= 1) {
      throw err
    }

    return new Promise(resolve => setTimeout(resolve, wait))
      .then(() => retry({ times: times - 1, wait }, fn))
  })
}

/**
 * @name noop
 * @function
 * @description Does nothing, it only has a description to show what the smallest entry looks like
 */
const noop = () => {}

module.exports = { MAX_TRIES, noop, retry }
