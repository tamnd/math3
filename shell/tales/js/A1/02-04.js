Tales.start('endless', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', GOLD = '#c79a2b', GREEN = '#4d7c5a', RED = '#c2410c', INK = '#3b3a36';
  const second = [[2, 2, 20], [2, 2, 21], [2, 1, 16]];
  let j = 0, x = 1, found = [new Set(), new Set(), new Set()];
  const show = v => num(v, Number.isInteger(v) ? 0 : 1).replace('-', '\u2212'), X = v => 52 + 18 * v, Y = v => 250 - 18 * v;
  const svg = el('svg', { viewBox: '0 0 560 300', role: 'img', 'aria-label': vi ? 'Hai đường thẳng trên giấy ô vuông, một điểm đi dọc theo đường thứ nhất, và hai tờ biên lai' : 'Two lines on squared paper, a point that walks along the first one, and two receipts' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', min: -2, max: 12, step: 0.5, value: x, 'aria-label': vi ? 'Giá một cái bánh mì sữa' : 'Price of a bun', oninput: () => { x = +slider.value; draw(); } });
  const label = el('span', { style: 'min-width:11em' });
  const tabs = second.map((r, i) => el('button', { type: 'button', onclick: () => { j = i; draw(); } }, vi ? `${r[0]} mì sữa, ${r[1]} nhân mứt: ${r[2]} đồng` : `${r[0]} buns, ${r[1]} tart${r[1] > 1 ? 's' : ''}: ${r[2]} coins`));
  const line = (x1, y1, x2, y2, c, w, more) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, ...more });
  const text = (a, b, s, c = INK, size = 17, anchor = 'middle') => el('text', { x: a, y: b, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  const bun = (a, b) => el('path', { d: `M${a - 14} ${b - 3} C${a - 15} ${b - 18} ${a + 15} ${b - 18} ${a + 14} ${b - 3} C${a + 10} ${b + 2} ${a - 10} ${b + 2} ${a - 14} ${b - 3} Z`, fill: '#d99a4e', stroke: INK, 'stroke-width': 1.3 });
  const tart = (a, b) => el('g', {}, el('path', { d: `M${a - 14} ${b - 10} L${a - 10} ${b} H${a + 10} L${a + 14} ${b - 10} Z`, fill: '#e3bd7c', stroke: INK, 'stroke-width': 1.3 }), el('ellipse', { cx: a, cy: b - 10, rx: 14, ry: 4.5, fill: '#a8324a', stroke: INK, 'stroke-width': 1.3 }));
  // A receipt a x + b y = c as a line inside the window from -2 to 12.
  function street([a, b, c], colour, w, more) {
    const p = []; for (const u of [-2, 12]) { const v = (c - a * u) / b; if (v >= -2 && v <= 12) p.push([u, v]); }
    for (const v of [-2, 12]) { const u = (c - b * v) / a; if (u > -2 && u < 12) p.push([u, v]); }
    return line(X(p[0][0]), Y(p[0][1]), X(p[1][0]), Y(p[1][1]), colour, w, more);
  }
  function paper(top, r, colour, sum, ok) {
    const rows = Math.max(r[0], r[1]), h = 22 + rows * 28, k = [el('rect', { x: 312, y: top, width: 240, height: h, fill: '#fffdf4', stroke: colour, 'stroke-width': 3 })];
    for (let i = 0; i < r[0]; i++) k.push(bun(338, top + 32 + i * 28));
    for (let i = 0; i < r[1]; i++) k.push(tart(378, top + 32 + i * 28));
    k.push(text(424, top + h / 2 + 7, r[2], INK, 21), text(458, top + h / 2 + 6, ok ? '=' : '≠', ok ? GREEN : RED, 22), text(500, top + h / 2 + 7, show(sum), ok ? GREEN : RED, 21));
    return k;
  }
  function draw() {
    const y = 10 - x, r = second[j], sum = r[0] * x + r[1] * y, ok = sum === r[2], set = found[j], kids = [];
    if (ok) set.add(x);
    for (let i = -2; i <= 12; i++) kids.push(line(X(i), Y(-2), X(i), Y(12), '#eee6d4', 1), line(X(-2), Y(i), X(12), Y(i), '#eee6d4', 1));
    kids.push(line(X(-2), Y(0), X(12), Y(0), INK, 2), line(X(0), Y(-2), X(0), Y(12), INK, 2));
    [5, 10].forEach(i => kids.push(text(X(i), Y(0) + 17, i, INK, 13), text(X(0) - 7, Y(i) + 5, i, INK, 13, 'end')));
    kids.push(street(r, GOLD, j ? 4 : 11, { opacity: j ? 1 : 0.6 }), street([1, 1, 10], BLUE, 3.5));
    set.forEach(v => kids.push(el('circle', { cx: X(v), cy: Y(10 - v), r: 4.5, fill: GREEN })));
    kids.push(el('circle', { cx: X(x), cy: Y(y), r: 8.5, fill: ok ? GREEN : RED, stroke: INK, 'stroke-width': 1.5 }));
    kids.push(...paper(38, [1, 1, 10], BLUE, 10, true), ...paper(128, r, GOLD, sum, ok));
    svg.replaceChildren(...kids);
    slider.value = x; slider.setAttribute('aria-valuetext', show(x)); tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    label.textContent = vi ? `Bánh mì sữa ${show(x)}, nhân mứt ${show(y)}` : `Bun ${show(x)}, tart ${show(y)}`;
    const n = set.size, s = [ok ? (vi ? 'Khớp với cả hai tờ.' : 'Both receipts agree.') : (vi ? `Tờ thứ hai ghi ${r[2]}, nhưng với giá này thì phải trả ${show(sum)}.` : `The second receipt says ${r[2]}, but at these prices it would be ${show(sum)}.`)];
    if (x < 0 || y < 0) s.push(vi ? 'Một giá nhỏ hơn không: mua bánh còn được cô bán bánh trả thêm tiền.' : 'One price is below nought, so the stall pays you for taking a cake.');
    if (j === 0) s.push(vi ? `Đáp số đã tìm được: ${n}. ${n > 3 ? 'Giữa hai đáp số nào cũng còn một đáp số nữa.' : 'Còn nữa không?'}` : `Answers found: ${n}. ${n > 3 ? 'Between any two of them there is another one.' : 'Are there more?'}`);
    if (j === 1) s.push(vi ? 'Chưa có đáp số nào. Hai đường luôn cách nhau một khoảng như nhau.' : 'No answer so far. The two lines always stay the same distance apart.');
    if (j === 2) s.push(n ? (vi ? 'Đáp số đã tìm được: 1. Hai đường chỉ cắt nhau một lần.' : 'Answers found: 1. The two lines cross only once.') : (vi ? 'Chưa có đáp số nào. Hãy đi đến chỗ hai đường cắt nhau.' : 'No answer so far. Go where the two lines cross.'));
    say.textContent = s.join(' ');
  }
  box.append(svg, say, el('label', { class: 'row' }, label, slider), el('div', { class: 'row' }, ...tabs)); draw();
});
