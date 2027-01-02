const { capitalize, ensureArray, map, propOr } = require('kyanite')
const { a, div, dl, dt, dd, code, formatPipeList, li, p, section, span, escape, text, ul } = require('../engine')
const _sourceFile = require('../_internals/_sourceFile')
const { linkText, resolveLinks } = require('../_internals/_links')

// These have a place of their own, everything else ends up in the details list
const placed = ['category', 'signature', 'since', 'kind', 'deprecated']

/**
 * How each value is displayed, anything not listed here is shown as plain text
 */
const styles = {
  defaultvalue: 'code'
}

// Jsdoc has its own names for these
const labels = {
  augments: 'Extends',
  defaultvalue: 'Default'
}

const wrappers = {
  code: val => code({}, [val]),
  plain: val => val
}

const hasValue = val => ![undefined, null, false, ''].includes(val)

/**
 * Turns a doclet value into display text, a bare `true` becomes "Yes"
 * @param {*} val The value from the doclet
 * @returns {String} The escaped display text
 */
function display (val) {
  return val === true ? 'Yes' : escape(val)
}

/**
 * Builds a `@see` value, which can have links in it
 * The markdown plugin turns a `@see` with a `[` in it into a paragraph, so that one is html already
 * @param {*} val The value from the doclet
 * @param {Map} urls The link for every name in the docs
 * @returns {String} The html for the value
 */
function see (val, urls) {
  return /^<p>/.test(val)
    ? resolveLinks(urls, val.trim().replace(/^<p>([\s\S]*)<\/p>$/, '$1'))
    : wrappers.code(linkText(urls, val))
}

/**
 * Builds the name of a class that is extended, without the module it's in
 * @param {String} val The full name of the class
 * @param {Map} urls The link for every name in the docs
 * @returns {String} The html for the value
 */
function parent (val, urls) {
  const name = escape(val.replace(/^module:[^.~#]*[.~#]/, ''))
  const href = urls.get(val)

  return wrappers.code(href ? a({ href }, [name]) : name)
}

/**
 * Builds a short fact about a doclet
 * Its label can be hidden when the value speaks for itself, screen readers still read it
 * @param {String} label The label of the fact
 * @param {String} value The html of the value
 * @param {Boolean} isHidden If the label should only be there for screen readers
 * @returns {String} The html for the fact
 */
function fact (label, value, isHidden) {
  return div({ class: 'meta__item' }, [
    dt(isHidden ? { class: 'visually-hidden' } : {}, [label]),
    dd({}, [value])
  ])
}

/**
 * Builds the line next to the title, with the kind, category, and version, and the link to the source
 * Functions do not show their kind, the title already does with its parameters
 * @param {Object} opts An object of options for details
 * @param {Array} opts.customTags An array of custom tags to show
 * @param {Boolean} opts.genSources A boolean to determine if we should generate source links
 * @param {Object} doclet The doclet we are currently processing
 * @returns {Array} The html, or an empty array when there is nothing to show
 */
function meta ({ customTags = [], genSources = false }, { name, owner = '', file = _sourceFile(name), kind, category, since }) {
  const tag = val => span({ class: 'tag' }, [escape(val)])
  const facts = [
    ...(hasValue(kind) && kind !== 'function' ? [fact('Kind', tag(kind), true)] : []),
    ...(hasValue(category) && customTags.includes('category') ? [fact('Category', tag(category), true)] : []),
    ...(hasValue(since) ? [fact('Since', display(since), false)] : [])
  ]
  const link = genSources
    ? [a({
        class: 'meta__source',
        href: file,
        target: '_blank',
        'aria-label': `Source of ${owner}${name}, opens in a new tab`
      }, [text('Source')])]
    : []

  return facts.length || link.length
    ? [div({ class: 'meta' }, [...(facts.length ? [dl({ class: 'meta__facts' }, facts)] : []), ...link])]
    : []
}

/**
 * Browsers can end a line after the `-` of an arrow, this keeps both halves together
 * @param {String} html The escaped signature
 * @returns {String} The html with its arrows wrapped
 */
function keepArrows (html) {
  return html.replace(/[-=]&gt;/g, arrow => span({ class: 'signature__arrow' }, [arrow]))
}

/**
 * Builds the type signatures below the title
 * @param {Object} opts An object of options for details
 * @param {Array} opts.customTags An array of custom tags to show
 * @param {Object} doclet The doclet we are currently processing
 * @returns {Array} The html, or an empty array when there are no signatures
 */
function signature ({ customTags = [] }, doclet) {
  return hasValue(doclet.signature) && customTags.includes('signature')
    ? [div({ class: 'signature' }, [
        span({ class: 'visually-hidden' }, [text('Signature: ')]),
        ...map(val => code({ class: 'signature__line' }, [keepArrows(escape(val))]), ensureArray(doclet.signature))
      ])]
    : []
}

/**
 * Builds the warning for something that is deprecated, it looks the same as a warning in a guide
 * @param {Object} opts An object of options for details
 * @param {Map} opts.urls The link for every name in the docs
 * @param {Object} doclet The doclet we are currently processing
 * @returns {Array} The html, or an empty array when it is not deprecated
 */
function deprecation ({ urls = new Map() }, { deprecated }) {
  return hasValue(deprecated)
    ? [div({ class: 'alert alert--warning', role: 'note' }, [
        p({ class: 'alert__label' }, [text('Deprecated')]),
        ...(deprecated === true ? [] : [p({}, [resolveLinks(urls, escape(deprecated))])])
      ])]
    : []
}

/**
 * Handles building the html block for the details that do not have a place of their own, such as See
 * @param {Object} opts An object of options for details
 * @param {Array} opts.customTags An array of custom tags to add to the details list
 * @param {Map} opts.urls The link for every name in the docs
 * @param {Object} doclet The doclet we are currently processing
 * @returns {Array} The html, or an empty array when there is nothing to show
 */
function details ({ customTags = [], urls = new Map() }, doclet) {
  const names = [...new Set(['type', 'augments', 'defaultvalue', 'see', ...customTags])]
    .filter(name => !placed.includes(name) && hasValue(doclet[name]))

  const renderers = {
    type: val => formatPipeList(val.names ?? []),
    augments: val => parent(val, urls),
    see: val => see(val, urls)
  }
  const render = name => renderers[name] ?? (val => wrappers[propOr('plain', name, styles)](display(val)))

  const items = map(name => div({ class: 'details__item' }, [
    dt({ class: 'details__tag' }, [escape(`${propOr(capitalize(name), name, labels)}:`)]),
    dd({ class: 'details__data' }, [
      ul({ class: 'details__list' }, map(val => li({}, [render(name)(val)]), ensureArray(doclet[name])))
    ])
  ]), names)

  return items.length ? [section({ class: 'details' }, [dl({}, items)])] : []
}

module.exports = { deprecation, details, meta, signature }
