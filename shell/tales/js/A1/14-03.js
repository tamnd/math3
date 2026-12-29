Tales.start('widest-shadow', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const five = [[1, 2], [3, 4], [4, 5], [5, 8], [7, 6]], snail = [10, 0];
  let deg = 0, guest = false, seen = {};
  const S = 360, H = 520, u = 19, rad = t => t * Math.PI / 180;
  const svg = el('svg', { viewBox: `0 0 ${S} ${H}`, role: 'img', 'aria-label': T('Sticks on a dark lawn, a sheet with their shadows, and a curve that shows how wide the shadows are', 'Những cây que trên bãi cỏ tối, tấm khăn có bóng của chúng, và đường cong cho biết bóng rộng bao nhiêu') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = el('input', { type: 'range', min: 0, max: 180, step: 1, value: 0, 'aria-label': T('Angle of the sheet', 'Góc của tấm khăn'), oninput: () => { deg = +slide.value; draw(); } });
  const button = (label, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, label);
  const turn = d => () => { deg = Math.min(180, Math.max(0, deg + d)); };
  const let6 = button('', () => { guest = !guest; seen = {}; });
  function draw() {
    const pts = guest ? [...five, snail] : five, n = pts.length, m = [0, 1].map(j => pts.reduce((s, q) => s + q[j], 0) / n);
    const c = Math.cos(rad(deg)), s = Math.sin(rad(deg)), z = pts.map(q => (q[0] - m[0]) * c + (q[1] - m[1]) * s), h = pts.map(q => (q[1] - m[1]) * c - (q[0] - m[0]) * s);
    const V = z.reduce((a, b) => a + b * b, 0) / (n - 1), cx = S / 2, cy = 165, far = 6.1;
    const P = (a, d) => [cx + u * (a * c - d * s), cy - u * (a * s + d * c)];
    const kids = [el('rect', { width: S, height: 330, fill: '#33415c' }), el('rect', { y: 330, width: S, height: H - 330, fill: '#fffdf7' })];
    const seg = (a, b, col, w) => kids.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: col, 'stroke-width': w, 'stroke-linecap': 'round' }));
    kids.push(el('polygon', { points: [P(-6.8, far), P(6.8, far), P(6.8, -5.6), P(-6.8, -5.6)].map(q => q.join()).join(' '), fill: '#ffd27a', opacity: 0.24 }));
    seg(P(-7, far), P(7, far), '#fffdf7', 7);
    z.forEach((a, i) => seg(P(a, h[i]), P(a, far), '#1b2438', 2.4));
    z.forEach(a => { const q = P(a, far); kids.push(el('circle', { cx: q[0], cy: q[1], r: 5.5, fill: '#1b2438' })); });
    pts.forEach((q, i) => { const w = P(z[i], h[i]), last = i === 5; kids.push(el('circle', { cx: w[0], cy: w[1], r: 9, fill: last ? '#8f8b80' : '#b08a5a', stroke: '#fffdf7', 'stroke-width': 1.5 }), el('text', { x: w[0], y: w[1] + 4, 'text-anchor': 'middle', 'font-size': 11, fill: '#fff' }, last ? '@' : String(i + 1))); });
    const top = guest ? 12 : 10, gx = t => 40 + t * 300 / 180, gy = v => 490 - v * 140 / top;
    for (const t of [0, 45, 90, 135, 180]) kids.push(el('text', { x: gx(t), y: 510, 'text-anchor': 'middle', 'font-size': 12, fill: '#2e2d29' }, `${t}°`));
    for (const v of [0, 5, 10]) { seg([40, gy(v)], [340, gy(v)], '#d8cfbb', 1); kids.push(el('text', { x: 32, y: gy(v) + 4, 'text-anchor': 'end', 'font-size': 12, fill: '#2e2d29' }, String(v))); }
    seen[deg] = V;
    for (const t in seen) kids.push(el('circle', { cx: gx(+t), cy: gy(seen[t]), r: 2.6, fill: '#2f7d5b' }));
    kids.push(el('circle', { cx: gx(deg), cy: gy(V), r: 7, fill: '#c2410c', stroke: '#2e2d29' }));
    svg.replaceChildren(...kids);
    slide.value = deg; let6.setAttribute('aria-pressed', guest); let6.textContent = guest ? T('Send the snail away', 'Đuổi con ốc đi') : T('Let the snail in', 'Cho con ốc vào');
    const all = Object.values(seen), best = Math.max(...all), marks = z.map(a => num(Math.round(a) + 0, 0)).join(vi ? '; ' : ', ');
    say.textContent = T(`Sheet at ${deg}°. Width of the shadow (variance): ${num(V, 2)}. Widest so far: ${num(best, 2)}. Labels: ${marks}.`, `Khăn ở ${deg}°. Độ rộng của bóng (phương sai): ${num(V, 2)}. Rộng nhất từ nãy đến giờ: ${num(best, 2)}. Nhãn: ${marks}.`);
  }
  box.append(svg, slide, say, el('div', { class: 'row' }, button('−1°', turn(-1)), button('+1°', turn(1)), button('−10°', turn(-10)), button('+10°', turn(10))),
    el('div', { class: 'row' }, let6, button(T('Clean the curve', 'Xóa đường cong'), () => { seen = {}; })));
  draw();
});
