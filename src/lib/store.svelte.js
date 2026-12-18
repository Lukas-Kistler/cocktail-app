// Alles, was pro Gerät gespeichert wird (localStorage). Kein Konto, kein Server.
const KEY = 'cocktail-app-v1'

const defaults = () => ({
  profiles: [{ id: 'p1', name: 'Zuhause', items: [] }],
  active: 'p1',
  favs: [],
  recent: [], // [{ id, t }]
  ratings: {}, // id -> 1..5 (eigene Bewertung, wird mit allen geteilt)
  comments: {}, // id -> Kommentar (für alle sichtbar)
  notes: {}, // id -> private Notiz (nur auf diesem Gerät)
  reviewName: '', // Vorname für Kommentare
  pendingReviews: [], // noch nicht gesendete Bewertungen
  filters: { alkfrei: false, maxSchw: 3, ohne: [], nurMixbar: false },
  party: { title: '', ids: [] },
  own: [], // eigene Kreationen, gleiches Format wie die festen Rezepte
  theme: 'dark', // dark (Standard) | light | system
  imagesOffline: false
})

function load() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY))
    if (!raw) return defaults()
    const d = defaults()
    return { ...d, ...raw, filters: { ...d.filters, ...raw.filters }, party: { ...d.party, ...raw.party } }
  } catch {
    return defaults()
  }
}

export const db = $state(load())

$effect.root(() => {
  $effect(() => {
    localStorage.setItem(KEY, JSON.stringify(db))
  })
})

export function activeProfile() {
  return db.profiles.find((p) => p.id === db.active) ?? db.profiles[0]
}

export function newId(prefix) {
  return prefix + Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
}

export function toggleFav(id) {
  const i = db.favs.indexOf(id)
  if (i >= 0) db.favs.splice(i, 1)
  else db.favs.unshift(id)
}

export function markMixed(id) {
  db.recent = [{ id, t: Date.now() }, ...db.recent.filter((r) => r.id !== id)].slice(0, 20)
}

export function exportAll() {
  return JSON.stringify(db)
}

export function importAll(json) {
  const data = JSON.parse(json)
  if (!data || !Array.isArray(data.profiles)) throw new Error('Ungültige Datei')
  const d = defaults()
  for (const k of Object.keys(d)) db[k] = data[k] ?? d[k]
}
