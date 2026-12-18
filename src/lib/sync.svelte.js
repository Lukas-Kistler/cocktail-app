// Geräte-Abgleich über Firebase Firestore (kostenloser Spark-Plan).
// Alle Geräte mit demselben Sync-Code teilen ein Dokument sync/<code>.
// Pro Bereich (Profile, Favoriten, ...) gewinnt die jüngste Änderung.
import { tick } from 'svelte'
import { initializeApp } from 'firebase/app'
import { getFirestore, doc, getDoc, setDoc } from 'firebase/firestore/lite'
import { db } from './store.svelte.js'
import { appUrl } from './router.svelte.js'

const firebaseConfig = {
  apiKey: 'AIzaSyDfBihakKY3g84YeU8YSfXWr6Td5aPHXXU',
  authDomain: 'cocktail-app-a9193.firebaseapp.com',
  projectId: 'cocktail-app-a9193',
  storageBucket: 'cocktail-app-a9193.firebasestorage.app',
  messagingSenderId: '805739394383',
  appId: '1:805739394383:web:4a1af90d6efbba3cef413a'
}

// Was abgeglichen wird. Darstellung (hell/dunkel) bleibt pro Gerät.
const KEYS = ['profiles', 'favs', 'recent', 'ratings', 'own', 'party']
const META = 'cocktail-sync-v1'
const ALPHABET = 'abcdefghjkmnpqrstuvwxyz23456789'

function loadMeta() {
  try {
    const m = JSON.parse(localStorage.getItem(META)) ?? {}
    return { code: m.code ?? null, t: m.t ?? {}, last: m.last ?? 0, status: 'idle', error: '' }
  } catch {
    return { code: null, t: {}, last: 0, status: 'idle', error: '' }
  }
}

export const sync = $state(loadMeta())

let firestore
const store = () => (firestore ??= getFirestore(initializeApp(firebaseConfig)))

let applying = false
let running = false
let again = false
let timer
const snap = Object.fromEntries(KEYS.map((k) => [k, JSON.stringify(db[k])]))

$effect.root(() => {
  for (const k of KEYS) {
    $effect(() => {
      const s = JSON.stringify(db[k])
      if (s === snap[k]) return
      snap[k] = s
      if (applying) return
      sync.t[k] = Date.now()
      schedule()
    })
  }
  $effect(() => {
    localStorage.setItem(META, JSON.stringify({ code: sync.code, t: sync.t, last: sync.last }))
  })
})

function schedule(ms = 1500) {
  if (!sync.code) return
  clearTimeout(timer)
  timer = setTimeout(syncNow, ms)
}

export function normalizeCode(s) {
  const raw = (s ?? '').toLowerCase().replace(/[^a-z0-9]/g, '')
  return raw.length >= 20 ? raw.match(/.{1,4}/g).join('-') : null
}

function newCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(24))
  return normalizeCode([...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join(''))
}

export const syncLink = () => appUrl('/import?s=' + sync.code)

export async function syncNow() {
  if (!sync.code) return
  if (running) { again = true; return }
  if (!navigator.onLine) { sync.status = 'offline'; return }
  running = true
  sync.status = 'busy'
  try {
    const ref = doc(store(), 'sync', sync.code)
    const s = await getDoc(ref)
    const remote = s.exists() ? { data: JSON.parse(s.data().data), t: s.data().t ?? {} } : { data: {}, t: {} }
    let push = !s.exists()

    applying = true
    for (const k of KEYS) {
      const rt = remote.t[k] ?? 0
      const lt = sync.t[k] ?? 0
      if (rt > lt && k in remote.data) {
        db[k] = remote.data[k]
        sync.t[k] = rt
      } else if (lt > rt) {
        push = true
      }
    }
    if (!db.profiles.length) db.profiles = [{ id: 'p1', name: 'Zuhause', items: [] }]
    if (!db.profiles.some((p) => p.id === db.active)) db.active = db.profiles[0].id
    await tick()
    applying = false

    if (push) {
      const data = Object.fromEntries(KEYS.map((k) => [k, $state.snapshot(db[k])]))
      await setDoc(ref, { data: JSON.stringify(data), t: { ...sync.t }, v: 1 })
    }
    sync.last = Date.now()
    sync.status = 'ok'
    sync.error = ''
  } catch (e) {
    applying = false
    sync.status = 'error'
    sync.error = e?.code === 'permission-denied' ? 'Zugriff verweigert (Datenbank-Regeln prüfen)' : 'Abgleich fehlgeschlagen'
    console.error(e)
  } finally {
    running = false
    if (again) { again = false; schedule(300) }
  }
}

// Neuen Abgleich starten: Daten dieses Geräts sind der Ausgangspunkt
export async function setupSync() {
  const now = Date.now()
  for (const k of KEYS) sync.t[k] = now
  sync.code = newCode()
  await syncNow()
}

// Einem bestehenden Abgleich beitreten: die abgeglichenen Daten ersetzen die dieses Geräts
export async function joinSync(code) {
  const c = normalizeCode(code)
  if (!c) throw new Error('Ungültiger Code')
  if (!navigator.onLine) throw new Error('Keine Internetverbindung')
  const s = await getDoc(doc(store(), 'sync', c))
  if (!s.exists()) throw new Error('Diesen Code gibt es nicht')
  sync.t = {}
  sync.code = c
  await syncNow()
}

export function stopSync() {
  clearTimeout(timer)
  sync.code = null
  sync.status = 'idle'
  sync.last = 0
}

// Automatisch abgleichen: beim Start, beim Zurückkehren in die App, bei Netz, jede Minute
if (sync.code) setTimeout(syncNow, 500)
document.addEventListener('visibilitychange', () => document.visibilityState === 'visible' && syncNow())
window.addEventListener('online', () => syncNow())
setInterval(() => document.visibilityState === 'visible' && syncNow(), 60000)
