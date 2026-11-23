// =====================================================================
//  smooth.js — GRAFIEK RUSTIGER MAKEN
// =====================================================================

// Voortschrijdend gemiddelde: elk punt wordt het gemiddelde van zichzelf
// en de 'windowSize - 1' punten ervoor. Losse uitschieters worden zo
// uitgesmeerd over een paar seconden.
//
//  Voorbeeld met windowSize 3:
//   [0, 0, 900, 0, 0]  ->  [0, 0, 300, 300, 300]
export function movingAverage(points, windowSize) {
  if (windowSize <= 1) return points;
  return points.map((p, i) => {
    const start = Math.max(0, i - windowSize + 1);
    const slice = points.slice(start, i + 1);
    const avg = slice.reduce((sum, q) => sum + q.value, 0) / slice.length;
    return { time: p.time, value: avg };
  });
}

// Maakt van een lijst [x, y]-punten een vloeiend SVG-pad (bochten in
// plaats van scherpe hoeken). Techniek: Catmull-Rom-spline, omgezet
// naar Bézier-curves. 'tension' 0 = rechte lijnen, 1 = heel rond.
// 'yMax' (de x-as) voorkomt dat een bocht onder de nullijn doorschiet.
export function smoothPath(xy, tension = 0.5, yMax = Infinity) {
  if (xy.length < 2) return "";
  const f = (n) => n.toFixed(1);
  let d = `M ${f(xy[0][0])},${f(xy[0][1])}`;
  for (let i = 0; i < xy.length - 1; i++) {
    const p0 = xy[i - 1] || xy[i];
    const p1 = xy[i];
    const p2 = xy[i + 1];
    const p3 = xy[i + 2] || p2;
    const k = tension / 6;
    const c1x = p1[0] + (p2[0] - p0[0]) * k;
    const c1y = Math.min(yMax, p1[1] + (p2[1] - p0[1]) * k);
    const c2x = p2[0] - (p3[0] - p1[0]) * k;
    const c2y = Math.min(yMax, p2[1] - (p3[1] - p1[1]) * k);
    d += ` C ${f(c1x)},${f(c1y)} ${f(c2x)},${f(c2y)} ${f(p2[0])},${f(p2[1])}`;
  }
  return d;
}
