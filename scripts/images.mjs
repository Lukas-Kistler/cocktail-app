// Bilder übernehmen: node scripts/images.mjs [quellordner]
// Liest <cocktail-id>.jpg/.jpeg/.png/.webp aus dem Quellordner (Standard: ./bilder),
// erzeugt public/img/<id>-400.webp und -900.webp und schreibt src/data/images.json.
// Meldet fehlende Bilder und Dateien, die zu keinem Cocktail passen.
import sharp from 'sharp'
import { readdirSync, readFileSync, writeFileSync, mkdirSync, existsSync, statSync } from 'node:fs'
import { join, parse } from 'node:path'

const src = process.argv[2] || 'bilder'
const data = JSON.parse(readFileSync('src/data/cocktails.json', 'utf8'))
const ids = new Set(data.rezepte.map((r) => r.id))
mkdirSync('public/img', { recursive: true })

const found = []
const unknown = []
for (const file of existsSync(src) ? readdirSync(src) : []) {
  const { name, ext } = parse(file)
  if (!/^\.(jpe?g|png|webp)$/i.test(ext)) continue
  const id = name.toLowerCase()
  if (!ids.has(id)) { unknown.push(file); continue }
  const input = join(src, file)
  for (const w of [400, 900]) {
    const out = `public/img/${id}-${w}.webp`
    if (existsSync(out) && statSync(out).mtimeMs > statSync(input).mtimeMs) continue
    await sharp(input).rotate().resize({ width: w, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out)
  }
  found.push(id)
}
found.sort()
writeFileSync('src/data/images.json', JSON.stringify({ ids: found }) + '\n')
const missing = [...ids].filter((id) => !found.includes(id)).sort()
console.log(`${found.length} Bilder übernommen, ${missing.length} fehlen noch.`)
if (unknown.length) console.log('Unbekannte Dateinamen (passen zu keinem Cocktail):\n  ' + unknown.join('\n  '))
if (process.argv.includes('--fehlend')) console.log('Fehlend:\n  ' + missing.join('\n  '))
