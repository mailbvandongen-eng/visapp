// Wijzigingen per versie, nieuwste eerst. Het versienummer zelf staat alleen in package.json.
// Bij elke wijziging die je merkt: `npm version patch|minor` en hier bovenaan een korte uitleg in gewone taal.
export interface ReleaseNote {
  version: string
  date: string
  title: string
  notes: string[]
}

export const RELEASES: ReleaseNote[] = [
  {
    version: '1.3.0',
    date: '14 december 2026',
    title: 'Wijzigingen en bijwerken',
    notes: [
      'Onderin het menu staat het versienummer. Tik erop en je ziet wat er nieuw is.',
      'Staat er een nieuwe versie klaar, dan krijgt de menuknop een oranje bolletje. Bovenaan het menu staat dan Nieuwe versie · bijwerken. De app werkt zichzelf nooit vanzelf bij.',
      'Bijwerken wist niets: je vangsten, stekken, instellingen en inlog blijven bewaard.',
      'De lichte kaart werkt weer. Er stond overal API KEY REQUIRED, omdat de oude kaartdienst nu een sleutel vraagt. De lichte kaart komt nu van Esri, net als in Detect. Ook de plaatsnamen op de luchtfoto komen nu van Esri.',
    ],
  },
  {
    version: '1.2.41',
    date: '13 december 2026',
    title: 'Eigen icoon',
    notes: ['VisApp heeft een eigen icoon: een oranje dobber in het water. Staat de app al op je beginscherm? Zet hem er dan opnieuw op voor het nieuwe icoon.'],
  },
]
