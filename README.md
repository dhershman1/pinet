<p align=center>
  <a href="./LICENSE">
    <img
      alt="license:mit"
      src="https://img.shields.io/badge/license-mit-green.svg?style=flat-square&color=%23bef9c6"
    />
  </a>
  <a href="https://www.npmjs.com/package/pinet">
    <img alt="Npm Version" src="https://img.shields.io/npm/v/pinet.svg?style=flat-square&color=%23bef9c6">
  </a>
  <a href="https://github.com/dhershman1/pinet/actions/workflows/pinet.yml">
    <img alt="Build Status" src="https://img.shields.io/github/actions/workflow/status/dhershman1/pinet/pinet.yml?style=flat-square&logo=github">
  </a>
</p>

# Pinet

Yet another documentation template for [jsdoc](https://jsdoc.app/), built on a small functional html engine you can use too

## Features

- **Accessible out of the box:** made to work with a keyboard and screen readers, and good color contrast between light and dark modes. (Checked with [axe](https://github.com/dequelabs/axe-core) against WCAG 2.2 AA)
- **Made for phones too:** we make the nav into a menu and have the tables stack to prevent sideways scrolling
- **Easy to search:** everything is on one page, with a nav you can filter by name or category, and sections you can collapse
- **Light and dark mode:** loads in using system settings, but also has a button if someone wants a change
- **Color it your way:** change a few variables, or bring a whole stylesheet
- **More than functions:** the README is your homepage, while things like the changelog and guides all get their own pages
- **Source code:** optional pages with the source of every function
- **Nothing to load:** code is highlighted while your docs build, and no scripts, styles, or fonts come from a CDN
- **Made for functional libraries:** extra tags like `@category` and `@sig`

## See It In Action

- [Kyanite](https://kyanite.dusty.codes/)
- [Phone-Fns](https://phone-fns.dusty.codes/)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/dhershman1/pinet/master/assets/screenshot-dark.png">
  <img alt="The documentation of groupBy from Kyanite, with a searchable nav, its parameters, and a highlighted example" src="https://raw.githubusercontent.com/dhershman1/pinet/master/assets/screenshot-light.png">
</picture>

## Install

Pinet requires Node.js 22.12 or newer and jsdoc 4

```sh
npm i -D jsdoc pinet
```

## Usage

Create a `jsdoc.json` config that uses Pinet as its template:

```json
{
  "source": {
    "include": ["src/", "package.json", "README.md"]
  },
  "plugins": [
    "plugins/markdown",
    "node_modules/pinet/tags.js"
  ],
  "opts": {
    "template": "node_modules/pinet",
    "destination": "./docs/",
    "recurse": true
  },
  "pinet": {
    "title": "My Library -- Documentation",
    "changelog": "./CHANGELOG.md"
  }
}
```

Then point the jsdoc cli at it, usually as a script in your `package.json`:

```json
"scripts": {
  "docs": "jsdoc -c jsdoc.json"
}
```

Including your `package.json` and `README.md` in `source.include` is highly recommended. Pinet uses the package name and version in the nav, and the README becomes your home page. Without a `package.json` the nav shows `Unknown v0.0.0`.

The `plugins/markdown` plugin is optional, with it your descriptions can use markdown. Lists, code blocks, and so on all render properly, and code blocks are highlighted. Code blocks without a language are highlighted as JavaScript, so give other ones a language like `sh` or `json`.

If the build fails jsdoc exits with a failure code, so a broken docs build will fail your scripts and CI.

Names in `{@link name}` and `@see name` link to their entry in the docs, urls work too.

## Options

All of these go in the `pinet` section of your jsdoc config, and all of them are optional

| Option | Type | Description |
| --- | --- | --- |
| `title` | `String` | The title of your documentation pages, defaults to `Documentation` |
| `genSources` | `Boolean` | Generate a source code page for each function and link to it |
| `changelog` | `String` | Path to a markdown changelog, it gets its own page and a link in the nav |
| `guides` | `String` | Path to a folder of markdown guides, see [Guides](#guides) |
| `favicon` | `String` | Path to an icon for the browser tab, like an `.svg`, `.png`, or `.ico` file. It's copied into the `static` folder of your docs |
| `css` | `String` | Path to your own stylesheet, see [Custom Styles](#custom-styles) |
| `links` | `Array` | Extra links for the nav, each one is an object with a `name` and a `link` |
| `lang` | `String` | The `lang` attribute of the `html` tag, defaults to `en` |
| `customTags` | `Array` | Names of custom tags to show for each function, see [Custom Tags](#custom-tags) |
| `meta` | `Array` | Meta tags to add to each page, each object is turned into a `meta` element with its properties as attributes. A `charset` (UTF-8) and a `viewport` that fits phones are added when you don't set your own |

Pinet also follows jsdoc's own `verbose` option (`opts.verbose`), which logs each step of the build. Handy for finding where a build goes wrong.

A full example:

```json
{
  "pinet": {
    "title": "Kyanite -- Documentation",
    "genSources": true,
    "changelog": "./CHANGELOG.md",
    "favicon": "./assets/favicon.svg",
    "lang": "en",
    "links": [
      {
        "name": "Github",
        "link": "https://github.com/dhershman1/kyanite"
      }
    ],
    "customTags": [
      "category",
      "signature"
    ],
    "meta": [
      {
        "charset": "UTF-8"
      },
      {
        "name": "viewport",
        "content": "width=device-width, initial-scale=1.0"
      }
    ]
  }
}
```

## Guides

Point `guides` at a folder of markdown files, and each one becomes its own page with a link in the nav:

```json
{
  "pinet": {
    "guides": "./guides"
  }
}
```

- The first heading is the title of the guide
- Guides are ordered by file name. A number in front, like `01-getting-started.md`, is left out of the page name: `getting-started.html`
- Guides can link to each other by file name, like `[routes](02-routes.md#params)`, so the links work on Github as well
- Quotes that start with `[!NOTE]`, `[!TIP]`, `[!IMPORTANT]`, `[!WARNING]`, or `[!CAUTION]` render just like on github, works across the other markdown files too
- The build fails when a guide has the same page name as another page, like the source page of a function

## Custom Styles

Point `css` at a stylesheet of your own its added in last so your styles win over Pinets:

```json
{
  "pinet": {
    "css": "./docs-theme.css"
  }
}
```

Most of the time changing a few variables is all you need. `light-dark` takes a color for light mode and one for dark mode:

```css
:root {
  --brand: hsl(265, 35%, 40%);
  --link: light-dark(hsl(265, 60%, 35%), hsl(265, 80%, 82%));
}
```

| Variable | Used for |
| --- | --- |
| `--brand` | The background at the top of the nav |
| `--brand-hover` | The theme button when you point at it |
| `--brand-text` | The name of your project, and the link of the page you're on |
| `--brand-link` | The other links at the top of the nav |
| `--page` | The background of the page |
| `--surface` | The background of the nav and every entry |
| `--header` | The background of categories and table headers |
| `--field` | The background of the search and tables |
| `--border` | Borders |
| `--text` | Text |
| `--heading` | Titles |
| `--muted` | Less important text, like the version and the counts |
| `--accent` | Types, and the parameters in a title |
| `--link` | Links |
| `--tag` | The text of categories and signatures |
| `--tag-background` | The background of categories and signatures |
| `--sans` | The font for text |
| `--mono` | The font for code |

These variables only change in a major version, which makes them safe to use until a major release happens. Class names however maybe change frequently so use them at your own risk.

Only the stylesheet itself is copied, so files it points to (like a font) need a full url.

The colors of Pinet all have enough contrast to read easily, check yours with something like the [WebAIM contrast checker](https://webaim.org/resources/contrastchecker/).

## Custom Tags

Pinet comes with a few extra tags. Add its `tags.js` to your jsdoc plugins to use them:

```json
"plugins": [
  "node_modules/pinet/tags.js"
]
```

| Tag | Description |
| --- | --- |
| `@category` | A category for the function, shown next to its title and as a section in the nav, and searchable |
| `@signature` or `@sig` | A type signature like `a -> b -> c`, shown below the title, each line becomes its own entry |
| `@recipe` | A short recipe or usage note, each line becomes its own entry |

```js
/**
 * Adds two numbers together
 * @category Math
 * @sig Number -> Number -> Number
 * @param {Number} a The first number
 * @param {Number} b The second number
 * @return {Number} The sum of both numbers
 */
```

To show a tag for each function, add its name to the `customTags` option (use `signature` for both `@signature` and `@sig`). The nav always uses `@category`.

Any other tag jsdoc puts on a doclet can go in `customTags` too, its value is shown as plain text.

Feel free to open an issue to request other custom tags you may want to see!

## Templating Engine

The engine behind Pinet can be used on its own to build html with plain functions. Every element builder is curried and takes an attributes object and a list of children.

```js
const { compile, div, p, escape, text } = require('pinet')
// or
import { compile, div, p, escape, text } from 'pinet'

compile('span', { data: 'testing' }, [
  p({}, [text('Hello!')])
]) // => '<span data="testing"><p>Hello!</p></span>'

// Builders are curried, so you can make your own
const card = div({ class: 'card' })

card([p({}, [escape('Tom & Jerry')])]) // => '<div class="card"><p>Tom &amp; Jerry</p></div>'
```

- `compile(tag, attributes, children)` builds any element
- Builders for common elements: `a`, `aside`, `code`, `dd`, `div`, `dl`, `dt`, `footer`, `h1` - `h6`, `header`, `label`, `li`, `main`, `p`, `pre`, `section`, `span`, `table`, `tbody`, `td`, `th`, `thead`, `tr`, `ul`
- Self closing builders that only take attributes: `img`, `input`, `link`, `meta`
- `escape(value)` turns a value into safe html text, use it for anything that is plain text
- `text(html)` passes html through as is, use it for html you trust
- Attribute values are always escaped

## Upgrading From v1

v2 is a major release, see the [changelog](./CHANGELOG.md) for everything that changed. The things most likely to affect you:

- Node.js 22.12 or newer is required, and `jsdoc` needs to be installed alongside Pinet
- Plain text values are escaped, so raw html in things like param names or `@since` values shows up as text. Descriptions are still html
- Some parameter table class names changed, if you style them yourself check the changelog
- Highlight.js is no longer loaded in the browser, all highlighting happens at build time
