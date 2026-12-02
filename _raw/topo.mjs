// Curvas topográficas suaves (la Sabana / gráficas del festival) → SVG liviano
import { contours } from 'd3-contour';
import fs from 'fs';
const W = 100, H = 64, PAD = 4;
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const G = 8, grid = Array.from({ length: (G + 2) * (G + 2) }, rnd);
const sm = (t) => t * t * (3 - 2 * t);
function noise(x, y) { const gx = x * G, gy = y * G, x0 = Math.floor(gx), y0 = Math.floor(gy); const fx = sm(gx - x0), fy = sm(gy - y0); const g = (i, j) => grid[(j + 1) * (G + 2) + (i + 1)] ?? .5; return g(x0, y0) * (1 - fx) * (1 - fy) + g(x0 + 1, y0) * fx * (1 - fy) + g(x0, y0 + 1) * (1 - fx) * fy + g(x0 + 1, y0 + 1) * fx * fy; }
const FW = W + PAD * 2, FH = H + PAD * 2;
const v = new Float64Array(FW * FH);
for (let y = 0; y < FH; y++) for (let x = 0; x < FW; x++) { const nx = (x - PAD) / W, ny = (y - PAD) / H; v[y * FW + x] = noise(nx * .5 + .1, ny * .45 + .1) * .55 + Math.exp(-((nx - .74) ** 2 * 1.4 + (ny - .42) ** 2) * 7) * .55 + Math.exp(-((nx - .18) ** 2 + (ny - .85) ** 2) * 10) * .3; }
const th = Array.from({ length: 12 }, (_, i) => .3 + i * .055);
const cs = contours().size([FW, FH]).thresholds(th)(v);
const S = 24;
const smooth = (ring) => { // curvas cuadráticas por puntos medios
  const p = ring.map(([x, y]) => [(x - PAD) * S, (y - PAD) * S]);
  const n = p.length; if (n < 4) return '';
  const mid = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const f = (q) => `${q[0].toFixed(0)},${q[1].toFixed(0)}`;
  let d = 'M' + f(mid(p[n - 2], p[0]));
  for (let i = 0; i < n - 1; i++) d += 'Q' + f(p[i]) + ' ' + f(mid(p[i], p[i + 1]));
  return d + 'Z';
};
const paths = cs.map((c) => c.coordinates.map((poly) => poly.map(smooth).join('')).join('')).filter(Boolean);
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W * S} ${H * S}" preserveAspectRatio="xMidYMid slice" fill="none" stroke="#16140F" stroke-width="2.2">${paths.map((d) => `<path d="${d}"/>`).join('')}</svg>`;
fs.writeFileSync('src/assets/img/topo.svg', svg);
console.log((svg.length / 1024).toFixed(0) + ' KB');
