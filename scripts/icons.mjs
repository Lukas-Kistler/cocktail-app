// Erzeugt App-Icons aus dem goldenen Glas-Symbol.  Aufruf: node scripts/icons.mjs
import sharp from 'sharp'
import { mkdirSync, writeFileSync } from 'node:fs'

const glass = (stroke) => `
<g fill="none" stroke="${stroke}" stroke-linecap="round" stroke-linejoin="round">
  <path d="M44 18 H76 Q72 34 60 36 Q48 34 44 18 Z" stroke-width="1.6"/>
  <path d="M47 22 H73" stroke-width=".9"/>
  <path d="M60 36 V50 M51 52 H69" stroke-width="1.6"/>
  <circle cx="70" cy="15" r="3.2" stroke-width="1.3"/><path d="M70 15 L76 6" stroke-width="1.2"/>
</g>`

const icon = (size, pad) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 120 120">
<rect width="120" height="120" fill="#161616"/>
<g transform="translate(60 60) scale(${pad}) translate(-60 -29)">${glass('#D4A64A')}</g>
</svg>`

mkdirSync('public/icons', { recursive: true })
writeFileSync('public/icons/emblem.svg', `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><rect width="120" height="120" rx="26" fill="#161616"/><g transform="translate(60 60) scale(2.2) translate(-60 -29)">${glass('#D4A64A')}</g></svg>`)
const out = [
  ['icon-192.png', 192, 2.4],
  ['icon-512.png', 512, 2.4],
  ['icon-maskable-512.png', 512, 1.8],
  ['apple-touch-icon.png', 180, 2.2]
]
for (const [name, size, pad] of out) {
  await sharp(Buffer.from(icon(size, pad))).resize(size, size).png().toFile(`public/icons/${name}`)
}
console.log('Icons erstellt')
