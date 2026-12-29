Tales.start('boats', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const words = vi ? ['một', 'hai', 'ba', 'bốn', 'năm', 'sáu'] : ['one', 'two', 'three', 'four', 'five', 'six'];
  const hull = ['#c2410c', '#1d4ed8', '#c79a2b', '#4d7c5a', '#7c3aed', '#be185d'];
  const spots = [[75, 80], [210, 70], [345, 82], [480, 72], [120, 185], [265, 192], [405, 184], [520, 192]];
  let place, count;
  const svg = el('svg', { viewBox: '0 0 580 230', role: 'group', 'aria-label': vi ? 'Sáu chiếc thuyền' : 'Six boats' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const cap = s => s[0].toUpperCase() + s.slice(1);
  function shuffle() { const s = [...spots]; place = hull.map(() => s.splice(Math.floor(Math.random() * s.length), 1)[0]); }
  function reset() { count = new Map(); say.textContent = vi ? 'Chạm vào một chiếc thuyền.' : 'Touch a boat.'; draw(); }
  function tap(i) {
    if (count.has(i)) { say.textContent = vi ? 'Chiếc này có từ rồi.' : 'This boat has a word already.'; return; }
    count.set(i, count.size + 1); const n = count.size;
    say.textContent = n < 6 ? cap(words[n - 1]) + '.' : vi ? 'Sáu! Từ cuối cùng là sáu. Có sáu chiếc thuyền.' : 'Six! The last word is six. There are six boats.';
    draw(i);
  }
  function draw(focus) {
    svg.replaceChildren(el('rect', { width: 580, height: 230, rx: 12, fill: '#a9cfdd' }), ...hull.map((c, i) => {
      const [x, y] = place[i], g = el('g', { transform: `translate(${x} ${y})`, tabindex: 0, role: 'button', style: 'cursor:pointer', 'aria-label': (vi ? 'Thuyền ' : 'Boat ') + (count.get(i) ? words[count.get(i) - 1] : '?'),
        onclick: () => tap(i), onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); tap(i); } } });
      g.append(el('rect', { x: -48, y: -60, width: 96, height: 96, fill: 'transparent' }), el('path', { d: 'M-38 0 L38 0 L25 20 L-25 20 Z', fill: c }), el('line', { x1: 0, y1: 0, x2: 0, y2: -52, stroke: '#2e2d29', 'stroke-width': 3 }), el('path', { d: 'M4 -50 L4 -8 L30 -8 Z', fill: '#fff', stroke: '#2e2d29' }));
      if (count.has(i)) g.append(el('circle', { cx: 0, cy: -20, r: 20, fill: '#fff', stroke: '#2e2d29', 'stroke-width': 2 }), el('text', { x: 0, y: -11, 'font-size': 26, 'font-weight': 'bold', 'text-anchor': 'middle', fill: '#2e2d29' }, String(count.get(i))));
      return g;
    }));
    if (focus !== undefined) svg.querySelectorAll('[role=button]')[focus].focus();
  }
  box.append(svg, say, el('div', { class: 'row' }, el('button', { type: 'button', onclick: () => { shuffle(); reset(); } }, vi ? 'Euclid nhảy lên thuyền!' : 'Euclid jumps in!'), el('button', { type: 'button', onclick: reset }, vi ? 'Đếm lại' : 'Count again')));
  shuffle(); reset();
});
