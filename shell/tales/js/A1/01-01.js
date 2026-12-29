Tales.start('ferry', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', W = 420, H = 250, k = 1.15, ox = 236, oy = 200;
  const days = [
    { river: 1, row: 2, name: vi ? 'Thứ Hai: sông 1 m/s, chèo 2 m/s' : 'Monday: river 1 m/s, oars 2 m/s' },
    { river: 1, row: 2.5, name: vi ? 'Oliver cố hết sức: sông 1, chèo 2,5' : 'Oliver at his best: river 1, oars 2.5' },
    { river: 3, row: 2, name: vi ? 'Sau trưa thứ Bảy: sông 3, chèo 2' : 'After Saturday noon: river 3, oars 2' },
    { river: 1.5, row: 2.5, hidden: true, name: vi ? 'Con sông không nói gì' : 'The river that does not tell' }];
  let d = 0, start = 0, t = 0, tries = 0, trail = [], frame = 0;
  const X = x => ox + k * x, Y = y => oy - k * y;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bản đồ dòng sông với con thuyền, lõi táo và cánh cổng' : 'A map of the river with the boat, the apple core and the gate' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const pick = el('select', { name: 'day', 'aria-label': vi ? 'Chọn dòng sông' : 'Choose the river', onchange: () => { d = +pick.value; tries = 0; trail = []; reset(); } }, ...days.map((q, i) => el('option', { value: i }, q.name)));
  const slider = el('input', { type: 'range', name: 'start', min: -190, max: 50, step: 5, value: 0, 'aria-label': vi ? 'Chỗ thuyền xuất phát' : 'Where the boat starts', oninput: () => { start = +slider.value; reset(); } });
  const go = el('button', { type: 'button', onclick: () => row() }, vi ? 'Chèo!' : 'Row!');
  const place = x => x === 0 ? (vi ? 'ngay tại bến' : 'at the landing') : x < 0 ? (vi ? `lùi lên thượng lưu ${num(-x, 0)} m` : `${num(-x, 0)} m up the river from the landing`) : (vi ? `cách bến ${num(x, 0)} m về hạ lưu` : `${num(x, 0)} m down the river from the landing`);
  const whole = () => 100 / days[d].row;
  function reset() { cancelAnimationFrame(frame); t = 0; draw(); say.textContent = (vi ? 'Thuyền xuất phát ' : 'The boat starts ') + place(start) + (vi ? '. Bạn đoán nó sẽ cập vào đâu?' : '. Where do you think it will land?'); }
  function row() {
    cancelAnimationFrame(frame); tries++;
    const end = whole(), done = () => { t = end; trail.push(start); if (trail.length > 4) trail.shift(); draw(); tell(); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    let t0; say.textContent = vi ? 'Đang chèo...' : 'Rowing...';
    const step = now => { t0 ??= now; t = Math.min(end, (now - t0) / 2200 * end); if (t < end) { draw(); frame = requestAnimationFrame(step); } else done(); };
    frame = requestAnimationFrame(step);
  }
  function tell() {
    const q = days[d], drift = q.river * whole(), miss = start + drift, s = num(whole(), 0);
    const list = `(${num(drift, 0)}, 100)`;
    if (miss === 0) say.textContent = vi ? `Cập đúng cổng sau ${s} giây! Mũi tên của chuyến đi là ${list}. Số lần thử: ${tries}.` : `At the gate after ${s} seconds! The arrow of the trip is ${list}. Tries: ${tries}.`;
    else say.textContent = vi ? `Sau ${s} giây, thuyền cập vào chỗ cách cổng ${num(Math.abs(miss), 0)} m về phía ${miss > 0 ? 'hạ lưu' : 'thượng lưu'}. Mũi tên của chuyến đi là ${list}.` : `After ${s} seconds the boat is ${num(Math.abs(miss), 0)} m ${miss > 0 ? 'below' : 'above'} the gate. The arrow of the trip is ${list}.`;
  }
  function draw() {
    const q = days[d], x = start + q.river * t, y = q.row * t, top = Y(100), kids = [];
    kids.push(el('rect', { width: W, height: H, fill: '#dfe8cf' }), el('rect', { y: top, width: W, height: oy - top, fill: '#cfe4ec' }), el('rect', { y: top - 8, width: W, height: 8, fill: '#c9c5ba', stroke: '#8f8b80' }));
    kids.push(el('rect', { x: X(0) - 9, y: top - 10, width: 18, height: 12, fill: '#fffdf7' }));
    for (const u of [-9, -4.5, 0, 4.5, 9]) kids.push(el('line', { x1: X(0) + u, x2: X(0) + u, y1: top + 2, y2: top - 24 + Math.abs(u) * .8, stroke: '#3b3a36', 'stroke-width': 1.6 }));
    kids.push(el('rect', { x: X(0) - 8, y: oy, width: 16, height: 12, fill: '#b08a5b', stroke: '#3b3a36' }));
    if (!q.hidden) kids.push(arrow(16, 142, 16 + 22 * q.river, 142, '#fff', 5));
    for (const s of trail) kids.push(el('line', { x1: X(s), y1: oy, x2: X(s + q.river * whole()), y2: top, stroke: '#93b4f5', 'stroke-width': 1.6, 'stroke-dasharray': '3 5' }));
    if (t > 0) kids.push(arrow(X(start), oy, X(x), Y(y), '#1d4ed8', 4));
    if (t > 0) kids.push(el('line', { x1: X(x), x2: X(x), y1: Y(y), y2: oy - 6, stroke: '#3b3a36', 'stroke-dasharray': '3 5' }));
    kids.push(el('circle', { cx: X(start + q.river * t) + (t ? 0 : 12), cy: oy - 5, r: 4, fill: '#f3e3b0', stroke: '#3b3a36' }));
    const bx = X(x), by = Y(y) + (t >= whole() ? 12 : t ? 0 : -8);
    kids.push(el('path', { d: `M${bx} ${by - 13} C${bx + 7} ${by - 5} ${bx + 6} ${by + 6} ${bx + 4} ${by + 10} L${bx - 4} ${by + 10} C${bx - 6} ${by + 6} ${bx - 7} ${by - 5} ${bx} ${by - 13} Z`, fill: '#c2410c', stroke: '#3b3a36' }));
    for (let m = -150; m <= 100; m += 50) kids.push(el('line', { x1: X(m), x2: X(m), y1: oy + 14, y2: oy + 20, stroke: '#3b3a36' }), el('text', { x: X(m), y: oy + 34, 'font-size': 12, 'text-anchor': 'middle', fill: '#3b3a36' }, num(m, 0)));
    svg.replaceChildren(...kids); slider.value = start;
  }
  const drag = e => { if (e.type === 'pointerdown') svg.setPointerCapture(e.pointerId); else if (!e.buttons) return;
    const r = svg.getBoundingClientRect(), m = ((e.clientX - r.left) / r.width * W - ox) / k; start = Math.max(-190, Math.min(50, Math.round(m / 5) * 5)); reset(); };
  svg.addEventListener('pointerdown', drag); svg.addEventListener('pointermove', drag);
  box.append(svg, say, el('div', { class: 'row' }, slider), el('div', { class: 'row' }, go, pick)); reset();
});
