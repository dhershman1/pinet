const { h2, span, escape, text } = require('../engine')
const { includes, map, pathOr, propOr, reject } = require('kyanite')

/**
 * Builds out our function title for each card
 * Params like `opts.name` are left out, those are a part of `opts` and not something to pass in
 * @param {Object} param0 The doclet parameters
 * @param {String} param0.name The function name
 * @param {String} param0.owner The class it belongs to, like `Animal#`
 * @param {String} param0.kind Is the function really a function or something else
 * @param {Array} param0.params The parameters the function accepts
 * @param {Array} param0.returns What the function returns
 * @param {Array} param0.yields What the function yields, only generators have this
 * @returns {String} The html for the title
 */
function title ({ name, owner, kind, params = [], returns = [], yields = [] }) {
  // A generator does not have to say that it returns one
  const types = pathOr(yields.length ? ['Generator'] : [], [0, 'type', 'names'], returns)
  const signature = kind === 'function'
    ? [
        span({ class: 'title__params' }, [
          text('('),
          escape(reject(includes('.'), map(propOr('', 'name'), params)).join(', ')),
          text(')')
        ]),
        text(' → '),
        escape(`{${types.join('|')}}`)
      ]
    : []

  return h2({ class: 'title section__title' }, [
    ...(owner ? [span({ class: 'title__owner' }, [escape(owner)])] : []),
    escape(name),
    ...signature
  ])
}

module.exports = title
