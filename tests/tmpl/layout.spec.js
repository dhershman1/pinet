const { test } = require('node:test')
const assert = require('node:assert/strict')
const layout = require('../../tmpl/layout')
const { version } = require('../../package.json')

const extras = { pkg: { name: 'pinet', version: '2.0.0' } }

test('layout -- renders a full html page', () => {
  const html = layout({})([], [], extras)

  assert.match(html, /^<!DOCTYPE html><html lang="en"><head>/)
  assert.match(html, /<title>Documentation<\/title>/)
  assert.match(html, /<link href="static\/css\/main\.css" rel="stylesheet"><link href="static\/css\/hl\.css" rel="stylesheet">/)
  assert.match(html, /<script src="static\/js\/search\.js"><\/script><\/div><\/body><\/html>$/)
})

test('layout -- does not load anything from a cdn', () => {
  assert.doesNotMatch(layout({})([], [], extras), /https?:\/\/(?!github\.com)/)
})

test('layout -- uses the title, language, and meta options', () => {
  const html = layout({
    title: 'My <Docs>',
    lang: 'fr',
    meta: [{ charset: 'UTF-8' }, { name: 'description', content: 'Docs' }]
  })([], [], extras)

  assert.match(html, /<html lang="fr">/)
  assert.match(html, /<title>My &lt;Docs&gt;<\/title>/)
  assert.match(html, /<meta charset="UTF-8"><meta name="description" content="Docs"><title>/)
})

test('layout -- renders children into main', () => {
  assert.match(layout({})(['<div>one</div>', '<div>two</div>'], [], extras), /<main id="pinet-content" tabindex="-1"><div>one<\/div><div>two<\/div><\/main>/)
})

test('layout -- renders a page of html into a wrapper instead of the children', () => {
  const html = layout({})(['<div>ignored</div>'], [], extras, '<h1>Readme</h1>')

  assert.match(html, /<main id="pinet-content" tabindex="-1"><div class="wrapper"><h1>Readme<\/h1><\/div><\/main>/)
  assert.doesNotMatch(html, /ignored/)
})

test('layout -- highlights code blocks in a page of html', () => {
  const html = layout({})([], [], extras, '<pre class="prettyprint source lang-js"><code>const a = 1</code></pre>')

  assert.match(html, /<code class="hljs language-js"><span class="hljs-keyword">const<\/span>/)
})

test('layout -- renders the nav', () => {
  const html = layout({ links: [{ name: 'Github', link: 'https://github.com/x' }] })([], [{ name: 'add', cat: 'Math' }], extras)

  assert.match(html, /<nav class="side-nav" id="pinet-nav" aria-label="Documentation">/)
  assert.match(html, /data-name="add"/)
  assert.match(html, /href="https:\/\/github\.com\/x"/)
})

test('layout -- the first link skips to the content', () => {
  const html = layout({})([], [], extras)

  assert.match(html, /<div class="grid"><a class="skip-link" href="#pinet-content">Skip to content<\/a>/)
  assert.match(html, /<main id="pinet-content"/)
})

test('layout -- the menu button says what it controls', () => {
  const html = layout({})([], [], extras)

  assert.match(html, /<button class="menu-button" type="button" aria-expanded="false" aria-controls="pinet-nav">Menu<\/button>/)
  assert.match(html, /<nav class="side-nav" id="pinet-nav"/)
})

test('layout -- picks the theme before anything is drawn', () => {
  assert.match(layout({})([], [], extras), /<script src="static\/js\/theme\.js"><\/script><\/head>/)
})

test('layout -- puts a box around markdown tables so they can scroll', () => {
  const html = layout({})([], [], extras, '<table><tr><td>1</td></tr></table><p>text</p><table class="a"></table>')

  assert.match(html, /<div class="table-scroll"><table><tr><td>1<\/td><\/tr><\/table><\/div><p>text<\/p><div class="table-scroll"><table class="a"><\/table><\/div>/)
})

test('layout -- turns quotes with a marker into alerts', () => {
  const page = html => layout({})([], [], extras, html)
  const alert = '<blockquote class="alert alert--note" role="note"><p class="alert__label">Note</p><p>Hello</p>'

  assert.ok(page('<blockquote>\n<p>[!NOTE]\nHello</p>\n</blockquote>').includes(alert))
  assert.ok(page('<blockquote>\n<p>[!note]<br>\nHello</p>\n</blockquote>').includes(alert))
  assert.ok(page('<blockquote>\n<p>[!NOTE]<br>Hello</p>\n</blockquote>').includes(alert))
  assert.ok(page('<blockquote><p>[!NOTE]</p><p>Hello</p></blockquote>').includes(alert))
})

test('layout -- leaves other quotes and code alone', () => {
  const quotes = [
    '<blockquote>\n<p>Hello</p>\n</blockquote>',
    '<blockquote>\n<p>[!NOPE]\nHello</p>\n</blockquote>',
    '<blockquote>\n<p>[!NOTE] on the same line</p>\n</blockquote>',
    '<p>[!NOTE]\nHello</p>'
  ]

  quotes.forEach(html => assert.ok(layout({})([], [], extras, html).includes(html)))
})

test('layout -- links to the favicon by its file name', () => {
  assert.match(layout({ favicon: './assets/icon.svg' })([], [], extras), /<\/title><link href="static\/icon\.svg" rel="icon">/)
  assert.match(layout({ favicon: 'my icon #1.png' })([], [], extras), /<link href="static\/my%20icon%20%231\.png" rel="icon">/)
})

test('layout -- has no favicon link without the option', () => {
  assert.doesNotMatch(layout({})([], [], extras), /rel="icon"/)
})

test('layout -- the footer shows the version of pinet', () => {
  const html = layout({})([], [], { pkg: { name: 'other', version: '9.9.9' } })

  assert.ok(html.includes(`<footer>Powered by <a href="https://github.com/dhershman1/pinet">Pinet</a> v${version}</footer>`))
})

test('layout -- uses utf-8 and fits phones unless the meta option has its own', () => {
  const head = meta => layout({ meta })([], [], extras).split('<title>')[0]
  const charset = '<meta charset="UTF-8">'
  const viewport = '<meta name="viewport" content="width=device-width, initial-scale=1">'

  assert.ok(head(undefined).endsWith(`<head>${charset}${viewport}`))
  assert.ok(head([{ name: 'author', content: 'Me' }]).endsWith(`${charset}${viewport}<meta name="author" content="Me">`))
  assert.ok(head([{ charset: 'latin1' }]).endsWith(`<head>${viewport}<meta charset="latin1">`))
  assert.ok(head([{ name: 'Viewport', content: 'width=500' }]).endsWith(`<head>${charset}<meta name="Viewport" content="width=500">`))
  assert.doesNotMatch(head([{ 'http-equiv': 'Content-Type', content: 'text/html; charset=latin1' }]), /UTF-8/)
})
