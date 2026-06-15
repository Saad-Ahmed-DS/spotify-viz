/* =========================================================
   genreBar.js — horizontal bar chart of tracks per genre
   ========================================================= */

function renderGenreBar(data) {
  const container = document.getElementById('genreBar');
  const W = container.clientWidth  || 400;
  const H = container.clientHeight || 320;
  const margin = {top:10, right:20, bottom:30, left:110};
  const iW = W - margin.left - margin.right;
  const iH = H - margin.top  - margin.bottom;

  // Aggregate
  const counts = d3.rollup(data, v => v.length, d => d.track_genre);
  let agg = Array.from(counts, ([genre, count]) => ({genre, count}))
    .sort((a,b) => b.count - a.count)
    .slice(0, 20);  // top 20

  d3.select(container).selectAll('*').remove();

  const svg = d3.select(container).append('svg')
    .attr('viewBox', `0 0 ${W} ${H}`)
    .attr('preserveAspectRatio','xMidYMid meet');

  const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

  const yScale = d3.scaleBand().domain(agg.map(d=>d.genre)).range([0,iH]).padding(0.2);
  const xScale = d3.scaleLinear().domain([0, d3.max(agg,d=>d.count)]).range([0,iW]);

  // Grid
  g.append('g').attr('class','grid')
    .call(d3.axisBottom(xScale).tickSize(iH).tickFormat('').ticks(5))
    .attr('transform', `translate(0,0)`);

  // Bars
  g.selectAll('rect').data(agg).join('rect')
    .attr('class', 'bar')
    .attr('y', d => yScale(d.genre))
    .attr('height', yScale.bandwidth())
    .attr('x', 0)
    .attr('width', d => xScale(d.count))
    .attr('fill', d => state.genreScale(d.genre))
    .attr('rx', 3)
    .on('mouseover', (event, d) => {
      showTip(`<strong>${d.genre}</strong><br>${d.count.toLocaleString()} tracks`, event);
    })
    .on('mousemove', moveTip)
    .on('mouseout', hideTip)
    .on('click', (event, d) => {
      // Toggle genre filter
      const sel = document.getElementById('genreFilter');
      if (sel.value === d.genre) {
        sel.value = 'all'; state.genre = 'all';
      } else {
        sel.value = d.genre; state.genre = d.genre;
      }
      applyFilters();
    });

  // Count labels
  g.selectAll('.bar-lbl').data(agg).join('text')
    .attr('class','bar-lbl')
    .attr('x', d => xScale(d.count) + 4)
    .attr('y', d => yScale(d.genre) + yScale.bandwidth()/2 + 4)
    .attr('font-size', 10)
    .attr('fill', '#6a6a6a')
    .text(d => d.count.toLocaleString());

  // Axes
  g.append('g').attr('class','axis')
    .call(d3.axisLeft(yScale).tickSize(0))
    .call(g => g.select('.domain').remove())
    .selectAll('text').attr('font-size', 11);

  g.append('g').attr('class','axis')
    .attr('transform', `translate(0,${iH})`)
    .call(d3.axisBottom(xScale).ticks(4).tickFormat(d3.format(',~f')));
}
