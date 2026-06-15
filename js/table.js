/* =========================================================
   table.js — sortable, searchable track table
   ========================================================= */

const tableState = { sortCol: 'popularity', sortDir: -1 };

function renderTable(data) {
  const q = state.search;
  let rows = q
    ? data.filter(d =>
        d.track_name.toLowerCase().includes(q) ||
        d.artists.toLowerCase().includes(q))
    : data;

  rows = [...rows].sort((a,b) => {
    const v = tableState.sortDir;
    const col = tableState.sortCol;
    if (typeof a[col] === 'number') return v*(a[col]-b[col]);
    return v*String(a[col]).localeCompare(String(b[col]));
  });

  const PAGE = 200; // show first 200 rows for perf
  const shown = rows.slice(0, PAGE);

  const cols = [
    { key:'track_name',   label:'Track' },
    { key:'artists',      label:'Artists' },
    { key:'track_genre',  label:'Genre' },
    { key:'popularity',   label:'Popularity' },
    { key:'danceability', label:'Dance' },
    { key:'energy',       label:'Energy' },
    { key:'valence',      label:'Valence' },
    { key:'tempo',        label:'Tempo' },
    { key:'duration_ms',  label:'Duration' },
    { key:'explicit',     label:'Explicit' },
  ];

  const wrap = document.getElementById('trackTable');
  wrap.innerHTML = '';

  // Row count info
  const info = document.createElement('p');
  info.style.cssText = 'color:#6a6a6a;font-size:12px;margin-bottom:8px;';
  info.textContent = `Showing ${shown.length.toLocaleString()} of ${rows.length.toLocaleString()} tracks`;
  wrap.appendChild(info);

  const table = document.createElement('table');
  table.className = 'data-table';

  // Head
  const thead = table.createTHead();
  const hr = thead.insertRow();
  cols.forEach(c => {
    const th = document.createElement('th');
    th.textContent = c.label;
    if (tableState.sortCol === c.key)
      th.className = tableState.sortDir > 0 ? 'sort-asc' : 'sort-desc';
    th.addEventListener('click', () => {
      if (tableState.sortCol === c.key) tableState.sortDir *= -1;
      else { tableState.sortCol = c.key; tableState.sortDir = -1; }
      renderTable(data);
    });
    hr.appendChild(th);
  });

  // Body
  const tbody = table.createTBody();
  shown.forEach(d => {
    const tr = tbody.insertRow();
    cols.forEach(c => {
      const td = tr.insertCell();
      if (c.key === 'popularity') {
        td.innerHTML = `<span class="pop-bar" style="width:${d.popularity}px"></span>${d.popularity}`;
      } else if (c.key === 'duration_ms') {
        td.textContent = fmtMs(d.duration_ms);
      } else if (c.key === 'explicit') {
        td.textContent = d.explicit ? '🔞' : '—';
        td.style.textAlign = 'center';
      } else if (['danceability','energy','valence'].includes(c.key)) {
        td.textContent = fmtNum(d[c.key]);
      } else if (c.key === 'tempo') {
        td.textContent = fmtNum(d.tempo, 1);
      } else {
        td.textContent = d[c.key];
      }
    });
  });

  wrap.appendChild(table);
}
