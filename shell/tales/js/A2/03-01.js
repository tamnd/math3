Tales.start('fair-gauge', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 250, INK = '#3b3a36', RED = '#c2410c', PAPER = '#fffdf7';
  const mi = n => String(n).replace('-', '−'), at = (x, y) => `(${x}${vi ? '; ' : ', '}${y})`;
  const G = [[t('Gauge one', 'Đồng hồ một'), (x, y) => x + 2 * y, [1, 2]], [t('Gauge two', 'Đồng hồ hai'), (x, y) => 3 * x - y, [3, -1]], [t('Gauge three', 'Đồng hồ ba'), (x, y) => Math.max(x, y), null]];
  let j = 0, p = [0, 0], l = [0, 0], seen = [], used = 0; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The two dials of the pump, the gauge and the label', 'Hai mặt số của máy bơm, đồng hồ đo và cái nhãn') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const tabs = G.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q[0]));
  const sees = (x, y) => seen.some(s => s[0] === x && s[1] === y), f = (x, y) => G[j][1](x, y), lab = (x, y) => l[0] * x + l[1] * y;
  function look() { if (!sees(...p)) { seen.push([...p]); used++; } }
  function step(row, i, d) {
    if (row === p) { const n = p[i] + d; if (n < 0 || n > 9) return; p[i] = n; look(); say.textContent = t(`At ${at(...p)} the gauge shows ${mi(f(...p))}.`, `Ở ${at(...p)} đồng hồ chỉ ${mi(f(...p))}.`); }
    else { const n = l[i] + d; if (n < -9 || n > 9) return; l[i] = n; }
    draw();
  }
  const mk = (row, i, name) => [el('span', {}, name), ...[[-1, '−'], [1, '+']].map(([d, s]) => el('button', { type: 'button', 'aria-label': `${name} ${s}`, onclick: () => step(row(), i, d) }, s))];
  function open(i) { j = i; p = [0, 0]; l = [0, 0]; seen = [[0, 0]]; used = 0; say.textContent = t('Turn a dial. What does the gauge do?', 'Hãy xoay một mặt số. Đồng hồ làm gì?'); draw(); }
  function wrong(x, y) { return t(`Look at ${at(x, y)}. The label says ${mi(lab(x, y))}, and the gauge shows ${mi(f(x, y))}. `, `Hãy nhìn ${at(x, y)}. Nhãn bảo ${mi(lab(x, y))}, còn đồng hồ chỉ ${mi(f(x, y))}. `); }
  const hang = el('button', { type: 'button', onclick: () => {
    const bad = seen.find(s => lab(...s) !== f(...s)), a = G[j][2];
    if (bad) say.textContent = wrong(...bad);
    else if (!a) say.textContent = t('It fits everything that you have tried so far. Have you turned both dials at once?', 'Nhãn khớp với mọi thứ bạn đã thử. Bạn đã xoay cả hai mặt số cùng lúc chưa?');
    else if (l[0] === a[0] && l[1] === a[1]) { done[j] = true; say.textContent = t(`It fits, and it fits at all hundred settings. You used ${used} of them. `, `Khớp, và khớp ở cả một trăm vị trí. Bạn đã dùng ${used} vị trí. `) + (used < 2 ? t('That was half luck. To be sure, you need two.', 'Một nửa là nhờ may. Muốn chắc thì phải cần hai.') : t('Two are enough: left alone on one, and right alone on one.', 'Hai là đủ: chỉ xoay bên trái một nấc, rồi chỉ xoay bên phải một nấc.')); draw(); }
    else say.textContent = t('It fits everything that you have tried so far, but you have not tried enough yet.', 'Nhãn khớp với mọi thứ bạn đã thử, nhưng bạn thử chưa đủ.');
  } }, t('Hang up the label', 'Treo nhãn lên'));
  const none = el('button', { type: 'button', onclick: () => {
    if (G[j][2]) { say.textContent = t('This one has a label. Turn only one dial at a time.', 'Cái này có nhãn đấy. Mỗi lần chỉ xoay một mặt số thôi.'); return; }
    const a = seen.find(s => s[0] > 0 && s[1] === 0), b = seen.find(s => s[1] > 0 && s[0] === 0), m = seen.find(s => s[0] > 0 && s[1] > 0);
    if (!a || !b) say.textContent = t('Perhaps. But first find out what would have to be in the windows. Try the left dial alone, and then the right dial alone.', 'Có thể. Nhưng trước hết phải biết hai ô ấy bắt buộc là số mấy đã. Thử riêng bên trái, rồi thử riêng bên phải.');
    else if (!m) say.textContent = t('So far a label with 1 and 1 fits. Find a setting where it lies.', 'Đến giờ thì nhãn 1 và 1 vẫn khớp. Hãy tìm một vị trí mà nó nói sai.');
    else { done[2] = true; l = [1, 1]; say.textContent = t(`Right. The left dial alone wants a 1 in the left window, and the right dial alone wants a 1 in the right window. So no other label is possible. At ${at(...m)} this label says ${m[0] + m[1]}, and the gauge shows ${f(...m)}.`, `Đúng. Xoay riêng bên trái thì ô trái buộc phải là 1, xoay riêng bên phải thì ô phải buộc phải là 1. Vậy không thể có nhãn nào khác. Mà ở ${at(...m)} nhãn này bảo ${m[0] + m[1]}, còn đồng hồ chỉ ${f(...m)}.`); draw(); }
  } }, t('There is no label', 'Không có nhãn nào'));
  function dial(x, y, r, n, lo, hi, size) {
    const a = (-130 + 260 * (n - lo) / (hi - lo)) * Math.PI / 180, k = [el('circle', { cx: x, cy: y, r, fill: PAPER, stroke: INK, 'stroke-width': 4 })], c = (q, s) => [x + q * Math.sin(s), y - q * Math.cos(s)];
    for (let i = 0; i <= hi - lo; i++) { const s = (-130 + 260 * i / (hi - lo)) * Math.PI / 180, [u, v] = c(r * .8, s), [g, h] = c(r * .9, s); k.push(el('line', { x1: u, y1: v, x2: g, y2: h, stroke: i + lo === 0 ? RED : INK, 'stroke-width': i + lo === 0 ? 3 : 1 })); }
    const [u, v] = c(r * .7, a);
    k.push(el('line', { x1: x, y1: y, x2: u, y2: v, stroke: INK, 'stroke-width': 3.5, 'stroke-linecap': 'round' }), el('circle', { cx: x, cy: y, r: 4, fill: INK }), el('text', { x, y: y + r * .72, 'font-size': size, 'font-weight': 700, 'text-anchor': 'middle', fill: INK }, mi(n)));
    return k;
  }
  function draw() {
    const ok = lab(...p) === f(...p), k = [el('rect', { width: W, height: H, fill: '#f6f1e3' }), el('rect', { x: 18, y: 58, width: 190, height: 110, rx: 10, fill: RED, stroke: INK, 'stroke-width': 3 })];
    k.push(...dial(66, 113, 38, p[0], 0, 9, 20), ...dial(160, 113, 38, p[1], 0, 9, 20), el('path', { d: 'M216 113 L252 113 M242 104 L254 113 L242 122', fill: 'none', stroke: INK, 'stroke-width': 3 }), ...dial(350, 96, 80, f(...p), -9, 27, 30));
    k.push(el('rect', { x: 262, y: 196, width: 176, height: 42, rx: 5, fill: '#c9ced3', stroke: INK, 'stroke-width': 2 }));
    l.forEach((v, i) => k.push(el('rect', { x: 270 + 44 * i, y: 202, width: 38, height: 30, fill: PAPER, stroke: INK }), el('text', { x: 289 + 44 * i, y: 224, 'font-size': 21, 'text-anchor': 'middle', fill: INK }, mi(v))));
    k.push(el('text', { x: 397, y: 224, 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 700, fill: ok ? INK : RED }, `${ok ? '=' : '≠'} ${mi(lab(...p))}`));
    svg.replaceChildren(...k); tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = G[i][0] + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, el('div', { class: 'row' }, ...mk(() => p, 0, t('Left', 'Trái')), ...mk(() => p, 1, t('Right', 'Phải'))), el('div', { class: 'row' }, ...mk(() => l, 0, t('Window 1', 'Ô 1')), ...mk(() => l, 1, t('Window 2', 'Ô 2'))), say, el('div', { class: 'row' }, hang, none)); open(0);
});
