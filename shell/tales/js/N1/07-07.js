Tales.start('two-sides', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1d4ed8', ORANGE = '#c2410c', GREEN = '#166534', GREY = '#8a857a', LAST = 24;
  // each curve is counted from the place that is asked about, so all of them go through (0, 0)
  const curves = [
    { name: vi ? 'nút bấc' : 'cork', f: x => ((10 + x) ** 2 - 100) / 10, end: vi ? 'Cả hai tiến về 2.' : 'Both close in on 2.' },
    { name: vi ? 'bánh xe mới' : 'new wheel', f: x => Math.max(0, 2 * x), end: vi ? 'Một bên cứ là 0, một bên cứ là 2: điểm gãy.' : 'One stays 0 and the other stays 2: a corner.' },
    { name: vi ? 'vết nứt' : 'crack', f: x => Math.cbrt(x), end: vi ? 'Hai số bằng nhau, nhưng cứ lớn mãi: dựng đứng.' : 'They are equal, but they grow without end: upright.' },
    { name: vi ? 'vận tốc ở thùng thư bốn' : 'speed at box four', f: x => (x < 0 ? 2 * x : 3 * x * x), end: vi ? 'Một bên cứ là 2, một bên tiến về 0: điểm gãy.' : 'One stays 2 and the other goes to 0: a corner.' }];
  const show = v => num(v, 4).replace(/[.,]?0+$/, '');
  let pick = 0, step = 0;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Một đoạn của đường cong quanh điểm đã chọn, với một đường kẻ sang trái và một đường kẻ sang phải.' : 'A piece of the curve around the point, with one line to the left and one line to the right.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('output', {});
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 17, a = 'middle', more = {}) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a, ...more }, s);
  const buttons = curves.map((c, i) => el('button', { type: 'button', onclick: () => { pick = i; draw(); } }, c.name));
  const slider = el('input', { type: 'range', name: 'step', min: 0, max: LAST, step: 1, value: 0, 'aria-label': vi ? 'làm h nhỏ dần' : 'make h smaller', oninput: () => { step = +slider.value; draw(); } });
  const move = d => () => { step = Math.min(LAST, Math.max(0, step + d)); slider.value = step; draw(); };
  const less = el('button', { type: 'button', 'aria-label': vi ? 'h lớn hơn' : 'a larger h', onclick: move(-1) }, '−');
  const more = el('button', { type: 'button', 'aria-label': vi ? 'h nhỏ hơn' : 'a smaller h', onclick: move(1) }, '+');
  const CX = 320, CY = 165, R = 142;
  function draw() {
    const { f, end } = curves[pick], h = 10 ** (-step / 8), left = -f(-h) / h, right = f(h) / h, kids = [];
    const unit = R / 2.7, X = u => CX + unit * u, Y = v => CY - unit * v; // one unit of the picture is one h, in both directions
    const clip = el('clipPath', { id: 'two-sides-glass' }, el('circle', { cx: CX, cy: CY, r: R }));
    kids.push(clip, el('circle', { cx: CX, cy: CY, r: R, fill: '#ffffff' }));
    const inside = [line(CX - R, CY, CX + R, CY, GREY, 1), line(CX, CY - R, CX, CY + R, GREY, 1)];
    let d = '';
    for (let i = -280; i <= 280; i++) { const u = i / 100, v = Math.max(-9, Math.min(9, f(u * h) / h)); d += (d ? 'L' : 'M') + X(u).toFixed(1) + ' ' + Y(v).toFixed(1); }
    inside.push(el('path', { d, fill: 'none', stroke: BLUE, 'stroke-width': 7 }));
    inside.push(line(CX, CY, X(-3), Y(-3 * left), ORANGE, 2.5, { 'stroke-dasharray': '8 6' }), line(CX, CY, X(3), Y(3 * right), GREEN, 2.5, { 'stroke-dasharray': '8 6' }));
    for (const [u, v, c] of [[-1, -left, ORANGE], [1, right, GREEN]]) inside.push(line(X(u), CY - 6, X(u), CY + 6, GREY, 2), el('circle', { cx: X(u), cy: Y(v), r: 6, fill: c }));
    inside.push(el('circle', { cx: CX, cy: CY, r: 7, fill: INK }));
    kids.push(el('g', { 'clip-path': 'url(#two-sides-glass)' }, ...inside), el('circle', { cx: CX, cy: CY, r: R, fill: 'none', stroke: INK, 'stroke-width': 5 }));
    kids.push(text(82, 130, vi ? 'dốc bên trái' : 'slope on the left', ORANGE), text(82, 168, show(left), ORANGE, 26), text(558, 130, vi ? 'dốc bên phải' : 'slope on the right', GREEN), text(558, 168, show(right), GREEN, 26));
    svg.replaceChildren(...kids);
    out.textContent = 'h = ' + show(h);
    buttons.forEach((b, i) => b.setAttribute('aria-pressed', String(i === pick)));
    say.textContent = (vi ? `Bên trái ${show(left)}, bên phải ${show(right)}. ` : `Left ${show(left)}, right ${show(right)}. `) + (step === LAST ? end : (vi ? 'Cho h nhỏ hơn nữa thì sao?' : 'What happens if h gets smaller still?'));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...buttons), el('div', { class: 'row' }, less, el('label', {}, slider, ' ', out), more)); draw();
});
