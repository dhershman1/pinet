const search = document.getElementById('pinetFilter')
const sidebar = document.querySelector('.side-nav')
const menuButton = document.querySelector('.menu-button')
const covered = document.querySelectorAll('main, footer')
const sections = Array.from(document.querySelectorAll('.nav__section'))
const list = document.querySelector('.nav__list')
const tools = document.querySelector('.nav__tools')
const toolButtons = Array.from(document.querySelectorAll('.nav__tool'))
const status = document.querySelector('.nav__empty')
const pageLinks = Array.from(document.querySelectorAll('.pagenav__link'))
const items = Array.from(document.querySelectorAll('.nav__item')).map(el => ({
  el,
  link: el.querySelector('.nav__link'),
  section: el.closest('.nav__section'),
  title: el.getAttribute('data-name'),
  name: el.getAttribute('data-name').toLowerCase(),
  category: el.getAttribute('data-cat').toLowerCase()
}))

/* global getComputedStyle, location, sessionStorage */

// The place of the fuzzy match in the list of the rank function
const fuzzyScore = 4

// Browsers can block storage, everything is open then
function readClosed () {
  try {
    return JSON.parse(sessionStorage.getItem('pinet-closed') ?? '[]')
  } catch {
    return []
  }
}

// The titles of the sections that were closed, remembered until the browser tab is closed
const closed = new Set(readClosed())

function saveClosed () {
  try {
    sessionStorage.setItem('pinet-closed', JSON.stringify([...closed]))
  } catch {}
}

function getTitle (section) {
  return section.querySelector('.nav__name')?.textContent
}

// Pinet turns characters that are not safe in a file name into `_` for its source pages
function isSourcePage (name, page) {
  return page.endsWith(`/${name.replace(/[^\w.-]/g, '_')}.html`)
}

// Checks if every letter is in the text in the same order, so `wthbd` finds `withBody`
function isFuzzyMatch (letters, text) {
  let from = 0

  return Array.from(letters).every(letter => {
    const index = text.indexOf(letter, from)

    from = index + 1

    return index !== -1
  })
}

// How well an item matches, lower is better and -1 is not at all
function rank (value, { name, category }) {
  return [
    name === value,
    name.startsWith(value),
    name.includes(value),
    category.startsWith(value),
    isFuzzyMatch(value, name)
  ].indexOf(true)
}

function findBest (value) {
  return items
    .map(item => ({ item, score: rank(value, item) }))
    .filter(({ score }) => score !== -1)
    .sort((a, b) => a.score - b.score)[0]?.item
}

function filterItems () {
  const value = search.value.trim().toLowerCase()
  const scores = items.map(item => rank(value, item))
  // Fuzzy matches can look random, so those are only there when nothing else matches
  const limit = scores.some(score => score !== -1 && score < fuzzyScore) ? fuzzyScore : fuzzyScore + 1

  items.forEach(({ el }, index) => el.classList.toggle('hidden', scores[index] === -1 || scores[index] >= limit))
  sections.forEach(section => {
    const found = section.querySelectorAll('.nav__item:not(.hidden)').length
    const counter = section.querySelector('.nav__count')

    section.classList.toggle('hidden', found === 0)
    section.open = value !== '' || !closed.has(getTitle(section))

    if (counter) {
      counter.textContent = found
    }
  })
  // Everything that was found is open during a search
  toolButtons.forEach(button => { button.disabled = value !== '' })

  const count = items.filter(({ el }) => !el.classList.contains('hidden')).length

  status.textContent = value && (count ? `${count} found` : 'Nothing found')
}

// Marks the page or function that is open, and makes sure it is in view
function markCurrent () {
  const here = new URL(location.href)

  if (here.pathname.endsWith('/')) {
    here.pathname += 'index.html'
  }

  const page = here.href.replace(/#.*/, '')
  const links = [...pageLinks, ...items.map(({ link }) => link)]

  // Guides have anchors of their own, those are still the same guide
  const isCurrent = ({ href }) => href === here.href || href === page

  links.forEach(link => isCurrent(link)
    ? link.setAttribute('aria-current', 'page')
    : link.removeAttribute('aria-current'))

  const current = items.find(({ link }) => isCurrent(link)) ?? items.find(({ title }) => isSourcePage(title, page))

  if (current) {
    current.link.setAttribute('aria-current', 'page')
    current.section.open = true

    // The whole menu scrolls on very short screens, the title of a section covers the top of the list on others
    const scroller = getComputedStyle(list).overflowY === 'auto' ? list : sidebar
    const box = current.link.getBoundingClientRect()
    const view = scroller.getBoundingClientRect()
    const overlap = current.section.querySelector('.nav__title')?.offsetHeight ?? 0

    if (box.top < view.top + overlap || box.bottom > view.bottom) {
      scroller.scrollTop += box.top - view.top - view.height / 2
    }
  }
}

// Moves the keyboard along to a function on this page, or it would stay behind in the search
function focusTarget ({ hash, pathname }) {
  const target = pathname === location.pathname && hash && document.getElementById(decodeURIComponent(hash.slice(1)))

  if (target) {
    target.tabIndex = -1
    target.focus({ preventScroll: true })
  }
}

function toggleMenu (isOpen) {
  document.body.classList.toggle('menu-open', isOpen)
  menuButton.setAttribute('aria-expanded', isOpen)
  // Keeps the keyboard and screen readers out of the page while the menu covers it
  covered.forEach(el => { el.inert = isOpen })
}

// Things that scroll need to be reachable, or they can not be scrolled with the keyboard
function markScrollable () {
  document.querySelectorAll('pre code, .params, .returns, .properties, .throws, .table-scroll').forEach(el => {
    if (el.scrollWidth > el.clientWidth) {
      el.tabIndex = 0
      el.setAttribute('role', 'group')
      el.setAttribute('aria-label', el.matches('code') ? 'Code' : 'Table')
    } else {
      ['tabindex', 'role', 'aria-label'].forEach(name => el.removeAttribute(name))
    }
  })
}

search.addEventListener('input', filterItems)

search.addEventListener('keydown', ({ key }) => {
  const value = search.value.trim().toLowerCase()
  const best = key === 'Enter' && value && findBest(value)

  if (best) {
    best.link.click()
    focusTarget(best.link)
  }
})

sections.forEach(section => section.querySelector('.nav__title')?.addEventListener('click', () => {
  const title = getTitle(section)

  // This runs right before the browser opens or closes it
  if (section.open) {
    closed.add(title)
  } else {
    closed.delete(title)
  }

  saveClosed()
}))

toolButtons.forEach(button => button.addEventListener('click', () => {
  const isOpen = button.dataset.open === 'true'

  sections.filter(getTitle).forEach(section => {
    section.open = isOpen
    closed[isOpen ? 'delete' : 'add'](getTitle(section))
  })
  list.scrollTop = 0
  saveClosed()
}))

menuButton.addEventListener('click', () => toggleMenu(true))
document.querySelector('.overlay').addEventListener('click', () => toggleMenu(false))

document.addEventListener('keydown', ({ key }) => {
  if (key === 'Escape' && document.body.classList.contains('menu-open')) {
    toggleMenu(false)
    menuButton.focus()
  }
})

// The menu covers the page, so close it once something is picked
sidebar.addEventListener('click', ({ target }) => {
  if (target.closest('a')) {
    toggleMenu(false)
  }
})

window.addEventListener('hashchange', markCurrent)
window.addEventListener('resize', () => {
  toggleMenu(false)
  markScrollable()
})

if (tools) {
  tools.hidden = false
}

// Browsers can keep what was typed when going back to a page
filterItems()
markCurrent()
markScrollable()
