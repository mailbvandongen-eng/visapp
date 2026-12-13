# Changelog VisApp

## 1.3.0 — 14 december 2026
- Versienummer uit package.json zichtbaar onderin het menu (stond vast op v1.2.5); tik opent het wijzigingen-scherm (`src/components/UI/ChangesModal.tsx`, `src/data/releaseNotes.ts`).
- Update-bolletje en "Nieuwe versie · bijwerken" (`src/lib/appUpdate.ts`, `version.json` via vite-plugin). Nooit vanzelf herladen; geblokkeerd bij open formulier; gegevens blijven.
- Lichte kaart weer zichtbaar: Carto gaf "API KEY REQUIRED"; nu Esri lichtgrijs met Esri-namen; luchtfoto-namen ook Esri.
- Browsertest `scripts/test-app-update.mjs` (16 controles).

## 1.2.41 — 13 december 2026
- Eigen icoon (oranje dobber in water) in plaats van het ontbrekende Vite-icoon.
