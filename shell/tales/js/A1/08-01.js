Tales.start('rubber-sheet', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi';
  const machines = [
    { m: [2, 1, 1, 2], name: vi ? 'Tấm cao su' : 'The rubber sheet' },
    { m: [1, 1, 0, 1], name: vi ? 'Bộ bài trượt' : 'The sliding cards' },
    { m: [0, -1, 1, 0], name: vi ? 'Đĩa hát, một phần tư vòng' : 'The record, a quarter turn' },
    { m: [1, 0, 0, -1], name: vi ? 'Tấm gương' : 'The mirror' }];
  let k = 0, deg = 30, trips = 0, found = new Map();
  const S = 360, c = S / 2, u = 52;
  const svg = el('svg', { viewBox: `0 0 ${S} ${S}`, role: 'img', 'aria-label': vi ? 'Mũi tên vào và mũi tên ra' : 'The arrow that goes in and the arrow that comes out' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', name: 'direction', min: -180, max: 180, step: 1, 'aria-label': vi ? 'Hướng của mũi tên' : 'Direction of the arrow', oninput: () => set(+slider.value) });
  const pick = el('select', { name: 'machine', 'aria-label': vi ? 'Chọn cỗ máy' : 'Choose a machine', onchange: () => { k = +pick.value; found = new Map(); trips = 0; draw(); } },
    ...machines.map((q, i) => el('option', { value: i }, q.name)));
  const again = el('button', { type: 'button', onclick: () => { const w = out(); deg = Math.atan2(w[1], w[0]) * 180 / Math.PI; trips++; draw(); } }, vi ? 'Cho mũi tên ra vào máy lần nữa' : 'Send it through again');
  const near = el('button', { type: 'button', onclick: () => set(-44) }, vi ? 'Đặt ở −44°' : 'Put it at −44°');
  function out() { const a = deg * Math.PI / 180, [p, q, r, s] = machines[k].m, x = Math.cos(a), y = Math.sin(a); return [p * x + q * y, r * x + s * y]; }
  function set(d) { deg = d; trips = 0; draw(); }
  function draw() {
    const a = deg * Math.PI / 180, v = [Math.cos(a), Math.sin(a)], w = out(), [p, q, r, s] = machines[k].m, kids = [];
    for (let i = -4; i <= 4; i++) for (const [P, Q] of [[[i, -4], [i, 4]], [[-4, i], [4, i]]]) {
      const f = ([x, y]) => [c + u * (p * x + q * y) , c - u * (r * x + s * y)], [A, B] = [f(P), f(Q)];
      kids.push(el('line', { x1: A[0], y1: A[1], x2: B[0], y2: B[1], stroke: '#e3dcc9' }));
    }
    const cross = v[0] * w[1] - v[1] * w[0], lambda = v[0] * w[0] + v[1] * w[1], hit = Math.abs(cross) < 0.004;
    if (hit) found.set(((Math.round(deg) % 180) + 180) % 180, lambda);
    for (const line of found.keys()) { const b = line * Math.PI / 180, R = 250;
      kids.push(el('line', { x1: c - R * Math.cos(b), y1: c + R * Math.sin(b), x2: c + R * Math.cos(b), y2: c - R * Math.sin(b), stroke: '#c2410c', 'stroke-width': 1.5, 'stroke-dasharray': '6 5' })); }
    kids.push(arrow(c, c, c + u * w[0], c - u * w[1], hit ? '#1d4ed8' : '#93b4f5', 6), arrow(c, c, c + u * v[0], c - u * v[1], '#2e2d29', 4));
    svg.replaceChildren(...kids); slider.value = Math.round(deg);
    let turn = Math.atan2(cross, lambda) * 180 / Math.PI; const D = x => num(x, 1) + '°';
    const outDeg = Math.atan2(w[1], w[0]) * 180 / Math.PI, t = trips ? (vi ? `Qua máy ${trips} lần. ` : `Trips so far: ${trips}. `) : '';
    const count = found.size ? (vi ? ` Số con đường đã tìm được: ${found.size}.` : ` Roads found: ${found.size}.`) : '';
    say.textContent = t + (hit
      ? (vi ? `Mũi tên ở ${D(deg)} không rời con đường của nó! Nó được nhân với ${num(lambda, 0)}.` : `The arrow at ${D(deg)} stays on its road! It is multiplied by ${num(lambda, 0)}.`)
      : (vi ? `Vào ở ${D(deg)}, ra ở ${D(outDeg)}. Nó đã quay ${D(Math.abs(turn))}.` : `In at ${D(deg)}, out at ${D(outDeg)}. It has turned by ${D(Math.abs(turn))}.`)) + count;
  }
  const drag = e => { if (e.type === 'pointerdown') svg.setPointerCapture(e.pointerId); else if (!e.buttons) return;
    const r = svg.getBoundingClientRect(); set(Math.round(Math.atan2(r.top + r.height / 2 - e.clientY, e.clientX - r.left - r.width / 2) * 180 / Math.PI)); };
  svg.addEventListener('pointerdown', drag); svg.addEventListener('pointermove', drag);
  box.append(svg, say, el('div', { class: 'row' }, slider), el('div', { class: 'row' }, again, near, pick)); draw();
});
