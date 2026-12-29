Tales.start('two-notes', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', BLUE = '#1d4ed8', GREEN = '#4d7c5a', INK = '#3b3a36';
  const cases = [
    { sort: vi ? ['Muối', 'Cà phê'] : ['Salt', 'Coffee'], c: ['#f4f1e8', '#8a5a34'], a: [1, 1, 7], b: [2, 3, 18] },
    { sort: vi ? ['Bột mì', 'Yến mạch'] : ['Flour', 'Oats'], c: ['#f7ecc8', '#c79a2b'], a: [1, 2, 13], b: [3, 4, 31] },
    { sort: vi ? ['Gạo', 'Đậu'] : ['Rice', 'Beans'], c: ['#f4f1e8', '#9b2f3f'], a: [2, 3, 21], b: [3, 2, 19] }];
  let j = 0, k = 1, m = 1;
  const minus = v => String(v).replace('-', '\u2212');
  const svg = el('svg', { viewBox: '0 0 560 262', role: 'img', 'aria-label': vi ? 'Hai tờ phiếu, và bên dưới là phần còn lại sau khi trừ.' : 'Two notes, and below them what is left after the subtraction.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const buttons = cases.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; k = m = 1; sliders(); draw(); } }, `${vi ? 'Vụ' : 'Case'} ${i + 1}`));
  const text = (x, y, s, c, size = 18, anchor = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  function sack(x, y, s, c, hollow) {
    return el('path', { d: `M${x - 15 * s} ${y} C${x - 20 * s} ${y - 12 * s} ${x - 17 * s} ${y - 27 * s} ${x - 6 * s} ${y - 33 * s} L${x - 8 * s} ${y - 39 * s} H${x + 8 * s} L${x + 6 * s} ${y - 33 * s} C${x + 17 * s} ${y - 27 * s} ${x + 20 * s} ${y - 12 * s} ${x + 15 * s} ${y} Z`, fill: hollow ? 'none' : c, stroke: hollow ? '#a8433b' : INK, 'stroke-width': hollow ? 2 : 1.4, 'stroke-dasharray': hollow ? '4 3' : 'none' });
  }
  // The sacks of one sort, n of them (hollow when n is below zero), in a field of 190 units.
  function pile(x, y, n, c, name) {
    const count = Math.abs(n), step = Math.min(34, 172 / Math.max(count, 1)), kids = [];
    for (let i = 0; i < count; i++) kids.push(sack(x + 16 + i * step, y, 1, c, n < 0));
    kids.push(text(x, y + 17, `${minus(n)} · ${name}`, INK, 14, 'start'));
    return kids;
  }
  function draw() {
    const q = cases[j], rest = q.a.map((v, i) => m * q.b[i] - k * v), gone = [rest[0] === 0, rest[1] === 0], alone = gone[0] !== gone[1], kids = [];
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    if (alone) kids.push(el('ellipse', { cx: gone[0] ? 305 : 105, cy: 218, rx: 100, ry: 42, fill: '#f6dfa0' }));
    [[q.a, 50], [q.b, 130], [rest, 228]].forEach(([r, y], i) => {
      kids.push(...pile(14, y, r[0], q.c[0], q.sort[0]), ...pile(214, y, r[1], q.c[1], q.sort[1]), text(424, y - 10, '=', INK, 20), text(440, y - 10, `${minus(r[2])} kg`, i === 2 && alone ? GREEN : INK, 21, 'start'));
    });
    kids.push(el('line', { x1: 8, y1: 162, x2: 552, y2: 162, stroke: INK, 'stroke-width': 2 }), text(552, 50, '1', BLUE, 15, 'end'), text(552, 130, '2', BLUE, 15, 'end'));
    svg.replaceChildren(...kids);
    let s;
    if (alone) {
      const i = gone[0] ? 1 : 0, n = Math.abs(rest[i]), w = rest[2] / rest[i], home = q.sort[1 - i], left = q.sort[i];
      s = vi ? `${home} về nhà. Còn lại ${n} bao ${left.toLowerCase()}, nặng ${Math.abs(rest[2])} kg${n > 1 ? `, vậy mỗi bao nặng ${w} kg` : ''}.${rest[i] < 0 ? ' Bạn bớt nhiều hơn số có sẵn, nhưng cách này vẫn đúng: thiếu bao nhiêu bao thì thiếu bấy nhiêu cân.' : ''}` :
        `${home} can go home. What is left is ${n} ${n > 1 ? 'sacks' : 'sack'} of ${left.toLowerCase()}, ${Math.abs(rest[2])} kg${n > 1 ? ` together, so each weighs ${w} kg` : ''}.${rest[i] < 0 ? ' You took away more than there was, and it works all the same: so many sacks too few, so many kilograms too few.' : ''}`;
    } else s = vi ? 'Vẫn còn cả hai loại trong phần còn lại. Chưa ai được về nhà.' : 'Both sorts are still there in what is left. Nobody has gone home yet.';
    say.textContent = s;
  }
  function sliders() {
    const row = (label, from, value, set) => {
      const out = el('span', { style: 'min-width:3em' }, `× ${value}`);
      const input = el('input', { type: 'range', min: from, max: 4, step: 1, value, name: `n${from}`, 'aria-label': label, oninput: e => { set(+e.target.value); out.textContent = `× ${e.target.value}`; draw(); } });
      return el('div', { class: 'row' }, el('span', { style: 'min-width:9em' }, label), input, out);
    };
    rows.replaceChildren(row(vi ? 'Lấy tờ 2' : 'Take note 2', 1, m, v => { m = v; }), row(vi ? 'Bớt đi tờ 1' : 'Take away note 1', 0, k, v => { k = v; }));
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, ...buttons)); sliders(); draw();
});
