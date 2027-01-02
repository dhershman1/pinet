const _sourceFile = require('./_sourceFile')

// What can have members of its own, a module is left out since everything in a file belongs to it
const owners = ['class', 'interface', 'mixin', 'namespace', 'external']

/**
 * Finds a value that is not in the set yet, and adds it
 * @private
 * @param {Set} taken The values that are in use
 * @param {Array} options The values to try in order, the last one gets a number when all of them are taken
 * @param {Function} toKey How to turn a value into the one that has to be unique
 * @returns {String} The unique value
 */
function claim (taken, options, toKey) {
  const last = options.at(-1)
  let found = options.find(option => !taken.has(toKey(option)))

  for (let i = 2; found === undefined; i++) {
    found = taken.has(toKey(`${last}-${i}`)) ? undefined : `${last}-${i}`
  }

  taken.add(toKey(found))

  return found
}

/**
 * Gives every doclet its own place in the docs, even when they have the same name
 * The first one is found by its name, others with that name use the name of their class as well
 * - `owner` is the class it belongs to, like `Animal#`
 * - `id` is the anchor of its entry
 * - `file` is the file name of its source page
 * @private
 * @param {Array} doclets The doclets that are in the docs
 * @returns {Array} New doclets with their place
 */
function buildEntries (doclets) {
  const parents = new Map(doclets
    .filter(({ kind, isEnum }) => owners.includes(kind) || isEnum)
    .map(({ longname, name }) => [longname, name]))
  const ids = new Set()
  const files = new Set()

  return doclets.map(doclet => {
    const { memberof, name, scope } = doclet
    const owner = parents.has(memberof) ? `${parents.get(memberof)}${scope === 'instance' ? '#' : '.'}` : ''
    const options = owner ? [name, `${owner}${name}`] : [name]

    return {
      ...doclet,
      owner,
      id: claim(ids, options, option => option),
      file: _sourceFile(claim(files, options, _sourceFile))
    }
  })
}

module.exports = buildEntries
