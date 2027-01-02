# Changelog

## v2.4.0

### New

- A new design, everything is still in the same place but it's a lot easier to read
  - The description comes right after the title, instead of below a list of details
  - The category, version, and source are next to the title, and signatures are right below it
  - `@deprecated` is a warning above the parameters, so it's hard to miss
  - Entries use the space of wide screens, with the parameters and returns next to each other when they fit
  - Tables stack on phones, before the description ended up out of view
  - Dark mode is blue-grey like the rest, and everything uses the same font
- The links, theme button, and search stay in view while the list of functions scrolls
- Categories in the nav are easier to see, and show how many functions they have
  - The count follows your search
  - The one you're in stays at the top while you scroll
- Buttons to open or collapse every category at once
- Added a `css` option, give it the path to a stylesheet to change the colors, fonts, or anything else
  - The README has a list of variables you can change, those stay the same until the next major version
- Classes are supported a lot better
  - Methods show the class they belong to, and two classes can have a method with the same name
  - `@extends` and `@yields` are shown
- `@type` is shown for constants, properties, and typedefs
- `@default` values are shown
- Docs fit phones without any setup, a `viewport` is added when the `meta` option doesn't have one
- An example with a `<caption>` shows it above its own block of code

### Improved

- The kind is not shown for functions anymore, their title already has the parameters
- Titles leave out params that are a part of another one, `speak(opts, opts.sound)` is now `speak(opts)`

### Fixed

- The description above a class was missing, only the one above its constructor was shown
- Things with the same name shared a link and a source page, so only one of them could be reached
  - Links you already have keep working, only the ones after the first get a new one

### Accessibility

- Tables are still tables for screen readers when they are stacked on a phone
- Links in the nav never end up behind the title of their category when you use the keyboard
- Every button and link in the nav is large enough to hit easily

### Chore

- New screenshots in the README for the new design, and the features are above them now
- Some class names changed with the design, only something to check if you have your own styles
  - The kind, category, version, and source moved from `details` to `meta`, and signatures to `signature`
  - `dummy` is now `details__list`

## v2.3.0

### New

- Added a `favicon` option, give it the path to an icon and every page shows it in the browser tab
  - Nothing changes when the option is not used
- The footer shows which version of Pinet built the docs
- `{@link name}`, `{@linkcode name}`, and `{@linkplain name}` are real links now, they used to show up as raw text
  - Works in descriptions, tables, `@see`, and `@deprecated`
  - A `@see` with only a name or a url is a link as well
- `@throws` has its own table
- `@property` has its own table, so a `@typedef` shows what is in it
- Types in the returns and throws tables are highlighted, the same way names are in the parameters table

### Fixed

- Rows in the parameter and return tables are not too tall anymore when the markdown plugin of jsdoc is used
- Pages use UTF-8 when the `meta` option has no `charset`, before symbols like `→` could turn into garbage
- A `@see` with a markdown link shows the link instead of its html

### Chore

