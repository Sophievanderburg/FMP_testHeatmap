// =====================================================================
//  interpolate.js — DE DRUK SCHATTEN OP PLEKKEN ZONDER SENSOR
//
//  Twee methodes (kies in config.js bij HEATMAP.interpolation):
//
//  1. "idw" — Inverse Distance Weighting
//     De waarde op een punt is een gewogen GEMIDDELDE van alle sensoren.
//     Hoe dichter een sensor bij het punt, hoe zwaarder hij meetelt.
//       gewicht = 1 / afstand^power
//       waarde  = som(gewicht × sensorwaarde) / som(gewicht)
//     Nadeel: ver van alle sensoren af krijg je het gemiddelde van de hele
//     mat, ook als daar in het echt niemand zit.
//
//  2. "falloff" — IDW met wegvallen naar 0 (standaard)
//     Zelfde idee, maar "lege ruimte" telt ook mee, als een onzichtbare
//     sensor die 0 meet. Dichtbij een sensor overheerst de sensor; ver weg
//     overheerst de lege ruimte en zakt de druk naar 0.
//       waarde = som(gewicht × sensorwaarde) / (som(gewicht) + leeg-gewicht)
//     Het leeg-gewicht kies je met 'halfDistance': op die afstand van één
//     sensor is de geschatte druk precies de helft van wat de sensor meet.
//       Voorbeeld met halfDistance = 5 cm en een sensor die 400 meet:
//         op 0 cm  -> 400
//         op 5 cm  -> 200 (de helft)
//         op 10 cm -> 80
//         op 20 cm -> ~24
//     Nadeel: TUSSEN twee ingedrukte sensoren zakt de druk ook weg
//     (de lege ruimte telt overal mee), terwijl daar in het echt meestal
//     ook iemand zit.
//
//  3. "fade" — IDW tussen de sensoren, wegvallen pas buiten de sensoren
//     Binnen het gebied van de sensoren: gewone IDW. Tussen twee oranje
//     sensoren blijft het dus oranje; tussen een oranje en een blauwe
//     sensor krijg je een geleidelijke overgang.
//     Pas als je verder van ELKE sensor af bent dan 'fadeStart', zakt de
//     druk geleidelijk naar 0, tot hij op 'fadeEnd' helemaal 0 is.
//       waarde = IDW × fade(afstand tot dichtstbijzijnde sensor)
//       fade   = 1 tot fadeStart, dan vloeiend naar 0 op fadeEnd
//     Waar NIEMAND zit, zorgen de sensoren die ~0 meten er zelf voor dat
//     het blauw wordt. Dat is gemeten, niet aangenomen.
//     Nadeel (in de praktijk): IDW geeft rare vormen, zoals ringen rond
//     sensoren en vlekken die tot de rand doorlopen.
//
//  4. "kernel" — zachte vlekken (Gaussische kernel) (standaard)
//     Elke sensor is een zachte "bult" die geleidelijk afloopt, zoals een
//     klodder verf die uitvloeit. Het gewicht van een sensor hangt af van
//     de afstand volgens een klokvorm (Gauss):
//       gewicht = e^( -afstand² / (2 × spread²) )
//     Daarnaast telt "lege ruimte" mee met een vast, klein gewicht:
//       waarde = som(gewicht × sensorwaarde) / (som(gewicht) + leeg-gewicht)
//     Gevolg:
//      - Vlak bij een sensor: (bijna) de waarde van die sensor.
//      - Tussen twee sensoren die allebei hoog meten: de bulten tellen
//        op, dus het blijft hoog.
//      - Ver van alle sensoren: alle gewichten worden ~0, de lege ruimte
//        wint en de druk zakt vanzelf naar 0. Zonder harde randen.
//     'spread'       -> hoe breed een bult is, apart voor links-rechts en
//                       boven-onder (dan wordt de vlek ovaal, zie onder)
//     'halfDistance' -> op die afstand van één losse sensor is de druk de helft
// =====================================================================

// Afstand tussen twee punten (stelling van Pythagoras).
function distance(x1, y1, x2, y2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return Math.sqrt(dx * dx + dy * dy);
}

