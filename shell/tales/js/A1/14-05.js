Tales.start('kept-lost', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, W = 360, H = 372, R = Math.PI / 180;
  // looking along the direction (a, b): right, up and towards the eye
  const basis = (a, b) => { a *= R; b *= R; const [ca, sa, cb, sb] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b)]; return [[ca, 0, -sa], [-sa * sb, cb, -ca * sb], [sa * cb, sb, ca * cb]]; };
  const dot = (p, q) => p.reduce((s, x, i) => s + x * q[i], 0);
  const middle = pts => { const m = [0, 1, 2].map(j => pts.reduce((s, p) => s + p[j], 0) / pts.length); return pts.map(p => p.map((x, j) => x - m[j])); };
  function cup() {
    const f = [], up = [...Array(8).keys()].map(k => 1 - 0.2 * k);
    up.forEach(y => f.push([-1, y])); up.forEach(y => f.push([1, y])); f.push([-0.8, -0.6], [0.8, -0.6]);
    for (let k = 0; k < 7; k++) f.push([-0.6 + 0.2 * k, -0.75]);
    for (let k = 0; k < 9; k++) f.push([-0.8 + 0.2 * k, 1]);
    for (let k = 0; k < 9; k++) f.push([1 + 0.55 * Math.cos(Math.PI * (k / 8 - 0.5)), 0.3 + 0.45 * Math.sin(Math.PI * (k / 8 - 0.5))]);
    const [r, u, n] = basis(60, -25);
    return middle(f.map(([x, y], i) => [0, 1, 2].map(j => x * r[j] + y * u[j] + 0.11 * ((7 * i) % 5 - 2) * n[j])));
  }
  const ball = []; [1, -1].forEach(s => [1, -1].forEach(t => ball.push([s, t, 0], [0, s, t], [t, 0, s])));
  const clouds = [cup(), ball], names = [T('First cloud', 'Đám thứ nhất'), T('Second cloud', 'Đám thứ hai')];
  let which = 0, a = 0, b = 0, best = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none', 'aria-label': T('A cloud of dots, and below it a bar with the part that the picture keeps and the part that it loses', 'Một đám chấm, bên dưới là một thanh gồm phần bức hình giữ được và phần nó mất') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = (label, f) => el('input', { type: 'range', min: -90, max: 90, step: 5, value: 0, 'aria-label': label, oninput: e => { f(+e.target.value); draw(); } });
  const tTurn = T('Turn left and right', 'Xoay trái phải'), tTip = T('Tip up and down', 'Ngả lên xuống');
  const sa = slider(tTurn, v => { a = v; }), sb = slider(tTip, v => { b = v; });
  const pick = names.map((n, k) => el('button', { type: 'button', onclick: () => { which = k; a = b = best = 0; draw(); } }, n));
  function draw() {
    const pts = clouds[which], [r, u, n] = basis(a, b), all = pts.reduce((s, p) => s + dot(p, p), 0), keep = 1 - pts.reduce((s, p) => s + dot(p, n) ** 2, 0) / all;
    best = Math.max(best, keep);
    const S = which ? 82 : 88, near = pts.map(p => [dot(p, r), dot(p, u), dot(p, n)]).sort((p, q) => p[2] - q[2]);
    const kids = [el('rect', { width: W, height: H, fill: '#33415c' }), ...near.map(p => el('circle', { cx: 180 + S * p[0], cy: 160 - S * p[1], r: 5.5 + 1.4 * p[2], fill: '#ffe9a8', opacity: 0.8 + 0.12 * p[2] }))];
    kids.push(el('rect', { x: 30, y: 318, width: 300 * keep, height: 26, fill: '#7fb069' }), el('rect', { x: 30 + 300 * keep, y: 318, width: 300 * (1 - keep), height: 26, fill: '#d9674a' }));
    kids.push(el('line', { x1: 30 + 300 * best, x2: 30 + 300 * best, y1: 311, y2: 351, stroke: '#fffdf7', 'stroke-width': 3 }), el('rect', { x: 30, y: 318, width: 300, height: 26, fill: 'none', stroke: '#fffdf7', 'stroke-width': 1.5 }));
    svg.replaceChildren(...kids); sa.value = a; sb.value = b;
    pick.forEach((p, k) => p.setAttribute('aria-pressed', k === which));
    const what = which ? T('Whichever way you turn it, the bar does not move. This cloud has no best side.', 'Xoay kiểu gì thì thanh cũng không nhúc nhích. Đám này không có phía nào tốt nhất.')
      : keep > 0.96 ? T('This is the side. A flat picture is enough, and one can see what it is. The cup is for somebody.', 'Đúng phía này rồi. Một bức hình phẳng là đủ, và nhìn ra ngay nó là cái gì. Chiếc tách này để dành cho một người.')
        : keep < 0.4 ? T('That is nearly the worst side. The picture has lost most of it.', 'Đây gần như là phía tệ nhất. Bức hình đã mất gần hết.') : T('The white mark is your best so far.', 'Vạch trắng là lần tốt nhất của bạn cho đến giờ.');
    say.textContent = `${T('Kept', 'Giữ được')}: ${num(100 * keep, 0)} %. ${T('Lost', 'Mất')}: ${num(100 - Math.round(100 * keep), 0)} %. ${what}`;
  }
  let from = null;
  svg.addEventListener('pointerdown', e => { svg.setPointerCapture(e.pointerId); from = [e.clientX, e.clientY, a, b]; });
  svg.addEventListener('pointermove', e => { if (!from || !e.buttons) return; const cut = v => Math.min(90, Math.max(-90, Math.round(v))); a = cut(from[2] - (e.clientX - from[0]) / 2); b = cut(from[3] + (e.clientY - from[1]) / 2); draw(); });
  svg.addEventListener('pointerup', () => { from = null; });
  box.append(svg, say, el('label', { style: 'display:block' }, `${tTurn} `, sa), el('label', { style: 'display:block' }, `${tTip} `, sb), el('div', { class: 'row' }, ...pick)); draw();
});
