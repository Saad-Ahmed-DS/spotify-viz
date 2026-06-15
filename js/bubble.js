/* =========================================================
   bubble.js — top artists bubble chart
   ========================================================= */

function renderBubble(data) {
  const container = document.getElementById('bubbleChart');
  const W = container.clientWidth  || 380;
  const H = container.clientHeight || 320;
  const margin = {top:20, right:20, bottom:50, left:60};
  const iW = W - margin.left - margin.right;
  const iH = H - margin.top  - margin.bottom;

  // Aggregate: top 20 artists by avg popularity, bubble = track count
  const artistMap = d3.rollup(data,
    v => ({ count: v.length, avgPop: d3.mean(v, d=>d.popularity), avgEnergy: d3.mean(v, d=>d.energy) }),
    d => d.artists
  );
  const artists = Array.from(artistMap, ([name, stats]) => ({ name, ...stats }))
    .filter(d => d.count >= 2)
    .sort((a,b) => b.avgPop - a.avgPop)
    .slice(0, 20);

  d3.select(container).selectAll('*').remove();

  const svg = d3.select(container).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio','xMidYMid meet');

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const xScale = d3.scaleLinear()
    .domain(d3.extent(artists, d=>d.avgEnergy)).nice()
    .range([0, iW]);
  const yScale = d3.scaleLinear()
    .domain([d3.min(artists,d=>d.avgPop)*0.9, 100]).nice()
    .range([iH, 0]);
  const rScale = d3.scaleSqrt()
    .domain([0, d3.max(artists,d=>d.count)])
    .range([4, 22]);

  // Grid
  g.append('g').attr('class','grid')
    .call(d3.axisLeft(yScale).tickSize(-iW).tickFormat('').ticks(5));
  g.append('g').attr('class','grid')
    .attr('transform',`translate(0,${iH})`)
    .call(d3.axisBottom(xScale).tickSize(-iH).tickFormat('').ticks(5));

  // Bubbles
  g.selectAll('circle').data(artists).join('circle')
    .attr('cx', d => xScale(d.avgEnergy))
    .attr('cy', d => yScale(d.avgPop))
    .attr('r',  d => rScale(d.count))
    .attr('fill', d => state.genreScale(d.name.split(',')[0]) || '#1db954')
    .attr('opacity', 0.78)
    .attr('stroke','rgba(255,255,255,.15)').attr('stroke-width',1)
    .style('cursor','pointer')
    .on('mouseover', (event, d) => {
      showTip(`
        <strong>${d.name}</strong><br>
        Avg Popularity: ${fmtNum(d.avgPop,1)}<br>
        Avg Energy: ${fmtNum(d.avgEnergy)}<br>
        Tracks: ${d.count}
      `, event);
    })
    .on('mousemove', moveTip)
    .on('mouseout', hideTip);

  // Artist labels for top 8
  artists.slice(0,8).forEach(d => {
    g.append('text')
      .attr('x', xScale(d.avgEnergy))
      .attr('y', yScale(d.avgPop) - rScale(d.count) - 3)
      .attr('text-anchor','middle').attr('font-size',9).attr('fill','#b3b3b3')
      .text(d.name.length > 14 ? d.name.slice(0,13)+'…' : d.name);
  });

  // Axes
  g.append('g').attr('class','axis').attr('transform',`translate(0,${iH})`)
    .call(d3.axisBottom(xScale).ticks(5));
  g.append('g').attr('class','axis').call(d3.axisLeft(yScale).ticks(5));

  // Labels
  g.append('text').attr('x',iW/2).attr('y',iH+38)
    .attr('text-anchor','middle').attr('fill','#b3b3b3').attr('font-size',12)
    .text('Avg Energy');
  g.append('text').attr('transform','rotate(-90)').attr('x',-iH/2).attr('y',-44)
    .attr('text-anchor','middle').attr('fill','#b3b3b3').attr('font-size',12)
    .text('Avg Popularity');
}
