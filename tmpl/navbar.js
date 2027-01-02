const { capitalize, concat, filter, map } = require('kyanite')
const _sourceFile = require('../_internals/_sourceFile')
const { a, compile, div, escape, input, span, text, ul, p, li } = require('../engine')

/**
 * Builds a section of the nav, one with a title can be closed
 * The search hides a section when nothing in it matches
 * @param {String} title The title above the links, left out when it is empty
 * @param {Array} items The links, each one has a name, link, and category
 * The search script finds the source page by name, the ones with another file name have it in `data-page`
 * @returns {String} The html for the section
 */
function buildSection (title, items) {
  const list = ul({ class: 'nav' }, map(({ name, cat, link, file }) =>
    li({
      class: 'nav__item',
      'data-cat': cat ?? '',
      'data-name': name,
      ...(file && file !== _sourceFile(name) ? { 'data-page': file } : {})
    }, [
      a({ class: 'nav__link', href: link }, [escape(name)])
    ]), items))

  return title
    ? compile('details', { class: 'nav__section', open: '' }, [compile('summary', { class: 'nav__title' }, [
      span({ class: 'nav__name' }, [escape(title)]),
      span({ class: 'nav__count' }, [String(items.length)])
    ]), list])
    : div({ class: 'nav__section' }, [list])
}

/**
 * Builds out the navigation menu for the guides
 * @param {Array} guides An array of guides with a page and title
 * @returns {Array} The html, or an empty array when there are no guides
 */
function buildGuideNav (guides) {
  return guides.length
    ? [buildSection('Guides', map(({ page, title }) => ({ name: title, cat: 'Guides', link: encodeURIComponent(page) }), guides))]
    : []
}

/**
 * Builds out the navigation menu for the functions, with a section for every category
 * Categories are in the order they first show up, functions without one come last
 * @param {Array} nav An array of nav objects with a name and category
 * @param {Boolean} hasGuides If there are guides above the functions
 * @returns {Array} The html for every section
 */
function buildFunctionNav (nav, hasGuides) {
  const items = map(({ name, cat, file, id = name }) => ({ name, cat, file, link: `documentation.html#${encodeURIComponent(id)}` }), nav)
  const other = filter(({ cat }) => !cat, items)
  const categories = [...new Set(map(({ cat }) => cat, items))].filter(Boolean)
  const title = categories.length ? 'Other' : 'Functions'

  return [
    ...map(name => buildSection(name, filter(({ cat }) => cat === name, items)), categories),
    ...(other.length ? [buildSection(categories.length || hasGuides ? title : '', other)] : [])
  ]
}

/**
 * Builds the buttons that open or close every section at once
 * The search script shows them, without scripts they would not do anything
 * @param {Array} sections The html of every section
 * @returns {Array} The html, or an empty array when there are not enough sections to need it
 */
function buildTools (sections) {
  const button = (label, isOpen) =>
    compile('button', { class: 'nav__tool', type: 'button', 'data-open': isOpen }, [text(label)])

  return sections.filter(section => section.startsWith('<details')).length > 1
    ? [div({ class: 'nav__tools', role: 'group', 'aria-label': 'Categories', hidden: '' }, [
        button('Open all', true),
        button('Collapse all', false)
      ])]
    : []
}

/**
 * Handles building out our navigation above our function nav, this is for navigating to different pages and the github
 * @param {Object} packageJson The package json options
 * @param {Boolean} changelog A changelog boolean to determine if we need to render a log
 * @param {Array} links A list of links to render on the page
 */
function buildPageNav (packageJson, changelog, links = []) {
  // jsdoc always creates a package doclet, but it has no name or version without a package.json in the sources
  const { name = 'Unknown', version = '0.0.0' } = packageJson || {}
  const defaultLinks = [
    { name: 'Home', link: 'index.html' },
    { name: 'Documentation', link: 'documentation.html' },
    ...(changelog ? [{ name: 'Changelog', link: 'changelog.html' }] : [])
  ]

  return div({ class: 'pagenav' }, [
    div({ class: 'pagenav__head' }, [
      p({ class: 'pagenav__title' }, [
        compile('strong', {}, [escape(capitalize(name))]),
        span({ class: 'pagenav__version' }, [escape(` v${version}`)])
      ]),
      // The theme script shows this one, without scripts it would not do anything
      compile('button', { class: 'theme-toggle', type: 'button', hidden: '' }, [text('Dark mode')])
    ]),
    ul({ class: 'pagenav__links' }, map(({ name, link }) =>
      li({}, [a({ class: 'pagenav__link', href: link }, [escape(name)])]),
    concat(links, defaultLinks)))
  ])
}

/**
 *
 * @param {Array} nav A nav array for all the functions we need to render
 * @param {Object} param1 The options object from jsdoc
 * @param {Array} param1.links The array of links we need to render
 * @param {Object} param2 Extras object for the package.json, guides, and changelog information
 * @param {Object} param2.pkg The package json
 * @param {Array} param2.guides The guides, each one has a page and title
 * @param {Object} param2.changelog The changelog markdown information
 */
function navbar (nav, { links }, { pkg, guides = [], changelog }) {
  const sections = [...buildGuideNav(guides), ...buildFunctionNav(nav, guides.length > 0)]

  return compile('nav', { class: 'side-nav', id: 'pinet-nav', 'aria-label': 'Documentation' }, [
    buildPageNav(pkg, changelog, links),
    div({ class: 'search', role: 'search' }, [
      input({ class: 'filter', type: 'search', id: 'pinetFilter', placeholder: 'Search', 'aria-label': 'Search' })
    ]),
    ...buildTools(sections),
    // Only this part scrolls, so everything above it is always there
    div({ class: 'nav__list' }, [
      ...sections,
      // Screen readers read this out when it changes
      p({ class: 'nav__empty', role: 'status' }, [])
    ])
  ])
}

module.exports = navbar
