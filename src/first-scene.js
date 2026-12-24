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
  script.remove()
})()
