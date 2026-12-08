// =====================================================================
//  Heatmap.js — DE MAT ALS HEATMAP
//
//  Tekent op een <canvas> (een tekenvlak in de browser):
//   1. De vorm van de mat (rug + zitting, met ronde hoeken).
//   2. Binnen die vorm: elk tegeltje een kleur, op basis van de geschatte
//      druk op die plek. Rug en zitting worden apart berekend, en de druk
//      zakt naar 0 waar geen sensor in de buurt is (zie interpolate.js).
//   3. Optioneel: de stroken en de sensoren met hun nummer erbovenop.
//
//  Props:
//   values     -> meetwaarden per kanaal, bijv. { 0: 123, 1: 456, ... }
//   showLayout -> true = stroken en sensoren tonen, false = alleen heatmap
//   showSensors -> sensorrondjes met nummer tonen als showLayout aan staat?
//                  (optioneel, standaard true)
//   className  -> extra CSS-klasse, voor een andere stijl (optioneel)
// =====================================================================
import "./Heatmap.css";
import { useEffect, useRef } from "react";
import { SENSORS, HEATMAP, MAT } from "../config.js";
import {
  idwValue,
  falloffValue,
  fadeValue,
  kernelValue,
} from "../utils/interpolate.js";
import { levelFor, smoothColor } from "../utils/levels.js";
import { buildMatLayout, sensorPosition } from "../utils/matLayout.js";

// --- Eenmalig uitrekenen (verandert niet tijdens het gebruik) ---
const SCALE = HEATMAP.pxPerCm;
const LAYOUT = buildMatLayout(MAT, SCALE);
// Elke sensor met zijn pixelpositie erbij.
// Staat HEATMAP.mirror aan, dan wordt de x-positie gespiegeld:
// een sensor op x px van links komt op x px van RECHTS te staan.
// We spiegelen alleen de posities (niet het hele plaatje), zodat de
// nummers in de sensorrondjes gewoon leesbaar blijven.
const SENSOR_POSITIONS = SENSORS.map((s) => {
  const pos = sensorPosition(s, LAYOUT, SCALE);
  return {
    ...s,
    x: HEATMAP.mirror ? LAYOUT.width - pos.x : pos.x,
    y: pos.y,
  };
});

// Geschatte druk op één punt, volgens de gekozen methode in config.js.
// panelName -> "Rug" of "Zitting": per paneel kan de vorm van de vlekken
//              anders zijn (zie HEATMAP.kernelSpreadCm in config.js).
function estimate(x, y, points, panelName) {
  if (HEATMAP.interpolation === "kernel") {
    const spread = HEATMAP.kernelSpreadCm[panelName];
    return kernelValue(
      x,
      y,
      points,
      spread.x * SCALE,
      spread.y * SCALE,
      HEATMAP.kernelHalfDistanceCm * SCALE,
    );
  }
  if (HEATMAP.interpolation === "fade") {
    return fadeValue(
      x,
      y,
      points,
      HEATMAP.power,
      HEATMAP.fadeStartCm * SCALE,
      HEATMAP.fadeEndCm * SCALE,
    );
  }
  if (HEATMAP.interpolation === "falloff") {
    return falloffValue(
      x,
      y,
      points,
      HEATMAP.power,
      HEATMAP.halfDistanceCm * SCALE,
    );
  }
  return idwValue(x, y, points, HEATMAP.power);
}

// Kleur bepalen volgens de gekozen modus in config.js.
function colorFor(value) {
  if (HEATMAP.colorMode === "smooth") {
    return smoothColor(value, HEATMAP.maxValue);
  }
  return levelFor(value).color;
}

// Tekent de omtrek van alle panelen als één "pad" (vorm).
// Die vorm gebruiken we om de heatmap in te knippen (clip).
function traceMatShape(ctx) {
  ctx.beginPath();
  for (const p of LAYOUT.panels) {
    ctx.roundRect(p.x, p.y, p.w, p.h, LAYOUT.radius);
  }
}

