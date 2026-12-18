# Cocktails

Installierbare Web-App (PWA) für Cocktail-Rezepte, Bestand und Party-Karte. Läuft offline, ohne Konto und ohne Server.

## Entwickeln

```
npm install
npm run dev
```

## Daten

- Rezepte: `src/data/cocktails.json` (aus der Rezeptsammlung).
  Aktualisieren: `node scripts/sync-data.mjs <pfad>/cocktails.json`
- Bilder: Originale als `<cocktail-id>.jpg` in `bilder/` legen, dann
  `node scripts/images.mjs` ausführen. Erzeugt `public/img/<id>-400.webp` und `-900.webp`
  und die Liste `src/data/images.json`. Mit `--fehlend` werden fehlende Bilder aufgelistet.
- Icons: `node scripts/icons.mjs`

## Veröffentlichen

Jeder Push auf `main` baut die App und stellt sie über GitHub Actions auf GitHub Pages
(Settings → Pages → Source: GitHub Actions).
