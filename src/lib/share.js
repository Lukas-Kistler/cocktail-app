// Teilen per Link: Inhalt steckt komprimiert im Link, kein Server nötig.
import LZ from 'lz-string'
import qrcode from 'qrcode-generator'
import { appUrl } from './router.svelte.js'

export const pack = (obj) => LZ.compressToEncodedURIComponent(JSON.stringify(obj))
export function unpack(s) {
  try { return JSON.parse(LZ.decompressFromEncodedURIComponent(s)) } catch { return null }
}

export const profileLink = (p) => appUrl('/import?p=' + pack({ n: p.name, i: p.items }))
export const recipeLink = (r) => appUrl('/import?r=' + pack(r))
export const partyLink = (party) => appUrl('/karte?k=' + pack({ t: party.title, c: party.ids }))

export function qrSvg(text) {
  const qr = qrcode(0, 'M')
  qr.addData(text)
  qr.make()
  return qr.createSvgTag({ cellSize: 4, margin: 2, scalable: true })
}

export async function shareOrCopy(url, title) {
  if (navigator.share) {
    try { await navigator.share({ title, url }); return 'geteilt' } catch { /* abgebrochen */ }
  }
  await navigator.clipboard.writeText(url)
  return 'kopiert'
}
