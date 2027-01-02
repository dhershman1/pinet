const { test, before, after } = require('node:test')
const assert = require('node:assert/strict')
const { execFile } = require('node:child_process')
const fs = require('node:fs/promises')
const os = require('node:os')
const path = require('node:path')

const root = path.join(__dirname, '..')
const fixtures = path.join(__dirname, 'fixtures')
const jsdoc = require.resolve('jsdoc/jsdoc.js')
let tmp

/**
 * Runs jsdoc with pinet as the template, resolving with the exit code and output instead of throwing
 * @param {String} name A name for this build, used for its config and output folder
 * @param {Object} pinet The pinet options to build with
 * @param {Object} [opts] Extra jsdoc opts
 * @param {String} [src] The folder of source files to document
 * @returns {Promise<Object>} The exit code, output, and destination of the build
 */
async function build (name, pinet, opts = {}, src = path.join(fixtures, 'src')) {
  const destination = path.join(tmp, name)
  const config = path.join(tmp, `${name}.json`)

  await fs.writeFile(config, JSON.stringify({
    source: { include: [src] },
    plugins: ['plugins/markdown', path.join(root, 'tags.js')],
    opts: { template: root, destination, readme: path.join(fixtures, 'README.md'), ...opts },
    pinet: { title: 'Fixture Docs', genSources: true, customTags: ['category', 'signature'], ...pinet }
  }))

  return new Promise(resolve => {
    execFile(process.execPath, [jsdoc, '-c', config], { cwd: root }, (err, stdout, stderr) => {
      resolve({ code: err ? err.code : 0, stdout, stderr, destination })
    })
  })
}

const read = (dir, file) => fs.readFile(path.join(dir, file), 'utf8')

before(async () => {
  tmp = await fs.mkdtemp(path.join(os.tmpdir(), 'pinet-'))
})

after(() => fs.rm(tmp, { recursive: true, force: true }))

test('publish -- builds every page', async () => {
  const { code, stderr, destination } = await build('full', { changelog: path.join(fixtures, 'CHANGELOG.md') })
  const files = await fs.readdir(destination)

  assert.equal(code, 0, stderr)
  assert.deepEqual(files.sort(), ['add.html', 'changelog.html', 'documentation.html', 'index.html', 'isNil.html', 'static'])
  assert.deepEqual((await fs.readdir(path.join(destination, 'static'), { recursive: true })).sort(), [
    'css', 'css/hl.css', 'css/main.css', 'js', 'js/search.js', 'js/theme.js'
  ])
})

test('publish -- documentation page renders every doclet', async () => {
  const html = await read(path.join(tmp, 'full'), 'documentation.html')

  assert.match(html, /<title>Documentation \| Fixture Docs<\/title>/)
  assert.match(html, /<div class="wrapper" id="add">/)
  assert.match(html, /<div class="wrapper" id="isNil">/)
  assert.match(html, /<span class="tag">Math<\/span>/)
  assert.match(html, /<code class="signature__line">Number <span class="signature__arrow">-&gt;<\/span> Number/)
  assert.match(html, /<td class="params__td params__td--defaultvalue" role="cell"><code>0<\/code><\/td>/)
  assert.match(html, /href="changelog.html"/)
  // The fixtures mention `undefined` in their text and code, so only look for it as a stray value
  assert.doesNotMatch(html, /(?<!<code)>\s*undefined\s*</)
})

test('publish -- markdown descriptions are not nested in paragraphs and their code is highlighted', async () => {
  const html = await read(path.join(tmp, 'full'), 'documentation.html')
  const [, desc] = /<div class="wrapper" id="isNil">.*?<section class="description">(.*?)<\/section>/s.exec(html)

  assert.doesNotMatch(html, /<p>\s*<(p|ul|pre)[\s>]/)
  assert.match(desc, /^<p>Checks if a value is <code>null<\/code>/)
  assert.match(desc, /<ul>/)
  assert.match(desc, /<code class="hljs language-js">/)
})

