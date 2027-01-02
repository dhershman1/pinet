const { test } = require('node:test')
const assert = require('node:assert/strict')
const { deprecation, details, meta, signature } = require('../../tmpl/details')

// Pulls each tag and the values listed under it out of the rendered details
const entries = ([html = '']) => [...html.matchAll(/<dt class="details__tag">(.*?)<\/dt><dd class="details__data"><ul class="details__list">(.*?)<\/ul><\/dd>/g)]
  .map(([, tag, list]) => [tag, [...list.matchAll(/<li>(.*?)<\/li>/g)].map(m => m[1])])

// Pulls the label and value of every fact out of the line next to the title
const facts = ([html = '']) => [...html.matchAll(/<dt(?: class="(visually-hidden)")?>(.*?)<\/dt><dd>(.*?)<\/dd>/g)]
  .map(([, hidden, label, value]) => [label, value, Boolean(hidden)])

test('meta -- shows the kind, category, and version', () => {
  assert.deepEqual(facts(meta({ customTags: ['category'] }, { kind: 'class', category: 'Animals', since: 'v1.0.0' })), [
    ['Kind', '<span class="tag">class</span>', true],
    ['Category', '<span class="tag">Animals</span>', true],
    ['Since', 'v1.0.0', false]
  ])
})

test('meta -- functions do not show their kind', () => {
  assert.deepEqual(facts(meta({}, { kind: 'function', since: 'v1.0.0' })).map(([label]) => label), ['Since'])
})

test('meta -- the category needs to be in the custom tags', () => {
  assert.deepEqual(meta({}, { kind: 'function', category: 'Math' }), [])
})

test('meta -- is left out without anything to show', () => {
  assert.deepEqual(meta({}, { kind: 'function', since: '' }), [])
})

test('meta -- escapes values', () => {
  assert.deepEqual(facts(meta({}, { since: '<b>1</b>' })), [['Since', '&lt;b&gt;1&lt;/b&gt;', false]])
})

test('meta -- adds a source link when generating sources', () => {
  const [html] = meta({ genSources: true }, { name: 'add', kind: 'function' })

  assert.equal(html, '<div class="meta"><a class="meta__source" href="add.html" target="_blank" aria-label="Source of add, opens in a new tab">Source</a></div>')
  assert.doesNotMatch(meta({}, { name: 'add', since: 'v1.0.0' })[0], /Source/)
})

test('meta -- source links use a safe file name', () => {
  assert.match(meta({ genSources: true }, { name: 'utils/math' })[0], /href="utils_math\.html" target="_blank" aria-label="Source of utils\/math, opens in a new tab"/)
})

test('signature -- shows every signature on its own line with a label for screen readers', () => {
  assert.deepEqual(signature({ customTags: ['signature'] }, { signature: ['a -> b', 'b -> c'] }), [
    '<div class="signature"><span class="visually-hidden">Signature: </span><code class="signature__line">a <span class="signature__arrow">-&gt;</span> b</code><code class="signature__line">b <span class="signature__arrow">-&gt;</span> c</code></div>'
  ])
})

test('signature -- needs a signature, and to be in the custom tags', () => {
  assert.deepEqual(signature({ customTags: ['signature'] }, {}), [])
  assert.deepEqual(signature({}, { signature: ['a -> b'] }), [])
})

test('deprecation -- shows a warning with its text', () => {
  const urls = new Map([['add', 'documentation.html#add']])

  assert.deepEqual(deprecation({ urls }, { deprecated: 'use {@link add} <now>' }), [
    '<div class="alert alert--warning" role="note"><p class="alert__label">Deprecated</p><p>use <a href="documentation.html#add">add</a> &lt;now&gt;</p></div>'
  ])
})

test('deprecation -- an empty tag only has the label', () => {
  assert.deepEqual(deprecation({}, { deprecated: true }), ['<div class="alert alert--warning" role="note"><p class="alert__label">Deprecated</p></div>'])
  assert.deepEqual(deprecation({}, {}), [])
  assert.deepEqual(deprecation({}, { deprecated: false }), [])
})

test('details -- lists the default value, see, and custom tags in order', () => {
  const html = details({ customTags: ['recipe', 'license'] }, { license: 'MIT', recipe: ['one', 'two'], see: ['add', 'sum'], defaultvalue: 0 })

  assert.deepEqual(entries(html), [
    ['Default:', ['<code>0</code>']],
    ['See:', ['<code>add</code>', '<code>sum</code>']],
    ['Recipe:', ['one', 'two']],
    ['License:', ['MIT']]
  ])
})

test('details -- leaves out everything that has its own place', () => {
  const doclet = { kind: 'class', since: 'v1', category: 'Math', signature: ['a'], deprecated: 'yes' }

  assert.deepEqual(details({ customTags: ['category', 'signature'] }, doclet), [])
})

test('details -- skips tags without a value', () => {
  assert.deepEqual(details({ customTags: ['recipe'] }, { see: null, recipe: '' }), [])
})

test('details -- escapes values, and shows Yes for a tag without text', () => {
  assert.deepEqual(entries(details({ customTags: ['recipe', 'pure'] }, { recipe: '<b>1</b>', pure: true })), [
    ['Recipe:', ['&lt;b&gt;1&lt;/b&gt;']],
    ['Pure:', ['Yes']]
  ])
})

test('details -- shows the type, and what a class extends without its module', () => {
  const urls = new Map([['module:zoo.Animal', 'documentation.html#Animal']])
  const html = details({ urls }, { type: { names: ['String', 'Array.<Number>'] }, augments: ['module:zoo.Animal', 'Other'] })

  assert.deepEqual(entries(html), [
    ['Type:', ['<span class="params__type">String</span> | <span class="params__type">Array.&lt;Number&gt;</span>']],
    ['Extends:', ['<code><a href="documentation.html#Animal">Animal</a></code>', '<code>Other</code>']]
  ])
})
