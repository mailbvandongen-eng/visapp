# VisApp Nederland — notities voor Claude

Visstekken op de kaart en vangsten bijhouden. React + OpenLayers + Vite. Live op GitHub Pages (`docs/`) en via bobvindt.nl/visapp.

## Bouwen, testen, publiceren
- `npm ci` (eenmalig), dan `npm run build` → schrijft `docs/` (incl. `version.json`).
- Test: `CHROMIUM_PAD=/usr/bin/chromium npm test` (scripts/test-app-update.mjs: versie, wijzigingen-scherm, update-bolletje, bijwerken zonder gegevensverlies). Draai na `npm run build`.
- `npx tsc --noEmit` gaf op 14-12-2026 al 47 oude fouten (niet van de updatefunctie); de build gebruikt geen typecheck. Niet meer laten worden.
- Publiceren: `docs/` committen en pushen naar `main`; GitHub Pages bouwt vanaf `main` `/docs`. Daarna live controleren (version.json, icoon).

## Versie en wijzigingen (standaard van Bob, sinds 1.3.0)
- Versienummer alleen in `package.json`: `npm version patch|minor --no-git-tag-version`.
- Bij elke wijziging die je merkt: bovenaan `src/data/releaseNotes.ts` een korte uitleg in gewone taal; `?v=` in index.html gelijkzetten.
- `src/lib/appUpdate.ts`: kijkt bij openen, bij terugkomen en elk halfuur naar `version.json`; nieuwer → oranje bolletje op de menuknop en bovenaan het menu "Nieuwe versie · bijwerken". Nooit vanzelf herladen; niet bijwerken als het vangst- of stekformulier open staat. Wijzigingen verschijnen één keer na een update (localStorage `visapp.gezieneVersie`, `visapp.wijzigingenNietTonen`).

## Kaart
- Lichte kaart: Esri lichtgrijs + Esri-namen (Carto vraagt sinds dec. 2026 een sleutel). De interne naam blijft `CartoDB Light` voor opgeslagen instellingen.

## Icoon
- `public/favicon.svg` en `public/apple-touch-icon.png` (oranje dobber in water, eigen tekening).
