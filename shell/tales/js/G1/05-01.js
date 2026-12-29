Tales.start('rugs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', eps = [2, 5, 10, 20, 50, 100, 200];
  let ends = false, n = 5, e = 5;
  const svg = el('svg', { viewBox: '0 0 540 262', role: 'img', 'aria-label': vi ? 'Sợi dây và những tấm thảm được giữ lại' : 'The string and the rugs that are kept' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const b1 = el('button', { type: 'button', onclick: () => { ends = false; draw(); } }, vi ? 'Sợi mất hai đầu' : 'The string without ends');
  const b2 = el('button', { type: 'button', onclick: () => { ends = true; draw(); } }, vi ? 'Sợi còn hai đầu' : 'The string with ends');
  const nIn = el('input', { type: 'range', min: 1, max: 250, value: n, id: 'rug-n', oninput: () => { n = +nIn.value; draw(); } });
  const eIn = el('input', { type: 'range', min: 0, max: eps.length - 1, value: e, id: 'rug-e', oninput: () => { e = +eIn.value; draw(); } });
  const nL = el('label', { for: 'rug-n' }), eL = el('label', { for: 'rug-e' }), eRow = el('div', { class: 'row' }, eL, eIn);
  const step = d => el('button', { type: 'button', 'aria-label': (vi ? 'Số tấm ' : 'Rugs ') + d, onclick: () => { n = Math.max(1, Math.min(250, n + d)); nIn.value = n; draw(); } }, d > 0 ? '+1' : '−1');
  function strip(kids, y, X, lo, hi, big) {                 // one drawing of the string between lo and hi
    const cl = t => Math.max(lo, Math.min(hi, t)), left = 1 / (n + 1), E = 1 / eps[e];
    const bar = (a, b, yy, h, c, o) => { a = cl(a); b = cl(b); if (b > a) kids.push(el('rect', { x: X(a), y: yy, width: X(b) - X(a), height: h, fill: c, opacity: o })); };
    const show = [...new Set([1, 2, 3, 4, n - 1, n])].filter(k => k >= 1 && k <= n).sort((a, b) => a - b);
    show.forEach((k, i) => bar(1 / (k + 1), 1, y - 22 - i * 11, 8, k === n ? '#1d4ed8' : '#4d7c5a', k === n ? .6 : .33));
    if (ends) { bar(lo, E, y - 11, 8, '#c79a2b', .9); if (big) bar(1 - E, 1, y - 11, 8, '#c79a2b', .9); }
    kids.push(el('line', { x1: X(lo), y1: y, x2: X(hi), y2: y, stroke: '#2e2d29', 'stroke-width': 3 }));
    const from = ends ? E : 0, bare = ends ? eps[e] >= n + 1 : true;
    if (bare) { const a = X(cl(from)), b = X(cl(left)); kids.push(el('line', { x1: a, y1: y, x2: Math.max(b, a + .1), y2: y, stroke: '#c2410c', 'stroke-width': 8, 'stroke-linecap': b - a < 2 ? 'round' : 'butt' })); }
    return bare;
  }
  function dot(kids, x, y) { kids.push(el('circle', { cx: x, cy: y, r: 6, fill: ends ? '#c79a2b' : '#fffdf7', stroke: '#2e2d29', 'stroke-width': 2 })); }
  function txt(kids, x, y, s, c = '#2e2d29', a = 'middle') { kids.push(el('text', { x, y, 'font-size': 14, fill: c, 'text-anchor': a }, s)); }
  function draw() {
    const kids = [], X = t => 40 + 460 * t, bare = strip(kids, 104, X, 0, 1, true);
    dot(kids, X(0), 104); dot(kids, X(1), 104); txt(kids, X(0), 128, '0'); txt(kids, X(1), 128, '1');
    const hi = Math.min(1, 2.2 * Math.max(1 / (n + 1), ends ? 1 / eps[e] : 0)), Z = t => 40 + 460 * t / hi;
    kids.push(el('path', { d: `M${X(0)} 112 L40 136 L500 136 L${X(hi)} 112 Z`, fill: '#93b4f5', opacity: .16 }));
    strip(kids, 232, Z, 0, hi, false); dot(kids, Z(0), 232); txt(kids, Z(0), 256, '0');
    if (!ends || 1 / (n + 1) !== 1 / eps[e]) txt(kids, Z(1 / (n + 1)), 256, `1/${n + 1}`, '#1d4ed8');
    if (ends) txt(kids, Z(1 / eps[e]), n + 1 === eps[e] ? 256 : 212 - 60, `1/${eps[e]}`, '#8a6a12');
    svg.replaceChildren(...kids);
    b1.setAttribute('aria-pressed', !ends); b2.setAttribute('aria-pressed', ends); eRow.style.display = ends ? '' : 'none';
    nL.textContent = (vi ? 'Giữ lại bao nhiêu tấm: ' : 'Rugs kept: ') + n; eL.textContent = (vi ? 'Tấm ở đầu số 0 trùm ra: ' : 'The rug at 0 reaches: ') + `1/${eps[e]}`;
    const m = n + 1, q = eps[e];
    say.textContent = !ends
      ? (vi ? `Hở từ 0 đến 1/${m}. Vali chưa khóa được. Thêm một tấm nữa nhé?` : `Bare from 0 to 1/${m}. The suitcase will not close. One more rug?`)
      : !bare ? (vi ? `Kín! Vali khóa được. Trong ${n + 2} tấm đang giữ, ba tấm là đủ: tấm ở số 0, tấm thứ ${n}, tấm ở số 1.` : `Covered! The suitcase closes. Of the ${n + 2} rugs that you keep, three are enough: the one at 0, rug number ${n}, and the one at 1.`)
      : q === m ? (vi ? `Hở đúng một điểm: 1/${m}. Vali chưa khóa được.` : `Exactly one point is bare: 1/${m}. The suitcase will not close.`)
      : (vi ? `Hở từ 1/${q} đến 1/${m}. Vali chưa khóa được, nhưng lần này có hy vọng.` : `Bare from 1/${q} to 1/${m}. The suitcase will not close, but this time there is hope.`);
  }
  box.append(svg, say, el('div', { class: 'row' }, b1, b2), el('div', { class: 'row' }, nL, nIn, step(-1), step(1)), eRow); draw();
});
