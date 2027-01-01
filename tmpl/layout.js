const path = require('node:path')

const { concat, map } = require('kyanite')
const navbar = require('./navbar')
const { a, compile, div, escape, footer, link, main, meta, text } = require('../engine')
const { highlightBlocks } = require('../_internals/_highlight')
const { version } = require('../package.json')

/**
 *
 * @param {Array} metaArr An array of Objects that will build out meta links in our layout
 */
function buildMeta (metaArr) {
  const hasCharset = metaArr.some(attr => Object.entries(attr).some(([key, val]) =>
    key.toLowerCase() === 'charset' || (key.toLowerCase() === 'http-equiv' && /^content-type$/i.test(val))))

  // Without a charset browsers have to guess, and symbols like the arrow in our titles can turn into garbage
  return map(meta, hasCharset ? metaArr : [{ charset: 'UTF-8' }, ...metaArr])
}

/**
 * Builds the link to the favicon, publish copies the file into the static folder
 * @param {String} favicon The path the user gave us for their favicon
 * @returns {Array} The link element, or an empty array when there is no favicon
 */
function buildFavicon (favicon) {
  if (!favicon) {
    return []
  }

  return [link({ href: `static/${encodeURIComponent(path.basename(favicon))}`, rel: 'icon' })]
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
 * Turns quotes that start with `[!NOTE]` or one of the others into an alert, the same way Github does
 * @param {String} html The html of a page
 * @returns {String} The html with a label and a class on every alert
 */
function labelAlerts (html) {
  return html.replace(/<blockquote>\s*<p>\[!(note|tip|important|warning|caution)\][ \t]*(\n|<br\s*\/?>\n?|<\/p>)/gi, (match, name, end) => {
    const type = name.toLowerCase()
    const label = type[0].toUpperCase() + type.slice(1)

    // The text can be in the same paragraph as the marker, or in the next one
    return `<blockquote class="alert alert--${type}" role="note"><p class="alert__label">${label}</p>${end === '</p>' ? '' : '<p>'}`
  })
}

/**
 * Handles keeping everyone organized to build out the actual documentation html pages using the other modules
 * @param {Object} opts The options passed from jsdocs config
 */
function layout (opts) {
  return function (children = [], nav = [], navExtras = {}, html = '') {
    return concat(compile('html', { lang: opts.lang || 'en' }, [
      compile('head', {}, [
        ...buildMeta(opts.meta ?? []),
        compile('title', {}, [escape(opts.title || 'Documentation')]),
        ...buildFavicon(opts.favicon),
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
          ? [div({ class: 'wrapper' }, [labelAlerts(wrapTables(highlightBlocks(html)))])]
          : children),
        footer({}, [
          text('Powered by '),
          a({ href: 'https://github.com/dhershman1/pinet' }, [text('Pinet')]),
          text(` v${version}`)
        ]),
        compile('script', { src: 'static/js/search.js' }, [])
      ])])
    ]), '<!DOCTYPE html>')
  }
}

module.exports = layout
