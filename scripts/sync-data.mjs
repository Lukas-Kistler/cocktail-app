// Rezeptdaten aktualisieren: node scripts/sync-data.mjs <pfad/zu/cocktails.json>
import { copyFileSync, readFileSync } from 'node:fs'

const from = process.argv[2]
if (!from) { console.error('Pfad zur cocktails.json angeben'); process.exit(1) }
const d = JSON.parse(readFileSync(from, 'utf8'))
if (!Array.isArray(d.rezepte) || !Array.isArray(d.zutaten)) { console.error('Unerwartetes Format'); process.exit(1) }
copyFileSync(from, 'src/data/cocktails.json')
console.log(`Version ${d.version}: ${d.rezepte.length} Rezepte, ${d.zutaten.length} Zutaten übernommen`)
