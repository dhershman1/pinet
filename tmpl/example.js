const { map, reduce } = require('kyanite')
const { code, compile, pre, text } = require('../engine')
const { highlight } = require('../_internals/_highlight')

const figure = compile('figure')
const figcaption = compile('figcaption')

/**
 * Takes the caption out of an example, jsdoc leaves it in front of the code as `<caption>`
 * @param {String} example The example from a doclet
 * @returns {Object} The caption when there is one, and the code
 */
function splitCaption (example) {
  const [match, caption] = /^\s*<caption>([\s\S]*?)<\/caption>[^\S\n]*\n?/i.exec(example) ?? ['']

  return { caption, lines: [example.slice(match.length)] }
}

/**
 * Builds a block of code out of examples
 * Each example is highlighted on its own and placed on its own line
 * @param {Array} lines The examples in this block
 * @returns {String} The html for the block
 */
function block (lines) {
  return pre({}, [
    code({ class: 'hljs javascript' }, [text(map(x => highlight(x, 'javascript'), lines).join('\n'))])
  ])
}

/**
 * Handles building out the html for code examples
 * They share a block, an example with a caption starts a new one
 * @param {Array} ex An array of examples from a doclet
 * @returns {String} The html for the examples
 */
function examples (ex = []) {
  const blocks = reduce((item, acc) => {
    const last = acc.at(-1)

    return item.caption || !last
      ? [...acc, item]
      : [...acc.slice(0, -1), { ...last, lines: [...last.lines, ...item.lines] }]
  }, [], map(splitCaption, ex))

  return blocks.length
    ? map(({ caption, lines }) => caption
      ? figure({ class: 'example' }, [figcaption({ class: 'example__caption' }, [text(caption.trim())]), block(lines)])
      : block(lines), blocks).join('')
    : block([])
}

module.exports = examples
