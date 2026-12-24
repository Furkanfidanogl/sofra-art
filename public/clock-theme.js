;(() => {
  const root = document.documentElement
  function apply() {
    let choice
    try {
      choice = localStorage.getItem('sofra-light')
    } catch {}
    const hour = new Date().getHours()
    const theme = ['day', 'dusk', 'midnight'].includes(choice)
      ? choice
      : hour < 6
        ? 'midnight'
        : hour < 19
          ? 'day'
          : 'dusk'
    const greeting = hour >= 6 && hour < 12 ? 'morning' : 'welcome'
    if (root.dataset.greeting !== greeting) root.dataset.greeting = greeting
    if (root.dataset.light === theme) return
    root.dataset.light = theme
    root.style.backgroundColor = {
      day: '#FFF7EA',
      dusk: '#24305C',
      midnight: '#1A2244',
    }[theme]
    document
      .querySelector('meta[name=theme-color]')
      ?.setAttribute('content', root.style.backgroundColor)
    document.dispatchEvent(new Event('lightchange'))
  }
  apply()
  // Only preload the scene that matches the visitor's light setting.
  const preloads = document.querySelector('#scene-preloads')
  if (preloads) {
    const theme = root.dataset.light
    for (const link of preloads.content.querySelectorAll('link')) {
      if (theme !== 'day') link.href = link.href.replace('/hero', '/hero-' + theme)
    }
    preloads.replaceWith(preloads.content)
  }
  setInterval(apply, 5000)
  document.addEventListener('visibilitychange', apply)
  document.addEventListener('lightchoice', apply)
})()
