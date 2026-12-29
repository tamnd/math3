Tales.start('eighth-signature', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', LIST = [10, 21, 13, 34, 29, 62, 61, 205, 58, 146];
  let i, good, done, shared, said, note;
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img', 'aria-label': vi ? 'Con số, chỗ ký tên và số hạt thừa' : 'The number, the line for the signature and the nuts that are left over' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const fmt = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, vi ? '.' : ',');
  const put = (x, y, s, size, c, anchor) => el('text', { x, y, 'text-anchor': anchor || 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  const rest = (a, d) => (a * a + 1) % d;
  const shut = d => { for (let p = 3; p <= d; p++) if (d % p === 0 && p % 4 === 3) return p; return 0; };   // the least one is always a prime
  function pair(d) {                                          // the smallest field with one too few, or null: one round of the tower
    const r = Math.floor(Math.sqrt(d)); let m = 0, k = 1, a = r, p = BigInt(r), q = 1n, u = 1n, v = 0n, n = 0;
    for (;;) {
      m = a * k - m; k = (d - m * m) / k; a = Math.floor((r + m) / k); n += 1;
      if (a === 2 * r) return n % 2 ? [p, q] : null;
      [p, u] = [BigInt(a) * p + u, p]; [q, v] = [BigInt(a) * q + v, q];
    }
  }
  function start() { i = 0; good = 0; done = []; next(0); }
  function next(n) { if (n && !said) { note = vi ? 'Bạn trả lời số này trước đã.' : 'First give an answer for this one.'; return draw(); } i += n; shared = false; said = ''; note = ''; draw(); }
  function share() { if (i < LIST.length) { shared = true; note = ''; draw(); } }
  function sign(yes) {
    if (said || i >= LIST.length) return;
    const d = LIST[i], s = pair(d), ok = !!s === yes, p = shut(d); shared = true; said = yes ? 'yes' : 'no'; done.push(ok); if (ok) good += 1;
    note = (ok ? (vi ? 'Đúng. ' : 'Right. ') : (vi ? 'Chữ ký này phải rút lại. ' : 'This signature is withdrawn. '));
    if (s) note += vi ? `Có: cạnh lớn ${fmt(s[0])}, cạnh nhỏ ${fmt(s[1])}, và thiếu đúng một.` : `There is one: large side ${fmt(s[0])}, small side ${fmt(s[1])}, and one too few.`;
    else if (p) note += vi ? `Không có. Trong ${d} có thừa số ${p}, và cửa sau của ${p} thì đóng.` : `There is none. In ${d} there is the ${p}, and the back door of ${p} is shut.`;
    else note += vi ? `Không có, dù mọi cửa sau đều mở. Một vòng tháp của ${d} có số tầng chẵn.` : `There is none, although all the back doors are open. One round of the tower for ${d} has an even number of floors.`;
    draw();
  }
  function draw() {
    const kids = [], end = i >= LIST.length, d = LIST[Math.min(i, 9)], scrawl = 'M0 0 q8 -16 16 0 t16 0 t16 0 q12 -14 16 0 q-6 12 -12 2';
    LIST.forEach((n, j) => {
      const x = 27 + 34 * j;
      kids.push(el('circle', { cx: x, cy: 20, r: 12, fill: j < done.length ? (done[j] ? '#f2c14e' : '#fff') : '#eee8da', stroke: j < done.length && !done[j] ? '#c2410c' : '#3b3a36', 'stroke-width': j === i ? 3.4 : 1.4 }));
      if (j < done.length) kids.push(el('path', { d: done[j] ? `M${x - 6} 20 l4 5 l8 -10` : `M${x - 5} 15 l10 10 m0 -10 l-10 10`, fill: 'none', stroke: done[j] ? '#3b3a36' : '#c2410c', 'stroke-width': 2.6 }));
    });
    if (!end) {
      kids.push(el('rect', { x: 14, y: 46, width: 104, height: 62, rx: 6, fill: '#fff', stroke: '#3b3a36', 'stroke-width': 2.4 }), put(66, 90, d, 38));
      kids.push(el('path', { d: 'M136 104 H346', stroke: '#3b3a36', 'stroke-width': 2 }));
      if (said === 'yes') kids.push(el('path', { d: scrawl, transform: 'translate(160 92) scale(1.9)', fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2, 'stroke-linecap': 'round' }));
      if (said === 'no') kids.push(put(240, 94, vi ? 'không có' : 'none', 24, '#1d4ed8'));
      if (shared) {
        const m = Math.floor(d / 2), w = 332 / m;
        for (let a = 1; a <= m; a++) { const h = rest(a, d) / d * 74; if (h) kids.push(el('rect', { x: 14 + w * (a - 1), y: 208 - h, width: Math.max(1.6, w * .72), height: h, fill: '#4d7c5a' })); }
        for (let a = 1; a <= m; a++) if (!rest(a, d)) kids.push(el('circle', { cx: 14 + w * (a - .64), cy: 208, r: 7, fill: '#f2c14e', stroke: '#3b3a36', 'stroke-width': 2 }));
        kids.push(el('path', { d: 'M10 208 H350', stroke: '#3b3a36', 'stroke-width': 2 }));
      }
    } else kids.push(put(180, 128, `${good} / 10`, 54, good === 10 ? '#c2410c' : '#3b3a36'));
    svg.replaceChildren(...kids);
    let s = note;
    if (end) s = vi ? `Hết mười số. ${good} chữ ký đúng. ` + (good === 10 ? 'Bà công chứng viên không gạch chữ nào.' : 'Những số 34, 146 và 205 lừa được cả người cẩn thận.') : `That was all ten. ${good} good ${good === 1 ? 'signature' : 'signatures'}. ` + (good === 10 ? 'The notary has crossed out nothing.' : 'The 34, the 146 and the 205 have fooled careful people too.');
    else if (!said) {
      if (shared) { const a = [...Array(d).keys()].find(x => x && !rest(x, d)); s = (s ? s + ' ' : '') + (a ? (vi ? `Cạnh ${a}: ${fmt(a * a)} hạt thêm một là ${fmt(a * a + 1)}, chia hết cho ${d}. Vậy là chưa bị cấm.` : `Side ${a}: ${fmt(a * a)} nuts and one more are ${fmt(a * a + 1)}, and ${d} goes into that. So it is not ruled out.`) : (vi ? `Với ${d} phần thì cạnh nào cũng thừa hạt.` : `With ${d} shares some nuts are left over for each side.`)); }
      s = (s ? s + ' ' : '') + (vi ? `Số ${i + 1} trong 10: có thửa nào thiếu một với ${d} thửa không?` : `Number ${i + 1} of 10: is there a field with one too few for ${d}?`);
    }
    say.textContent = s;
  }
  box.append(svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Chia hạt phỉ' : 'Share the nuts', share), btn(vi ? 'Ký: có' : 'Sign: there is', () => sign(true)), btn(vi ? 'Ký: không có' : 'Sign: there is none', () => sign(false))),
    el('div', { class: 'row' }, btn(vi ? 'Số tiếp theo' : 'Next number', () => { if (i < LIST.length) next(1); }), btn(vi ? 'Làm lại từ đầu' : 'Start again', start)));
  start();
});
