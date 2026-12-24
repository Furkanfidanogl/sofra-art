;(() => {
  const script = document.currentScript
  const template = script.previousElementSibling
  const picture = template.content.querySelector('picture')
  const theme = document.documentElement.dataset.light
  if (theme === 'dusk' || theme === 'midnight') {
    for (const el of picture.querySelectorAll('source,img')) {
      const attr = el.tagName === 'IMG' ? 'src' : 'srcset'
      el.setAttribute(attr, el.getAttribute(attr).replace('/hero', '/hero-' + theme))
    }
    picture.dataset.imageTheme = theme
  }
  template.replaceWith(template.content)
  const styles = [...document.querySelectorAll('link[data-full-style]')]
  // Apply the full cascade together, including sheets already in the cache.
  // Keep the inline fallback if either request fails.
  function applyStyles() {
    if (!styles.every(link => link.sheet)) return
    for (const link of styles) link.media = 'all'
    document.querySelectorAll('style[data-light-css],style[data-home-css]').forEach(el => el.remove())
  }
  if (styles.length) {
    for (const link of styles) {
      if (!link.sheet) link.addEventListener('load', applyStyles, { once: true })
    }
    applyStyles()
  }
  script.remove()
})()