- New screenshots in the README, one for light mode and one for dark mode
- Bump [kyanite](https://github.com/dhershman1/kyanite) to v5.0.0
- Bump marked to v18.4.5, highlight.js to v11.13.0, and the dev dependencies
- The example docs are built from our own sample files instead of the source of kyanite

## v2.2.1

### Improved

- Only the common languages (JavaScript, TypeScript, JSON, bash, HTML/XML, and CSS) are loaded for highlighting up front, the rest load only if a code block uses one

### Fixed

- Code blocks without a language are highlighted as JavaScript, before the language was guessed and short examples were often guessed wrong

### Chore

- Add Node 26 to our CI runs

## v2.2.0

### New

- Quotes in markdown can be alerts like on Github, start one with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]`
  - Works in guides, the README, and the changelog

### Fixed

- Quotes in markdown look like a quote, before they were just indented text

## v2.1.0

### New

- Added a `guides` option, every markdown file in that folder becomes its own page with a link in the nav
  - Headings in guides have ids, and guides can link to each other by file name
  - Nothing changes when the option is not used
- Added a button to switch between light and dark mode
  - It follows the system until it is used, and the choice is remembered

### Accessibility

- Everything can be used with a keyboard: a link skips the nav, focus is always visible, and code or tables that scroll can be reached
- The menu on small screens is a real button, closes with escape, and its links can not be reached while it is closed
- Screen readers get a named nav, a main heading on the documentation and source pages, column headers for tables, the number of search results, and which function a "See Source" link is for
- Every page has its own title
- All text has enough contrast in light and dark mode, the header is a bit darker because of it
- Animations are off for people who ask their system for less motion

### Changed

- Functions in the nav are grouped under their category, instead of repeating it on every line
  - Categories can be closed, and stay that way while you browse
- The nav shows which page or function is open, and keeps it in view
- The search stays in view while scrolling, the closest match opens when pressing enter, and it says when nothing was found
  - Fuzzy matches only show up when nothing else matches
- The nav has a fixed width and more compact lines, so more of it fits on the screen
- Added `npm run docs:serve` to view the example docs while working on Pinet
- Light mode uses soft blue-grays instead of white, so it is easier on the eyes
- New colors for inline code, tags, links, borders, and code comments, so they are easier to read in dark mode
- The nav is a `nav` element instead of an `aside`, and the menu button is a `.menu-button` instead of a checkbox with `.navicon`
- Browsers need to support the css `light-dark()` function, which they all do since May 2024
- Custom styles for `.nav__name`, `.nav__type`, or `.tag` inside of the nav no longer do anything, those elements are gone

### Fixed

- Pressing enter in the search now also works on pages other than the documentation page
- Pressing enter in an empty search no longer jumps to the first function
- On small screens the menu closes after picking something, and its button is visible in dark mode
- Links at the top of the nav are no longer cut off on smaller screens
- Wide tables scroll by themselves on small screens, instead of the whole page
- Images are never wider than the page
- The footer is readable in light mode
- Tables in the README and changelog have the same borders and spacing as the rest

## v2.0.0

### Breaking Changes

- Pinet now requires Node.js 22.12 or newer (`marked` v18 is ESM only, and 22.12 is the first 22.x that can `require()` it without a flag)
- `jsdoc` is now a peer dependency (`^4.0.0`) instead of something Pinet quietly expected to be installed
  - Install it alongside Pinet: `npm i -D jsdoc pinet`
- The published package now only contains the files Pinet needs at runtime
  - Tests, configs, and other development files are no longer shipped
- Plain text values are now HTML escaped when rendered
  - This covers names, types, default values, page titles, the nav, and the details list (`since`, `see`, `category`, custom tags, etc.)
  - Descriptions are still rendered as HTML, so markdown and inline HTML in them keep working
  - The engine now escapes every attribute value, so `div({ title: 'a "b"' }, [])` renders `title="a &quot;b&quot;"`
- Parameter table markup changed so every row lines up with its headers
  - Every cell is always rendered (empty when a parameter has no value for that column)
  - Every cell has the `params__td` class plus a `params__td--<column>` modifier
  - The Default header class is now `params__th--defaultvalue` (was `params__th--default`) to match its cells
  - Nullable and repeatable parameters show `<nullable>`, `<non-null>`, or `<repeatable>` in the Attributes column instead of a bare `true`
  - The Optional column shows `Yes` instead of `true`
- Nav items now use a `data-name` attribute instead of the invalid `name` attribute
- A successful build is now quiet, like jsdoc itself
  - "Write Finished" and the build time are only logged with jsdoc's `verbose` option, along with the rest of Pinet's progress logs
  - "Write Finished" is only logged when the docs were written, a failed build logs its error (always) and the time it took (verbose)
- Generated docs no longer load highlight.js from a CDN, all code is highlighted while the docs are built
  - The README, changelog, and markdown descriptions now have their code blocks highlighted at build time like examples and source pages already were
  - If you were customizing the docs and relied on the global `hljs` object in the browser, it is no longer there

### New

- The engine exports an `escape` function for turning plain text into safe HTML: `escape('<b>') // => '&lt;b&gt;'`

### Changed