test('publish -- readme, changelog, and source pages are highlighted', async () => {
  const dir = path.join(tmp, 'full')

  assert.match(await read(dir, 'index.html'), /<code class="hljs language-json">/)
  assert.match(await read(dir, 'changelog.html'), /<code class="hljs language-js"><span class="hljs-keyword">const<\/span>/)
  assert.match(await read(dir, 'add.html'), /<h1 class="source__header">add<\/h1>.*<span class="hljs-keyword">return<\/span>/s)
})

test('publish -- every page has its own title and one main heading', async () => {
  const dir = path.join(tmp, 'full')
  const files = (await fs.readdir(dir)).filter(file => file.endsWith('.html'))
  const pages = await Promise.all(files.map(file => read(dir, file)))
  const titles = pages.map(html => /<title>(.*?)<\/title>/.exec(html)[1])

  assert.equal(new Set(titles).size, files.length, titles.join(', '))
  assert.ok(titles.includes('Fixture Docs'), titles.join(', '))
  pages.forEach((html, i) => assert.equal(html.match(/<h1[ >]/g)?.length, 1, files[i]))
})

test('publish -- a missing changelog is reported and the build still finishes', async () => {
  const { code, stderr, destination } = await build('nochangelog', { changelog: path.join(fixtures, 'NOPE.md') })

  assert.equal(code, 0, stderr)
  assert.match(stderr, /Changelog could not be found at .*NOPE\.md/)
  assert.ok((await fs.readdir(destination)).includes('documentation.html'))
  assert.ok(!(await fs.readdir(destination)).includes('changelog.html'))
})

test('publish -- skips source pages when genSources is off', async () => {
  const { code, stderr, destination } = await build('nosources', { genSources: false })

  assert.equal(code, 0, stderr)
  assert.deepEqual((await fs.readdir(destination)).sort(), ['documentation.html', 'index.html', 'static'])
  assert.doesNotMatch(await read(destination, 'documentation.html'), /meta__source/)
})

test('publish -- a failed build exits with a failure code', async () => {
  const blocked = path.join(tmp, 'blocked')

  // A file where the destination folder should be makes every write fail
  await fs.writeFile(blocked, '')

  const { code, stdout, stderr } = await build('blocked', {})

  assert.equal(code, 1)
  assert.match(stderr, /Pinet failed to write the documentation/)
  assert.doesNotMatch(stdout, /Write Finished/)
})

test('publish -- names that are not safe file names still get source pages', async () => {
  const { code, stderr, destination } = await build('modules', {}, {}, path.join(fixtures, 'modules'))
  const files = await fs.readdir(destination)

  assert.equal(code, 0, stderr)
  assert.ok(files.includes('utils_math.html'), files.join(', '))
  assert.match(await read(destination, 'documentation.html'), /<a class="meta__source" href="utils_math\.html" target="_blank" aria-label=".*?">Source<\/a>/)
  assert.match(await read(destination, 'utils_math.html'), /<h1 class="source__header">utils\/math<\/h1>/)
})

test('publish -- a successful build is quiet unless verbose', async () => {
  const quiet = await build('quiet', {})

  assert.equal(quiet.code, 0, quiet.stderr)
  assert.equal(quiet.stdout, '')
  assert.equal(quiet.stderr, '')

  const verbose = await build('verbose', {}, { verbose: true })

  assert.equal(verbose.code, 0, verbose.stderr)
  assert.match(verbose.stdout, /Starting Write\.\.\./)
  assert.match(verbose.stdout, /Write Finished\nTime: \d+\.\d{3}ms\n/)
})

test('publish -- a failed verbose build logs its time but not Write Finished', async () => {
  await fs.writeFile(path.join(tmp, 'blocked-verbose'), '')

  const { code, stdout } = await build('blocked-verbose', {}, { verbose: true })

  assert.equal(code, 1)
  assert.doesNotMatch(stdout, /Write Finished/)
  assert.match(stdout, /Time: \d+\.\d{3}ms\n/)
})

test('publish -- every guide gets its own page in the order of the file names', async () => {
  const { code, stderr, destination } = await build('guides', { guides: path.join(fixtures, 'guides') })
  const files = await fs.readdir(destination)
  const nav = [...(await read(destination, 'documentation.html')).matchAll(/data-cat="Guides" data-name=".*?"><a class="nav__link" href="(.*?)">(.*?)</g)]

  assert.equal(code, 0, stderr)
  assert.ok(['getting-started.html', 'middleware.html', 'last_one.html'].every(file => files.includes(file)), files.join(', '))
  assert.deepEqual(nav.map(([, href, title]) => [href, title]), [
    ['getting-started.html', 'Getting started with add'],
    ['middleware.html', 'Middleware &amp; more'],
    ['last_one.html', 'last one']
  ])
})

