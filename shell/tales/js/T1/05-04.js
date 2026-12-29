Tales.start('mix-books', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', ink = '#3b3a36', gold = '#c8992b';
  const divs = n => { const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const F = {
    ones: { f: () => 1, c: '#4d6b66', en: 'ones', vi: 'toàn số một' },
    plain: { f: n => n, c: '#4a5a7a', en: 'plain numbers', vi: 'số trang' },
    strangers: { f: n => { let k = 0; for (let a = 1; a <= n; a++) if (gcd(a, n) === 1) k++; return k; }, c: '#8a6a3a', en: 'strangers', vi: 'người lạ' },
    thin: { f: n => n === 1 ? 1 : 0, c: '#77746c', en: 'thin book', vi: 'quyển mỏng' },
    many: { f: n => divs(n).length, c: '#55753a', en: 'How many', vi: 'Có bao nhiêu' },
    sum: { f: n => divs(n).reduce((a, d) => a + d, 0), c: '#7a4a72', en: 'What they add up to', vi: 'Cộng lại được bao nhiêu' },
  };
  const choice = ['ones', 'plain', 'strangers', 'thin'];
  let L = 'ones', R = 'thin', n = 12;
  const found = new Set();
  const svg = el('svg', { viewBox: '0 0 360 250', role: 'img', 'aria-label': vi ? 'Hai quyển sổ đang mở, từng cặp trang và quyển sổ mới' : 'Two open books, the pairs of pages and the new book' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const mix = m => divs(m).reduce((a, d) => a + F[L].f(d) * F[R].f(m / d), 0);
  const name = k => vi ? F[k].vi : F[k].en;
  const left = choice.map(k => btn(name(k), () => { L = k; tell(); }, vi ? `Bên trái: ${name(k)}` : `Left: ${name(k)}`));
  const right = choice.map(k => btn(name(k), () => { R = k; tell(); }, vi ? `Bên phải: ${name(k)}` : `Right: ${name(k)}`));
  const pages = Array.from({ length: 12 }, (_, i) => btn(String(i + 1), () => { n = i + 1; tell(); }, vi ? `Trang ${i + 1}` : `Page ${i + 1}`));
  const which = () => Object.keys(F).find(k => Array.from({ length: 30 }, (_, i) => i + 1).every(m => F[k].f(m) === mix(m)));
  function tell() {
    choice.forEach((k, i) => { left[i].setAttribute('aria-pressed', k === L); right[i].setAttribute('aria-pressed', k === R); });
    pages.forEach((q, i) => q.setAttribute('aria-pressed', i + 1 === n));
    const k = which(), goals = ['many', 'sum', 'plain'], thin = L === 'thin' || R === 'thin';
    if (k && !thin) found.add(k);
    let t = vi ? `Trang ${n} của quyển mới ghi ${mix(n)}. ` : `Page ${n} of the new book says ${mix(n)}. `;
    if (thin) t += vi ? 'Quyển mỏng chẳng đổi gì cả: quyển kia lại hiện ra nguyên vẹn.' : 'The thin book changes nothing: the other book comes out again.';
    else if (k) t += vi ? `Trên giá đã có sẵn quyển này rồi: “${name(k)}”.` : `This book is on the shelf already: "${name(k)}".`;
    else t += vi ? 'Quyển này chưa có trên giá. Bạn vừa làm ra một quyển mới.' : 'This one is not on the shelf. You have made a new book.';
    const g = goals.filter(x => found.has(x)).length;
    t += g === 3 ? (vi ? ' Bạn đã tìm đủ cả ba quyển!' : ' You have found all three books!') : (vi ? ` Đã tìm được ${g} trên 3 quyển.` : ` Found: ${g} of 3.`);
    draw(k); say.textContent = t;
  }
  function draw(k) {
    const T = (x, y, t, size, c = ink, a = 'middle') => el('text', { x, y, 'text-anchor': a, 'font-size': size, 'font-weight': 700, fill: c }, String(t));
    const B = (x, y, w, h, fill, stroke = ink, sw = 1.4) => el('rect', { x, y, width: w, height: h, rx: 3, fill, stroke, 'stroke-width': sw });
    const kids = [B(14, 8, 108, 168, F[L].c), B(20, 13, 96, 158, '#fffdf6'), B(136, 8, 108, 168, F[R].c), B(142, 13, 96, 158, '#fffdf6'), B(262, 8, 84, 168, k ? F[k].c : '#a33a35'), B(268, 13, 72, 158, '#fffdf6')];
    divs(n).forEach((d, i) => {
      const y = 35 + i * 24, a = F[L].f(d), b = F[R].f(n / d);
      kids.push(T(42, y, d, 15, '#9a917d'), T(88, y, a, 20), T(129, y, '·', 22), T(172, y, b, 20), T(218, y, n / d, 15, '#9a917d'), T(253, y, '=', 17), T(304, y, a * b, 20));
    });
    for (let m = 1; m <= 12; m++) {
      const x = 12 + (m - 1) * 28;
      kids.push(T(x + 14, 198, m, 13, '#9a917d'), B(x, 204, 28, 34, m === n ? '#fff3cf' : '#fffdf6', m === n ? gold : ink, m === n ? 3 : 1.2), T(x + 14, 227, mix(m), 16));
    }
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Bên trái: ' : 'Left: '), ...left), el('div', { class: 'row' }, el('span', {}, vi ? 'Bên phải: ' : 'Right: '), ...right),
    el('div', { class: 'row' }, el('span', {}, vi ? 'Trang: ' : 'Page: '), ...pages));
  tell();
});
