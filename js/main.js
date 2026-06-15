/* =========================================================
   main.js — data loading, filtering, orchestration
   ========================================================= */

(async function () {

  // ── 1. Load CSV ─────────────────────────────────────
  let raw;
  try {
    raw = await d3.csv('data/spotify-tracks-dataset-detailed.csv', d => ({
      track_id:          d.track_id,
      artists:           d.artists,
      album_name:        d.album_name,
      track_name:        d.track_name,
      popularity:        +d.popularity,
      duration_ms:       +d.duration_ms,
      explicit:          d.explicit === 'TRUE' || d.explicit === 'true',
      danceability:      +d.danceability,
      energy:            +d.energy,
      key:               +d.key,
      loudness:          +d.loudness,
      mode:              +d.mode,
      speechiness:       +d.speechiness,
      acousticness:      +d.acousticness,
      instrumentalness:  +d.instrumentalness,
      liveness:          +d.liveness,
      valence:           +d.valence,
      tempo:             +d.tempo,
      time_signature:    +d.time_signature,
      track_genre:       d.track_genre,
    }));
  } catch(e) {
    document.getElementById('loadingOverlay').innerHTML =
      `<div class="loader-card">
        <p class="loader-text" style="color:#e85d75">⚠ Could not load dataset</p>
        <p class="loader-sub">Make sure <code>data/spotify-tracks-dataset-detailed.csv</code> exists in the project folder.</p>
       </div>`;
    return;
  }

  state.raw = raw;

  // ── 2. Build genre list ──────────────────────────────
  const genres = Array.from(new Set(raw.map(d => d.track_genre))).sort();
  state.genreScale = makeGenreScale(genres);

  const genreSelect = document.getElementById('genreFilter');
  genres.forEach(g => {
    const opt = document.createElement('option');
    opt.value = g; opt.textContent = g;
    genreSelect.appendChild(opt);
  });

  // ── 3. Populate axis selectors ───────────────────────
  const axisFields = ['danceability','energy','valence','acousticness',
    'instrumentalness','liveness','speechiness','tempo','loudness','popularity'];
  ['xAxisSel','yAxisSel'].forEach((id, i) => {
    const sel = document.getElementById(id);
    axisFields.forEach((f, j) => {
      const opt = document.createElement('option');
      opt.value = f; opt.textContent = f;
      if ((i===0 && j===1)||(i===1 && j===0)) opt.selected = true;
      sel.appendChild(opt);
    });
  });

  // ── 4. Header stats ──────────────────────────────────
  document.getElementById('totalTracks').textContent  = raw.length.toLocaleString();
  document.getElementById('totalArtists').textContent = new Set(raw.map(d=>d.artists)).size.toLocaleString();
  document.getElementById('totalGenres').textContent  = genres.length;

  // ── 5. Initial render ────────────────────────────────
  applyFilters();
  hideLoading();

  // ── 6. Filter event listeners ────────────────────────
  document.getElementById('genreFilter').addEventListener('change', e => {
    state.genre = e.target.value; applyFilters();
  });
  document.getElementById('explicitFilter').addEventListener('change', e => {
    state.explicit = e.target.value; applyFilters();
  });
  const popSlider = document.getElementById('popularitySlider');
  popSlider.addEventListener('input', e => {
    state.popularity = +e.target.value;
    document.getElementById('popularityVal').textContent = state.popularity;
    applyFilters();
  });
  document.getElementById('resetBtn').addEventListener('click', resetFilters);
  document.getElementById('searchBox').addEventListener('input', e => {
    state.search = e.target.value.toLowerCase();
    renderTable(state.filtered);
  });

  // Axis change → re-draw scatter
  ['xAxisSel','yAxisSel','colorSel'].forEach(id => {
    document.getElementById(id).addEventListener('change', () => {
      renderScatter(state.filtered);
    });
  });

})();

// ── Filter logic ─────────────────────────────────────────
function applyFilters() {
  let data = state.raw;

  if (state.genre !== 'all')
    data = data.filter(d => d.track_genre === state.genre);

  if (state.explicit !== 'all')
    data = data.filter(d => d.explicit === (state.explicit === 'true'));

  data = data.filter(d => d.popularity >= state.popularity);

  state.filtered = data;
  const cnt = data.length;
  document.getElementById('filterCount').textContent =
    cnt === state.raw.length ? '' : `${cnt.toLocaleString()} tracks shown`;

  renderAll(data);
}

function resetFilters() {
  state.genre = 'all';  state.popularity = 0; state.explicit = 'all';
  document.getElementById('genreFilter').value    = 'all';
  document.getElementById('explicitFilter').value = 'all';
  document.getElementById('popularitySlider').value = 0;
  document.getElementById('popularityVal').textContent = '0';
  document.getElementById('filterCount').textContent = '';
  applyFilters();
}

function renderAll(data) {
  renderScatter(data);
  renderGenreBar(data);
  renderRadar(data, state.genre === 'all' ? null : state.genre);
  renderHistogram(data);
  renderBubble(data);
  renderHeatmap(data);
  renderViolin(data);
  renderTable(data);
}

function hideLoading() {
  document.getElementById('loadingOverlay').classList.add('hidden');
}
