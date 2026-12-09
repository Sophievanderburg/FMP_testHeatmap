// =====================================================================
//  lowPass.js — LOW-PASS FILTER (EXPONENTIAL MOVING AVERAGE, "EMA")
//
//  Wat doet het?
//   Een low-pass filter laat LANGZAME veranderingen door (iemand verschuift,
//   leunt, staat op) en dempt SNELLE schommelingen (ruis: 402, 398, 405...).
//
//  Hoe werkt het?
//   Per sensor onthouden we de vorige gefilterde waarde. Elke nieuwe meting
//   telt maar voor een deel (alpha) mee, de rest komt van de vorige waarde:
//
//     gefilterd = alpha × nieuw + (1 - alpha) × vorige gefilterd
//
//   Voorbeeld met alpha = 0.5, vorige gefilterd = 400:
//     nieuwe meting 410 -> 0.5 × 410 + 0.5 × 400 = 405  (ruis gehalveerd)
//     nieuwe meting 800 -> 600, daarna 700, 750, ... (echte verandering
//                          komt er binnen een paar metingen gewoon door)
//
//  alpha kiezen (bij 20 metingen per seconde):
//     1    -> geen filter (gefilterd = nieuw)
//     0.5  -> grens rond 2 Hz, ~0,1 s vertraging (standaard)
//     0.2  -> grens rond 0,7 Hz, rustiger maar merkbaar trager
// =====================================================================

// Eén filterstap voor alle kanalen tegelijk.
//  newValues -> nieuwe meting,          bijv. { 0: 410, 1: 1200 }
//  prev      -> vorige gefilterde meting (of null bij de eerste meting)
//  alpha     -> hoeveel de nieuwe meting meetelt (0 - 1)
// Geeft een NIEUW object terug met de gefilterde waarden.
export function lowPassStep(newValues, prev, alpha) {
  const result = {};
  for (const channel of Object.keys(newValues)) {
    const now = newValues[channel];
    const before = prev ? prev[channel] : undefined;
    // Eerste meting van dit kanaal: niets om mee te middelen, neem hem over.
    result[channel] =
      before === undefined ? now : alpha * now + (1 - alpha) * before;
  }
  return result;
}
