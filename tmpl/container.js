const { capitalize } = require('kyanite')
const { div, h3, p, section, text } = require('../engine')
const params = require('./params')
const title = require('./title')
const { deprecation, details, meta, signature } = require('./details')
const examples = require('./example')
const { highlightBlocks } = require('../_internals/_highlight')
const { resolveLinks } = require('../_internals/_links')

// The sections that have a title above their table
const titled = ['parameters', 'returns', 'properties', 'yields', 'throws']

/**
 * Responsible for creating containers to contain the other html modules
 */

/**
 * Marks an html module as optional keeping the flow consistent but not showing fields that do not exist
 * @param {Function} fn A Predicate function to run
 * @param {String} type What type of element is being
 * @param {Object} data The data to run within the predicate function
 */
function optional (fn, type, data) {
  const t = type === 'params' ? 'parameters' : type

  if (data && data.length) {
    return titled.includes(t)
      ? [
          h3({ class: `${type}__head section__title` }, [text(capitalize(t))]),
          fn(data)
        ]
      : [fn(data)]
  }

  return []
}

/**
 * Builds the description section, descriptions that already start with a block element
 * (like the output of jsdocs markdown plugin) are not wrapped in another paragraph
 * @param {String} desc The description of the doclet
 * @returns {Array} The description section, or an empty array when there is no description
 */
function description (desc = '') {
  const trimmed = highlightBlocks(desc.trim())

  if (!trimmed) {
    return []
  }

  const isBlock = /^<(p|div|ul|ol|pre|table|blockquote|h[1-6])[\s>]/i.test(trimmed)

  return [section({ class: 'description' }, [isBlock ? text(trimmed) : p({}, [text(trimmed)])])]
}

/**
 * Builds a section with a table below the others, it is left out completely when there is nothing to show
 * @param {String} type The type of section, used for its title and classes
 * @param {Array} data The rows of the table
 * @returns {Array} The section, or an empty array when there is no data
 */
function extraTable (type, data) {
  return data && data.length ? [section({ class: type }, optional(params, type, data))] : []
}

/**
 * Handles wrapping html elements within a container to keep flow consistent
 * @param {Object} opts The Options passed from our layout
 * @param {Map} opts.urls The link for every name in the docs
 * @param {Object} doclet The current doclet we are processing
 */
function container (opts, doclet) {
  const link = html => resolveLinks(opts.urls ?? new Map(), html)

  return div({ class: 'wrapper', id: doclet.id ?? doclet.name }, [
    div({ class: 'wrapper__head' }, [title(doclet), ...meta(opts, doclet)]),
    ...signature(opts, doclet),
    // The text above a class, the one above its constructor is the normal description
    ...description(doclet.classdesc).map(link),
    ...description(doclet.description).map(link),
    ...deprecation(opts, doclet),
    ...details(opts, doclet),
    link(div({ class: 'tables' }, [
      section({ class: 'params' }, optional(params, 'params', doclet.params)),
      section({ class: 'returns' }, optional(params, 'returns', doclet.returns)),
      ...extraTable('properties', doclet.properties),
      ...extraTable('yields', doclet.yields),
      ...extraTable('throws', doclet.exceptions)
    ])),
    ...optional(examples, 'examples', doclet.examples).map(link)
  ])
}

module.exports = container
