/* =========================================================
   heatmap.js — correlation heatmap between numeric features
   ========================================================= */

function renderHeatmap(data) {
  const container = document.getElementById('heatmapChart');
  const W = container.clientWidth  || 700;
  const H = container.clientHeight || 320;
  const cols = ['popularity','danceability','energy','loudness',
                 'acousticness','instrumentalness','liveness','valence','tempo','speechiness'];

  const margin = {top:10, right:10, bottom:80, left:90};
  const iW = W - margin.left - margin.right;
  const iH = H - margin.top  - margin.bottom;

  d3.select(container).selectAll('*').remove();

  const svg = d3.select(container).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio','xMidYMid meet');

  const g = svg.append('g').attr('transform',`translate(${margin.left},${margin.top})`);

  const cellW = iW / cols.length;
  const cellH = iH / cols.length;

  // Compute all correlations (sample for speed)
  const s = sample(data, 5000);
  const matrix = cols.map(c1 => cols.map(c2 => ({ c1, c2, r: pearson(s, c1, c2) })));

  // Color scale
  const colorScale = d3.scaleDiverging(d3.interpolateRdYlGn).domain([-1,0,1]);

  // Cells
  const flat = matrix.flat();
  g.selectAll('rect').data(flat).join('rect')
    .attr('x',  d => cols.indexOf(d.c2) * cellW)
    .attr('y',  d => cols.indexOf(d.c1) * cellH)
    .attr('width',  cellW - 1)
    .attr('height', cellH - 1)
    .attr('fill', d => colorScale(d.r))
    .attr('rx', 2)
    .on('mouseover', (event, d) => {
      showTip(`<strong>${d.c1} × ${d.c2}</strong><br>r = ${fmtNum(d.r)}`, event);
    })
    .on('mousemove', moveTip)
    .on('mouseout', hideTip);

  // Value text
  g.selectAll('.cell-text').data(flat).join('text')
    .attr('class','cell-text')
    .attr('x', d => cols.indexOf(d.c2) * cellW + cellW/2)
    .attr('y', d => cols.indexOf(d.c1) * cellH + cellH/2 + 4)
    .attr('text-anchor','middle').attr('font-size', Math.min(cellW,cellH)*0.28)
    .attr('fill', d => Math.abs(d.r) > 0.4 ? '#000' : '#fff')
    .text(d => fmtNum(d.r));

  // X axis labels (bottom)
  g.selectAll('.x-lbl').data(cols).join('text')
    .attr('class','x-lbl')
    .attr('x', (_, i) => i * cellW + cellW/2)
    .attr('y', iH + 14)
    .attr('text-anchor','end')
    .attr('transform', (_, i) => `rotate(-40, ${i*cellW+cellW/2}, ${iH+14})`)
    .attr('fill','#b3b3b3').attr('font-size',11)
    .text(d => d);

  // Y axis labels
  g.selectAll('.y-lbl').data(cols).join('text')
    .attr('class','y-lbl')
    .attr('x', -6)
    .attr('y', (_, i) => i * cellH + cellH/2 + 4)
    .attr('text-anchor','end')
    .attr('fill','#b3b3b3').attr('font-size',11)
    .text(d => d);

  // Color legend
  const lgW = 140, lgH = 10;
  const lgG = svg.append('g').attr('transform',`translate(${W - margin.right - lgW},${H - 20})`);
  const defs = svg.append('defs');
  const gradId = 'heatGrad';
  const grad = defs.append('linearGradient').attr('id', gradId);
  [[-1,'#d73027'],[0,'#ffffbf'],[1,'#1a9850']].forEach(([off, col]) => {
    grad.append('stop').attr('offset', `${(off+1)/2*100}%`).attr('stop-color', col);
  });
  lgG.append('rect').attr('width',lgW).attr('height',lgH)
    .attr('fill',`url(#${gradId})`).attr('rx',2);
  lgG.append('text').attr('x',0).attr('y',-3).attr('fill','#6a6a6a').attr('font-size',9).text('-1');
  lgG.append('text').attr('x',lgW/2).attr('y',-3).attr('text-anchor','middle')
    .attr('fill','#6a6a6a').attr('font-size',9).text('0');
  lgG.append('text').attr('x',lgW).attr('y',-3).attr('text-anchor','end')
    .attr('fill','#6a6a6a').attr('font-size',9).text('+1');
}
