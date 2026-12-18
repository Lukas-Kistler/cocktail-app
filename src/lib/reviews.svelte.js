// Bewertungen und Kommentare je Cocktail, für alle App-Nutzer sichtbar.
// Pro Gerät und Cocktail ein Eintrag: reviews/<cocktail>/entries/<gerät>.
// Eigene Bewertung und Kommentar liegen zusätzlich lokal (db.ratings / db.comments),
// damit sie offline sichtbar sind; nicht gesendete werden später nachgeholt.
import { collection, doc, getDocs, setDoc } from 'firebase/firestore/lite'
import { fs, DEVICE } from './firebase.js'
import { db } from './store.svelte.js'

// cocktailId -> { avg, n, comments: [{ name, stars, text, t, own }], state }
export const reviews = $state({})

export async function loadReviews(id) {
  if (!navigator.onLine) { reviews[id] = { ...reviews[id], state: 'offline' }; return }
  reviews[id] = { ...reviews[id], state: 'busy' }
  try {
    const snap = await getDocs(collection(fs(), 'reviews', id, 'entries'))
    let sum = 0
    let n = 0
    const comments = []
    snap.forEach((d) => {
      const r = d.data()
      if (r.stars > 0) { sum += r.stars; n++ }
      if (r.text) comments.push({ name: r.name || 'Anonym', stars: r.stars, text: r.text, t: r.t, own: d.id === DEVICE })
    })
    comments.sort((a, b) => b.t - a.t)
    reviews[id] = { avg: n ? sum / n : 0, n, comments, state: 'ok' }
  } catch (e) {
    console.error(e)
    reviews[id] = { ...reviews[id], state: 'error' }
  }
}

export async function saveReview(id) {
  const entry = {
    stars: db.ratings[id] ?? 0,
    text: (db.comments[id] ?? '').trim().slice(0, 500),
    name: (db.reviewName ?? '').trim().slice(0, 30),
    t: Date.now()
  }
  if (!db.pendingReviews.includes(id)) db.pendingReviews.push(id)
  if (!navigator.onLine) return false
  try {
    await setDoc(doc(fs(), 'reviews', id, 'entries', DEVICE), entry)
    db.pendingReviews = db.pendingReviews.filter((x) => x !== id)
    await loadReviews(id)
    return true
  } catch (e) {
    console.error(e)
    return false
  }
}

async function flush() {
  for (const id of [...db.pendingReviews]) await saveReview(id)
}
setTimeout(flush, 1500)
window.addEventListener('online', flush)
