const { test } = require('node:test')
const assert = require('node:assert/strict')
const { buildUrls, linkText, resolveLinks } = require('../_internals/_links')

const urls = buildUrls([
  { name: 'add', longname: 'module:math.add' },
  { name: 'speak', longname: 'Animal#speak' },
  { name: 'utils/math', longname: 'module:utils/math' }
])
const add = text => `<a href="documentation.html#add">${text}</a>`

test('links -- finds things by their short and full name', () => {
  assert.equal(resolveLinks(urls, '{@link add}'), add('add'))
  assert.equal(resolveLinks(urls, '{@link module:math.add}'), add('module:math.add'))
  assert.equal(resolveLinks(urls, '{@link Animal#speak}'), '<a href="documentation.html#speak">Animal#speak</a>')
  assert.equal(resolveLinks(urls, '{@link utils/math}'), '<a href="documentation.html#utils%2Fmath">utils/math</a>')
})

test('links -- a full name wins from a short name', () => {
  const clash = buildUrls([{ name: 'a', longname: 'b' }, { name: 'b', longname: 'c' }])

  assert.equal(clash.get('b'), 'documentation.html#a')
})

test('links -- every way to give a link its text', () => {
  ['{@link add|the text}', '{@link add the text}', '{@link add\nthe text}', '[the text]{@link add}', '{@linkplain add | the text}'].forEach(link => {
    assert.equal(resolveLinks(urls, link), add('the text'), link)
  })
  assert.equal(resolveLinks(urls, '{@linkcode add}'), add('<code>add</code>'))
})

test('links -- more than one link, with the text around them left alone', () => {
  assert.equal(resolveLinks(urls, '<p>a [b] {@link add}, {@link add|c} d</p>'), `<p>a [b] ${add('add')}, ${add('c')} d</p>`)
  assert.equal(resolveLinks(urls, 'nothing {here}'), 'nothing {here}')
})

test('links -- names that are not in the docs become plain text', () => {
  assert.equal(resolveLinks(urls, 'see {@link nope} or {@link nope|this}'), 'see nope or this')
  assert.equal(resolveLinks(urls, '{@link toString}'), 'toString')
})

test('links -- urls keep their encoding', () => {
  assert.equal(resolveLinks(urls, '{@link https://example.com/a%20b?x=1&amp;y=2|site}'), '<a href="https://example.com/a%20b?x=1&amp;y=2">site</a>')
  assert.equal(resolveLinks(urls, '{@link javascript:alert(1)|site}'), 'site')
})

test('links -- links in code are left as they are', () => {
  ['<code>{@link add}</code>', '<pre class="x"><code>{@link add}</code></pre>'].forEach(html => {
    assert.equal(resolveLinks(urls, html), html)
  })
  assert.equal(resolveLinks(urls, '{@link add <code>add</code>}'), add('<code>add</code>'))
})

test('links -- plain text is escaped, and only a name or url is a link by itself', () => {
  assert.equal(linkText(urls, 'add'), add('add'))
  assert.equal(linkText(urls, 'https://example.com?a=1&b=2'), '<a href="https://example.com?a=1&amp;b=2">https://example.com?a=1&amp;b=2</a>')
  assert.equal(linkText(urls, 'add <b>'), 'add &lt;b&gt;')
  assert.equal(linkText(urls, '<b> {@link add}'), `&lt;b&gt; ${add('add')}`)
})

test('links -- a name that is used twice links to the first one, full names to their own', () => {
  const both = buildUrls([{ name: 'go', longname: 'A#go', id: 'go' }, { name: 'go', longname: 'B#go', id: 'B#go' }])

  assert.equal(both.get('go'), 'documentation.html#go')
  assert.equal(both.get('B#go'), 'documentation.html#B%23go')
})
