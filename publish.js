const path = require('node:path')
const fs = require('node:fs/promises')

const marked = require('marked')
const helper = require('jsdoc/util/templateHelper')
const logger = require('jsdoc/util/logger')

const engine = require('./engine')
const layout = require('./tmpl/layout')
const container = require('./tmpl/container')
const source = require('./tmpl/source')
const log = require('./_internals/_log')
const _sourceFile = require('./_internals/_sourceFile')
const { buildUrls } = require('./_internals/_links')
const { checkPages, readGuides } = require('./_internals/_guides')

/* global env */

/**
 *
 * @param {Object} taffyData Template Data provided by jsdocs
 * @param {Object} opts Options Object provided by jsdocs
 * @returns {Promise} Resolves once every file is written, jsdoc waits on this before exiting
 */
function publish (taffyData, opts) {
  const start = performance.now()
  // A simple destination function
  const dest = file => path.join(opts.destination, file)
  const _log = log(opts.verbose)
  // Prune Template data using jsdoc helper
  const data = helper.prune(taffyData)
  // Build up pinet options
  const pinet = { ...env.conf.pinet }
  const children = []
  const navList = []
  const sources = []
  // Ready the layout renderer, every page has its own title so tabs and screen readers can tell them apart
  const render = name => layout({
    ...pinet,
    title: [name, pinet.title].filter(Boolean).join(' | ')
  })
  let pkg = null
  let guides = []

  /**
   * Copies a file from the options into the static folder of the docs
   * If the file can't be found let the user know and continue without it
   * @param {String} option The option with the path to the file
   * @param {String} label What to call the file in messages
   * @param {String} name The name of the file in the static folder
   * @returns {Promise} Resolves once the file is copied
   */
  function copyOwn (option, label, name) {
    const file = pinet[option]

    if (!file) {
      _log(`No ${label} Found Skipping...`)
      return Promise.resolve()
    }

    _log(`Copying ${label}...`)
    return fs.mkdir(dest('static'), { recursive: true })
      .then(() => fs.copyFile(file, dest(path.join('static', name))))
      .catch(err => {
        if (err.code === 'ENOENT') {
          console.error(`${label} could not be found at ${file}. Continuing without...`)
          pinet[option] = undefined
          return
        }

        throw err
      })
  }

  _log('Starting Write...')
  _log('Destination:', opts.destination)
  // Generate the destination folder
  return fs.mkdir(opts.destination, { recursive: true })
    // Loop through documentation data
    .then(() => {
      // Links can point to something further down, so every name has to be known up front
      const urls = buildUrls(data().get().filter(({ kind }) => kind !== 'package'))

      data().each(doclet => {
        // If not package.json then build out the child element and add it to the nav list
        if (doclet.kind !== 'package') {
          _log('Processing:', doclet.name)
          navList.push({ name: doclet.name, cat: doclet.category })
          children.push(container({ ...pinet, urls }, doclet))
          // If we are generating source files make sure we do that too
          if (pinet.genSources) {
            _log('Generating Source:', doclet.name)
            sources.push(source(doclet))
          }
        // Otherwise its the package json data so set that
        } else {
          _log('Found Package JSON...')
          pkg = doclet
        }
      })
    })
    // Copy over the users own files before any page is rendered, since every page links to them
    .then(() => copyOwn('favicon', 'Favicon', path.basename(pinet.favicon ?? '')))
    .then(() => copyOwn('css', 'Stylesheet', 'theme.css'))
    // If the user has a folder of guides then read those first, since every page has them in its nav
    // If the folder can't be found let the user know and continue without it
    .then(() => {
      if (pinet.guides) {
        _log('Reading Guides...')
        return readGuides(pinet.guides)
          .catch(err => {
            if (err.code === 'ENOENT') {
              console.error(`Guides could not be found at ${pinet.guides}. Continuing without...`)
              return []
            }

            throw err
          })
      }

      _log('No Guides Found Skipping...')
      return []
    })
    .then(found => {
      guides = checkPages(found, [
        'index.html',
        'documentation.html',
        'changelog.html',
        ...(pinet.genSources ? navList.map(({ name }) => _sourceFile(name)) : [])
      ])

      // Start writing the rendered out documentation html into an html file
      _log('Writing Main Documentation HTML...')
      return fs.writeFile(dest('documentation.html'), render('Documentation')([
        engine.h1({ class: 'visually-hidden' }, ['Documentation']),
        ...children
      ], navList, {
        pkg,
        guides,
        changelog: pinet.changelog
      }))
    })
    // Run each source code function we generated and added to our array
    // This is an array of promises generated above to build source html
    .then(() => {
      _log('Running Source Code Generation...')

      return Promise.all(sources)
    })
    // Once we run through all of our promises then go ahead and start writing them all out
    // Onto rendered HTML files, skipping any source files that could not be read
    .then(sourceHtml => {
      _log('Writing Source Code HTML Files...')
      return Promise.all(sourceHtml.filter(Boolean).map(({ name, html }) =>
        fs.writeFile(dest(_sourceFile(name)), render(`${name} source`)([html], navList, {
          pkg,
          guides,
          changelog: pinet.changelog
        }))))
    })
    // Every guide gets its own page, with its title in the browser tab
    .then(() => {
      _log('Writing Guides HTML...')
      return Promise.all(guides.map(({ page, title, html }) =>
        fs.writeFile(dest(page), render(title)([], navList, {
          pkg,
          guides,
          changelog: pinet.changelog
        }, html))))
    })
    // Create the primary index html for the main home page and write it
    .then(() => {
      _log('Writing Index HTML...')
      return fs.writeFile(dest('index.html'), render()([], navList, {
        pkg,
        guides,
        changelog: pinet.changelog
      }, opts.readme))
    })
    // Copy over all the static files into our docs/static folder
    .then(() => {
      _log('Copying Static Files...')
      return fs.cp(path.join(__dirname, 'static'), dest('static'), { recursive: true })
    })
    // If the user provided a changelog location then go ahead and read the data
    // If the file can't be found let the user know and continue without it
    .then(() => {
      if (pinet.changelog) {
        _log('Reading Changelog...')
        return fs.readFile(pinet.changelog, 'UTF-8')
          .catch(err => {
            if (err.code === 'ENOENT') {
              console.error(`Changelog could not be found at ${pinet.changelog}. Continuing without...`)
              return false
            }

            throw err
          })
      }

      _log('No Changelog Found Skipping...')
      return false
    })
    // Take the changelog data and format it into html using the marked package
    // Then take that and write the changelog html file
    .then(data => {
      if (data) {
        _log('Writing Changelog HTML...')
        return fs.writeFile(dest('changelog.html'), render('Changelog')([], navList, {
          pkg,
          guides,
          changelog: pinet.changelog
        }, marked.parse(data)))
      }

      return false
    })
    // Everything was written, let verbose users know we're done
    .then(() => {
      _log('Write Finished')
    })
    // If something went wrong log it through jsdoc's logger, this tells jsdoc to exit with a failure code
    .catch(err => {
      logger.error('Pinet failed to write the documentation: %s', err.stack || err)
    })
    // Log the time it took, whether or not it worked
    .finally(() => {
      _log(`Time: ${(performance.now() - start).toFixed(3)}ms`)
    })
}

module.exports = {
  engine,
  publish
}
