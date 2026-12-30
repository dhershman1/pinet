const fs = require('node:fs/promises')
const path = require('node:path')

const { Marked } = require('marked')
const { decode } = require('./_highlight')
const _sourceFile = require('./_sourceFile')

/**
 * Turns the html of a heading back into plain text
 * @private
 * @param {String} html The html inside of the heading
 * @returns {String} The plain text
 */
function toText (html) {
  return decode(html.replace(/<[^>]*>/g, ''))
}

/**
 * Creates the name of a guides page from its file name
 * The number that puts guides in order (like the `01-` in `01-getting-started.md`) is left out
 * @private
 * @param {String} file The markdown file name
 * @returns {String} The file name of the page
 */
function toPage (file) {
  const name = path.basename(file, path.extname(file))

  return _sourceFile(name.replace(/^\d+[-_. ]+(?=.)/, ''))
}

/**
 * Creates a function that turns headings into ids the same way Github does, a repeated heading gets a number
 * @private
 * @returns {Function} Takes the text of a heading and gives back its id
 */
function createIds () {
  const seen = new Map()

  return heading => {
    const id = heading.toLowerCase().trim().replace(/[^\p{L}\p{N}\s_-]/gu, '').replace(/\s/g, '-')
    const count = seen.get(id) ?? 0

    seen.set(id, count + 1)

    return count ? `${id}-${count}` : id
  }
}

/**
 * Points a link to another guide at the page of that guide, any other link is left alone
 * @private
 * @param {Array} files The markdown file names of every guide
 * @param {String} href The link
 * @returns {String} The link to use on the page
 */
function toPageLink (files, href) {
  const [, file, hash = ''] = /^(?:\.\/)?([^/#?]+)(#.*)?$/.exec(href) ?? []

  return files.includes(file) ? toPage(file) + hash : href
}

/**
 * Renders a guide, its title is the first heading or the page name when it has none
 * @private
 * @param {Array} files The markdown file names of every guide
 * @param {String} file The markdown file name of this guide
 * @param {String} markdown The content of the guide
 * @returns {Object} The page name, title, and html of the guide
 */
function renderGuide (files, file, markdown) {
  const page = toPage(file)
  const toId = createIds()
  const titles = []
  const marked = new Marked({
    walkTokens (token) {
      if (token.type === 'link') {
        token.href = toPageLink(files, token.href)
      }
    },
    renderer: {
      heading ({ tokens, depth }) {
        const html = this.parser.parseInline(tokens)
        const title = toText(html)

        titles.push(title)

        return `<h${depth} id="${toId(title)}">${html}</h${depth}>\n`
      }
    }
  })
  const html = marked.parse(markdown)

  return { page, title: titles[0] || page.replace(/\.html$/, '').replace(/[-_]+/g, ' '), html }
}

/**
 * Reads every markdown file in a folder and renders it as a guide, ordered by file name
 * @private
 * @param {String} folder The folder with the guides
 * @returns {Promise} The list of guides
 */
function readGuides (folder) {
  return fs.readdir(folder)
    .then(names => {
      const files = names
        .filter(name => /\.md$/i.test(name))
        .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))

      return Promise.all(files.map(file => fs.readFile(path.join(folder, file), 'utf8')
        .then(markdown => renderGuide(files, file, markdown))))
    })
}

/**
 * Makes sure no page replaces another one, since they all end up in the same folder
 * @private
 * @param {Array} guides The list of guides
 * @param {Array} taken The names of all the other pages
 * @returns {Array} The same guides
 */
function checkPages (guides, taken) {
  // Some file systems see `Add.html` and `add.html` as the same file
  guides.reduce((used, { page, title }) => {
    if (used.has(page.toLowerCase())) {
      throw new Error(`The guide "${title}" would replace another page called ${page}, give its file a different name`)
    }

    return used.add(page.toLowerCase())
  }, new Set(taken.map(name => name.toLowerCase())))

  return guides
}

module.exports = { checkPages, readGuides, renderGuide }
