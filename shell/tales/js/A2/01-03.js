Tales.start('small-basket', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // Each order: its recipe, and the number of jars that stand in front.
  const ORDERS = [{ p: [2, -1, 0, 0, 0], jars: 4 }, { p: [-2, 0, 1, 0, 0], jars: 4 }, { p: [1, -3, 0, 1, 0], jars: 4 }, { p: [4, 0, -5, 0, 1], jars: 4 }, { p: [4, 0, -5, 0, 1], jars: 5 }];
  const POW = ['1', 'x', 'x²', 'x³', 'x⁴'], X = x => 209 + 78 * x, Y = y => 118 - 20 * y;
  const value = (p, x) => p.reduce((s, c, k) => s + c * x ** k, 0), possible = o => o.p.every((c, k) => !c || k < o.jars);
  let t = 0, n = [0, 0, 0, 0, 0], done = false;
  const svg = el('svg', { viewBox: '0 0 418 420', role: 'group', 'aria-label': vi ? 'Tấm kính và những cái lọ' : 'The plate and the jars' });
  const title = el('p', { style: 'font-weight:600', 'aria-live': 'polite' }), task = el('p', { 'aria-live': 'polite' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const recipe = p => p.map((c, k) => !c ? '' : `${c < 0 ? ' − ' : ' + '}${Math.abs(c) === 1 && k ? '' : Math.abs(c)}${k ? POW[k] : ''}`).join('').replace(/^ \+ /, '').replace(/^ − /, '−') || '0';
  const curve = (p, a) => { let d = '', on = false; for (let i = 0; i <= 250; i++) { const x = -2.5 + i / 50, y = value(p, x), ok = Math.abs(y) <= 5.15; if (ok) d += `${on ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(y).toFixed(1)}`; on = ok; } return el('path', { d, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a }); };
  const zeros = p => { const z = []; for (let i = 0; i < 500; i++) { const a = -2.5 + i / 100 + 0.0013, b = a + 0.01; if (value(p, a) * value(p, b) < 0) z.push((a + b) / 2); } return z; };
  function touch(x, y, s, label, f) {
    return el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': label, onclick: f, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } },
      el('rect', { x: x - 33, y, width: 66, height: 46, rx: 8, fill: '#c79a2b', stroke: '#17181d', 'stroke-width': 2 }), el('text', { x, y: y + 33, 'text-anchor': 'middle', 'font-size': 32, fill: '#17181d' }, s));
  }
  function draw() {
    const o = ORDERS[t];
    svg.replaceChildren(el('rect', { width: 418, height: 420, fill: '#24262e' }), el('rect', { x: 9, y: 10, width: 400, height: 216, rx: 8, fill: '#e6eef0' }), el('line', { x1: 14, x2: 404, y1: 118, y2: 118, stroke: '#8a94a0', 'stroke-width': 2.5 }));
    svg.append(curve(o.p, { stroke: '#4b5563', 'stroke-width': 6, 'stroke-dasharray': '1 12' }), curve(n, { stroke: '#c2410c', 'stroke-width': 4.5 }));
    if (done) for (const z of zeros(o.p)) svg.append(el('circle', { cx: X(z), cy: 118, r: 7, fill: '#1d4ed8', stroke: '#fff', 'stroke-width': 2 }));
    for (let k = 0; k < o.jars; k++) {
      const x = 209 + (k - (o.jars - 1) / 2) * 80;
      svg.append(touch(x, 238, '+', `+ ${POW[k]}`, () => spoon(k, 1)), el('rect', { x: x - 33, y: 290, width: 66, height: 66, rx: 6, fill: '#b9b4a8' }), el('text', { x, y: 317, 'text-anchor': 'middle', 'font-size': 25, 'font-style': k ? 'italic' : 'normal', fill: '#24262e' }, POW[k]), el('text', { x, y: 347, 'text-anchor': 'middle', 'font-size': 25, 'font-weight': 700, fill: '#9a3412' }, String(n[k]).replace('-', '−')), touch(x, 362, '−', `− ${POW[k]}`, () => spoon(k, -1)));
    }
    const over = done && t === 4;
    title.textContent = over ? (vi ? 'Xong cả năm đơn. Phòng máy bơm không nói gì. Ở đó người ta khen như thế.' : 'All five orders are done. The pump room says nothing. This is how it gives praise.') : `${vi ? 'Đơn' : 'Order'} ${t + 1} ${vi ? 'trong' : 'of'} 5${t === 4 ? (vi ? ': vẫn đơn cũ, thêm một lọ mới' : ': the same order again, with one more jar') : ''}`;
    task.textContent = `${vi ? 'Trong giỏ' : 'In the basket'}: ${recipe(n)}`;
    cannot.style.display = done ? 'none' : ''; next.style.display = done && !over ? '' : 'none';
  }
  function spoon(k, s) {
    if (done) return;
    if (Math.abs(n[k] + s) > 6) { say.textContent = vi ? 'Sáu thìa là đầy tay rồi.' : 'Six spoons are a handful.'; return; }
    n[k] += s; const o = ORDERS[t];
    if (n.every((c, i) => c === o.p[i])) { done = true; draw(); say.textContent = vi ? `Khớp rồi: ${recipe(n)}. Không có giỏ nào khác vẽ ra đường này.` : `It fits: ${recipe(n)}. No other basket draws this line.`; return; }
    draw(); say.textContent = '';
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const cannot = button(vi ? 'Những lọ này không đủ' : 'These jars are not enough', () => {
    const o = ORDERS[t], z = zeros(o.p).length;
    if (possible(o)) { say.textContent = vi ? `Đủ đấy. Đường chấm cắt vạch giữa ${z} lần, và lọ sau cùng ở đây là ${POW[o.jars - 1]}.` : `They are enough. The dotted line meets the middle line ${z === 1 ? 'once' : z === 2 ? 'twice' : z + ' times'}, and the last jar here is ${POW[o.jars - 1]}.`; return; }
    done = true; draw(); say.textContent = vi ? 'Đúng. Đường chấm cắt vạch giữa bốn lần. Với x³ là lọ sau cùng thì nhiều nhất chỉ được ba lần.' : 'That is right. The dotted line meets the middle line four times. With x³ as the last jar it can be three times at the most.';
  });
  const next = button(vi ? 'Đơn tiếp theo' : 'Next order', () => { t++; start(); });
  const start = () => { n = [0, 0, 0, 0, 0]; done = false; draw(); say.textContent = vi ? 'Dấu + lấy thêm một thìa, dấu − bớt đi một thìa.' : 'Plus puts in a spoon, and minus takes one away.'; };
  box.append(title, svg, task, say, el('div', { class: 'row' }, cannot, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { t = 0; start(); })));
  start();
});
