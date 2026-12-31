// Two plays on charts: which island is settled next, and which of two charts has a round trip.
const Chart = {
  // One chart as an SVG picture: ways are lists [a, b, minutes], and the islands can be pressed.
  draw(svg, o) {
    const { el } = Tales, kids = [];
    for (const [a, b, w] of o.ways) {
      const [x1, y1] = o.at[a], [x2, y2] = o.at[b], on = o.thick(a, b);
      kids.push(el('line', { x1, y1, x2, y2, stroke: on ? '#d9730d' : '#9a9a9a', 'stroke-width': on ? 7 : 2.5, 'stroke-linecap': 'round' }));
      if (w) kids.push(el('circle', { cx: (x1 + x2) / 2, cy: (y1 + y2) / 2, r: 13, fill: '#fff' }), el('text', { x: (x1 + x2) / 2, y: (y1 + y2) / 2 + 6, 'text-anchor': 'middle', 'font-size': 18, fill: '#3b3a36' }, String(w)));
    }
    for (const [v, [x, y]] of Object.entries(o.at)) {
      const g = el('g', { style: 'cursor:pointer', onclick: () => o.press(v) });
      g.append(el('circle', { cx: x, cy: y, r: 19, fill: o.colour(v), stroke: '#fff', 'stroke-width': 2 }), el('text', { x, y: y + 6, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 'bold', fill: '#fff' }, v));
      if (o.label(v) !== '') g.append(el('text', { x: v === 'H' ? x - 6 : x + 25, y: v === 'H' ? y - 27 : y - 14, 'font-size': 19, 'font-weight': 'bold', fill: '#3b3a36' }, String(o.label(v))));
      kids.push(g);
    }
    svg.replaceChildren(...kids);
  }
};

Tales.start('settle-island', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const at = { H: [50, 170], A: [220, 45], C: [240, 170], E: [165, 290], D: [400, 55], B: [420, 275], F: [590, 170] };
  const ways = [['H', 'A', 12], ['H', 'C', 2], ['H', 'E', 9], ['A', 'C', 6], ['C', 'E', 2], ['A', 'D', 5], ['B', 'C', 7], ['B', 'D', 3], ['D', 'F', 2], ['B', 'F', 8]];
  let done, from, misses, note;
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'group', 'aria-label': vi ? 'Hải đồ có cảng H, sáu đảo và mười lối kèm số phút' : 'A chart with the harbour H, six islands and ten ways with their minutes' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const picks = 'ABCDEF'.split('').map(v => el('button', { type: 'button', 'aria-label': (vi ? 'Chốt đảo ' : 'Settle island ') + v, onclick: () => press(v) }, v));
  const again = el('button', { type: 'button', onclick: reset }, vi ? 'Làm lại từ đầu' : 'Start again');
  // the numbers of the hidden board: for each open island the best way over settled ones
  function board() {
    const best = {};
    for (const [a, b, w] of ways) for (const [u, v] of [[a, b], [b, a]])
      if (u in done && !(v in done) && !(v in best && best[v][0] <= done[u] + w)) best[v] = [done[u] + w, u];
    return best;
  }
  function press(v) {
    if (v in done) { note = vi ? `${v} đã chốt rồi. ` : `${v} is settled already. `; return draw(); }
    const best = board(), least = Math.min(...Object.values(best).map(x => x[0]));
    if (v in best && best[v][0] === least) {
      done[v] = least; from[v] = best[v][1];
      note = vi ? `Đúng. Đảo ${v} có số ${least}, đi từ ${from[v]} tới. ` : `Right. Island ${v} has the number ${least}, and one comes from ${from[v]}. `;
    } else { misses++; note = vi ? `Chưa đến lượt ${v}. Có một đảo còn mở gần cảng hơn. ` : `Not ${v} yet. An open island is nearer to the harbour. `; }
    draw();
  }
  function reset() { done = { H: 0 }; from = {}; misses = 0; note = ''; draw(); }
  function draw() {
    Chart.draw(svg, { ways, at, press, colour: v => v in done ? (v === 'H' ? '#3b3a36' : '#1d6fb8') : '#9a9a9a', label: v => v in done ? done[v] : '', thick: (a, b) => from[a] === b || from[b] === a });
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String('ABCDEF'[i] in done)));
    const n = Object.keys(done).length - 1;
    const goal = vi ? `Đã chốt ${n} trong 6 đảo. Đảo nào tiếp theo?` : `Settled: ${n} of 6 islands. Which one is next?`;
    const end = vi ? `Cả sáu đảo đã chốt, với ${misses} lần đoán sai. Các đường đậm là cây đường đi ngắn nhất.` : `All six islands are settled, with ${misses} wrong ${misses === 1 ? 'guess' : 'guesses'}. The thick lines are the tree of shortest ways.`;
    say.textContent = note + (n < 6 ? goal : end);
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, again)); reset();
});

