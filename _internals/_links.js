const { a, code, escape } = require('../engine')

// An inline link, it can have its text in front like `[text]{@link name}`
// Code is matched as well so links in there can be skipped, those are meant to be read as they are
const pattern = /<pre[\s>][\s\S]*?<\/pre>|(?:\[([^\]]*)\])?\{@link(code|plain)?\s+([^}]+)\}|<code[\s>][\s\S]*?<\/code>/g

const isUrl = str => /^(https?|ftp):\/\/\S+$/.test(str)

/**
 * Maps everything in the docs to the place it can be found
 * Both the full name (`Animal#speak`) and the short name (`speak`) work, the full name wins
 * When a name is used more than once it's the first one
 * @private
 * @param {Array} doclets The doclets that are in the docs
 * @returns {Map} The link for every name
 */
function buildUrls (doclets) {
  const entry = key => doclet => [doclet[key], `documentation.html#${encodeURIComponent(doclet.id ?? doclet.name)}`]
  const inReverse = doclets.toReversed()

  return new Map([...inReverse.map(entry('name')), ...inReverse.map(entry('longname'))])
}

/**
 * Splits the inside of a link into its target and text, like `add|the add function` or `add the add function`
 * @private
 * @param {String} str The inside of the link
 * @returns {Array} The target, and the text when there is one
 */
function splitLink (str) {
  const index = str.includes('|') ? str.indexOf('|') : str.search(/\s/)

  return index === -1 ? [str] : [str.slice(0, index).trim(), str.slice(index + 1).trim()]
}

/**
 * Turns every `{@link name}` in html into a real link, names that are not in the docs become plain text
 * @private
 * @param {Map} urls The link for every name
 * @param {String} html The html to look in
 * @returns {String} The html with its links
 */
function resolveLinks (urls, html) {
  return html.replace(pattern, (match, before, type, inside) => {
    if (!inside) {
      return match
    }

    const [target, after] = splitLink(inside.trim())
    const label = before || after || target
    const content = type === 'code' ? code({}, [label]) : label
    // The target comes out of html, so a `&` in it is already escaped
    const href = isUrl(target) ? target.replace(/&amp;/g, '&') : urls.get(target)

    return href ? a({ href }, [content]) : content
  })
}

/**
 * Turns plain text into html with its links, text that is only a name or a url becomes a link as well
 * @private
 * @param {Map} urls The link for every name
 * @param {String} str The plain text
 * @returns {String} The escaped html
 */
function linkText (urls, str) {
  const href = isUrl(str) ? str : urls.get(str)

  return href ? a({ href }, [escape(str)]) : resolveLinks(urls, escape(str))
}

module.exports = { buildUrls, linkText, resolveLinks }
