Tales.start('giants', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', W = 420, H = 292, k = 8, ox = 130, oy = 182, base = 70, needed = 17;
  const jobs = [
    { name: vi ? 'Hai lần 1.000' : 'Two times 1,000', b: 10, m: 10, ask: vi ? 'Hãy đưa bức tượng về bệ đá.' : 'Bring the statue to the stone base.' },
    { name: vi ? 'Magnus bị cảm' : 'Magnus has a cold', b: 10, m: 8, ask: vi ? 'Hôm nay Magnus chỉ kéo được 800. Hãy đưa bức tượng về bệ đá.' : 'Today Magnus can only pull 800. Bring the statue to the stone base.' },
    { name: vi ? 'Đúng một nghìn' : 'Exactly a thousand', b: 10, m: 10, goal: 10, ask: vi ? 'Hãy làm cho lực kế ở xe trượt chỉ đúng 1.000, rồi bảo họ kéo.' : 'Make the dial at the sledge show exactly 1,000, and then let them pull.' }];
  let j = 0, at = { b: 0, m: 90 }, held = null, gone = 0, pulls = 0, done = false, frame = 0;
  const rad = d => d * Math.PI / 180, tip = (r, d) => [r * Math.cos(rad(d)), r * Math.sin(rad(d))];
  const sum = () => { const q = jobs[j], b = tip(q.b, at.b), m = tip(q.m, at.m), x = b[0] + m[0], y = b[1] + m[1]; return { b, m, x, y, size: Math.hypot(x, y) }; };
  const newton = r => { const s = num(100 * r, 0); return s.length > 3 ? s.slice(0, -3) + (vi ? '.' : ',') + s.slice(-3) : s; };
  const between = () => { const d = Math.abs(at.b - at.m) % 360; return Math.min(d, 360 - d); };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Đài quan sát nhìn từ trên xuống: hai người khổng lồ, chiếc vòng sắt, bức tượng trên xe trượt và bệ đá' : 'The watch platform from above: the two giants, the iron ring, the statue on its sledge and the stone base' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = (who, label) => el('input', { type: 'range', name: who, min: -180, max: 180, step: 1, value: at[who], 'aria-label': label, oninput: e => turn(who, +e.target.value) });
  const boris = slider('b', vi ? 'Chỗ đứng của Boris, tính bằng độ từ hướng đông' : 'Where Boris stands, in degrees from the east');
  const magnus = slider('m', vi ? 'Chỗ đứng của Magnus, tính bằng độ từ hướng đông' : 'Where Magnus stands, in degrees from the east');
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; at = { b: 0, m: 90 }; pulls = 0; reset(); } }, q.name));
  const go = el('button', { type: 'button', onclick: () => pull() }, vi ? 'Kéo!' : 'Pull!');
  const state = () => { const s = newton(sum().size), a = between(); return vi ? `Góc giữa hai sợi dây: ${a} độ. Lực kế ở xe trượt chỉ ${s}.` : `Angle between the ropes: ${a} degrees. The dial at the sledge shows ${s}.`; };
  function reset() { cancelAnimationFrame(frame); gone = 0; done = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); say.textContent = `${jobs[j].ask} ${state()}`; }
  function turn(who, d) { cancelAnimationFrame(frame); gone = 0; done = false; at[who] = d; draw(); say.textContent = state(); }
  function pull() {
    cancelAnimationFrame(frame); pulls++; gone = 0; done = false;
    const q = jobs[j], s = sum(), short = newton(needed);
    if (q.goal) {
      done = Math.abs(s.size - q.goal) < .1; draw();
      if (done) say.textContent = vi ? `Đúng 1.000. Hai người khổng lồ bằng một người. Góc giữa hai sợi dây là ${between()} độ. Số lần kéo: ${pulls}.` : `Exactly 1,000. Two giants are worth one. The angle between the ropes is ${between()} degrees. Pulls: ${pulls}.`;
      else say.textContent = vi ? `Lực kế chỉ ${newton(s.size)}. ${s.size > q.goal ? 'Thế là nhiều quá.' : 'Thế là ít quá.'}` : `The dial shows ${newton(s.size)}. That is too ${s.size > q.goal ? 'much' : 'little'}.`;
      return;
    }
    if (s.size < needed) { draw(); say.textContent = vi ? `Lực kế chỉ ${newton(s.size)}. Phải có ${short} xe mới trượt. Bức tượng đứng yên.` : `The dial shows ${newton(s.size)}. The sledge needs ${short}. The statue stays where it is.`; return; }
    const ux = s.x / s.size, uy = s.y / s.size, along = base * (ux + uy), miss = Math.abs(base * (uy - ux)), hit = along > 0 && miss < 13, end = hit ? along : 88;
    const stop = () => { gone = end; done = hit; draw();
      say.textContent = hit ? (vi ? `Cộp! Xe trượt chạm bệ đá, với ${newton(s.size)} newton. Số lần kéo: ${pulls}.` : `Bump! The sledge is at the stone base, with ${newton(s.size)} newtons. Pulls: ${pulls}.`)
        : (vi ? `Xe trượt rồi, với ${newton(s.size)} newton! Nhưng nó đi theo mũi tên xanh lá, và mũi tên ấy không chỉ vào bệ đá.` : `It slides, with ${newton(s.size)} newtons! But it goes the way of the green arrow, and that arrow does not point at the base.`); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return stop();
    let t0; const step = now => { t0 ??= now; gone = Math.min(end, (now - t0) / 1500 * end); if (gone < end) { draw(); frame = requestAnimationFrame(step); } else stop(); };
    frame = requestAnimationFrame(step);
  }
  const man = (x, y, d, coat, hair, who) => { const g = el('g', { transform: `translate(${x} ${y}) rotate(${-d})`, 'data-who': who, style: 'cursor:grab' });
    g.append(el('circle', { cx: -6, cy: 0, r: 30, fill: 'transparent' }), el('path', { d: 'M-12 -6 L-25 -3 M-12 6 L-25 3', stroke: coat, 'stroke-width': 7, 'stroke-linecap': 'round' }), el('circle', { cx: -26, cy: 0, r: 5, fill: '#f0cba8' }),
      el('ellipse', { cx: -5, cy: 0, rx: 10, ry: 19, fill: coat, stroke: '#3b3a36', 'stroke-width': 1.3 }), el('circle', { cx: -4, cy: 0, r: 9, fill: hair, stroke: '#3b3a36', 'stroke-width': 1.2 })); return g; };
  function draw() {
    const s = sum(), ux = s.x / (s.size || 1), uy = s.y / (s.size || 1), x = ox + gone * ux, y = oy - gone * uy, kids = [el('rect', { width: W, height: H, fill: '#ece7d9' })];
    for (let i = ox % (2 * k); i < W; i += 2 * k) kids.push(el('line', { x1: i, x2: i, y1: 0, y2: H, stroke: '#dbd4c1' }));
    for (let i = oy % (2 * k); i < H; i += 2 * k) kids.push(el('line', { y1: i, y2: i, x1: 0, x2: W, stroke: '#dbd4c1' }));
    if (!jobs[j].goal) kids.push(el('rect', { x: ox + base - 17, y: oy - base - 17, width: 34, height: 34, fill: done ? '#cfe0c4' : '#c9c5ba', stroke: '#8f8b80', 'stroke-width': 2 }));
    const a = s.size > .05 ? Math.atan2(s.y, s.x) * 180 / Math.PI : 45, back = el('g', { transform: `translate(${x} ${y}) rotate(${-a})` });
    back.append(el('line', { x1: 0, x2: -14, y1: 0, y2: 0, stroke: '#3b3a36', 'stroke-width': 3 }), el('path', { d: 'M-50 -13 H-12 M-50 13 H-12', stroke: '#b08a5b', 'stroke-width': 5, 'stroke-linecap': 'round' }), el('rect', { x: -46, y: -12, width: 28, height: 24, fill: '#d0a873', stroke: '#3b3a36' }), el('circle', { cx: -32, cy: 0, r: 11, fill: '#c9c5ba', stroke: '#8f8b80', 'stroke-width': 2 }), el('circle', { cx: -32, cy: 0, r: 5, fill: 'none', stroke: '#8f8b80', 'stroke-width': 1.5 }));
    const P = p => [x + k * p[0], y - k * p[1]], B = P(s.b), M = P(s.m), S = P([s.x, s.y]);
    kids.push(back, el('line', { x1: B[0], y1: B[1], x2: S[0], y2: S[1], stroke: '#e0a78a', 'stroke-width': 2, 'stroke-dasharray': '4 5' }), el('line', { x1: M[0], y1: M[1], x2: S[0], y2: S[1], stroke: '#93b4f5', 'stroke-width': 2, 'stroke-dasharray': '4 5' }));
    kids.push(arrow(x, y, B[0], B[1], '#1d4ed8', 4), arrow(x, y, M[0], M[1], '#c2410c', 4));
    if (s.size > .05) kids.push(arrow(x, y, S[0], S[1], '#2f7d4f', 4));
    kids.push(el('circle', { cx: x, cy: y, r: 6, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 3 }));
    const Q = (p, d) => [p[0] + 24 * Math.cos(rad(d)), p[1] - 24 * Math.sin(rad(d))];
    const order = held === 'b' ? ['m', 'b'] : ['b', 'm'];
    for (const w of order) kids.push(w === 'b' ? man(...Q(B, at.b), at.b, '#2d4f9e', '#26211f', 'b') : man(...Q(M, at.m), at.m, '#b8501e', '#d9b25a', 'm'));
    const h = rad(225 - 270 * s.size / 20), dx = 366, dy = 60;
    kids.push(el('circle', { cx: dx, cy: dy, r: 36, fill: '#d9a514', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('circle', { cx: dx, cy: dy, r: 28, fill: '#fffdf7' }));
    for (const v of [0, 5, 10, 15, 17, 20]) { const t = rad(225 - 13.5 * v), red = v === 17; if (red && jobs[j].goal) continue; kids.push(el('line', { x1: dx + 20 * Math.cos(t), y1: dy - 20 * Math.sin(t), x2: dx + 26 * Math.cos(t), y2: dy - 26 * Math.sin(t), stroke: red ? '#c2410c' : '#3b3a36', 'stroke-width': red ? 3 : 1.6 })); }
    kids.push(el('line', { x1: dx, y1: dy, x2: dx + 21 * Math.cos(h), y2: dy - 21 * Math.sin(h), stroke: '#c2410c', 'stroke-width': 3, 'stroke-linecap': 'round' }), el('circle', { cx: dx, cy: dy, r: 3, fill: '#3b3a36' }), el('text', { x: dx, y: dy + 58, 'font-size': 18, 'text-anchor': 'middle', fill: '#2f7d4f' }, newton(s.size)));
    svg.replaceChildren(...kids); boris.value = at.b; magnus.value = at.m;
  }
  const point = e => { const r = svg.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * W - ox, oy - (e.clientY - r.top) / r.height * H]; };
  const angle = ([x, y]) => Math.round(Math.atan2(y, x) * 180 / Math.PI);
  svg.addEventListener('pointerdown', e => {
    held = e.target.closest('[data-who]')?.dataset.who; if (!held) return;
    svg.setPointerCapture(e.pointerId); turn(held, angle(point(e)));
  });
  svg.addEventListener('pointermove', e => { if (held && e.buttons) turn(held, angle(point(e))); });
  svg.addEventListener('pointerup', () => { held = null; });
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, 'Boris'), boris), el('div', { class: 'row' }, el('span', {}, 'Magnus'), magnus), el('div', { class: 'row' }, go), el('div', { class: 'row' }, ...modes)); reset();
});
