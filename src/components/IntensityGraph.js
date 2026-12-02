// =====================================================================
//  IntensityGraph.js — LIJNGRAFIEK + TRENDLABEL
//  Minimalistisch, zoals het interfaceontwerp: label met pijltje erboven,
//  een lijn, assen links en onder, en tijdlabels onder de x-as.
//
//  Props:
//   history -> [{ time, value }, ...] uit useMovementIntensity
//   trend   -> labelsleutel, bijv. "stable"
//   stats   -> { slope, diff, last } voor de debug-weergave
//   variant -> "default" (cliëntscherm) of "overlay" (klein en wit, over
//              het videobeeld op het therapeutscherm). Optioneel.
//   showLabel -> trendlabel tonen? (optioneel, standaard true)
//   showGraph -> lijngrafiek tonen? (optioneel, standaard true)
// =====================================================================
import "./IntensityGraph.css";
import { INTENSITY, TREND, GRAPH, OVERLAY } from "../config.js";
import { movingAverage, smoothPath } from "../utils/smooth.js";

export default function IntensityGraph({
  history,
  trend,
  stats,
  variant = "default",
  showLabel = true,
  showGraph = true,
}) {
  const isOverlay = variant === "overlay";

  // Afmetingen van de tekening. De overlay is kleiner, met eigen maten
  // uit config.js (anders wordt de lijn heel plat en de tekst piepklein).
  const width = isOverlay ? OVERLAY.graphWidth : GRAPH.width;
  const height = isOverlay ? OVERLAY.graphHeight : GRAPH.height;
  const tickSpace = 24; // ruimte onder de grafiek voor de tijdlabels
  const totalHeight = height + tickSpace;
  const windowSeconds = INTENSITY.windowSeconds;
  const now = Date.now();

  // --- Afvlakken: gemiddelde over de laatste GRAPH.smoothSeconds ---
  // Alleen voor de lijn; het trendlabel rekent nog met de ruwe waarden.
  const smoothN = Math.max(
    1,
    Math.round(GRAPH.smoothSeconds / INTENSITY.bucketSeconds),
  );
  const shown = movingAverage(history, smoothN);

  // --- Y-as schaal ---
  // GRAPH.autoScale = true  -> zoals de Serial Plotter van Arduino: de
  //   onderkant is de LAAGSTE en de bovenkant de HOOGSTE waarde van de
  //   laatste GRAPH.autoScaleSeconds.
  //   Zo vult de lijn altijd de hele hoogte en zie je kleine verschillen.
  // GRAPH.autoScale = false -> onderkant is altijd 0, bovenkant de hoogste
  //   waarde (maar minstens GRAPH.minYMax).
  const shownValues = shown.map((p) => p.value);
  let minValue = 0;
  let maxValue = Math.max(GRAPH.minYMax, ...shownValues);

  // Voor de schaal kijken we alleen naar de laatste GRAPH.autoScaleSeconds.
  // Oudere stukken van de lijn die daarbuiten vallen, worden afgekapt
  // tegen de boven- of onderrand.
  const scaleFrom = now - GRAPH.autoScaleSeconds * 1000;
  const recentValues = shown
    .filter((p) => p.time >= scaleFrom)
    .map((p) => p.value);

  if (GRAPH.autoScale && recentValues.length > 0) {
    minValue = Math.min(...recentValues);
    maxValue = Math.max(...recentValues);
    // Bereik minstens GRAPH.minRange groot maken, zodat pure ruis bij
    // stilzitten niet wordt opgeblazen tot een wilde lijn.
    // (0 = precies zoals Arduino: altijd volledig ingezoomd.)
    const range = maxValue - minValue;
    if (range < GRAPH.minRange) {
      const extra = (GRAPH.minRange - range) / 2;
      minValue -= extra;
      maxValue += extra;
    }
    // Is alles precies gelijk (bereik 0)? Dan een klein bereik eromheen,
    // zodat we niet door 0 delen en de lijn in het midden staat.
    if (maxValue === minValue) {
      minValue -= 1;
      maxValue += 1;
    }
  }

  // Zet "seconden geleden" om naar een x-positie (rechts = nu).
  const xFor = (secondsAgo) => width - (secondsAgo / windowSeconds) * width;
  // Zet een waarde om naar een y-positie (onder = minValue, boven = maxValue).
  // Kleine marge boven en onder (4 px) zodat de lijn niet tegen de rand plakt.
  // Waarden buiten het bereik worden afgekapt (clamp) tegen de rand.
  const yFor = (value) => {
    const clamped = Math.min(Math.max(value, minValue), maxValue);
    return (
      height - 4 - ((clamped - minValue) / (maxValue - minValue)) * (height - 8)
    );
  };

  // --- De lijn: punten omzetten naar [x, y] en er een vloeiende bocht van maken ---
  const xy = shown.map((p) => [xFor((now - p.time) / 1000), yFor(p.value)]);
  const path = smoothPath(xy, GRAPH.curveTension, height);

  const label = TREND.labels[trend];

  // Allebei uit? Dan tekenen we helemaal niets.
  if (!showLabel && !showGraph) return null;

  return (
    <div className={`intensity ${isOverlay ? "intensity--overlay" : ""}`}>
      {/* Kop: titel (altijd, zolang label of grafiek zichtbaar is) */}
      <div className="intensity-title">Bewegingsintensiteit</div>

      {/* Label met pijltje */}
      {showLabel && (
        <div className="intensity-trend">
          {label.arrow && (
            <span className="intensity-arrow">{label.arrow}</span>
          )}
          {label.text}
        </div>
      )}

      {/* De grafiek zelf (SVG = tekening die meeschaalt met de schermbreedte) */}
      {showGraph && (
        <svg
          className="intensity-graph"
          viewBox={`0 0 ${width} ${totalHeight}`}
        >
          {/* Assen: links (verticaal) en onder (horizontaal) */}
          <line
            className="intensity-axis"
            x1="1"
            y1="0"
            x2="1"
            y2={height}
            stroke={GRAPH.axisColor}
            strokeWidth="2"
          />
          <line
            className="intensity-axis"
            x1="0"
            y1={height}
            x2={width}
            y2={height}
            stroke={GRAPH.axisColor}
            strokeWidth="2"
          />

          {/* De lijn van de intensiteit */}
          {history.length > 1 && (
            <path
              className="intensity-line"
              d={path}
              fill="none"
              stroke={GRAPH.lineColor}
              strokeWidth={GRAPH.lineWidth}
              strokeLinejoin="round"
            />
          )}

          {/* Tijdlabels onder de x-as (-4:00, -2:00, Now) */}
          {GRAPH.xTicks.map(([secondsAgo, text]) => (
            <text
              key={text}
              x={xFor(secondsAgo)}
              y={height + 18}
              textAnchor={secondsAgo === 0 ? "end" : "middle"}
              className="intensity-tick"
            >
              {text}
            </text>
          ))}
        </svg>
      )}

      {/* Debug-getallen om drempels af te stellen (aan/uit in config.js) */}
      {TREND.showDebug && !isOverlay && (
        <div className="intensity-debug">
          laatste seconde: {Math.round(stats.last)} · helling:{" "}
          {stats.slope.toFixed(1)}/s · recent − basis: {Math.round(stats.diff)}
        </div>
      )}
    </div>
  );
}