- Swapped `standard` and `snazzy` for `neostandard`, using ESLint's flat config
- Removed `npm-run-all`; tests now run through a single `npm test` command
- Added a GitHub Actions workflow that lints, runs the tests on Node.js 22 and 24, and builds the example docs
- All files now use LF line endings, enforced through `.gitattributes`
- Updated development dependencies, clearing every `npm audit` warning
- Simplified the details list into a lookup table instead of a chain of `when` checks
- Simplified the parameter tables into a single list of column definitions
- Removed the internal `_appendǃ` helper
- Removed the unused `classes`, `hasHome`, and `verbose` values Pinet added to its own options (`verbose` is still read from jsdoc's `opts`)
- Replaced `fs-extra` with Node's built in `node:fs/promises`, Pinet has one less dependency
- Updated `marked` to v18, `highlight.js` to v11.12.0, and `kyanite` to v3.2.0
- Highlighting is handled by one shared internal helper instead of being set up separately in each template
- Swapped `tape` and `tap-on` for Node's built in test runner (`node:test`)
  - The test suite now covers the engine, every template, the custom tags, the internal helpers, and full jsdoc builds through `publish`
  - Holy bananas look at all them new tests!
  - Added `npm run test:cov` for a coverage report using Node's built in coverage
- The page nav builds its links without mutating an array
- Rewrote the README for v2, covering setup, every option, the custom tags, the templating engine, and upgrading from v1

### Fixed

- `main` in `package.json` now points at `engine.js`, so `require('pinet')` and `import { compile } from 'pinet'` work instead of failing with `Cannot find module`
- Every engine export can now be imported by name from an ES module, `import { div, p } from 'pinet'` used to fail with `Named export 'p' not found`
- Parameter tables no longer drop the "Optional?" header when a later parameter isn't optional
- Parameter tables no longer drop default values of `0`, `false`, or `''`
- Types like `Array.<String>` no longer break the page HTML
- Descriptions that are already HTML (like output from jsdoc's markdown plugin) are no longer wrapped in an extra `<p>`, which produced invalid nested `<p>` and `<ul>` elements
- Doclets without a description no longer show `undefined`
- Source pages now highlight the whole file instead of one character at a time, so keywords like `import` and `function` are actually highlighted
- Multiple `@example` blocks on one function are now separated by a new line instead of running together
- `@see` with multiple values now lists each one instead of joining them with commas
- An empty `@deprecated` tag now shows `Yes` instead of `true`
- Custom tags that aren't built in (like `recipe`) now show their value instead of the tag name as loose text
- `@sig`, `@signature`, and `@recipe` no longer create empty lines for files with Windows (`\r\n`) line endings
- Function titles separate multiple return types with `|` instead of `,`, matching the parameter tables
- "See Source" links now open a new tab each time (`target="_blank"`) instead of reusing a tab named `__blank`
- Pressing enter in the search now jumps to camelCase functions (like `addIndex`), the jump used a lowercased id before
- A source file that can't be read now skips that one source page instead of stopping the rest of the docs from being written
- A missing changelog file now reports the path it looked for, and other missing files are no longer reported as a missing changelog
- Removed the deprecated `hljs.initHighlightingOnLoad()` call, which logged a deprecation warning in the browser and re-highlighted code that was already highlighted
- Docs for projects without a `package.json` in their jsdoc sources no longer crash with `Cannot read properties of undefined (reading 'charAt')`
  - jsdoc always adds a package entry, the page nav now falls back to `Unknown` and `v0.0.0` when it has no name or version
- Source pages for names that aren't safe as file names no longer fail the build
  - A name like `utils/math` (from `@module utils/math`) would try to write into a `utils` folder that doesn't exist, its page is now `utils_math.html`
  - Any character other than letters, numbers, `_`, `.`, and `-` becomes `_` in source page file names and their "See Source" links
- Errors while writing the docs now make jsdoc exit with a failure code instead of `0`
  - `publish` now returns its promise, so jsdoc waits for every file to finish writing before it exits

## v1.2.1

### New

- Added support for `deprecated` tags

## v1.2.0

### New

- Now supports Dark mode!
  - Will enter dark or light mode based on users preference
- Added support for verbose in the jsdoc opts
  - Though right now its more or less the steps the engine is processing, this may grow into something more later
- Clicking on `See Source` in the documentation now opens in a new tab

### Fixed

- Mobile nav menu no longer looks weird
  - The blue box now takes up the full area rather than having padding on the sides
- Some loops that were running way to many times
- Removed extra steps that weren't needed anymore

### Chore

- Dependency Updates
- Some documentation updates on certain functions

## v1.1.5

- Dependency updates

## v1.1.4

- Dependency updates for packages
- Fixed some changes made by those updates

## v1.1.3

- Patched dependencies

## v1.1.2

- Patched dependencies

## v1.1.1

- Improved the search functionality so it will use fuzzySearch to try and figure out partial words when you hit enter
- Patched all dependencies
- Added prefix to search bar to stop blocking filter searches for functions named "filter"

## v1.1.0

- Added in a functionality that when a user hits enter after typing in search it will auto jump to that function
  - No more having to type and then click!
  - Clear the search bar and hit enter to go back to the top

## v1.0.2

- Patched highlight.js to 10.4.1

## v1.0.1

- Removed the examples folder, as it was misleading and not used/maintained
  - This should also address dependabot issues
- Added some code comments to publish.js to document it out a little bit better
- Changed the timing verbage from `write done` to `Time`
- Updated the html documentation to use v10.4.0 of highlight js CDN

## v1.0.0

- Full release
- Some slight optimizations to the engine
- Fixed naming conflicts with params
- Made generating sources optional with `genSources` option
- Removed unused code

## v0.2.3

- Bump the nav icon up so it is easier to see

## v0.2.2

- Fixed issue on chrome where hamburger icon was showing up off screen

## v0.2.1

- Fixed mobile menu peaking out on certain devices

## v0.2.0

- Changed the placeholder text to be more descriptive
- Added the recipes tag to the tag util support (Tag isn't supported html wise yet)
- Added support for source code links

## v0.1.2

- Removed unused libraries that were being used as tests and were never removed from the package.json
- Added support for a users changelog markdown file
- Tweaked how the page navigation works and looks to fit links better

## v0.1.1

- Made home page easier to read
- Fixed code blocks for home page
- Fixed image sizing issues for home page
- Created changelog

## v0.1.0

- Initial Release