Tales.start('round-trip', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  const place = { 1: [2, 0], 2: [0, 2], 3: [-2, 0], 4: [0, -2], 5: [1, 0], 6: [.5, .866], 7: [-.5, .866], 8: [-1, 0], 9: [-.5, -.866], 10: [.5, -.866], 11: [0, 0] }, at = {};
  for (const v in place) at[v] = [320 + 140 * place[v][0], 185 - 80 * place[v][1]];
  const ONE = [[1, 2], [1, 4], [1, 5], [2, 3], [2, 6], [2, 7], [3, 4], [3, 8], [4, 9], [4, 10], [5, 6], [5, 10], [6, 11], [7, 8], [7, 11], [8, 9], [9, 11], [10, 11]];
  const CHARTS = [ONE, [...ONE.filter(w => w.join() !== '1,5'), [6, 7]]];
  let chart = 0, walk, closed, note;
  const svg = el('svg', { viewBox: '0 0 640 370', role: 'group', 'aria-label': vi ? 'Hải đồ có mười một đảo và mười tám lối' : 'A chart with eleven islands and eighteen ways' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), joined = (a, b) => CHARTS[chart].some(w => w.includes(a) && w.includes(b));
  const tabs = [0, 1].map(k => el('button', { type: 'button', onclick: () => { chart = k; reset(); } }, (vi ? 'Hải đồ ' : 'Chart ') + (k + 1)));
  const picks = Object.keys(place).map(v => el('button', { type: 'button', 'aria-label': (vi ? 'Đi đến đảo ' : 'Go to island ') + v, onclick: () => press(v) }, v));
  const back = el('button', { type: 'button', onclick: () => { note = ''; if (closed) closed = false; else if (walk.length > 1) walk.pop(); draw(); } }, vi ? 'Lùi một bước' : 'One step back');
  const again = el('button', { type: 'button', onclick: reset }, vi ? 'Đi lại từ đảo 1' : 'Start again at 1');
  function press(name) {
    const v = Number(name), u = walk[walk.length - 1]; note = '';
    if (closed || v === u) return draw();
    if (!joined(u, v)) note = vi ? `Không có lối từ ${u} đến ${v}. ` : `There is no way from ${u} to ${v}. `;
    else if (v === 1 && walk.length === 11) closed = true;
    else if (walk.includes(v)) note = vi ? `Đã qua đảo ${v} rồi. ` : `You have been on ${v} already. `;
    else walk.push(v);
    draw();
  }
  function reset() { walk = [1]; closed = false; note = ''; draw(); }
  function draw() {
    const steps = walk.map((v, i) => i ? [walk[i - 1], v] : null).filter(Boolean); if (closed) steps.push([walk[10], 1]);
    Chart.draw(svg, { ways: CHARTS[chart], at, press, label: () => '', colour: v => Number(v) === walk[walk.length - 1] ? '#d9730d' : Number(v) === 1 ? '#3b3a36' : walk.includes(Number(v)) ? '#1d6fb8' : '#9a9a9a',
      thick: (a, b) => steps.some(s => s.includes(a) && s.includes(b)) });
    tabs.forEach((b, k) => b.setAttribute('aria-pressed', String(k === chart)));
    picks.forEach((b, i) => b.setAttribute('aria-pressed', String(walk.includes(i + 1))));
    const u = walk[walk.length - 1], free = Object.keys(place).map(Number).filter(v => !walk.includes(v)), on = free.some(v => joined(u, v)), home = !free.length && joined(u, 1);
    let state = vi ? `Đường của bạn: ${walk.join(', ')}${closed ? ', 1' : ''}. ` : `Your way: ${walk.join(', ')}${closed ? ', 1' : ''}. `;
    if (closed) state += vi ? `Hải đồ ${chart + 1} có vòng đi, và đây là danh sách.` : `Chart ${chart + 1} has a round trip, and this is the list.`;
    else if (home) state += vi ? 'Đã qua cả mười một đảo. Chỉ còn bước về nhà.' : 'You have been on all eleven islands. Only the step home is left.';
    else if (!free.length) state += vi ? `Đã qua cả mười một đảo, nhưng từ ${u} không có lối về 1.` : `You have been on all eleven islands, but there is no way from ${u} to 1.`;
    else state += (vi ? `Còn ${free.length} đảo. ` : `${free.length} ${free.length === 1 ? 'island is' : 'islands are'} left. `) + (on ? '' : (vi ? 'Từ đây hết lối đi tiếp.' : 'There is no way on from here.'));
    say.textContent = note + state;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...tabs), el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, back, again)); reset();
});
