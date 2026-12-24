// Translate only authored text on secondary pages, once, before the reader opens.
// Saved entries and content written by visitors stay in their original language.
import common from './pages-en.js'

export async function applyEnglish() {
  const path = location.pathname
  const extra = path.startsWith('/gizlilik/') ? await import('./privacy-en.js')
    : path.startsWith('/oku/') ? await import('./stories-en.js')
    : path.startsWith('/gece/') ? await import('./archive-en.js') : null
  const words = {...common, ...extra?.default}
  const translate = text => {
    const key = text.trim()
    return Object.hasOwn(words, key) ? text.replace(key, () => words[key]) : text
  }
  document.title = translate(document.title)
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT)
  while (walker.nextNode()) {
    const node = walker.currentNode
    if (node.parentElement.closest('script,style,svg,textarea,.notebook-list,.shelf section div p')) continue
    const value = translate(node.data)
    if (node.data !== value) node.data = value
  }
  for (const attr of ['aria-label','placeholder','alt','title','data-save-quote','data-title','data-default-quote']) {
    for (const el of document.querySelectorAll('['+attr+']')) {
      const value = el.getAttribute(attr)
      const next = translate(value)
      if (value !== next) el.setAttribute(attr,next)
    }
  }
  const article = document.querySelector('[data-reading-room]')
  if (article) {
    article.dataset.title = article.querySelector('h1').textContent
    article.dataset.defaultQuote = article.querySelector('#quote-card-text')?.textContent.replace(/^“|”$/g,'') || ''
  }
}
