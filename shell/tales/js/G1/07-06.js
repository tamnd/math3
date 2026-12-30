Tales.start('hidden-beetle', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', LAST = 7;
  const SHADES = [[1, 2, '1/2'], [3, 8, '3/8'], [5, 8, '5/8'], [1, 3, '1/3'], [7, 10, num(0.7)]];
  let which = 3, n = 0;
  const gcd = (a, b) => b ? gcd(b, a % b) : a, name = (k, q) => { const g = gcd(k, q) || 1; return q / g === 1 ? String(k / g) : `${k / g}/${q / g}`; };
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một dải màu từ đen đến trắng với các đường viền và một con bọ, bên dưới là khe chứa con bọ được phóng to.' : 'A strip from black to white with outlines and a beetle, and below it the gap of the beetle, enlarged.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X0 = 40, W = 560;
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 17, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const grey = v => { const g = Math.round(255 * v); return `rgb(${g},${g},${g})`; };
  const strip = (y, h, from, to) => Array.from({ length: 112 }, (_, i) => el('rect', { x: X0 + 5 * i, y, width: 5.6, height: h, fill: grey(from + (to - from) * (i + 0.5) / 112) }));
  const beetle = (x, y) => [el('circle', { cx: x, cy: y, r: 11, fill: RED, stroke: '#fff', 'stroke-width': 2 }), line(x, y - 10, x, y + 10, INK, 2), el('circle', { cx: x - 5, cy: y, r: 2, fill: INK }), el('circle', { cx: x + 5, cy: y, r: 2, fill: INK })];
  const picks = SHADES.map((s, i) => el('button', { type: 'button', onclick: () => { which = i; n = 0; draw(); } }, s[2]));
  const more = el('button', { type: 'button', onclick: () => { n = n === LAST ? 0 : n + 1; draw(); } });
  function draw() {
    const [p, q, label] = SHADES[which], N = 2 ** n, k = Math.floor(p * N / q), hit = p * N % q === 0, kids = [], v = p / q;
    // the gap that is shown below: the two outlines next to the beetle
    const a = hit ? (k - 1) / N : k / N, b = (k + 1) / N;
    kids.push(...strip(44, 60, 0, 1), el('rect', { x: X0, y: 44, width: W, height: 60, fill: 'none', stroke: INK, 'stroke-width': 1.5 }));
    for (let i = 1; i < N; i++) kids.push(line(X0 + W * i / N, 44, X0 + W * i / N, 104, GREEN, n < 5 ? 3 : 1.5));
    kids.push(text(X0, 32, '0'), text(X0 + W, 32, '1'), text(X0 + W * v, 32, label, RED), ...beetle(X0 + W * v, 74));
    kids.push(line(X0 + W * a, 106, X0, 188, INK, 1.2, { 'stroke-dasharray': '4 5' }), line(X0 + W * b, 106, X0 + W, 188, INK, 1.2, { 'stroke-dasharray': '4 5' }));
    kids.push(...strip(190, 80, a, b), el('rect', { x: X0, y: 190, width: W, height: 80, fill: 'none', stroke: INK, 'stroke-width': 1.5 }));
    const at = x => X0 + W * (x - a) / (b - a);
    [[a, hit ? k - 1 : k], [b, k + 1]].forEach(([x, i]) => kids.push(line(at(x), 184, at(x), 276, GREEN, 5), text(at(x), 300, name(i, N), INK, 19)));
    if (hit) kids.push(line(at(v), 184, at(v), 276, GREEN, 5), text(at(v), 300, name(k, N), INK, 19));
    kids.push(...beetle(at(v), 230), text(320, 336, vi ? 'chỗ quanh con bọ, phóng to' : 'the place round the beetle, enlarged', INK, 16));
    svg.replaceChildren(...kids);
    picks.forEach((x, i) => x.setAttribute('aria-pressed', String(i === which)));
    more.textContent = n === LAST ? (vi ? 'Làm lại từ đầu' : 'Start again') : (vi ? 'Thêm một lượt đường viền' : 'One more round of outlines');
    let first = 1; while (first < 30 && p * 2 ** first % q) first++;
    say.textContent = n === 0 ? (vi ? 'Chưa có đường viền nào. Con bọ ở đâu đó giữa đen và trắng.' : 'No outline yet. The beetle is somewhere between black and white.')
      : hit ? (vi ? `Lượt ${n}: con bọ đậu đúng trên đường viền ${name(k, N)}, vẽ ở lượt ${first}.` : `Round ${n}: the beetle sits exactly on the outline ${name(k, N)}, which was drawn in round ${first}.`)
        : (vi ? `Lượt ${n}: con bọ nằm giữa ${name(k, N)} và ${name(k + 1, N)}. Khe rộng 1/${N}.` : `Round ${n}: the beetle lies between ${name(k, N)} and ${name(k + 1, N)}. The gap is 1/${N} wide.`);
  }
  box.append(svg, say, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, more)); draw();
});
