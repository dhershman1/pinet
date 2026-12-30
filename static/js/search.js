const search = document.getElementById('pinetFilter')
const sidebar = document.querySelector('.side-nav')
const trigger = document.getElementById('nav-trigger')
const sections = Array.from(document.querySelectorAll('.nav__section'))
const empty = document.querySelector('.nav__empty')
const pageLinks = Array.from(document.querySelectorAll('.pagenav__link'))
const items = Array.from(document.querySelectorAll('.nav__item')).map(el => ({
  el,
  link: el.querySelector('.nav__link'),
  section: el.closest('.nav__section'),
  title: el.getAttribute('data-name'),
  name: el.getAttribute('data-name').toLowerCase(),
  category: el.getAttribute('data-cat').toLowerCase()
}))

/* global location, sessionStorage */

// The place of the fuzzy match in the list of the rank function
const fuzzyScore = 4

// The titles of the sections that were closed, remembered until the browser tab is closed
const closed = new Set(JSON.parse(sessionStorage.getItem('pinet-closed') ?? '[]'))

function getTitle (section) {
  return section.querySelector('.nav__title')?.textContent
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
    section.classList.toggle('hidden', !section.querySelector('.nav__item:not(.hidden)'))
    section.open = value !== '' || !closed.has(getTitle(section))
  })
  empty.classList.toggle('hidden', sections.some(section => !section.classList.contains('hidden')))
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

    const box = current.link.getBoundingClientRect()
    const top = search.getBoundingClientRect().bottom

    if (box.top < top || box.bottom > sidebar.clientHeight) {
      sidebar.scrollTop += box.top - sidebar.clientHeight / 2
    }
  }
}

search.addEventListener('input', filterItems)

search.addEventListener('keydown', ({ key }) => {
  const value = search.value.trim().toLowerCase()
  const best = key === 'Enter' && value && findBest(value)

  if (best) {
    best.link.click()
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

  sessionStorage.setItem('pinet-closed', JSON.stringify([...closed]))
}))

// On small screens the nav covers the page, so close it once something is picked
sidebar.addEventListener('click', ({ target }) => {
  if (target.closest('a')) {
    trigger.checked = false
  }
})

window.addEventListener('hashchange', markCurrent)

// Browsers can keep what was typed when going back to a page
filterItems()
markCurrent()
