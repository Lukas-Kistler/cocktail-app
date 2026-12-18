export function menge(line, n = 1) {
  if (line.menge == null) return line.einheit ?? ''
  const v = Math.round(line.menge * n * 10) / 10
  const num = String(v).replace('.', ',')
  return line.einheit ? `${num} ${line.einheit}` : num
}

// Zubereitung in einzelne Schritte teilen
export function schritte(text) {
  return text
    .split(/(?<=[.!])\s+(?=[A-ZÄÖÜ])/)
    .map((s) => s.trim())
    .filter(Boolean)
}

export const EIS = { 'Würfel': 'Eiswürfel', Crushed: 'Crushed Ice', ohne: 'Eis nur zum Mixen' }
