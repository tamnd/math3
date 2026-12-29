Tales.start('pole', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#2e2d29', RED = '#c2410c', S = 250, X0 = 145, Y0 = 14;
  const R = [{ r: .3, en: 'large rugs', vi: 'thảm to' }, { r: .2, en: 'small rugs', vi: 'thảm nhỏ' }, { r: 0, en: 'the Unfinished Gallery', vi: 'Hành lang Dang Dở' }];
  const C = ['#4d7c5a', '#1d4ed8', '#c79a2b', '#7c3aed', '#0f766e', '#b45309'];
  let k = 0, n = 2, strips = [];
  const svg = el('svg', { viewBox: '0 0 540 280', role: 'img', 'aria-label': vi ? 'Sàn hành lang, cây sào và những tấm thảm' : 'The floor of the gallery, the pole and the rugs' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const kb = R.map((o, i) => el('button', { type: 'button', onclick: () => { k = i; strips = []; n = i === 1 ? 3 : 2; draw(); } }, o[lang]));
  const at = el('input', { type: 'range', min: 0, max: 200, value: 30, id: 'pole-at', oninput: draw }), aL = el('label', { for: 'pole-at' });
  const less = el('button', { type: 'button', onclick: () => { n = Math.max(1, n - 1); snap(); draw(); } }, vi ? 'Bớt một tấm' : 'One rug less');
  const more = el('button', { type: 'button', onclick: () => { n = Math.min(8, n + 1); snap(); draw(); } }, vi ? 'Thêm một tấm' : 'One rug more');
  const keep = el('button', { type: 'button', onclick: () => { strips.push([at.value / 200, n]); snap(); draw(); } }, vi ? 'Giữ dải này' : 'Keep this strip');
  const back = el('button', { type: 'button', onclick: () => { strips.pop(); draw(); } }, vi ? 'Bỏ dải cuối' : 'Take one strip back');
  const push = el('input', { type: 'range', min: 0, max: 100, value: 0, id: 'pole-push', oninput: draw }), pL = el('label', { for: 'pole-push' });
  const rowA = el('div', { class: 'row' }, aL, at), rowB = el('div', { class: 'row' }, less, more, keep, back), rowC = el('div', { class: 'row' }, pL, push);
  const half = m => Math.sqrt(Math.max(0, R[k].r ** 2 - 1 / (4 * m * m)));      // half the width of the strip over m rugs with equal gaps
  function fewest() { const w = [0]; while (w.at(-1) <= 1 + 1e-9) { const t = w.length; let b = 0; for (let m = 1; m <= t; m++) b = Math.max(b, w[t - m] + 2 * half(m)); w.push(b); } return w.length - 1; }
  function gap() {                                                              // the first part of the south wall without a strip
    const g = strips.map(([x, m]) => [x - half(m), x + half(m)]).filter(([a, b]) => b > a); let c = 0;
    for (;;) {
      const r = g.filter(([a, b]) => a < c && c < b).map(q => q[1]);
      if (!r.length) return [c, Math.min(1, ...g.map(q => q[0]).filter(a => a >= c))];
      c = Math.max(...r); if (c > 1) return null;
    }
  }
  function snap() { const g = gap(); if (strips.length && g) at.value = Math.min(200, Math.floor(200 * (g[0] + half(n)) - .01)); }  // the next strip begins where the wall is bare
  const pole = (kids, x, y1, y2, c = '#b08d5b', extra = {}) => kids.push(el('line', { x1: x, y1, x2: x, y2, stroke: INK, 'stroke-width': 7, ...extra }), el('line', { x1: x, y1, x2: x, y2, stroke: c, 'stroke-width': 4.5, ...extra }));
  function clack(kids, x, y) { for (const a of [-.9, -.3, .3, .9]) kids.push(el('line', { x1: x + 8 * Math.cos(a), y1: y + 8 * Math.sin(a), x2: x + 17 * Math.cos(a), y2: y + 17 * Math.sin(a), stroke: RED, 'stroke-width': 2.4 })); }
  function square() {
    const r = R[k].r, x = at.value / 200, X = t => X0 + S * t, Y = t => Y0 + S * t, w = half(n), kids = [], rugs = [], id = 'pole-floor';
    kids.push(el('defs', {}, el('clipPath', { id }, el('rect', { x: X0, y: Y0, width: S, height: S }))), el('rect', { x: X0, y: Y0, width: S, height: S, fill: '#e7e3d8' }));
    const lay = (px, m, c, o) => { for (let i = 0; i < m; i++) rugs.push(el('circle', { cx: X(px), cy: Y((i + .5) / m), r: S * r, fill: c, opacity: o })); };
    const strip = (px, m, c, dash) => { const h = half(m); if (h > 0) rugs.push(el('rect', { x: X(px - h), y: Y0, width: 2 * h * S, height: S, fill: c, 'fill-opacity': dash ? 0 : .3, stroke: c, 'stroke-width': 1.8, 'stroke-dasharray': dash ? '5 4' : 'none' })); };
    const g = gap(), rest = g !== null;
    strips.forEach(([px, m], i) => { lay(px, m, C[i % 6], .16); strip(px, m, C[i % 6], false); });
    if (rest) { lay(x, n, RED, .2); strip(x, n, RED, true); }
    kids.push(el('g', { 'clip-path': `url(#${id})` }, ...rugs));
    strips.forEach(([px]) => pole(kids, X(px), Y0 + 2, Y0 + S - 2));
    if (rest) pole(kids, X(x), Y0 + 2, Y0 + S - 2, '#f3dfb8');
    if (rest && !w) for (let i = 0; i <= n; i++) clack(kids, X(x), Y(i / n) + (i ? i === n ? -8 : 0 : 8));   // bare between two rugs
    kids.push(el('rect', { x: X0, y: Y0, width: S, height: S, fill: 'none', stroke: INK, 'stroke-width': 3.5 }));
    if (rest) kids.push(el('line', { x1: X(g[0]), y1: Y0 + S + 7, x2: X(Math.max(g[1], g[0] + .004)), y2: Y0 + S + 7, stroke: RED, 'stroke-width': 6 }));
    const sum = strips.reduce((s, q) => s + q[1], 0), best = fewest();
    let m;
    if (!rest) m = (vi ? `Kín! ${strips.length} dải, ${sum} tấm thảm. ` : `No stone left! ${strips.length} strips, ${sum} rugs. `) + (sum <= best ? (vi ? 'Đi theo từng dải thì không ai làm được ít hơn.' : 'With strips nobody can do better.') : (vi ? 'Có thể ít hơn. Hãy thử số thảm khác nhau cho từng dải.' : 'It is possible with fewer. Try strips with different numbers of rugs.'));
    else if (!w) m = vi ? `Cạch! ${n} tấm không đủ cho cây sào. Có chỗ nó nằm trên đá.` : `Clack! ${n} ${n === 1 ? 'rug is' : 'rugs are'} not enough for the pole. Somewhere it lies on stone.`;
    else m = (vi ? `Dưới cây sào có ${n} tấm, dải rộng ${num(2 * w, 2)}. ` : `${n} rugs under the pole, and the strip is ${num(2 * w, 2)} wide. `) + (vi ? `Đã giữ ${sum} tấm. Tường nam còn hở từ ${num(g[0], 2)} đến ${num(g[1], 2)}.` : `Rugs kept: ${sum}. The south wall is bare from ${num(g[0], 2)} to ${num(g[1], 2)}.`);
    keep.disabled = !rest || !w; less.disabled = more.disabled = !rest; back.disabled = !strips.length;
    aL.textContent = (vi ? 'Cây sào ở: ' : 'The pole lies at: ') + num(x, 2);
    return [kids, m];
  }
  function endless() {
    const v = +push.value, e = v ? .5 * 10 ** (-(v - 1) / 99 * 5) : 0, out = e ? 1 / e : 0, H = 262, up = 10, X = t => 270 + 105 * t, Y = t => H - 24 * t, kids = [];  // v = 0 is no push; then from half a step to a spider's thread
    const f = y => Math.min(1.9, 1 / Math.max(y, 1e-6)), ys = Array.from({ length: 112 }, (_, i) => i / 10);
    kids.push(el('rect', { x: X(-1.9), y: 0, width: 105 * 3.8, height: H, fill: '#e7e3d8' }), el('polygon', { points: [...ys.map(y => [X(-f(y)), Y(y)]), ...ys.reverse().map(y => [X(f(y)), Y(y)])].map(p => p.map(q => q.toFixed(1)).join()).join(' '), fill: RED, opacity: .42 }));
    pole(kids, X(0), 0, H - 2, '#b08d5b', { opacity: e ? .25 : 1 }); if (e) pole(kids, X(e), 0, H - 2, '#f3dfb8');
    kids.push(el('path', { d: `M${X(-1.9)} 0 V${H} H${X(1.9)} V0`, fill: 'none', stroke: INK, 'stroke-width': 3.5 }));
    for (const t of [5, 10]) kids.push(el('text', { x: X(-1.9) - 8, y: Y(t) + 5, 'font-size': 14, 'text-anchor': 'end', fill: INK }, String(t)));
    if (e && out <= up) { kids.push(el('circle', { cx: X(e), cy: Y(out), r: 4.5, fill: RED })); clack(kids, X(e) + 2, Y(out)); }
    else if (e) kids.push(el('path', { d: `M${X(1.2)} 34 v-20 m-6 8 l6 -9 l6 9`, stroke: RED, 'stroke-width': 3, fill: 'none' }));
    const big = q => q < 10 ? num(q, 1) : Math.round(q).toLocaleString(vi ? 'vi-VN' : 'en-GB'), s = out * .75 / 340 + out * .75 / 4000;
    const t = s < 1 ? (vi ? 'chưa đến một giây' : 'less than one second') : s < 1.5 ? (vi ? 'khoảng một giây' : 'about one second') : s < 90 ? (vi ? `${Math.round(s)} giây` : `${Math.round(s)} seconds`) : (vi ? `${Math.round(s / 60)} phút` : `${Math.round(s / 60)} minutes`);
    const m = !e ? (vi ? 'Im lặng. Cả cây sào nằm trên một tấm thảm. Hãy đẩy nó, chỉ một chút thôi.' : 'It is quiet. The whole pole lies on one rug. Push it, but only a little.')
      : (vi ? `Cạch! Cây sào rơi khỏi thảm cách cửa ${big(out)} bước. Tiếng ấy về đến nơi sau ${t}.` : `Clack! The pole leaves the rug ${big(out)} steps to the north. You hear it after ${t}.`);
    pL.textContent = (vi ? 'Đẩy sào: ' : 'The push: ') + (e ? num(e, e > .01 ? 3 : e > .0005 ? 5 : 6) + (vi ? ' bước' : ' of a step') : '0');
    return [kids, m];
  }
  function draw() {
    const un = !R[k].r, [kids, m] = un ? endless() : square();
    rowA.style.display = rowB.style.display = un ? 'none' : ''; rowC.style.display = un ? '' : 'none';
    svg.replaceChildren(...kids); say.textContent = m; kb.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...kb), rowA, rowB, rowC); draw();
});