export default function Heatmap({
  values,
  showLayout = false,
  showSensors = true,
  className = "",
}) {
  const canvasRef = useRef(null);

  // Opnieuw tekenen als de waarden veranderen OF als de schakelaar omgaat.
  useEffect(() => {
    const ctx = canvasRef.current.getContext("2d");
    const { width, height } = LAYOUT;
    const { cellSize } = HEATMAP;

    // Alles leegmaken (doorzichtig), zodat de hoeken buiten de mat leeg blijven.
    ctx.clearRect(0, 0, width, height);

    // Sensoren waarvan we al een meetwaarde hebben (met hun paneel erbij).
    const points = SENSOR_POSITIONS.filter(
      (s) => values[s.channel] !== undefined,
    ).map((s) => ({
      x: s.x,
      y: s.y,
      panel: s.panel,
      // Meetwaarde × gevoeligheid van het paneel (zie HEATMAP.panelGain).
      // Staat een paneel er niet in, dan telt de waarde gewoon 1×.
      value: values[s.channel] * (HEATMAP.panelGain[s.panel] ?? 1),
    }));

    // --- 1 + 2. Heatmap, geknipt in de vorm van de mat ---
    ctx.save(); // huidige instellingen onthouden
    traceMatShape(ctx);
    ctx.clip(); // vanaf nu alleen tekenen BINNEN de mat

    if (points.length === 0) {
      // Nog geen data: mat egaal grijs.
      ctx.fillStyle = HEATMAP.emptyColor;
      ctx.fillRect(0, 0, width, height);
    } else {
      // Elk paneel apart tekenen.
      for (const panel of LAYOUT.panels) {
        // Welke sensoren tellen mee voor dit paneel?
        // separatePanels = true  -> alleen de sensoren van dit paneel
        // separatePanels = false -> alle sensoren van de hele mat
        const panelPoints = HEATMAP.separatePanels
          ? points.filter((p) => p.panel === panel.name)
          : points;

        // Loop over de tegeltjes binnen dit paneel.
        const top = panel.y;
        const bottom = panel.y + panel.h;
        for (let y = top; y < bottom; y += cellSize) {
          const h = Math.min(cellSize, bottom - y); // laatste rij niet over de rand
          for (let x = 0; x < width; x += cellSize) {
            const value = estimate(
              x + cellSize / 2,
              y + h / 2,
              panelPoints,
              panel.name,
            );
            ctx.fillStyle = colorFor(value);
            ctx.fillRect(x, y, cellSize, h);
          }
        }
      }
    }
    ctx.restore(); // knippen weer uit

    // --- 3. Stroken en sensoren (alleen als de schakelaar aan staat) ---
    if (showLayout) {
      // Stroken
      for (const panel of LAYOUT.panels) {
        for (const strip of panel.strips) {
          ctx.beginPath();
          ctx.roundRect(strip.x, strip.y, strip.w, strip.h, 0.3 * SCALE);
          ctx.fillStyle = HEATMAP.stripColor;
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = HEATMAP.stripBorder;
          ctx.stroke();
        }
      }

      // Sensoren: donker rondje met het kanaalnummer erin
      const r = HEATMAP.sensorRadiusCm * SCALE;
      for (const s of showSensors ? SENSOR_POSITIONS : []) {
        ctx.beginPath();
        ctx.arc(s.x, s.y, r, 0, Math.PI * 2);
        ctx.fillStyle = HEATMAP.sensorColor;
        ctx.fill();
        ctx.fillStyle = "#ffffff";
        ctx.font = `500 ${Math.round(r)}px system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(String(s.channel), s.x, s.y);
      }
    }
  }, [values, showLayout, showSensors]);

  return (
    <canvas
      ref={canvasRef}
      className={`heatmap ${className}`}
      width={LAYOUT.width}
      height={LAYOUT.height}
    />
  );
}