test('publish -- guides have a title, anchors, highlighted code, and links to each other', async () => {
  const dir = path.join(tmp, 'guides')
  const start = await read(dir, 'getting-started.html')
  const middleware = await read(dir, 'middleware.html')

  assert.match(start, /<title>Getting started with add \| Fixture Docs<\/title>/)
  assert.match(start, /<h1 id="getting-started-with-add">Getting <em>started<\/em> with <code>add<\/code><\/h1>/)
  assert.match(start, /<a href="middleware\.html#an-example">/)
  assert.match(start, /<a href="https:\/\/example\.com\/02-middleware\.md">/)
  assert.match(start, /<code class="hljs language-js"><span class="hljs-keyword">const<\/span>/)
  assert.match(middleware, /<h1 id="middleware--more">.*<h2 id="an-example">.*<h2 id="an-example-1">/s)
  assert.match(middleware, /<a href="getting-started\.html">/)
})

test('publish -- a missing guides folder is reported and the build still finishes', async () => {
  const { code, stderr, destination } = await build('noguides', { guides: path.join(fixtures, 'nope') })

  assert.equal(code, 0, stderr)
  assert.match(stderr, /Guides could not be found at .*nope/)
  assert.doesNotMatch(await read(destination, 'documentation.html'), /data-cat="Guides"/)
})

test('publish -- a guide can not replace another page', async () => {
  const guides = path.join(tmp, 'clashing')

  await fs.mkdir(guides)
  await fs.writeFile(path.join(guides, '01-Add.md'), '# How to add')

  const { code, stderr } = await build('clash', { guides })

  assert.equal(code, 1)
  assert.match(stderr, /The guide "How to add" would replace another page called Add\.html/)
  assert.equal((await build('noclash', { guides, genSources: false })).code, 0)
})

test('publish -- the favicon is copied and every page links to it', async () => {
  const favicon = path.join(fixtures, 'favicon.svg')
  const { code, stderr, destination } = await build('favicon', {
    favicon,
    changelog: path.join(fixtures, 'CHANGELOG.md'),
    guides: path.join(fixtures, 'guides')
  })
  const files = (await fs.readdir(destination)).filter(file => file.endsWith('.html'))
  const pages = await Promise.all(files.map(file => read(destination, file)))

  assert.equal(code, 0, stderr)
  assert.equal(await read(destination, 'static/favicon.svg'), await fs.readFile(favicon, 'utf8'))
  assert.ok((await fs.readdir(path.join(destination, 'static'))).includes('css'))
  assert.equal(files.length, 8)
  pages.forEach((html, i) => assert.match(html, /<link href="static\/favicon\.svg" rel="icon">/, files[i]))
})

test('publish -- a missing favicon is reported and the build still finishes', async () => {
  const { code, stderr, destination } = await build('nofavicon', { favicon: path.join(fixtures, 'nope.svg') })

  assert.equal(code, 0, stderr)
  assert.match(stderr, /Favicon could not be found at .*nope\.svg/)
  assert.doesNotMatch(await read(destination, 'index.html'), /rel="icon"/)
})

