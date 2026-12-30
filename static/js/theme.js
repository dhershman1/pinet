/* global localStorage, matchMedia */

// This runs before the page is drawn, so it never flashes in the wrong colors
(function () {
  const root = document.documentElement
  const key = 'pinet-theme'

  // Browsers can block storage, the toggle then only works until the next page
  function read () {
    try {
      return localStorage.getItem(key)
    } catch {
      return null
    }
  }

  function write (theme) {
    try {
      if (theme) {
        localStorage.setItem(key, theme)
      } else {
        localStorage.removeItem(key)
      }
    } catch {}
  }

  function apply (theme) {
    if (theme === 'light' || theme === 'dark') {
      root.dataset.theme = theme
    } else {
      delete root.dataset.theme
    }
  }

  // Lets the styles know that the menu button works
  root.classList.add('js')
  apply(read())

  document.addEventListener('DOMContentLoaded', () => {
    const button = document.querySelector('.theme-toggle')
    const system = matchMedia('(prefers-color-scheme: dark)')

    function getSystem () {
      return system.matches ? 'dark' : 'light'
    }

    function getOther () {
      return (root.dataset.theme ?? getSystem()) === 'dark' ? 'light' : 'dark'
    }

    function label () {
      button.textContent = getOther() === 'dark' ? 'Dark mode' : 'Light mode'
    }

    button.addEventListener('click', () => {
      const theme = getOther()
      // Picking what the system uses means following it again
      const choice = theme === getSystem() ? null : theme

      apply(choice)
      write(choice)
      label()
    })
    system.addEventListener('change', label)

    label()
    button.hidden = false
  })
})()