// --- Methode 1: gewone IDW ---
// x, y   -> het punt waarvoor we de waarde willen weten (in pixels)
// points -> lijst met sensoren: [{ x, y, value }, ...] (ook in pixels)
// power  -> hoe sterk de afstand meetelt (HEATMAP.power in config.js)
export function idwValue(x, y, points, power) {
  if (points.length === 0) return 0;
  let weightedSum = 0;
  let weightTotal = 0;

  for (const p of points) {
    const d = distance(x, y, p.x, p.y);
    if (d < 0.0001) return p.value; // Precies op een sensor
    const weight = 1 / Math.pow(d, power);
    weightedSum += weight * p.value;
    weightTotal += weight;
  }
  return weightedSum / weightTotal;
}

// --- Methode 2: IDW met wegvallen naar 0 ---
// halfDistance -> afstand (in pixels) waarop de druk van één sensor
//                 gehalveerd is (HEATMAP.halfDistanceCm × pxPerCm)
export function falloffValue(x, y, points, power, halfDistance) {
  if (points.length === 0) return 0; // Geen sensoren in dit vlak: geen druk
  let weightedSum = 0;
  let weightTotal = 0;

  for (const p of points) {
    const d = distance(x, y, p.x, p.y);
    if (d < 0.0001) return p.value; // Precies op een sensor
    const weight = 1 / Math.pow(d, power);
    weightedSum += weight * p.value;
    weightTotal += weight;
  }

  // Het gewicht van de "lege ruimte" (die 0 meet). Zo gekozen dat het op
  // 'halfDistance' even zwaar weegt als één sensor: dan krijg je de helft.
  const emptyWeight = 1 / Math.pow(halfDistance, power);

  return weightedSum / (weightTotal + emptyWeight);
}

// --- Methode 3: IDW binnen de sensoren, wegvallen erbuiten ---
// fadeStart -> tot deze afstand (pixels) van de dichtstbijzijnde sensor:
//              gewone IDW, geen verzwakking
// fadeEnd   -> vanaf deze afstand (pixels): druk 0
export function fadeValue(x, y, points, power, fadeStart, fadeEnd) {
  if (points.length === 0) return 0; // Geen sensoren in dit vlak: geen druk

  // Afstand tot de dichtstbijzijnde sensor.
  let nearest = Infinity;
  for (const p of points) {
    nearest = Math.min(nearest, distance(x, y, p.x, p.y));
  }

  // Tussen fadeStart en fadeEnd: van 1 naar 0, met een zachte S-bocht
  // ("smoothstep"), zodat je geen harde rand ziet.
  let fade = 1;
  if (nearest >= fadeEnd) return 0;
  if (nearest > fadeStart) {
    const t = (nearest - fadeStart) / (fadeEnd - fadeStart); // 0 -> 1
    fade = 1 - t * t * (3 - 2 * t);
  }

  return idwValue(x, y, points, power) * fade;
}

// --- Methode 4: zachte vlekken (Gaussische kernel) ---
// spreadX      -> breedte van de bult, links-rechts (pixels)
// spreadY      -> breedte van de bult, boven-onder (pixels)
//                 Verschillen spreadX en spreadY, dan is de vlek ovaal.
//                 Zo houden we rekening met de bouw van het lichaam
//                 (bijv. bovenbenen lopen van achter naar voren over de
//                 zitting). Zie HEATMAP.kernelSpreadCm in config.js.
// halfDistance -> afstand (pixels) waarop één losse sensor de helft geeft
//                 (gemeten in de "gemiddelde" richting van de ovaal)
export function kernelValue(x, y, points, spreadX, spreadY, halfDistance) {
  if (points.length === 0) return 0; // Geen sensoren in dit vlak: geen druk
  let weightedSum = 0;
  let weightTotal = 0;

  for (const p of points) {
    // Afstand apart in x en y, elk gedeeld door de breedte in die richting.
    // Een ovale vlek is zo eigenlijk een ronde vlek die is uitgerekt.
    const nx = (x - p.x) / spreadX;
    const ny = (y - p.y) / spreadY;
    const weight = Math.exp(-(nx * nx + ny * ny) / 2); // klokvorm: 1 op de sensor
    weightedSum += weight * p.value;
    weightTotal += weight;
  }

  // Gewicht van de lege ruimte: even groot als het gewicht van één sensor
  // op 'halfDistance'. Daar is de druk van een losse sensor dus de helft.
  // We rekenen halfDistance om met de gemiddelde breedte van de ovaal.
  const k = halfDistance / Math.sqrt(spreadX * spreadY);
  const emptyWeight = Math.exp(-(k * k) / 2);

  return weightedSum / (weightTotal + emptyWeight);
}
