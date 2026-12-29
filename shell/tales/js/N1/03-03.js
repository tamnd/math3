Tales.start('no-last', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 620, H = 250, X = 22, U = 9, LAST = 118;
  let a, b, seen, trail, looked;
  const place = n => {
    const r = n % 6, k = Math.floor(n / 6) + 1, way = k % 2 ? -1 : 1;
    if (n <= LAST && r !== 0 && r !== 2) return 36 + n * 377 % 610 / 610 * 14 + n / 10000;
    if (r === 0) return 64 / 3 + way * 10 / k;
    if (r === 2) return 16 / 3 + way * 5 / k;
    return r === 4 ? 16 / 3 + way * 4.6 / Math.sqrt(k + .4) : 64 / 3 - way * 9 / Math.sqrt(k + r / 7);
  };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bức tường dài 64 mét với các lần đậu, và mảnh đang giữ được phóng to' : 'The wall of 64 metres with the landings, and the kept piece enlarged' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (x, y, s, size = 14, fill = '#3b3a36', anchor = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': anchor, fill }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const inside = (p, q) => { const o = []; for (let n = 1; n <= seen; n++) { const x = place(n); if (x >= p && x <= q) o.push(n); } return o; };
  const m = x => num(x, Number.isInteger(x) ? 0 : Number.isInteger(x * 2) ? 1 : 2);
  function keep(side) {
    if (b - a <= .5) { tell(vi ? 'Mảnh này chỉ còn nửa mét. Hãy nhìn vào khe.' : 'This piece is only half a metre long. Look into the crack.'); return; }
    trail.push([a, b]); const c = (a + b) / 2; if (side) a = c; else b = c; looked = false; tell(); draw();
  }
  function back() { if (trail.length) [a, b] = trail.pop(); looked = false; tell(); draw(); }
  function wait() { seen = Math.min(seen + 60, 6000); looked = false; tell(); draw(); }
  function look() {
    if (b - a > .5) { tell(vi ? `Mảnh này dài ${m(b - a)} mét. Còn quá nhiều khe, hãy chia tiếp.` : `This piece is ${m(b - a)} metres long. That is too many cracks. Cut it again.`); return; }
    looked = true;
    tell(a <= 64 / 3 && 64 / 3 <= b ? (vi ? 'Trong khe có cái cờ lê. Euclid ngồi đó từ sáng.' : 'In the crack lies the spanner. Euclid has been sitting here since the morning.')
      : a <= 16 / 3 && 16 / 3 <= b ? (vi ? 'Trong khe có một cái khuy cổ áo. Ông Kolumm sẽ mừng lắm. Cái cờ lê ở một chỗ khác mà nó cũng quay lại.' : 'In the crack lies a collar stud. Kolumm will be happy. The spanner is at another place that she comes back to.')
        : (vi ? 'Trong khe chỉ có vụn bánh, hoặc chẳng có gì. Ở đây nó không còn đến nữa. Hãy lùi lại.' : 'There are only crumbs in the crack, or nothing at all. She does not come here any more. Go back.')); draw();
  }
  function tell(s) {
    if (s) { say.textContent = s; return; }
    const c = (a + b) / 2, l = inside(a, c), r = inside(c, b), last = o => o.length ? num(o[o.length - 1], 0) : (vi ? 'chưa có' : 'none');
    say.textContent = (vi ? `Đã có ${num(seen, 0)} lần đậu. Nửa trái, ${m(a)} đến ${m(c)} mét: ${num(l.length, 0)} lần, gần nhất là lần số ${last(l)}. Nửa phải, ${m(c)} đến ${m(b)} mét: ${num(r.length, 0)} lần, gần nhất là lần số ${last(r)}.`
      : `${num(seen, 0)} landings so far. Left half, ${m(a)} to ${m(c)} metres: ${num(l.length, 0)} of them, the latest is number ${last(l)}. Right half, ${m(c)} to ${m(b)} metres: ${num(r.length, 0)} of them, the latest is number ${last(r)}.`)
      + (l.length && r.length ? '' : vi ? ' Hãy để thời gian trôi.' : ' Let some time pass.');
  }
  function draw() {
    const c = [el('rect', { x: 0, y: 0, width: W, height: H, fill: '#eef1f4' }), el('rect', { x: X, y: 44, width: 64 * U, height: 26, fill: '#d8d4ca', stroke: '#3b3a36' }), el('rect', { x: X + a * U, y: 44, width: Math.max(2, (b - a) * U), height: 26, fill: '#b9b4a8', stroke: '#3b3a36' })];
    const from = Math.max(1, seen - 239), scale = 64 * U / (b - a), z = x => X + (x - a) * scale;
    for (let n = from; n <= seen; n++) { const x = place(n), late = n > seen - 60; c.push(el('line', { x1: X + x * U, x2: X + x * U, y1: 42, y2: late ? 22 : 30, stroke: late ? '#c2410c' : '#1d4ed8', 'stroke-width': 1.5 })); }
    for (const v of [0, 16, 32, 48, 64]) c.push(t(X + v * U, 86, String(v)));
    c.push(el('path', { d: `M${X + a * U} 72 L${X} 176 M${X + b * U} 72 L${X + 64 * U} 176`, stroke: '#8d8778', 'stroke-dasharray': '4 4', fill: 'none' }));
    c.push(el('rect', { x: X, y: 176, width: 64 * U, height: 36, fill: '#b9b4a8', stroke: '#3b3a36', 'stroke-width': 1.5 }));
    for (let n = 1; n <= seen; n++) { const x = place(n); if (x < a || x > b) continue; const late = n > seen - 60; c.push(el('line', { x1: z(x), x2: z(x), y1: 172, y2: late ? 134 : 148, stroke: late ? '#c2410c' : '#1d4ed8', 'stroke-width': 1.7 })); }
    for (const v of [a, (a + b) / 2, b]) c.push(el('rect', { x: z(v) - 4, y: 124, width: 8, height: 98, fill: '#b08a5a', stroke: '#3b3a36' }), t(z(v), 240, m(v), 15));
    if (looked) c.push(el('circle', { cx: z(a <= 64 / 3 && 64 / 3 <= b ? 64 / 3 : 16 / 3) || 0, cy: 194, r: a <= 64 / 3 && 64 / 3 <= b || a <= 16 / 3 && 16 / 3 <= b ? 11 : 0, fill: '#d3a637', stroke: '#3b3a36', 'stroke-width': 2 }));
    svg.replaceChildren(...c);
  }
  function start() { a = 0; b = 64; seen = 120; trail = []; looked = false; tell(); draw(); }
  box.append(svg, el('div', { class: 'row' }, button(vi ? 'Giữ nửa trái' : 'Keep the left half', () => keep(0)), button(vi ? 'Giữ nửa phải' : 'Keep the right half', () => keep(1)), button(vi ? 'Để thời gian trôi' : 'Let time pass', wait)),
    el('div', { class: 'row' }, button(vi ? 'Nhìn vào khe' : 'Look into the crack', look), button(vi ? 'Lùi một bước' : 'One step back', back), button(vi ? 'Lại từ đầu' : 'Start again', start)), say);
  start();
});
