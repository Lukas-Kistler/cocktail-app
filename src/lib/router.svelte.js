// Einfaches Hash-Routing (funktioniert auf GitHub Pages ohne Server-Konfiguration)
function parse() {
  const h = location.hash.slice(1) || '/'
  const [path, qs] = h.split('?')
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(qs ?? '') }
}

export const route = $state(parse())

window.addEventListener('hashchange', () => {
  Object.assign(route, parse())
  window.scrollTo(0, 0)
})

export function go(path) {
  location.hash = path
}

export function back(fallback = '/') {
  if (history.length > 1) history.back()
  else go(fallback)
}

export function appUrl(hash) {
  return location.origin + location.pathname + '#' + hash
}
