Tales.start('king-pawns', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', BOX = 8, eps = 1e-12;
  const K = [{ d: .1, en: 'a tenth away', vi: 'cách một phần mười' }, { d: .01, en: 'a hundredth away', vi: 'cách một phần trăm' },
             { d: .001, en: 'a thousandth away', vi: 'cách một phần nghìn' }, { d: 0, en: 'on Upper Nought', vi: 'ở làng Không Trên' }];
  let k = 1, pawns = [], note = '';
  const svg = el('svg', { viewBox: '0 0 540 300', role: 'img', 'aria-label': vi ? 'Quân vua, sợi dây và những quân tốt' : 'The king, the string and the pawns' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const kb = K.map((o, i) => el('button', { type: 'button', onclick: () => { k = i; pawns = []; note = ''; draw(); } }, o[lang]));
  const s = el('input', { type: 'range', min: 0, max: 400, value: 40, id: 'pawn-at', oninput: () => { note = ''; draw(); } }), sL = el('label', { for: 'pawn-at' });
  const put = el('button', { type: 'button', onclick: () => place(at()) }, vi ? 'Đặt quân tốt ở đây' : 'Put the pawn here');
  const back = el('button', { type: 'button', onclick: () => { pawns.pop(); note = ''; draw(); } }, vi ? 'Lấy lại một quân' : 'Take one back');
  const none = el('button', { type: 'button', onclick: () => { pawns = []; note = ''; draw(); } }, vi ? 'Bỏ hết' : 'Take all away');
  const low = () => K[k].d ? K[k].d / 5 : 1e-4;
  const at = () => +s.value ? low() * (1 / low()) ** ((s.value - 1) / 399) : 0;       // the slider is finer near the king
  const fmt = x => { const d = x >= .1 || x === 0 ? 2 : x >= .01 ? 3 : x >= .001 ? 4 : 6; return num(x, d).replace(/([.,]\d*?)0+$/, '$1').replace(/[.,]$/, ''); };
  const garden = y => { const r = (y + K[k].d) / 2; return [y - r, y + r]; };
  function place(y) {
    if (!K[k].d && y === 0) note = vi ? 'Quân này đứng đúng ở làng Không Dưới. Với đôi này thì không có hai khu vườn nào tách nhau ra được.' : 'This pawn stands on Nether Nought. For this pair there are no two gardens that keep apart.';
    else if (pawns.length >= BOX) note = vi ? 'Trong hộp chỉ có tám quân tốt.' : 'There are only eight pawns in the box.';
    else { note = ''; pawns.push(y); }
    draw();
  }
  function bare() {                                          // the first bare piece [from, to] of the string, or null
    const g = pawns.map(garden); let c = 0;
    for (;;) {
      const r = g.filter(([a, b]) => a < c - eps && c < b - eps || a < 0 && c === 0).map(x => x[1]);
      if (!r.length) return [c, Math.min(1, ...g.map(x => x[0]).filter(a => a >= c - eps))];
      c = Math.max(...r); if (c > 1 + eps) return null;
    }
  }
  function piece(kids, x, y, c, r) { kids.push(el('path', { d: r ? `M${x - 9} ${y} h18 l-3 -7 l-1 -17 l4 -7 h-18 l4 7 l-1 17 Z M${x} ${y - 31} v-10 M${x - 5} ${y - 37} h10` : `M${x - 6} ${y} h12 l-2 -4 l-2 -9 h-4 l-2 9 Z M${x - 4.5} ${y - 16} a4.5 4.5 0 1 0 9 0 a4.5 4.5 0 1 0 -9 0`, fill: c, stroke: '#2e2d29', 'stroke-width': r ? 2.4 : 1.4 })); }
  function txt(kids, x, y, t, c = '#2e2d29') { kids.push(el('text', { x, y, 'font-size': 14, fill: c, 'text-anchor': 'middle' }, t)); }
  function strip(kids, y, lo, hi, gap) {
    const X = t => 40 + 460 * (t - lo) / (hi - lo), cl = t => Math.max(lo, Math.min(hi, t));
    const bar = (a, b, yy, h, c, o) => { a = X(cl(a)); b = X(cl(b)); if (b > a) kids.push(el('rect', { x: a, y: yy, width: Math.max(1, b - a), height: h, fill: c, opacity: o })); };
    pawns.forEach((p, i) => bar(...garden(p), y + 10 + i % 4 * 9, 7, '#4d7c5a', .5));
    if (pawns.length) { const r = (Math.min(...pawns) + K[k].d) / 2; bar(-K[k].d - r, -K[k].d + r, y + 10 + (K[k].d ? 0 : 27), 7, '#c2410c', .5); }
    kids.push(el('line', { x1: X(cl(0)), y1: y, x2: X(cl(1)), y2: y, stroke: '#2e2d29', 'stroke-width': 3 }));
    if (gap && gap[0] <= hi) { const a = X(cl(gap[0])), b = X(cl(gap[1])); kids.push(el('line', { x1: a, y1: y, x2: Math.max(b, a + .1), y2: y, stroke: '#c2410c', 'stroke-width': 7, 'stroke-linecap': b - a < 3 ? 'round' : 'butt' })); }
    for (const t of [0, 1]) if (t <= hi) kids.push(el('circle', { cx: X(t), cy: y, r: 5, fill: K[k].d || t ? '#c79a2b' : '#1d4ed8', stroke: '#2e2d29', 'stroke-width': 1.6 }));
    piece(kids, X(-K[k].d), y - (K[k].d ? 4 : 20), '#2e2d29', true);
    pawns.forEach(p => { if (p <= hi) piece(kids, X(p), y - 5, '#fffdf7'); });
    const w = at(), [ga, gb] = garden(w), xa = X(cl(ga)), xb = X(cl(gb));      // the garden that the next pawn would get
    if ((K[k].d || w) && xb - xa > 1) kids.push(el('rect', { x: xa, y: y - 7, width: xb - xa, height: 14, rx: 3, fill: '#93b4f5', opacity: .35, stroke: '#1d4ed8', 'stroke-width': 1.2, 'stroke-dasharray': '4 3' }));
    if (w <= hi) kids.push(el('path', { d: `M${X(w)} ${y - 32} l-6 -9 h12 Z`, fill: '#1d4ed8' }));
    txt(kids, X(0), y + 58, '0');
    return X;
  }
  function draw() {
    const kids = [], d = K[k].d, gap = bare(), near = Math.min(1, ...pawns);
    const hi = d ? Math.min(1, 14 * d) : Math.min(1, 5 * near), pad = x => .05 * x;
    kids.push(el('path', { d: `M40 64 L${40 + 460 * (hi + d + pad(1)) / (1 + d + pad(1))} 64 L500 172 L40 172 Z`, fill: '#93b4f5', opacity: hi < 1 ? .14 : 0 }));
    const X = strip(kids, 62, -d - pad(1), 1, gap); txt(kids, X(1), 120, '1');
    const Z = strip(kids, 212, -d - pad(hi), hi, gap); txt(kids, Z(hi), 270, fmt(hi));
    if (d) txt(kids, Z(d), 270, fmt(d), '#6b6a64');
    svg.replaceChildren(...kids);
    kb.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
    sL.textContent = (vi ? 'Quân tốt tiếp theo: ' : 'The next pawn: ') + fmt(at());
    const n = pawns.length, left = BOX - n, r = n ? (Math.min(...pawns) + d) / 2 : 0;
    let m;
    if (!gap) m = vi ? `Kín! ${n} quân tốt giữ cả sợi dây. Khu vườn nhỏ nhất của vua đi ra mỗi bên ${fmt(r)}, và không chạm vào vườn nào.` : `Covered! ${n} pawns hold the whole string. The smallest garden of the king reaches ${fmt(r)} to each side, and it touches none of theirs.`;
    else {
      const from = fmt(gap[0]), to = fmt(gap[1]);
      m = from === to ? (vi ? `Hở một chỗ rất nhỏ ở ${from}.` : `A tiny gap is left at ${from}.`) : (vi ? `Hở từ ${from} đến ${to}.` : `Bare from ${from} to ${to}.`);
      m += vi ? ` Trong hộp còn ${left} quân.` : ` Pawns left in the box: ${left}.`;
      if (!d && n) m += vi ? ' Quân nào cũng dừng lại trước số 0.' : ' Each garden stops before it gets to 0.';
    }
    say.textContent = note || m;
  }
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Vua đứng' : 'The king is'), ...kb), el('div', { class: 'row' }, sL, s), el('div', { class: 'row' }, put, back, none)); draw();
});
