Tales.start('well-finder', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, minus = n => String(n).replace('-', '−');
  const X = x => 128 + x * 27, Y = y => 292 - y * 25, det = (p, q) => p[0] * q[1] - p[1] * q[0];
  const hill = { a: [3, 1], b: [1, 2] }, flat = { a: [2, 1], b: [4, 2] };
  const wells = [[9, 8], [7, 4], [1, -3], [-1, 3]].map(c => ({ ...hill, c })).concat([{ ...flat, c: [5, 4], way: false }, { ...flat, c: [6, 3], way: true }]);
  let r = 0, side = 'b', push = 0, x = 0, y = 0;
  const svg = el('svg', { viewBox: '0 0 440 400', role: 'img', 'aria-label': T('A hill with a wall, a hedge, a well and the field between them', 'Ngọn đồi có bức tường, hàng rào, cái giếng và thửa ruộng ở giữa') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = el('input', { type: 'range', min: -4, max: 4, step: 1, value: 0, 'aria-label': T('Push the far end', 'Đẩy đầu bên kia'), oninput: () => { push = +slide.value; draw(); tell(); } });
  const flatNow = () => det(wells[r].a, wells[r].b) === 0;
  const end = () => { const w = wells[r], v = w[side]; return [w.c[0] - push * v[0], w.c[1] - push * v[1]]; };
  function house(p) {
    const u = X(p[0]), v = Y(p[1]);
    return [el('path', { d: `M${u - 8} ${v - 8} V${v - 26} M${u + 8} ${v - 8} V${v - 26}`, stroke: '#1f2430', 'stroke-width': 2.4, fill: 'none' }), el('path', { d: `M${u - 14} ${v - 25} L${u} ${v - 38} L${u + 14} ${v - 25} Z`, fill: '#a8503a', stroke: '#1f2430' }), el('rect', { x: u - 11, y: v - 11, width: 22, height: 11, fill: '#cfc8ba', stroke: '#1f2430' })];
  }
  function draw() {
    const w = wells[r], e = end(), stay = w[side], other = side === 'b' ? w.a : w.b, g = [el('rect', { width: 440, height: 400, fill: '#b9cf97' })];
    for (let i = -4; i <= 11; i++) g.push(el('line', { x1: X(i), x2: X(i), y1: Y(11), y2: Y(-4), stroke: '#a3ba82' }));
    for (let i = -4; i <= 11; i++) g.push(el('line', { x1: X(-4), x2: X(11), y1: Y(i), y2: Y(i), stroke: '#a3ba82' }));
    g.push(el('line', { x1: X(-9 * other[0]), y1: Y(-9 * other[1]), x2: X(9 * other[0]), y2: Y(9 * other[1]), stroke: side === 'b' ? '#7f98d6' : '#d98a7c', 'stroke-width': 2, 'stroke-dasharray': '6 5' }));
    g.push(el('polygon', { points: [[0, 0], e, [e[0] + stay[0], e[1] + stay[1]], stay].map(p => `${X(p[0])},${Y(p[1])}`).join(' '), fill: '#d5eed6', 'fill-opacity': .85, stroke: '#1f2430' }));
    if (push) g.push(el('line', { x1: X(w.c[0]), y1: Y(w.c[1]), x2: X(e[0]), y2: Y(e[1]), stroke: side === 'b' ? '#c2410c' : '#1d4ed8', 'stroke-width': 2, 'stroke-dasharray': '3 3' }));
    g.push(...house(w.c));
    if (e[0] || e[1]) g.push(Tales.arrow(X(0), Y(0), X(e[0]), Y(e[1]), '#3f7f55', 4));
    g.push(Tales.arrow(X(0), Y(0), X(w.b[0]), Y(w.b[1]), '#c2410c', 6), Tales.arrow(X(0), Y(0), X(w.a[0]), Y(w.a[1]), '#1d4ed8', 3.6), el('circle', { cx: X(0), cy: Y(0), r: 5, fill: '#1f2430' }));
    g.push(el('rect', { x: 372, y: 356, width: 56, height: 32, rx: 4, fill: '#c9a13b', stroke: '#1f2430' }), el('text', { x: 400, y: 378, 'font-size': 18, 'text-anchor': 'middle', fill: '#1f2430' }, minus(side === 'b' ? det(e, w.b) : det(w.a, e))));
    svg.replaceChildren(...g);
    keep.forEach(([s, b]) => b.setAttribute('aria-pressed', s === side));
    counts.forEach(f => f());
  }
  function tell() {
    const w = wells[r], e = end(), n = side === 'b' ? det(e, w.b) : det(w.a, e), old = det(w.a, w.b), on = det(side === 'b' ? w.a : w.b, e) === 0;
    const kept = side === 'b' ? T('hedge', 'hàng rào') : T('wall', 'bức tường');
    say.textContent = T(`Without a push the field of the well and the ${kept} has the number ${minus(n)}, and after this push it still has. The field of the wall and the hedge has ${old}.`, `Lúc chưa đẩy, ruộng của giếng và ${kept} mang số ${minus(n)}, đẩy xong vẫn là số ấy. Ruộng của tường và hàng rào mang số ${old}.`)
      + (flatNow() ? T(' Wall and hedge lie in one line.', ' Tường và hàng rào nằm trên một đường thẳng.') : on ? T(' The end now lies on the dashed line. Count!', ' Đầu mút đã nằm trên đường gạch. Đếm đi!') : '');
  }
  const keep = [['b', T('Along the hedge', 'Dọc hàng rào')], ['a', T('Along the wall', 'Dọc bức tường')]].map(([s, name]) => [s, el('button', { type: 'button', onclick: () => { side = s; push = 0; slide.value = 0; draw(); tell(); } }, name)]);
  const counts = [];
  function counter(name, get, set) {
    const out = el('span', {}, ''), step = d => el('button', { type: 'button', 'aria-label': `${name} ${d > 0 ? '+1' : '−1'}`, onclick: () => { set(Math.max(-5, Math.min(5, get() + d))); draw(); } }, d > 0 ? '+' : '−');
    counts.push(() => { out.textContent = ` ${name}: ${minus(get())} `; });
    return [step(-1), out, step(1)];
  }
  function check() {
    const w = wells[r], p = [x * w.a[0] + y * w.b[0], x * w.a[1] + y * w.b[1]], hit = p[0] === w.c[0] && p[1] === w.c[1];
    say.textContent = hit
      ? T('You are at the well.', 'Bạn đã tới giếng.') + (flatNow() ? T(' But this is not the only way. Take two more walls and one hedge less, and you are here again.', ' Nhưng đây không phải lối duy nhất. Thêm hai lần tường, bớt một lần hàng rào, bạn lại về đúng chỗ này.') : T(` The recipe says the same: ${minus(det(w.c, w.b))} : 5 and ${minus(det(w.a, w.c))} : 5.`, ` Công thức cũng nói thế: ${minus(det(w.c, w.b))} : 5 và ${minus(det(w.a, w.c))} : 5.`))
      : T(`You are standing at (${minus(p[0])}, ${minus(p[1])}). The well is at (${minus(w.c[0])}, ${minus(w.c[1])}).`, `Bạn đang đứng ở (${minus(p[0])}, ${minus(p[1])}). Giếng ở (${minus(w.c[0])}, ${minus(w.c[1])}).`);
  }
  function never() {
    say.textContent = wells[r].way === false
      ? T('Right. Wall and hedge both keep to one line, and the well stands beside it. The recipe would have to divide by nought.', 'Đúng. Tường và hàng rào chỉ đi trên một đường thẳng, còn giếng đứng bên ngoài. Công thức thì phải chia cho số không.')
      : T('Not so fast. There is a way to this well.', 'Khoan đã. Có đường tới cái giếng này.');
  }
  function go(n) { r = (n + wells.length) % wells.length; side = 'b'; push = x = y = 0; slide.value = 0; draw(); tell(); }
  box.append(svg, say,
    el('div', { class: 'row' }, ...keep.map(k => k[1]), el('label', {}, T('Push ', 'Đẩy '), slide)),
    el('div', { class: 'row' }, ...counter(T('Walls', 'Tường'), () => x, v => { x = v; }), ...counter(T('Hedges', 'Hàng rào'), () => y, v => { y = v; })),
    el('div', { class: 'row' }, el('button', { type: 'button', onclick: check }, T('Walk there', 'Đi thử')), el('button', { type: 'button', onclick: never }, T('There is no way', 'Không có đường')), el('button', { type: 'button', onclick: () => go(r + 1) }, T('Next well', 'Giếng khác'))));
  go(0);
});
