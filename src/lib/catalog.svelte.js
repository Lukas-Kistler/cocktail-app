// Rezepte und Zutaten (feste Sammlung + eigene Kreationen) und die Bestand-Logik.
import data from '../data/cocktails.json'
import images from '../data/images.json'
import { db, activeProfile } from './store.svelte.js'

export const zutaten = data.zutaten
export const zutat = Object.fromEntries(zutaten.map((z) => [z.id, z]))
export const KATEGORIEN = ['Spirituose', 'Likör', 'Aperitif', 'Wein & Sekt', 'Bitter', 'Saft', 'Sirup', 'Filler', 'Frisch', 'Sonstiges']
export const SCHWIERIGKEIT = { 1: 'Ohne Werkzeug', 2: 'Shaker-Set', 3: 'Mit Extras' }
export const BASEN = [...new Set(data.rezepte.map((r) => r.basis))].filter((b) => b !== 'alkoholfrei' && b !== 'Mehrere').sort((a, b) => a.localeCompare(b, 'de'))

const imageSet = new Set(images.ids)
export const hasImage = (id) => imageSet.has(id)

const byName = (a, b) => a.name.localeCompare(b.name, 'de')
const all = $derived([...data.rezepte, ...db.own].sort(byName))
const index = $derived(Object.fromEntries(all.map((r) => [r.id, r])))

export const recipes = {
  get all() { return all },
  get: (id) => index[id],
  variantsOf: (id) => all.filter((r) => r.variante_von === id)
}

export const zutatName = (id) => zutat[id]?.name ?? id

// Mögliche Ersatz-Zutaten einer Rezeptzeile (nur echte Zutaten-IDs zählen im Bestand)
export function ersatzIds(line) {
  const list = line.ersatz ?? zutat[line.zutat]?.ersatz ?? []
  return list.filter((x) => zutat[x])
}
export function ersatzText(line) {
  const list = line.ersatz ?? zutat[line.zutat]?.ersatz ?? []
  return list.map((x) => zutat[x]?.name ?? x)
}

export function lineStatus(line, have) {
  if (have.has(line.zutat)) return { ok: true }
  const via = ersatzIds(line).find((x) => have.has(x))
  return via ? { ok: true, via } : { ok: false }
}

export function status(r, have) {
  const missing = []
  for (const l of r.zutaten) {
    if (!l.wesentlich) continue
    if (!lineStatus(l, have).ok) missing.push(l.zutat)
  }
  return { missing, mixbar: missing.length === 0 }
}

const have = $derived(new Set(activeProfile()?.items ?? []))
const statusMap = $derived(Object.fromEntries(all.map((r) => [r.id, status(r, have)])))

export const bestand = {
  get have() { return have },
  get empty() { return have.size === 0 },
  status: (id) => statusMap[id],
  get mixbarCount() { return all.filter((r) => statusMap[r.id]?.mixbar).length }
}

// Einkaufstipps: welche fehlende Zutat schaltet die meisten Cocktails frei (genau 1 fehlt)
export function einkaufstipps(list) {
  const groups = {}
  for (const r of list) {
    const s = statusMap[r.id]
    if (s?.missing.length === 1) (groups[s.missing[0]] ??= []).push(r)
  }
  return Object.entries(groups)
    .map(([id, rs]) => ({ id, name: zutatName(id), recipes: rs }))
    .sort((a, b) => b.recipes.length - a.recipes.length || a.name.localeCompare(b.name, 'de'))
}

export function passesFilters(r, f) {
  if (f.alkfrei && r.alkoholisch) return false
  if (r.schwierigkeit > f.maxSchw) return false
  if (f.ohne.length && f.ohne.includes(r.basis)) return false
  if (f.nurMixbar && !bestand.empty && !statusMap[r.id]?.mixbar) return false
  return true
}

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
export function matchesSearch(r, q) {
  if (!q) return true
  const n = norm(q.trim())
  if (norm(r.name).includes(n)) return true
  if (r.alias?.some((a) => norm(a).includes(n))) return true
  return r.zutaten.some((l) => l.rolle === 'zutat' && norm(zutatName(l.zutat)).includes(n))
}

export function ausstattung(r) {
  return r.extra_ausstattung?.length ? r.extra_ausstattung.join(', ') : SCHWIERIGKEIT[r.schwierigkeit]
}
