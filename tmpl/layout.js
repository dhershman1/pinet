const { concat } = require('kyanite')
const navbar = require('./navbar')
const { a, compile, div, escape, footer, link, main, meta, text } = require('../engine')
const { highlightBlocks } = require('../_internals/_highlight')

/**
 *
 * @param {Array} metaArr An array of Objects that will build out meta links in our layout
 */
function buildMeta (metaArr) {
  if (!metaArr) {
    return []
  }

  return metaArr.map(meta)
}

/**
 * Puts a box around tables from markdown, so a wide one can scroll without scrolling the page
 * @param {String} html The html of a page
 * @returns {String} The html with a box around every table
 */
function wrapTables (html) {
  return html
    .replace(/<table[\s>]/g, table => `<div class="table-scroll">${table}`)
    .replace(/<\/table>/g, '</table></div>')
}

/**
 * Handles keeping everyone organized to build out the actual documentation html pages using the other modules
 * @param {Object} opts The options passed from jsdocs config
 */
function layout (opts) {
  return function (children = [], nav = [], navExtras = {}, html = '') {
    return concat(compile('html', { lang: opts.lang || 'en' }, [
      compile('head', {}, [
        ...buildMeta(opts.meta),
        compile('title', {}, [escape(opts.title || 'Documentation')]),
        link({ href: 'static/css/main.css', rel: 'stylesheet' }),
        link({ href: 'static/css/hl.css', rel: 'stylesheet' }),
        compile('script', { src: 'static/js/theme.js' }, [])
      ]),
      compile('body', { id: 'root' }, [div({ class: 'grid' }, [
        a({ class: 'skip-link', href: '#pinet-content' }, [text('Skip to content')]),
        compile('button', { class: 'menu-button', type: 'button', 'aria-expanded': 'false', 'aria-controls': 'pinet-nav' }, [text('Menu')]),
        div({ class: 'overlay' }, []),
        navbar(nav, opts, navExtras),
        main({ id: 'pinet-content', tabindex: '-1' }, html
          ? [div({ class: 'wrapper' }, [wrapTables(highlightBlocks(html))])]
          : children),
        footer({}, [
          text('Powered by '),
          a({ href: 'https://github.com/dhershman1/pinet' }, [text('Pinet')])
        ]),
        compile('script', { src: 'static/js/search.js' }, [])
      ])])
    ]), '<!DOCTYPE html>')
  }
}

module.exports = layout
