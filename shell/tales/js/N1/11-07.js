Tales.start('two-books', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1f6fb2', ORANGE = '#c2570c', PALE = '#eae4d4', GREEN = '#2f7d4f';
  // How Fast: the flow; page 4 jumps at day 2 and has -1 from then on
  const FAST = [() => 2, x => 4 - x, x => 4 - 2 * x, x => x < 2 ? 3 : -1];
  // How Much: the amount and its slope, null at the corner
  const MUCH = [
    { name: 'A', f: x => 4 * x - x * x, d: x => 4 - 2 * x },
    { name: 'B', f: x => 1 + 2 * x, d: () => 2 },
    { name: 'C', f: x => x <= 2 ? 3 * x : 8 - x, d: x => x === 2 ? null : x < 2 ? 3 : -1 },
    { name: 'D', f: x => 4 * x - x * x / 2, d: x => 4 - x },
  ];
  const FITS = [1, 3, 0, 2];
  let fast = 0, much = 0, day = 0; const seen = new Set(), done = new Set();
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Bên trái là một trang của sổ Nhanh, bên phải là một trang của sổ Nhiều với đường dốc tại ngày đã chọn.' : 'On the left a page of How Fast, on the right a page of How Much with its slope at the chosen day.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const dot = (x, y, c, fill = c) => el('circle', { cx: x, cy: y, r: 7, fill, stroke: c, 'stroke-width': 2.5 });
  const pick = (labels, act) => labels.map((s, i) => el('button', { type: 'button', onclick: () => { act(i); draw(); } }, s));
  const flows = pick([1, 2, 3, 4].map(k => (vi ? 'Nhanh ' : 'Fast ') + k), i => { fast = i; seen.clear(); });
  const pages = pick(MUCH.map(m => (vi ? 'Nhiều ' : 'Much ') + m.name), i => { much = i; seen.clear(); });
  const days = pick([0, 1, 2, 3, 4].map(k => (vi ? 'ngày ' : 'day ') + k), i => { day = i; });
  function axes(kids, X, Y, marks, name) {
    for (const v of marks) kids.push(line(X(0), Y(v), X(4), Y(v), v ? PALE : INK, v ? 1.4 : 1.6), text(X(0) - 10, Y(v) + 5, num(v, 0), INK, 15, 'end'));
    for (let k = 0; k <= 4; k++) kids.push(text(X(k), 332, k, INK, 15));
    kids.push(text(X(0) - 30, 22, name, INK, 16, 'start'));
  }
  function draw() {
    const kids = [], f = FAST[fast], m = MUCH[much], jump = fast === 3 && day === 2;
    const X = x => 50 + 58 * x, Y = y => 180 - 32 * y, U = x => 366 + 58 * x, V = y => 306 - 28 * y;
    axes(kids, X, Y, [-4, -2, 0, 2, 4], (vi ? 'Sổ Nhanh ' : 'How Fast ') + (fast + 1));
    axes(kids, U, V, [0, 3, 6, 9], (vi ? 'Sổ Nhiều ' : 'How Much ') + m.name);
    if (fast === 3) kids.push(line(X(0), Y(3), X(2), Y(3), BLUE, 4), line(X(2), Y(-1), X(4), Y(-1), BLUE, 4), dot(X(2), Y(3), BLUE, '#fff'), dot(X(2), Y(-1), BLUE));
    else kids.push(line(X(0), Y(f(0)), X(4), Y(f(4)), BLUE, 4));
    if (!jump) kids.push(line(X(day), Y(0), X(day), Y(f(day)), BLUE, 2, { 'stroke-dasharray': '5 5' }), dot(X(day), Y(f(day)), INK));
    kids.push(el('path', { d: 'M' + Array.from({ length: 81 }, (_, k) => `${U(k / 20).toFixed(1)} ${V(m.f(k / 20)).toFixed(1)}`).join(' L'), fill: 'none', stroke: ORANGE, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    const slope = m.d(day);
    if (slope !== null) kids.push(line(U(day - .55), V(m.f(day) - .55 * slope), U(day + .55), V(m.f(day) + .55 * slope), INK, 2.5));
    kids.push(dot(U(day), V(m.f(day)), INK));
    // the words
    const flow = jump ? (vi ? 'nhảy từ 3 xuống −1' : 'jumps from 3 to −1') : (vi ? 'là ' : 'is ') + num(f(day), 0), steep = num(slope ?? 0, 0);
    let words = vi ? `Ngày ${day}: lưu lượng ${flow}. ` : `Day ${day}: the flow ${flow}. `;
    words += slope === null ? (vi ? `Trang ${m.name} gãy góc ở đây, từ độ dốc 3 sang −1. ` : `Page ${m.name} has a corner here, from the slope 3 to −1. `) : (vi ? `Trang ${m.name} có độ dốc ${steep}. ` : `Page ${m.name} has the slope ${steep}. `);
    const right = FITS[fast] === much, same = jump ? slope === null : slope === f(day);
    if (!same) words += vi ? 'Không khớp. Hai trang này không đi với nhau.' : 'That does not fit. These two pages do not belong together.';
    else {
      seen.add(day);
      if (right && seen.size === 5) { done.add(fast); words += vi ? 'Khớp cả năm ngày. Hai trang này đi với nhau.' : 'It fits on all five days. These two pages belong together.'; }
      else words += vi ? 'Khớp. Hãy xem cả các ngày khác.' : 'That fits. Look at the other days too.';
      if (done.size === 4) words += vi ? ' Đủ bốn cặp rồi: 1 với B, 2 với D, 3 với A, 4 với C.' : ' All four pairs are found: 1 and B, 2 and D, 3 and A, 4 and C.';
    }
    kids.push(text(320, 180, same ? '=' : '≠', same ? GREEN : ORANGE, 30));
    svg.replaceChildren(...kids); say.textContent = words;
    [[flows, fast], [pages, much], [days, day]].forEach(([row, at]) => row.forEach((b, i) => b.setAttribute('aria-pressed', String(i === at))));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...flows), el('div', { class: 'row' }, ...pages), el('div', { class: 'row' }, ...days)); draw();
});
