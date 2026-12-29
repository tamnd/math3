Tales.start('six-songs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 310, SONG = 12, BOOK = [1.78, 11.67, 13.89, 14.11, 16.78, 28.22];
  let v = [0, 8, 10, 10, 10, 8, 0], held = -1, book = false;
  const X = t => 38 + t * 11.8, Y = s => 156 - s * 4;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', style: 'touch-action:none', 'aria-label': vi ? 'Vận tốc của bạn và những vạch trong sổ' : 'Your speed, and the strokes in the book' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 14, c = '#3b3a36', p = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': p, fill: c }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function songs() {                                                           // [minute, backwards, only touched], and the stretches at exactly twelve
    const out = [], long = [];
    for (const k of [SONG, -SONG]) for (let i = 0; i < 6; i++) {
      const a = v[i] - k, b = v[i + 1] - k;
      if (!a && !b) long.push([5 * i, 5 * i + 5]);
      else if (a * b < 0) out.push([5 * i + 5 * a / (a - b), k < 0, false]);
      else if (!b && v[i + 2] !== k) out.push([5 * i + 5, k < 0, a * (v[i + 2] - k) > 0]);
    }
    return [out.sort((p, q) => p[0] - q[0]), long];
  }
  function draw() {
    const c = [], [out, long] = songs();
    c.push(el('line', { x1: X(0), y1: Y(0), x2: X(30), y2: Y(0), stroke: '#3b3a36', 'stroke-width': 1.6 }), el('line', { x1: X(0), y1: Y(30), x2: X(0), y2: Y(-15), stroke: '#3b3a36', 'stroke-width': 1.6 }), t(X(0), 24, 'km/h', 13));
    c.push(el('line', { x1: X(0), y1: Y(SONG), x2: X(30), y2: Y(SONG), stroke: '#c2410c', 'stroke-width': 2, 'stroke-dasharray': '6 5' }), t(32, Y(SONG) + 5, 12, 14, '#c2410c', 'end'), t(32, Y(18) + 5, 18, 13, '#3b3a36', 'end'), t(32, Y(0) + 5, 0, 13, '#3b3a36', 'end'));
    c.push(el('path', { d: 'M' + v.map((s, i) => `${X(5 * i)} ${Y(s)}`).join(' L'), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    v.forEach((s, i) => { if (i % 6) c.push(el('circle', { cx: X(5 * i), cy: Y(s), r: 10, fill: '#c79a2b', 'fill-opacity': .6, stroke: '#3b3a36', 'stroke-width': i === held ? 3 : 1.5, style: 'cursor:ns-resize' })); });
    for (const [m, back] of out) c.push(el('circle', { cx: X(m), cy: Y(back ? -SONG : SONG), r: 5, fill: '#c2410c', stroke: '#fffdf7' }));
    const row = (y, list, name) => { c.push(el('line', { x1: X(0), y1: y, x2: X(30), y2: y, stroke: '#3b3a36', 'stroke-width': 2 }), t(X(0), y + 17, name, 13, '#3b3a36', 'start')); for (const [m, soft] of list) c.push(el('line', { x1: X(m), y1: y - 22, x2: X(m), y2: y, stroke: soft ? '#8d8a86' : '#1d4ed8', 'stroke-width': soft ? 2 : 4 })); };
    row(244, out, vi ? 'Những vạch của bạn' : 'Your strokes');
    for (const [a, b] of long) c.push(el('rect', { x: X(a), y: 222, width: X(b) - X(a), height: 22, fill: '#1d4ed8', 'fill-opacity': .5 }));
    if (book) row(288, BOOK.map((m, i) => [m + (i === 3 ? .15 : i === 2 ? -.15 : 0), i === 2 || i === 3]), vi ? 'Sổ của bác gác đêm, thứ Bảy' : 'The watchman’s book, Saturday');
    svg.replaceChildren(...c);
    const n = out.length, top = Math.max(...v), soft = out.some(o => o[1]), touch = out.some(o => o[2]);
    say.textContent = long.length ? (vi ? 'Có cả một quãng bạn đi đúng mười hai, và càng xe hát mãi không thôi. Bác gác đêm bịt tai.' : 'For a whole stretch you go at twelve, and the runner sings and sings. The watchman puts on all his caps.')
      : !n ? (vi ? `Càng xe im lặng. Nhưng bạn chưa bao giờ nhanh hơn ${top}.` : `The runner is silent. But you were never faster than ${top}.`)
      : (vi ? `Càng xe hát ${n} lần. ` : `The runner sings ${n === 1 ? 'once' : n === 2 ? 'twice' : n + ' times'}. `) + (n === 6 ? (vi ? 'Sáu vạch, như trong sổ! Các quãng trống có khớp không?' : 'Six strokes, as in the book! Are the gaps right too?') : n % 2 ? (vi ? 'Số lần lẻ! Có một lần bạn chỉ chạm vào mười hai rồi quay lại.' : 'That is an odd number! Once you only touched twelve and turned round.') : touch ? (vi ? 'Có lúc bạn chỉ chạm vào mười hai.' : 'Sometimes you only touched twelve.') : top >= 18 ? (vi ? 'Bạn đã đi được mười tám, và không lần nào lẻn qua được mười hai.' : 'You were at eighteen, and you could not slip past twelve.') : '') + (soft ? (vi ? ' Có vạch rất nhẹ, vì lúc ấy xe đi lùi.' : ' Some strokes are soft, for the sledge went backwards there.') : '');
    dots.forEach((s, i) => { s.value = v[i + 1]; s.setAttribute('aria-valuetext', v[i + 1] + ' km/h'); });
    show.setAttribute('aria-pressed', book);
  }
  const set = (i, s) => { v[i] = Math.round(Math.max(-15, Math.min(30, s))); draw(); };
  const where = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  svg.addEventListener('pointerdown', e => { const [x, y] = where(e); if (y > 218) return; held = Math.max(1, Math.min(5, Math.round((x - 38) / 59))); svg.setPointerCapture(e.pointerId); set(held, (156 - y) / 4); });
  svg.addEventListener('pointermove', e => { if (held >= 0) set(held, (156 - where(e)[1]) / 4); });
  for (const k of ['pointerup', 'pointercancel']) svg.addEventListener(k, () => { held = -1; draw(); });
  const dots = [1, 2, 3, 4, 5].map(i => el('input', { type: 'range', min: -15, max: 30, step: 1, value: v[i], style: 'flex:1 1 0;min-width:0;width:0', 'aria-label': vi ? `Vận tốc ở chỗ thứ ${i}` : `Speed at place ${i}`, oninput: e => set(i, +e.target.value) }));
  const show = button(vi ? 'Mở quyển sổ' : 'Open the book', () => { book = !book; draw(); });
  box.append(svg, say, el('div', { class: 'row' }, ...dots), el('div', { class: 'row' }, show, button(vi ? 'Lại từ đầu' : 'Start again', () => { v = [0, 8, 10, 10, 10, 8, 0]; draw(); })));
  draw();
});
