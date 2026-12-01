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
