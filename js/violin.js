/* =========================================================
   violin.js — box plot of tempo across top genres
   (simplified violin using quantile bands)
   ========================================================= */

function renderViolin(data) {
  const container = document.getElementById('violinChart');
  const W = container.clientWidth  || 380;
  const H = container.clientHeight || 320;
  const margin = {top:20, right:20, bottom:80, left:55};
  const iW = W - margin.left - margin.right;
  const iH = H - margin.top  - margin.bottom;

  // Top 8 genres by count
  const gc = d3.rollup(data, v=>v.length, d=>d.track_genre);
  const top8 = Array.from(gc).sort((a,b)=>b[1]-a[1]).slice(0,8).map(d=>d[0]);
  const sub = data.filter(d => top8.includes(d.track_genre));

  // Compute box stats
  const stats = top8.map(genre => {
    const vals = sub.filter(d=>d.track_genre===genre).map(d=>d.tempo).sort(d3.ascending);
    if (!vals.length) return null;
    const q1 = d3.quantile(vals, .25);
    const med = d3.quantile(vals, .5);
    const q3 = d3.quantile(vals, .75);
    const iqr = q3 - q1;
    const lo = d3.min(vals.filter(v=>v >= q1-1.5*iqr));
    const hi = d3.max(vals.filter(v=>v <= q3+1.5*iqr));
    const outliers = vals.filter(v=>v < lo || v > hi);
    return { genre, q1, med, q3, lo, hi, outliers };
  }).filter(Boolean);

  d3.select(container).selectAll('*').remove();

  const svg = d3.select(container).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio','xMidYMid meet');

  const g = svg.append('g').attr('transform',`translate(${margin.left},${margin.top})`);

  const xScale = d3.scaleBand().domain(top8).range([0, iW]).padding(0.35);
  const yScale = d3.scaleLinear()
    .domain([d3.min(stats,d=>d.lo)*0.95, d3.max(stats,d=>d.hi)*1.02]).nice()
    .range([iH, 0]);

  // Grid
  g.append('g').attr('class','grid')
    .call(d3.axisLeft(yScale).tickSize(-iW).tickFormat('').ticks(5));

  const bW = xScale.bandwidth();

  stats.forEach(d => {
    const x = xScale(d.genre) + bW/2;
    const col = state.genreScale(d.genre);

    // Whiskers
    g.append('line').attr('x1',x).attr('x2',x)
      .attr('y1',yScale(d.lo)).attr('y2',yScale(d.hi))
      .attr('stroke',col).attr('stroke-width',1.5);

    // Box (IQR)
    g.append('rect')
      .attr('x', xScale(d.genre)).attr('y', yScale(d.q3))
      .attr('width', bW).attr('height', yScale(d.q1)-yScale(d.q3))
      .attr('fill', col).attr('fill-opacity',.35)
      .attr('stroke', col).attr('stroke-width',1.5).attr('rx',3)
      .on('mouseover', (event) => {
        showTip(`
          <strong>${d.genre}</strong><br>
          Median: ${fmtNum(d.med,1)} BPM<br>
          Q1–Q3: ${fmtNum(d.q1,1)} – ${fmtNum(d.q3,1)}<br>
          Range: ${fmtNum(d.lo,1)} – ${fmtNum(d.hi,1)}
        `, event);
      })
      .on('mousemove', moveTip)
      .on('mouseout', hideTip);

    // Median line
    g.append('line').attr('x1',xScale(d.genre)).attr('x2',xScale(d.genre)+bW)
      .attr('y1',yScale(d.med)).attr('y2',yScale(d.med))
      .attr('stroke','#fff').attr('stroke-width',2);

    // Outliers (sample max 20)
    const outSample = d.outliers.slice(0,20);
    g.selectAll(null).data(outSample).join('circle')
      .attr('cx', () => x + (Math.random()-.5)*bW*.6)
      .attr('cy', v => yScale(v))
      .attr('r', 2).attr('fill',col).attr('opacity',.5);
  });

  // Axes
  g.append('g').attr('class','axis').attr('transform',`translate(0,${iH})`)
    .call(d3.axisBottom(xScale))
    .selectAll('text')
      .attr('transform','rotate(-35)').attr('text-anchor','end').attr('dy','0.3em');

  g.append('g').attr('class','axis').call(d3.axisLeft(yScale).ticks(6));

  // Y label
  g.append('text').attr('transform','rotate(-90)').attr('x',-iH/2).attr('y',-42)
    .attr('text-anchor','middle').attr('fill','#b3b3b3').attr('font-size',12)
    .text('Tempo (BPM)');
}
