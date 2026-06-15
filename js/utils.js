/* =========================================================
   utils.js — shared helpers
   ========================================================= */

const AUDIO_FEATURES = [
  'danceability','energy','speechiness',
  'acousticness','instrumentalness','liveness','valence'
];

const NUMERIC_COLS = [
  'popularity','duration_ms','danceability','energy',
  'loudness','speechiness','acousticness','instrumentalness',
  'liveness','valence','tempo'
];

// ── Tooltip ────────────────────────────────────────────
const tip = d3.select('#tooltip');

function showTip(html, event) {
  tip.html(html).style('opacity', 1);
  moveTip(event);
}
function moveTip(event) {
  const [mx, my] = d3.pointer(event, document.body);
  tip.style('left', (mx + 14) + 'px').style('top', (my - 10) + 'px');
}
function hideTip() { tip.style('opacity', 0); }

// ── Color scales ───────────────────────────────────────
const GENRE_PALETTE = d3.schemeTableau10.concat(d3.schemePastel2);

function makeGenreScale(genres) {
  return d3.scaleOrdinal().domain(genres).range(GENRE_PALETTE);
}

// ── Format helpers ─────────────────────────────────────
function fmtMs(ms) {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000).toString().padStart(2,'0');
  return `${m}:${s}`;
}
function fmtNum(n, dec=2) { return (+n).toFixed(dec); }

// ── Global app state ───────────────────────────────────
const state = {
  raw: [],          // full dataset
  filtered: [],     // after filters
  genre: 'all',
  popularity: 0,
  explicit: 'all',
  search: '',
  activeGenre: null,
  genreScale: null,
};

// ── Pearson correlation ────────────────────────────────
function pearson(arr, colA, colB) {
  const n = arr.length;
  if (!n) return 0;
  let sx=0, sy=0, sxy=0, sx2=0, sy2=0;
  for (const d of arr) {
    const x = +d[colA], y = +d[colB];
    sx += x; sy += y; sxy += x*y;
    sx2 += x*x; sy2 += y*y;
  }
  const num = n*sxy - sx*sy;
  const den = Math.sqrt((n*sx2 - sx*sx) * (n*sy2 - sy*sy));
  return den === 0 ? 0 : num/den;
}

// ── Sample data for performance (scatter) ─────────────
function sample(arr, n) {
  if (arr.length <= n) return arr;
  const step = Math.floor(arr.length / n);
  return arr.filter((_, i) => i % step === 0).slice(0, n);
}
