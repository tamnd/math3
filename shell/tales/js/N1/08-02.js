Tales.start('level-lath', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 280, HAND = 1;
  let h = [3, 5, 4, 6, 3], round = true, held = -1;
  const X = t => 30 + t * 30, Y = v => 236 - v * 29, ts = [0, 2, 4, 6, 8, 10, 12];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none', 'aria-label': vi ? 'Độ cao của cái hộp trong mười hai giây' : 'The height of the box over twelve seconds' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 15, c = '#3b3a36', at = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': at, fill: c }, s);
  // the bends of the round curve (a natural spline through the seven points)
  function bends(y) {
    const n = 5, d = Array(n).fill(4), r = []; for (let i = 0; i < n; i++) r.push(6 * (y[i] - 2 * y[i + 1] + y[i + 2]) / 4);
    for (let i = 1; i < n; i++) { const q = 1 / d[i - 1]; d[i] -= q; r[i] -= q * r[i - 1]; }
    const m = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) m[i] = (r[i] - (i < n - 1 ? m[i + 1] : 0)) / d[i];
    return [0, ...m, 0];
  }
  function at(y, m, i, u) { const v = 2 - u; return round ? (m[i] * v ** 3 + m[i + 1] * u ** 3) / 12 + (y[i] / 2 - m[i] / 3) * v + (y[i + 1] / 2 - m[i + 1] / 3) * u : y[i] + (y[i + 1] - y[i]) * u / 2; }
  // the instants with speed nought, and the pauses
  function still(y, m) {
    const out = [], rest = [];
    for (let i = 0; i < 6; i++) {
      const c = (y[i + 1] - y[i]) / 2 - (2 * m[i] + m[i + 1]) / 3, b = m[i], a = (m[i + 1] - m[i]) / 4;
      if (Math.abs(y[i + 1] - y[i]) < 1e-9 && (!round || Math.abs(m[i]) + Math.abs(m[i + 1]) < 1e-9)) { rest.push(i); continue; }
      if (!round) continue;
      const D = b * b - 4 * a * c, us = Math.abs(a) < 1e-9 ? (Math.abs(b) < 1e-9 ? [] : [-c / b]) : D < 0 ? [] : [(-b - Math.sqrt(D)) / 2 / a, (-b + Math.sqrt(D)) / 2 / a];
      for (const u of us) { const T = 2 * i + u; if (u > -1e-7 && u < 2 + 1e-7 && T > 1e-6 && T < 12 - 1e-6 && !out.some(o => Math.abs(o[0] - T) < 1e-4)) out.push([T, at(y, m, i, u)]); }
    }
    return [out.sort((p, q) => p[0] - q[0]), rest];
  }
  function draw() {
    const y = [HAND, ...h, HAND], m = round ? bends(y) : Array(7).fill(0), [now, rest] = still(y, m), c = [];
    c.push(el('line', { x1: 30, y1: 254, x2: 400, y2: 254, stroke: '#3b3a36', 'stroke-width': 1.6 }), el('line', { x1: 30, y1: Y(HAND), x2: 390, y2: Y(HAND), stroke: '#c9c4b5', 'stroke-width': 1.6, 'stroke-dasharray': '5 5' }));
    for (const g of [0, 6, 12]) c.push(t(X(g), 273, g + ' s', 14));
    for (const g of [2, 4, 6, 8, 10]) c.push(el('line', { x1: X(g), y1: 12, x2: X(g), y2: 254, stroke: '#e6e1d3', 'stroke-width': 1.4 }));
    let d = ''; for (let i = 0; i < 6; i++) for (let j = 0; j <= 20; j++) d += `${d ? ' L' : 'M'}${X(2 * i + j / 10).toFixed(1)} ${Y(at(y, m, i, j / 10)).toFixed(1)}`;
    for (const [T, v] of now) c.push(el('line', { x1: X(T) - 20, y1: Y(v), x2: X(T) + 20, y2: Y(v), stroke: '#b08a5b', 'stroke-width': 6, 'stroke-linecap': 'round' }));
    for (const i of rest) c.push(el('line', { x1: X(2 * i), y1: Y(y[i]), x2: X(2 * i + 2), y2: Y(y[i]), stroke: '#b08a5b', 'stroke-width': 9 }));
    c.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3.4, 'stroke-linejoin': 'round' }));
    for (const [T, v] of now) c.push(el('circle', { cx: X(T), cy: Y(v), r: 4.5, fill: '#c2410c' }));
    for (const g of [0, 12]) c.push(el('circle', { cx: X(g), cy: Y(HAND), r: 7, fill: '#3b3a36' }));
    h.forEach((v, i) => c.push(el('circle', { cx: X(2 * i + 2), cy: Y(v), r: 11, fill: '#c79a2b', 'fill-opacity': .55, stroke: '#3b3a36', 'stroke-width': i === held ? 3 : 1.6, style: 'cursor:ns-resize' })));
    svg.replaceChildren(...c);
    const n = now.length, list = now.map(p => num(p[0], 1) + ' s').join(vi ? '; ' : ', ');
    if (rest.length === 6) say.textContent = vi ? 'Cái hộp nằm trong tay suốt. Vậy thì lúc nào nó cũng đứng yên.' : 'The box lies in the hand all the time. Then it stands still at each instant.';
    else if (rest.length) say.textContent = vi ? 'Có một quãng nghỉ. Trong quãng ấy, lúc nào hộp cũng đứng yên.' : 'There is a pause. In the pause the box stands still at each instant.';
    else if (round) say.textContent = n === 1 ? (vi ? `Hộp đứng yên một lần, lúc ${list}. Bạn có làm cho nó không đứng yên lần nào được không?` : `The box stands still once, at ${list}. Can you get rid of that one too?`) : n === 2 ? (vi ? `Đúng hai lần, lúc ${list}. Thế là được một việc rồi! Còn không lần nào thì sao?` : `Exactly twice, at ${list}. That was one of your two tasks! And what about not at all?`) : (vi ? `Hộp đứng yên ${n} lần, lúc ${list}.` : `The box stands still ${n} times, at ${list}.`);
    else say.textContent = vi ? 'Không lần nào! Nhưng chỗ gãy nào cũng là một cú va. Ở đó hộp không có vận tốc, nên lý lẽ của Alice không dùng được.' : 'Not once! But each corner is a blow. There the box has no speed, and Alice\'s reason does not hold.';
    dots.forEach((s, i) => { s.value = h[i]; s.setAttribute('aria-valuetext', num(h[i], 1) + ' m'); });
  }
  const set = (i, v) => { h[i] = Math.round(Math.max(0, Math.min(7, v)) * 5) / 5; draw(); };
  const where = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  svg.addEventListener('pointerdown', e => { const [x] = where(e), i = Math.round((x - 30) / 60) - 1; if (i < 0 || i > 4) return; held = i; svg.setPointerCapture(e.pointerId); set(i, (236 - where(e)[1]) / 29); });
  svg.addEventListener('pointermove', e => { if (held >= 0) set(held, (236 - where(e)[1]) / 29); });
  for (const k of ['pointerup', 'pointercancel']) svg.addEventListener(k, () => { held = -1; draw(); });
  const dots = h.map((v, i) => el('input', { type: 'range', min: 0, max: 7, step: .2, value: v, style: 'flex:1 1 0;min-width:0;width:0', 'aria-label': vi ? `Độ cao lúc ${2 * i + 2} giây` : `Height at ${2 * i + 2} seconds`, oninput: e => set(i, +e.target.value) }));
  const modes = [[vi ? 'Đường tròn trịa' : 'Round rides', true], [vi ? 'Đường có chỗ gãy' : 'With corners', false]].map(([s, r]) => el('button', { type: 'button', 'aria-pressed': r, onclick: () => { round = r; modes.forEach((b, j) => b.setAttribute('aria-pressed', (j === 0) === r)); draw(); } }, s));
  box.append(svg, say, el('div', { class: 'row' }, ...dots), el('div', { class: 'row' }, ...modes, el('button', { type: 'button', onclick: () => { h = [1, 1, 1, 1, 1]; draw(); } }, vi ? 'Để hộp trong tay' : 'Leave it in the hand')));
  draw();
});
