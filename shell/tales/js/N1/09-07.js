// The play: how far from the nail a copy of the bell can come, however many numbers it has.
Tales.start('copies-of-the-bell', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', NAIL = '#d9730d', GREY = '#8a8a8a';
  let n = 4, x = 0.5;
  const bell = x => 1 / (1 + x * x), copy = (n, x) => { let s = 0; for (let k = 0; k <= n; k += 2) s += (-1) ** (k / 2) * x ** k; return s; };
  const X = x => 320 + 190 * x, Y = y => 220 - 125 * y, LOW = -0.75, HIGH = 1.65;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Cái chuông màu xám, bản chép màu xanh, và một nét đứng ở chỗ bạn chọn' : 'The bell in grey, the copy in blue, and an upright line at the place that you choose' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, fill = INK, at = 'middle') => el('text', { x, y, 'text-anchor': at, 'font-size': 16, fill }, s);
  const line = (x1, y1, x2, y2, stroke, w, dash = '') => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-dasharray': dash });
  function curve(f, stroke, w) {
    const points = [];
    for (let i = -640; i <= 640; i++) { const u = i / 400, y = f(u); if (y >= LOW && y <= HIGH) points.push(`${X(u).toFixed(1)},${Y(y).toFixed(1)}`); }
    return el('polyline', { points: points.join(' '), fill: 'none', stroke, 'stroke-width': w, 'stroke-linejoin': 'round' });
  }
  function draw() {
    const c = copy(n, x), b = bell(x), off = Math.abs(c - b), seen = c >= LOW && c <= HIGH;
    const kids = [line(16, Y(0), 624, Y(0), GREY, 1.5)];
    for (const k of [-1, 0, 1]) kids.push(line(X(k), Y(0) - 4, X(k), Y(0) + 4, GREY, 1.5), text(X(k) + (k ? 12 : 0), Y(0) + 22, num(k, 0), GREY));
    kids.push(curve(bell, '#c4c4c4', 9), curve(u => copy(n, u), BLUE, 2.5), line(X(x), 12, X(x), 318, NAIL, 1.5, '6 5'),
      el('circle', { cx: X(0), cy: Y(1), r: 6, fill: NAIL }), el('circle', { cx: X(x), cy: Y(b), r: 6, fill: INK }));
    if (seen) kids.push(el('circle', { cx: X(x), cy: Y(c), r: 6, fill: BLUE }));
    svg.replaceChildren(...kids);
    const size = num(off, off < 0.001 ? 6 : 3);
    say.textContent = (vi ? `Tại ${num(x, 2)}: cái chuông cao ${num(b, 3)}, bản chép bậc ${n} cho ${num(c, 3)}. Phần sai là ${size}. ` : `At ${num(x, 2)} the bell is ${num(b, 3)} high, and the copy of degree ${n} gives ${num(c, 3)}. The mistake is ${size}. `)
      + (off < 0.01 ? (vi ? 'Sai chưa tới một phần trăm.' : 'That is within a hundredth.') : (vi ? 'Sai hơn một phần trăm.' : 'That is more than a hundredth.'));
    less.disabled = n <= 0; more.disabled = n >= 60;
  }
  const button = (label, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, label);
  const less = button(vi ? 'Bớt một mảnh' : 'One piece less', () => { n = Math.max(0, n - 2); });
  const more = button(vi ? 'Thêm một mảnh' : 'One piece more', () => { n = Math.min(60, n + 2); });
  const slide = el('input', { type: 'range', min: 0, max: 1.5, step: 0.05, value: 0.5, 'aria-label': vi ? 'Chỗ x, từ 0 đến 1,5' : 'The place x, from 0 to 1.5', oninput: e => { x = +e.target.value; draw(); } });
  box.append(svg, say, el('div', { class: 'row' }, el('label', {}, vi ? 'Chỗ x ' : 'Place x ', slide)), el('div', { class: 'row' }, less, more));
  draw();
});
