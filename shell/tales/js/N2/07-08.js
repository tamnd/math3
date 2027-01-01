Tales.start('card-walk', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', LINE = '#c9a27c';
  const CARDS = [0.05, 0.1, 0.2, 0.5, 1], LAST = 10, FAR = 30, OX = 90, OY = 165;
  let way = [[4, 1]], best = 0;
  const svg = el('svg', { viewBox: '0 0 640 372', role: 'img', 'aria-label': vi ? 'Bản đồ thung lũng dài, có cái giếng, chỗ xuất phát và đường đã đi.' : 'The map of the long valley with the well, the start and the way so far.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, a = 'middle') => el('text', { x, y, fill: c, 'font-size': 17, 'text-anchor': a, stroke: '#fff', 'stroke-width': 4, 'paint-order': 'stroke' }, s);
  const at = (x, y) => vi ? `(${num(x, 2)}; ${num(y, 2)})` : `(${num(x, 2)}, ${num(y, 2)})`;
  const here = () => way[way.length - 1], there = ([x, y]) => Math.abs(x) < 1e-9 && Math.abs(y) < 1e-9;
  const go = t => { const [x, y] = here(); way.push([x * (1 - t), y * (1 - 10 * t)]); draw(); };
  const cards = CARDS.map(t => el('button', { type: 'button', onclick: () => go(t) }, `${vi ? 'hệ số' : 'stride'} ${num(t, t < 0.1 ? 2 : t < 1 ? 1 : 0)}`));
  const back = el('button', { type: 'button', onclick: () => { way.pop(); draw(); } }, vi ? 'Lùi một bước' : 'Take one step back');
  const again = el('button', { type: 'button', onclick: () => { way = [[4, 1]]; draw(); } }, vi ? 'Làm lại từ đầu' : 'Begin again');
  function draw() {
    const [x, y] = here(), n = way.length - 1, top = Math.max(...way.map(p => Math.abs(p[1]))), unit = Math.min(125, 145 / top), kids = [];
    const q = p => [OX + unit * p[0], OY - unit * p[1]];
    // the map shrinks when the walker goes far away, so the lines stay on the sheet and the bar below tells the scale
    for (let k = 1; k <= 9; k++) kids.push(el('ellipse', { cx: OX, cy: OY, rx: 70 * k, ry: 70 * k / Math.sqrt(10), fill: 'none', stroke: LINE, 'stroke-width': 1.3 }));
    for (let k = 1; k < way.length; k++) {
      const [a, b] = q(way[k - 1]), [c, d] = q(way[k]);
      kids.push(el('line', { x1: a, y1: b, x2: c, y2: d, stroke: BLUE, 'stroke-width': 3, 'stroke-linecap': 'round' }));
    }
    way.forEach((p, k) => { const [a, b] = q(p); kids.push(el('circle', { cx: a, cy: b, r: k === n ? 9 : 5, fill: k === n ? ORANGE : BLUE, stroke: '#fff', 'stroke-width': 1.5 })); });
    kids.push(el('circle', { cx: OX, cy: OY, r: 5, fill: INK }), text(OX - 14, OY + 25, vi ? 'giếng' : 'the well'));
    const [bar, name] = unit > 40 ? [1, '100 m'] : unit > 8 ? [5, '500 m'] : unit > 3 ? [10, '1 km'] : [50, '5 km'];
    kids.push(el('rect', { x: 0, y: 334, width: 640, height: 38, fill: '#fff' }), el('line', { x1: 440, y1: 353, x2: 440 + bar * unit, y2: 353, stroke: INK, 'stroke-width': 4 }), text(454 + bar * unit, 359, name, INK, 'start'));
    svg.replaceChildren(...kids);
    const done = there([x, y]), out = Math.abs(y) > FAR, stop = done || out || n >= LAST;
    cards.forEach(b => { b.disabled = stop; });
    back.disabled = again.disabled = n === 0;
    const high = num(5 * (x * x + 10 * y * y), 1);
    let s = n === 0 ? (vi ? `Bạn đứng ở ${at(x, y)}, cao hơn giếng ${high} m. Chọn tấm thẻ đầu tiên.` : `You stand at ${at(x, y)}, ${high} m above the well. Choose the first card.`)
      : (vi ? `Sau ${n} bước, bạn ở ${at(x, y)}, cao hơn giếng ${high} m.` : `After ${n} step${n > 1 ? 's' : ''} you are at ${at(x, y)}, ${high} m above the well.`);
    if (done) { best = best ? Math.min(best, n) : n; s += vi ? ` Đến giếng rồi! Lần nhanh nhất của bạn: ${best} bước.` : ` You are at the well! Your shortest walk so far has ${best} steps.`; }
    else if (out) s += vi ? ' Bạn đã ra khỏi thung lũng. Hãy lùi một bước hoặc làm lại.' : ' You have left the valley. Step back or begin again.';
    else if (n >= LAST) s += vi ? ' Trời tối mất rồi. Hãy làm lại từ đầu.' : ' It is getting dark. Begin again.';
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...cards), el('div', { class: 'row' }, back, again)); draw();
});