test('publish -- links, throws, and properties end up in the docs', async () => {
  const { code, stderr, destination } = await build('links', {}, {}, path.join(fixtures, 'links'))
  const html = await read(destination, 'documentation.html')
  const shape = '<a href="documentation.html#Shape">Shape</a>'

  assert.equal(code, 0, stderr)
  assert.ok(html.includes('see <a href="documentation.html#speak">Animal#speak</a> or <a href="documentation.html#Shape">the shape</a>'))
  assert.ok(html.includes('<a href="https://example.com/a%20b?x=1&amp;y=2">this site</a>, nope, and <code>{@link Shape}</code> as code'))
  assert.ok(html.includes(`<li><code>${shape}</code></li>`))
  assert.ok(html.includes('<li><code><a href="https://example.com/docs">https://example.com/docs</a></code></li>'))
  assert.ok(html.includes('<li><a href="https://example.com/guide">The guide</a></li>'))
  assert.ok(html.includes('<li><code><a href="documentation.html#Animal">Animal</a> for more</code></li>'))
  assert.ok(html.includes('<p class="alert__label">Deprecated</p><p>use <a href="documentation.html#Animal"><code>Animal</code></a> instead</p>'))
  assert.ok(html.includes('<figcaption class="example__caption">Making a sound, see <a href="documentation.html#Shape">Shape</a></figcaption>'))
  assert.match(html, /Default:<\/dt><dd class="details__data"><ul class="details__list"><li><code>4<\/code>/)
  assert.ok(html.includes(`<p>A ${shape}</p>`))
  assert.match(html, /Throws<\/h3>.*TypeError.*When it is not a <a.*RangeError/s)
  assert.match(html, /Properties<\/h3>.*<code>sides<\/code>.*How many sides it has.*<code>red<\/code>/s)
})

test('publish -- a custom stylesheet is copied and every page loads it after the others', async () => {
  const css = path.join(fixtures, 'theme.css')
  const { code, stderr, destination } = await build('theme', { css, changelog: path.join(fixtures, 'CHANGELOG.md') })
  const files = (await fs.readdir(destination)).filter(file => file.endsWith('.html'))
  const pages = await Promise.all(files.map(file => read(destination, file)))

  assert.equal(code, 0, stderr)
  assert.equal(await read(destination, 'static/theme.css'), await fs.readFile(css, 'utf8'))
  assert.equal(files.length, 5)
  pages.forEach((html, i) => assert.match(html, /hl\.css" rel="stylesheet"><link href="static\/theme\.css" rel="stylesheet"><script/, files[i]))
})

test('publish -- a missing stylesheet is reported and the build still finishes', async () => {
  const { code, stderr, destination } = await build('notheme', { css: path.join(fixtures, 'nope.css') })

  assert.equal(code, 0, stderr)
  assert.match(stderr, /Stylesheet could not be found at .*nope\.css/)
  assert.doesNotMatch(await read(destination, 'index.html'), /theme\.css/)
})

test('publish -- every variable in the README is in the stylesheet', async () => {
  const readme = await fs.readFile(path.join(root, 'README.md'), 'utf8')
  const styles = await fs.readFile(path.join(root, 'static/css/main.css'), 'utf8')
  const names = [...readme.matchAll(/^\| `(--[\w-]+)` /gm)].map(([, name]) => name)

  assert.ok(names.length > 10)
  names.forEach(name => assert.ok(styles.includes(`  ${name}: `), name))
})

test('publish -- classes keep their text, types, and a place for every method', async () => {
  const { code, stderr, destination } = await build('classes', {}, {}, path.join(fixtures, 'links', 'classes.js'))
  const html = await read(destination, 'documentation.html')
  const entry = id => html.split('<div class="wrapper" id="').find(part => part.startsWith(`${id}"`))

  assert.equal(code, 0, stderr)
  assert.match(entry('Mover'), /Something that can move around/)
  assert.match(entry('Car'), /Moves on wheels.*Makes a car.*Extends:.*<code><a href="documentation\.html#Mover">Mover<\/a><\/code>/s)
  assert.match(entry('wheels'), /Type:.*<span class="params__type">Number<\/span> \| <span class="params__type">String<\/span>/s)
  assert.match(entry('stops'), /\{Generator\}.*Yields<\/h3>.*The name of a stop/s)
  assert.match(entry('move'), /<span class="title__owner">Mover#<\/span>move.*Moves it/s)
  assert.match(entry('Car#move'), /<span class="title__owner">Car#<\/span>move.*href="Car_move\.html".*Drives it/s)
  assert.match(html, /data-name="Car#move"><a class="nav__link" href="documentation\.html#Car%23move">Car#move</)
  assert.match(await read(destination, 'move.html'), /<h1 class="source__header">Mover#move<\/h1>/)
  assert.match(await read(destination, 'Car_move.html'), /<h1 class="source__header">Car#move<\/h1>/)
})
