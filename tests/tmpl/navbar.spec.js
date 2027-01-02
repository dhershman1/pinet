const { test } = require('node:test')
const assert = require('node:assert/strict')
const navbar = require('../../tmpl/navbar')

const pkg = { name: 'kyanite', version: '3.2.0' }
const links = html => [...html.matchAll(/<a class="pagenav__link" href="(.*?)">(.*?)<\/a>/g)].map(([, href, name]) => [name, href])
const items = html => [...html.matchAll(/<li class="nav__item"(.*?)>(.*?)<\/li>/g)].map(([, attrs, body]) => ({ attrs, body }))

test('navbar -- shows the package name and version', () => {
  assert.match(
    navbar([], {}, { pkg }),
    /<p class="pagenav__title"><strong>Kyanite<\/strong><span class="pagenav__version"> v3\.2\.0<\/span><\/p>/
  )
})

test('navbar -- falls back when there is no package', () => {
  assert.match(navbar([], {}, {}), /<strong>Unknown<\/strong><span class="pagenav__version"> v0\.0\.0<\/span>/)
})

test('navbar -- falls back when the package has no name or version', () => {
  // jsdoc creates this when there is no package.json in the sources
  assert.match(navbar([], {}, { pkg: { kind: 'package' } }), /<strong>Unknown<\/strong><span class="pagenav__version"> v0\.0\.0<\/span>/)
  assert.match(navbar([], {}, { pkg: { kind: 'package', name: 'pinet' } }), /<strong>Pinet<\/strong><span class="pagenav__version"> v0\.0\.0<\/span>/)
})

test('navbar -- custom links come after the default links', () => {
  assert.deepEqual(links(navbar([], { links: [{ name: 'Github', link: 'https://github.com' }] }, { pkg })), [
    ['Home', 'index.html'],
    ['Documentation', 'documentation.html'],
    ['Github', 'https://github.com']
  ])
})

test('navbar -- adds a changelog link when there is a changelog', () => {
  assert.deepEqual(links(navbar([], {}, { pkg, changelog: './CHANGELOG.md' })).map(([name]) => name), ['Home', 'Documentation', 'Changelog'])
})

const sections = html => html.split(/<(?:div|details) class="nav__section"/).slice(1).map(section => [
  /<span class="nav__name">(.*?)<\/span>/.exec(section)?.[1],
  items(section).map(({ body }) => />(.*?)<\/a>/.exec(body)[1])
])

test('navbar -- renders a nav item per function', () => {
  const result = items(navbar([{ name: 'addIndex', cat: 'Function' }, { name: 'VERSION' }], {}, { pkg }))

  assert.deepEqual(result, [
    {
      attrs: ' data-cat="Function" data-name="addIndex"',
      body: '<a class="nav__link" href="documentation.html#addIndex">addIndex</a>'
    },
    {
      attrs: ' data-cat="" data-name="VERSION"',
      body: '<a class="nav__link" href="documentation.html#VERSION">VERSION</a>'
    }
  ])
})

test('navbar -- groups functions by category in the order they show up', () => {
  const nav = [{ name: 'a', cat: 'Math' }, { name: 'b' }, { name: 'c', cat: 'List' }, { name: 'd', cat: 'Math' }]

  assert.deepEqual(sections(navbar(nav, {}, { pkg })), [
    ['Math', ['a', 'd']],
    ['List', ['c']],
    ['Other', ['b']]
  ])
})

test('navbar -- functions without categories only have a title when there are guides', () => {
  const nav = [{ name: 'a' }, { name: 'b' }]
  const guides = [{ page: 'start.html', title: 'Start <here>' }]

  assert.deepEqual(sections(navbar(nav, {}, { pkg })), [[undefined, ['a', 'b']]])
  assert.deepEqual(sections(navbar(nav, {}, { pkg, guides })), [
    ['Guides', ['Start &lt;here&gt;']],
    ['Functions', ['a', 'b']]
  ])
})

test('navbar -- escapes names and encodes links', () => {
  const [item] = items(navbar([{ name: 'a<b>', cat: '"c"' }], {}, { pkg }))

  assert.equal(item.attrs, ' data-cat="&quot;c&quot;" data-name="a&lt;b&gt;"')
  assert.match(item.body, /href="documentation\.html#a%3Cb%3E">a&lt;b&gt;</)
})

test('navbar -- includes the search filter', () => {
  assert.match(navbar([], {}, { pkg }), /<input class="filter" type="search" id="pinetFilter" placeholder="Search" aria-label="Search">/)
})

test('navbar -- has a hidden theme button for the script to show', () => {
  assert.match(navbar([], {}, { pkg }), /<button class="theme-toggle" type="button" hidden="">/)
})

test('navbar -- has a place to read out how many results there are', () => {
  assert.match(navbar([], {}, { pkg }), /<p class="nav__empty" role="status"><\/p>/)
})

test('navbar -- sections show how many items they have', () => {
  const html = navbar([{ name: 'a', cat: 'Math' }, { name: 'b', cat: 'List' }, { name: 'c', cat: 'Math' }], {}, { pkg })

  assert.deepEqual([...html.matchAll(/<span class="nav__count">(.*?)<\/span>/g)].map(m => m[1]), ['2', '1'])
})

test('navbar -- has hidden buttons to open and close everything when there is more than one section', () => {
  const tools = /<div class="nav__tools" role="group" aria-label="Categories" hidden=""><button class="nav__tool" type="button" data-open="true">Open all<\/button><button class="nav__tool" type="button" data-open="false">Collapse all<\/button><\/div>/

  assert.match(navbar([{ name: 'a', cat: 'Math' }, { name: 'b', cat: 'List' }], {}, { pkg }), tools)
  assert.doesNotMatch(navbar([{ name: 'a', cat: 'Math' }], {}, { pkg }), /nav__tools/)
  assert.doesNotMatch(navbar([{ name: 'a' }, { name: 'b' }], {}, { pkg }), /nav__tools/)
})

test('navbar -- only the list is inside of the part that scrolls', () => {
  const [top, list] = navbar([{ name: 'a', cat: 'Math' }], {}, { pkg }).split('<div class="nav__list">')

  assert.match(top, /pagenav__links.*class="search"/s)
  assert.match(list, /nav__section.*nav__empty/s)
})

test('navbar -- an entry with its own place links to it', () => {
  const [first, second] = items(navbar([
    { name: 'A#go', id: 'go', file: 'go.html' },
    { name: 'B#go', id: 'B#go', file: 'B_go.html' }
  ], {}, { pkg }))

  assert.equal(first.attrs, ' data-cat="" data-name="A#go" data-page="go.html"')
  assert.match(first.body, /href="documentation\.html#go">A#go</)
  assert.equal(second.attrs, ' data-cat="" data-name="B#go"')
  assert.match(second.body, /href="documentation\.html#B%23go">B#go</)
})
