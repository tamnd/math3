Tales.start('three-valves', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#4d7c5a', RED = '#c2410c', BLUE = '#1d4ed8', WATER = '#5b9fc9', SOFT = '#d8d2c2';
  // x goes from A to B, y from A to C, z from B to C, in buckets a minute
  const P = { A: [130, 160], B: [400, 58], C: [400, 262] }, PIPES = [['A', 'B', 250, 86], ['A', 'C', 250, 250], ['B', 'C', 438, 168]], LOW = -50, HIGH = 150;
  let v = [40, 0, 0], old = false, ring = 0;
  const svg = el('svg', { viewBox: '0 0 560 320', role: 'img', 'aria-label': vi ? 'Bản đồ ba góc và ba đường ống' : 'A map with three corners and three pipes' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (p, q, c, w) => el('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round' });
  const text = (x, y, s, c = INK, size = 20) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  const head = (x, y, a, c, s = 1) => el('path', { d: 'M12 0 L-9 9 L-4 0 L-9 -9 Z', fill: c, transform: `translate(${x} ${y}) rotate(${a}) scale(${s})` });
  const names = vi ? ['Ống cũ, từ A đến B', 'Ống dài, từ A đến C', 'Ống ngang, từ B đến C'] : ['Old pipe, A to B', 'Long pipe, A to C', 'Cross pipe, B to C'];
  const rows = names.map((name, i) => {
    const step = d => () => { v[i] += d; ring = 0; draw(); }, label = el('span', {});
    const less = el('button', { type: 'button', 'aria-label': `${name}, −10`, onclick: step(-10) }, '−10'), more = el('button', { type: 'button', 'aria-label': `${name}, +10`, onclick: step(10) }, '+10');
    return { less, more, label, row: el('div', { class: 'row' }, less, more, label) };
  });
  const turn = d => () => { v = [v[0] + d, v[1] - d, v[2] + d]; ring = d; draw(); };
  const round = [10, -10].map(d => el('button', { type: 'button', onclick: turn(d) }, vi ? (d > 0 ? 'Thêm 10 chạy vòng' : 'Bớt 10 chạy vòng') : (d > 0 ? '10 more round the ring' : '10 fewer round the ring')));
  const limit = el('button', { type: 'button', onclick: () => { old = !old; ring = 0; draw(); } }, vi ? 'Ống cũ chỉ chịu 30' : 'The old pipe holds only 30');
  const again = el('button', { type: 'button', onclick: () => { v = [40, 0, 0]; old = false; ring = 0; draw(); } }, vi ? 'Làm lại' : 'Start again');
  function draw() {
    const [x, y, z] = v, rest = { A: 100 - x - y, B: x - z - 40, C: y + z - 60 }, all = Object.values(rest).every(r => r === 0), loud = old && x > 30, kids = [];
    [[[24, 160], [96, 160], 100, 58, 142], [[434, 58], [512, 58], 40, 476, 42], [[434, 262], [512, 262], 60, 476, 246]].forEach(([p, q, n, a, b]) => kids.push(line(p, q, BLUE, 4), head(q[0], q[1], 0, BLUE, .9), text(a, b, num(n, 0), INK, 19)));
    PIPES.forEach(([p, q, a, b], i) => {
      const s = P[p], e = P[q], w = 3 + Math.min(18, Math.abs(v[i]) / 7), deg = Math.atan2(e[1] - s[1], e[0] - s[0]) * 180 / Math.PI + (v[i] < 0 ? 180 : 0);
      kids.push(line(s, e, INK, w + 3), line(s, e, v[i] ? (i === 0 && loud ? '#d98b6a' : WATER) : SOFT, w));
      if (v[i]) kids.push(head((s[0] + e[0]) / 2, (s[1] + e[1]) / 2, deg, v[i] < 0 ? RED : INK, 1.15));
      kids.push(text(a, b, num(v[i], 0), i === 0 && loud ? RED : INK, 24));
    });
    for (const k in P) kids.push(el('circle', { cx: P[k][0], cy: P[k][1], r: 22, fill: rest[k] ? RED : GREEN, stroke: INK, 'stroke-width': 1.5 }), text(P[k][0], P[k][1] + 8, k, '#fff', 22));
    svg.replaceChildren(...kids);
    rows.forEach((r, i) => { r.label.textContent = `${names[i]}: ${num(v[i], 0)}`; r.less.disabled = v[i] <= LOW; r.more.disabled = v[i] >= HIGH; });
    round.forEach((b, i) => { const d = i ? -10 : 10; b.disabled = [d, -d, d].some((c, j) => v[j] + c < LOW || v[j] + c > HIGH); });
    limit.setAttribute('aria-pressed', old);
    const wrong = Object.keys(rest).filter(k => rest[k]).map(k => { const r = rest[k], n = num(Math.abs(r), 0); return vi ? `góc ${k} ${r > 0 ? 'thừa' : 'thiếu'} ${n}` : `${n} too ${r > 0 ? 'many' : 'few'} at ${k}`; }).join(', ');
    let s = all ? (vi ? 'Cả ba góc đều cân bằng.' : 'All three corners are right.') : (vi ? `Chưa cân bằng: ${wrong}.` : `Not right yet: ${wrong}.`);
    if (ring) s += all ? (vi ? ' Vòng nước vừa đổi, và không góc nào nhận ra.' : ' You have changed the ring, and no corner has noticed it.') : (vi ? ' Vòng nước không sửa được góc nào, cũng không làm hỏng góc nào.' : ' The ring does not repair a corner, and it does not spoil one.');
    if (all && !old && !ring) s += vi ? ' Giờ hãy cho nước chạy vòng.' : ' Now send some water round the ring.';
    if (loud) s += x >= 50 ? (vi ? ' Nhưng ống cũ đang khóc.' : ' But the old pipe cries.') : (vi ? ' Nhưng ống cũ đang hát.' : ' But the old pipe sings.');
    else if (all && old) s += vi ? ' Ống cũ im lặng, và trong ống ngang nước chảy từ C sang B, ngược chiều mũi tên trên bản đồ.' : ' The old pipe is quiet, and in the cross pipe the water runs from C to B, against the arrow on the map.';
    say.textContent = s;
  }
  box.append(svg, say, ...rows.map(r => r.row), el('div', { class: 'row' }, ...round), el('div', { class: 'row' }, limit, again)); draw();
});
