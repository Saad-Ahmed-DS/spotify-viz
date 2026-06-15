/* =========================================================
   radar.js — spider/radar chart for audio features
   ========================================================= */

function renderRadar(data, selectedGenre) {
  const container = document.getElementById('radarChart');
  const size = Math.min(container.clientWidth || 360, container.clientHeight || 320);
  const W = size, H = size;
  const cx = W/2, cy = H/2, radius = size/2 - 40;

  const features = AUDIO_FEATURES;
  const N = features.length;
  const angleSlice = (Math.PI * 2) / N;

  // Compute averages per genre or all
  function avg(arr, col) { return d3.mean(arr, d => d[col]) || 0; }

  // Always show "All" + selected genre if any
  const datasets = [];

  // All data average
  const allVals = features.map(f => avg(data, f));
  datasets.push({ label: 'All Tracks', color: '#b3b3b3', vals: allVals });

  // Selected genre
  if (selectedGenre && selectedGenre !== 'all') {
    const gData = data.filter(d => d.track_genre === selectedGenre);
    const gVals = features.map(f => avg(gData, f));
    datasets.push({ label: selectedGenre, color: '#1db954', vals: gVals });
  } else {
    // Top 3 genres by count
    const gc = d3.rollup(data, v=>v.length, d=>d.track_genre);
    const top3 = Array.from(gc).sort((a,b)=>b[1]-a[1]).slice(1,4);
    const colors = ['#1db954','#7c6af7','#f7874a'];
    top3.forEach(([g], i) => {
      const gData = data.filter(d => d.track_genre === g);
      const gVals = features.map(f => avg(gData, f));
      datasets.push({ label: g, color: colors[i], vals: gVals });
    });
  }

  d3.select(container).selectAll('*').remove();

  const svg = d3.select(container).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio','xMidYMid meet');

  const g = svg.append('g').attr('transform', `translate(${cx},${cy})`);

  const rScale = d3.scaleLinear().domain([0,1]).range([0, radius]);

  // Web lines
  const levels = 5;
  for (let lv = 1; lv <= levels; lv++) {
    const r = radius * lv / levels;
    const pts = features.map((_,i) => {
      const a = angleSlice * i - Math.PI/2;
      return [r * Math.cos(a), r * Math.sin(a)];
    }).map(p => p.join(',')).join(' ');
    g.append('polygon').attr('points', pts)
      .attr('fill','none').attr('stroke','#2c2c2c').attr('stroke-width',1);
  }

  // Axes
  features.forEach((f, i) => {
    const a = angleSlice * i - Math.PI/2;
    const x2 = radius * Math.cos(a), y2 = radius * Math.sin(a);
    g.append('line').attr('x1',0).attr('y1',0).attr('x2',x2).attr('y2',y2)
      .attr('stroke','#2c2c2c').attr('stroke-width',1);
    // Label
    const lx = (radius+18) * Math.cos(a);
    const ly = (radius+18) * Math.sin(a);
    g.append('text').attr('x',lx).attr('y',ly)
      .attr('text-anchor','middle').attr('dominant-baseline','middle')
      .attr('fill','#b3b3b3').attr('font-size', 10)
      .text(f);
  });

  // Draw datasets
  datasets.forEach(({ label, color, vals }) => {
    const pts = vals.map((v, i) => {
      const a = angleSlice * i - Math.PI/2;
      const r = rScale(Math.min(v, 1));
      return [r * Math.cos(a), r * Math.sin(a)];
    });
    const ptStr = pts.map(p => p.join(',')).join(' ');

    g.append('polygon').attr('points', ptStr)
      .attr('class','radar-area').attr('fill', color).attr('stroke', color)
      .attr('stroke-width', 1.5);

    // Dots on vertices
    pts.forEach(([px,py], i) => {
      g.append('circle').attr('cx',px).attr('cy',py).attr('r',3)
        .attr('fill',color).attr('stroke','#0d0d0d').attr('stroke-width',1)
        .on('mouseover', ev =>
          showTip(`<strong>${label}</strong><br>${features[i]}: ${fmtNum(vals[i])}`, ev))
        .on('mousemove', moveTip)
        .on('mouseout', hideTip);
    });
  });

  // Legend
  const legend = svg.append('g').attr('transform',`translate(8, ${H-8 - datasets.length*18})`);
  datasets.forEach(({label,color},i) => {
    legend.append('rect').attr('x',0).attr('y',i*18).attr('width',10).attr('height',10)
      .attr('fill',color).attr('rx',2);
    legend.append('text').attr('x',14).attr('y',i*18+9)
      .attr('fill','#b3b3b3').attr('font-size',10).text(label);
  });
}
