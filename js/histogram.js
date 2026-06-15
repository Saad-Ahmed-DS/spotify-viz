/* =========================================================
   histogram.js — popularity distribution
   ========================================================= */

function renderHistogram(data) {
  const container = document.getElementById('histChart');
  const W = container.clientWidth  || 380;
  const H = container.clientHeight || 300;
  const margin = {top:20, right:20, bottom:50, left:50};
  const iW = W - margin.left - margin.right;
  const iH = H - margin.top  - margin.bottom;

  d3.select(container).selectAll('*').remove();

  const svg = d3.select(container).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio','xMidYMid meet');

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const xScale = d3.scaleLinear().domain([0, 100]).range([0, iW]);

  const bins = d3.bin()
    .domain(xScale.domain())
    .thresholds(xScale.ticks(20))
    (data.map(d => d.popularity));

  const yMax = d3.max(bins, d => d.length);
  const yScale = d3.scaleLinear().domain([0, yMax]).range([iH, 0]).nice();

  // Grid
  g.append('g').attr('class','grid')
    .call(d3.axisLeft(yScale).tickSize(-iW).tickFormat('').ticks(5));

  // Bars
  g.selectAll('rect').data(bins).join('rect')
    .attr('class','bar')
    .attr('x', d => xScale(d.x0) + 1)
    .attr('width', d => Math.max(0, xScale(d.x1) - xScale(d.x0) - 2))
    .attr('y', d => yScale(d.length))
    .attr('height', d => iH - yScale(d.length))
    .attr('fill', d => d3.interpolatePlasma(d.x0 / 100))
    .attr('rx', 2)
    .on('mouseover', (event,d) => {
      showTip(
        `<strong>Popularity ${d.x0}–${d.x1}</strong><br>${d.length.toLocaleString()} tracks`,
        event
      );
    })
    .on('mousemove', moveTip)
    .on('mouseout', hideTip);

  // Mean line
  const meanPop = d3.mean(data, d => d.popularity);
  if (meanPop !== undefined) {
    g.append('line')
      .attr('x1', xScale(meanPop)).attr('x2', xScale(meanPop))
      .attr('y1', 0).attr('y2', iH)
      .attr('stroke', '#1db954').attr('stroke-dasharray','4,3').attr('stroke-width',1.5);
    g.append('text')
      .attr('x', xScale(meanPop)+4).attr('y', 12)
      .attr('fill','#1db954').attr('font-size',10)
      .text(`avg ${fmtNum(meanPop,1)}`);
  }

  // Axes
  g.append('g').attr('class','axis').attr('transform',`translate(0,${iH})`)
    .call(d3.axisBottom(xScale).ticks(10));
  g.append('g').attr('class','axis').call(d3.axisLeft(yScale).ticks(5).tickFormat(d3.format(',~f')));

  // Labels
  g.append('text').attr('x',iW/2).attr('y',iH+38)
    .attr('text-anchor','middle').attr('fill','#b3b3b3').attr('font-size',12)
    .text('Popularity Score');
  g.append('text').attr('transform','rotate(-90)').attr('x',-iH/2).attr('y',-38)
    .attr('text-anchor','middle').attr('fill','#b3b3b3').attr('font-size',12)
    .text('Track Count');
}
