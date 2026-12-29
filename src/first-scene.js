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
  const door = template.content.querySelector('[data-midnight]')
  door.hidden = new Date().getHours() >= 4
  script.closest('section').after(door)
  template.replaceWith(template.content)
  const styles = [...document.querySelectorAll('link[data-full-style]')]
  // Keep the inline fallback until both sheets are ready.
  function applyStyles() {
    if (document.readyState === 'loading' || !styles.every(link => link.sheet)) return
    for (const link of styles) link.media = 'all'
    document.querySelectorAll(
      'style[data-light-css],style[data-home-css],style[data-sections-css]'
    ).forEach(el => el.remove())
  }
  if (styles.length) {
    for (const link of styles) {
      if (!link.sheet) link.addEventListener('load', applyStyles, { once: true })
    }
    if (document.readyState === 'loading') {
      document.addEventListener('readystatechange', applyStyles, { once: true })
    } else applyStyles()
  }
  script.remove()
})()
