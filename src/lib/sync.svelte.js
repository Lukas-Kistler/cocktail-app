// Abgleich einzelner Bestand-Profile über Firebase Firestore (kostenloser Spark-Plan).
// Ein Profil mit Sync-Code wird mit allen Geräten abgeglichen, die denselben Code nutzen.
// Abgeglichen werden nur Name und Zutaten des Profils. Die jüngste Änderung gewinnt.
import { tick } from 'svelte'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDoc, setDoc, collection, getDocs } from 'firebase/firestore/lite'
import { db, newId, activeProfile } from './store.svelte.js'
import { appUrl } from './router.svelte.js'

const firebaseConfig = {
  apiKey: 'AIzaSyDfBihakKY3g84YeU8YSfXWr6Td5aPHXXU',
  authDomain: 'cocktail-app-a9193.firebaseapp.com',
  projectId: 'cocktail-app-a9193',
  storageBucket: 'cocktail-app-a9193.firebasestorage.app',
  messagingSenderId: '805739394383',
  appId: '1:805739394383:web:4a1af90d6efbba3cef413a'
}
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

let firestore
const store = () => (firestore ??= getFirestore(initializeApp(firebaseConfig)))
const ref = (code) => doc(store(), 'sync', code)

// Jedes Gerät hat eine feste, zufällige Kennung für seine Bewertungen
const DEVICE = localStorage.getItem('cocktail-device') ?? newId('d')
localStorage.setItem('cocktail-device', DEVICE)

// Bewertungen aller Geräte eines gemeinsamen Bestands: code -> { cocktailId: { sum, n } }
export const groupRatings = $state({})

// Status je Sync-Code: { state: 'busy'|'ok'|'error'|'offline', last, error }
export const status = $state({})

const snap = {}
let applying = false
const running = new Set()
const again = new Set()
const timers = {}

const content = (p) => JSON.stringify({ n: p.name, i: p.items })

$effect.root(() => {
  $effect(() => {
    for (const p of db.profiles) {
      if (!p.sync) continue
      const s = content(p)
      if (snap[p.sync] === undefined) { snap[p.sync] = s; continue }
      if (s === snap[p.sync]) continue
      snap[p.sync] = s
      if (applying) continue
      p.t = Date.now()
      schedule(p.sync)
    }
  })
})

// Eigene Bewertungen an alle gemeinsamen Bestände senden (eine Datei pro Gerät)
let ratingSnap = JSON.stringify(db.ratings)
let ratingTimer
$effect.root(() => {
  $effect(() => {
    const s = JSON.stringify(db.ratings)
    if (s === ratingSnap) return
    ratingSnap = s
    clearTimeout(ratingTimer)
    ratingTimer = setTimeout(pushRatings, 1200)
  })
})

const ownRatings = () => Object.fromEntries(Object.entries($state.snapshot(db.ratings)).filter(([, v]) => v > 0))

async function pushRatings() {
  if (!navigator.onLine) return
  for (const p of db.profiles) {
    if (!p.sync) continue
    try {
      await setDoc(doc(store(), 'sync', p.sync, 'ratings', DEVICE), { r: ownRatings(), t: Date.now() })
      await loadRatings(p.sync)
    } catch (e) { console.error(e) }
  }
}

async function loadRatings(code) {
  const snap = await getDocs(collection(store(), 'sync', code, 'ratings'))
  const agg = {}
  snap.forEach((d) => {
    for (const [id, v] of Object.entries(d.data().r ?? {})) {
      if (!(v > 0)) continue
      agg[id] ??= { sum: 0, n: 0 }
      agg[id].sum += v
      agg[id].n++
    }
  })
  groupRatings[code] = agg
}

// Durchschnitt für den aktiven Bestand (nur wenn er gemeinsam genutzt wird)
export function groupRating(id) {
  const code = activeProfile()?.sync
  const g = code && groupRatings[code]?.[id]
  return g ? { avg: g.sum / g.n, n: g.n } : null
}

function schedule(code, ms = 1200) {
  clearTimeout(timers[code])
  timers[code] = setTimeout(() => syncCode(code), ms)
}

export function normalizeCode(s) {
  const raw = (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
  return raw.length >= 24 ? raw.slice(0, 24).match(/.{4}/g).join('-') : null
}

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return normalizeCode([...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join(''))
}

export const syncLink = (p) => appUrl('/import?s=' + p.sync)

const errText = (e) =>
  e?.code === 'permission-denied' ? 'Zugriff verweigert (Datenbank-Regeln prüfen)' : e?.message?.startsWith('Diesen') ? e.message : 'Abgleich fehlgeschlagen'

export async function syncCode(code) {
  const p = db.profiles.find((x) => x.sync === code)
  if (!p) return
  if (running.has(code)) { again.add(code); return }
  if (!navigator.onLine) { status[code] = { ...status[code], state: 'offline' }; return }
  running.add(code)
  status[code] = { ...status[code], state: 'busy' }
  try {
    const s = await getDoc(ref(code))
    const remote = s.exists() ? s.data() : null
    const rt = remote?.t ?? 0
    const lt = p.t ?? 0
    if (remote && rt > lt) {
      applying = true
      p.name = remote.name
      p.items = [...remote.items]
      p.t = rt
      snap[code] = content(p)
      await tick()
      applying = false
    } else if (!remote || lt > rt) {
      await setDoc(ref(code), { name: p.name, items: [...p.items], t: lt || Date.now(), v: 1 })
    }
    await loadRatings(code)
    status[code] = { state: 'ok', last: Date.now(), error: '' }
  } catch (e) {
    applying = false
    status[code] = { ...status[code], state: 'error', error: errText(e) }
    console.error(e)
  } finally {
    running.delete(code)
    if (again.delete(code)) schedule(code, 300)
  }
}

export function syncAll() {
  for (const p of db.profiles) if (p.sync) syncCode(p.sync)
}

// Abgleich für ein bestehendes Profil starten
export async function startSync(p) {
  p.t = Date.now()
  p.sync = newCode()
  snap[p.sync] = content(p)
  await syncCode(p.sync)
  pushRatings()
}

// Per Code einem abgeglichenen Bestand beitreten: wird als eigenes Profil angelegt
export async function joinSync(input) {
  const code = normalizeCode(input)
  if (!code) throw new Error('Ungültiger Code')
  const existing = db.profiles.find((p) => p.sync === code)
  if (existing) { db.active = existing.id; return existing }
  if (!navigator.onLine) throw new Error('Keine Internetverbindung')
  let s
  try { s = await getDoc(ref(code)) } catch (e) { throw new Error(errText(e)) }
  if (!s.exists()) throw new Error('Diesen Code gibt es nicht')
  const r = s.data()
  const p = { id: newId('p'), name: r.name, items: [...r.items], sync: code, t: r.t }
  snap[code] = content(p)
  db.profiles.push(p)
  db.active = p.id
  status[code] = { state: 'ok', last: Date.now(), error: '' }
  pushRatings()
  return p
}

// Abgleich auf diesem Gerät beenden; das Profil bleibt als normale Kopie erhalten
export function stopSync(p) {
  clearTimeout(timers[p.sync])
  delete status[p.sync]
  delete snap[p.sync]
  delete p.sync
  delete p.t
}

// Automatisch abgleichen: beim Start, beim Zurückkehren in die App, bei Netz, jede Minute
setTimeout(syncAll, 500)
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && syncAll())
window.addEventListener('online', syncAll)
setInterval(() => document.visibilityState === 'visible' && syncAll(), 60000)
