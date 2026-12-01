// =====================================================================
//  matLayout.js — VAN CENTIMETERS NAAR PIXELS
//
//  Rekent uit waar alle panelen, stroken en sensoren op het tekenvlak
//  liggen. Alles in config.js staat in centimeters; hier wordt dat
//  omgezet naar pixels (met HEATMAP.pxPerCm).
//
//  Hoe de hoogte verdeeld wordt:
//   - Alle stroken zijn 4 cm hoog.
//   - De overgebleven ruimte wordt gelijk verdeeld over alle "tussenruimtes":
//     boven de eerste strook, tussen de stroken, en onder de laatste strook,
//     in elk paneel.
//   Voorbeeld met 10 + 7 stroken op 93 cm:
//     ruimte over = 93 - 0.3 (naad) - 17 x 4 = 24.7 cm
//     aantal tussenruimtes = (10 + 1) + (7 + 1) = 19
//     elke tussenruimte = 24.7 / 19 = 1.3 cm
// =====================================================================

// mat   -> MAT uit config.js
// scale -> pixels per cm (HEATMAP.pxPerCm)
export function buildMatLayout(mat, scale) {
  const totalStrips = mat.panels.reduce((sum, p) => sum + p.strips, 0);
  const totalGaps = mat.panels.reduce((sum, p) => sum + p.strips + 1, 0);
  const seams = (mat.panels.length - 1) * mat.panelGapCm;

  // Ruimte tussen de stroken (in cm), gelijk verdeeld.
  const gapCm =
    (mat.heightCm - seams - totalStrips * mat.stripHeightCm) / totalGaps;

  // Stroken staan horizontaal in het midden: evenveel ruimte links en rechts.
  const stripXCm = (mat.widthCm - mat.stripWidthCm) / 2;

  const panels = [];
  let yCm = 0; // waar het volgende paneel begint (van boven af)

  for (const panel of mat.panels) {
    const heightCm =
      panel.strips * mat.stripHeightCm + (panel.strips + 1) * gapCm;

    // Alle stroken in dit paneel.
    const strips = [];
    for (let i = 0; i < panel.strips; i++) {
      const stripYCm = yCm + gapCm + i * (mat.stripHeightCm + gapCm);
      strips.push({
        number: i + 1, // 1 = bovenste strook van dit paneel
        x: stripXCm * scale,
        y: stripYCm * scale,
        w: mat.stripWidthCm * scale,
        h: mat.stripHeightCm * scale,
      });
    }

    panels.push({
      name: panel.name,
      x: 0,
      y: yCm * scale,
      w: mat.widthCm * scale,
      h: heightCm * scale,
      strips,
    });

    yCm += heightCm + mat.panelGapCm; // volgende paneel begint onder de naad
  }

  return {
    width: Math.round(mat.widthCm * scale),
    height: Math.round(mat.heightCm * scale),
    radius: mat.cornerRadiusCm * scale,
    panels,
  };
}

// Geeft de pixelpositie (midden van het rondje) van één sensor.
// sensor -> één regel uit SENSORS in config.js
// layout -> uitkomst van buildMatLayout
export function sensorPosition(sensor, layout, scale) {
  const panel = layout.panels.find((p) => p.name === sensor.panel);
  if (!panel) {
    throw new Error(
      `Paneel "${sensor.panel}" bestaat niet (sensor C${sensor.channel})`,
    );
  }
  const strip = panel.strips[sensor.strip - 1];
  if (!strip) {
    throw new Error(
      `Strook ${sensor.strip} bestaat niet in "${sensor.panel}" (sensor C${sensor.channel})`,
    );
  }
  return {
    x: strip.x + sensor.xCm * scale, // vanaf de linkerkant van de strook
    y: strip.y + strip.h / 2, // verticaal in het midden van de strook
  };
}
