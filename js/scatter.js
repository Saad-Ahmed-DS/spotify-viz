/* =========================================================
   scatter.js — interactive scatter plot with brush
   ========================================================= */

function renderScatter(data) {
  const container = document.getElementById('scatterChart');
  const W = container.clientWidth  || 600;
  const H = container.clientHeight || 320;
  const margin = {top:20, right:30, bottom:50, left:55};
  const iW = W - margin.left - margin.right;
  const iH = H - margin.top  - margin.bottom;

  const xCol    = document.getElementById('xAxisSel').value || 'energy';
  const yCol    = document.getElementById('yAxisSel').value || 'danceability';
  const colorBy = document.getElementById('colorSel').value || 'genre';

  // Sample for performance
  const pts = sample(data, 3000);

  d3.select(container).selectAll('*').remove();

  const svg = d3.select(container).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio','xMidYMid meet');

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  // Scales
  const xExt = d3.extent(pts, d => d[xCol]);
  const yExt = d3.extent(pts, d => d[yCol]);
  const xPad = (xExt[1]-xExt[0]) * .04;
  const yPad = (yExt[1]-yExt[0]) * .04;

  const xScale = d3.scaleLinear().domain([xExt[0]-xPad, xExt[1]+xPad]).range([0, iW]);
  const yScale = d3.scaleLinear().domain([yExt[0]-yPad, yExt[1]+yPad]).range([iH, 0]);

  let colorScale;
  if (colorBy === 'genre') {
    colorScale = state.genreScale;
  } else {
    colorScale = d3.scaleSequential(d3.interpolatePlasma).domain([0,100]);
  }

  // Grid
  g.append('g').attr('class','grid')
    .attr('transform', `translate(0,${iH})`)
    .call(d3.axisBottom(xScale).tickSize(-iH).tickFormat(''));
  g.append('g').attr('class','grid')
    .call(d3.axisLeft(yScale).tickSize(-iW).tickFormat(''));

  // Axes
  g.append('g').attr('class','axis').attr('transform',`translate(0,${iH})`)
    .call(d3.axisBottom(xScale).ticks(6));
  g.append('g').attr('class','axis').call(d3.axisLeft(yScale).ticks(6));

  // Axis labels
  g.append('text').attr('x', iW/2).attr('y', iH+40)
    .attr('text-anchor','middle').attr('fill','#b3b3b3').attr('font-size',12)
    .text(xCol);
  g.append('text').attr('transform','rotate(-90)')
    .attr('x',-iH/2).attr('y',-42)
    .attr('text-anchor','middle').attr('fill','#b3b3b3').attr('font-size',12)
    .text(yCol);

  // Dots
  const dotsG = g.append('g');
  dotsG.selectAll('circle').data(pts).join('circle')
    .attr('class','dot')
    .attr('cx', d => xScale(d[xCol]))
    .attr('cy', d => yScale(d[yCol]))
    .attr('r', 3.5)
    .attr('fill', d => colorBy === 'genre' ? colorScale(d.track_genre) : colorScale(d.popularity))
    .attr('opacity', 0.72)
    .on('mouseover', (event, d) => {
      showTip(`
        <strong>${d.track_name}</strong>
        ${d.artists}<br>
        Genre: ${d.track_genre}<br>
        ${xCol}: ${fmtNum(d[xCol])}<br>
        ${yCol}: ${fmtNum(d[yCol])}<br>
        Popularity: ${d.popularity}
      `, event);
    })
    .on('mousemove', moveTip)
    .on('mouseout', hideTip);

  // Brush
  const brush = d3.brush()
    .extent([[0,0],[iW,iH]])
    .on('end', brushed);

  const brushG = g.append('g').attr('class','brush').call(brush);

  function brushed({selection}) {
    if (!selection) {
      dotsG.selectAll('circle').attr('opacity', 0.72);
      return;
    }
    const [[x0,y0],[x1,y1]] = selection;
    dotsG.selectAll('circle').attr('opacity', d => {
      const cx = xScale(d[xCol]), cy = yScale(d[yCol]);
      return (cx>=x0 && cx<=x1 && cy>=y0 && cy<=y1) ? 1 : 0.12;
    });
  }
}
