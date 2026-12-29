Tales.start('sealed-basket', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#4d7c5a', RED = '#c2410c', GOLD = '#c79a2b';
  // number, weight in 100 g, price; the names in the order one, many
  const SORTS = [{ v: [1, 1, 1], en: ['candle', 'candles'], vi: 'nến' }, { v: [1, 2, 3], en: ['jar of jam', 'jars of jam'], vi: 'mứt' }, { v: [1, 4, 6], en: ['jar of honey', 'jars of honey'], vi: 'mật ong' }, { v: [1, 1, 2], en: ['bag of nuts', 'bags of nuts'], vi: 'hạt dẻ' }];
  const START = [2, 6, 1, 0], LABEL = [9, 18, 26], MOST = 14;
  let four = false, n = [...START];
  const svg = el('svg', { viewBox: '0 0 560 290', role: 'img', 'aria-label': vi ? 'Một cái giỏ quà và nhãn dán ba dòng' : 'A gift basket and its label with three lines' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const shape = (d, fill, more) => el('path', { d, fill, stroke: INK, 'stroke-width': 1.3, ...more });
  const draw1 = [
    () => [shape('M-6 0 V-34 H6 V0 Z', '#fdf3d0'), shape('M0 -52 C6 -45 5 -36 0 -36 C-5 -36 -6 -45 0 -52 Z', GOLD)],
    () => [shape('M-13 -26 H13 C16 -22 16 -4 13 0 H-13 C-16 -4 -16 -22 -13 -26 Z', '#a8324a'), shape('M-14 -34 H14 V-25 H-14 Z', '#f2e6e8')],
    () => [shape('M-14 -36 C-21 -28 -21 -6 -13 0 H13 C21 -6 21 -28 14 -36 Z', '#e0a02c'), shape('M-15 -45 H15 V-35 H-15 Z', '#8a5a34')],
    () => [shape('M-14 0 L-12 -30 L-7 -26 L-2 -31 L4 -26 L9 -31 L13 -28 L15 0 Z', '#d8c39a'), el('ellipse', { cx: 0, cy: -12, rx: 7, ry: 6, fill: '#9a6434', stroke: INK })]];
  const text = (x, y, s, c = INK, size = 20, anchor = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': anchor }, s);
  const rows = SORTS.map((s, i) => {
    const name = vi ? s.vi : s.en[1], count = el('span', { style: 'min-width:9.5em' });
    const less = el('button', { type: 'button', 'aria-label': vi ? `Bớt ${name}` : `Take out: ${s.en[0]}`, onclick: () => { n[i]--; draw(); } }, '−');
    const more = el('button', { type: 'button', 'aria-label': vi ? `Thêm ${name}` : `Put in: ${s.en[0]}`, onclick: () => { n[i]++; draw(); } }, '+');
    return { count, less, more, row: el('div', { class: 'row' }, less, more, count) };
  });
  const modes = [false, true].map(f => el('button', { type: 'button', onclick: () => { four = f; if (!f) n[3] = 0; draw(); } }, f ? (vi ? 'Bốn loại' : 'Four sorts') : (vi ? 'Ba loại' : 'Three sorts')));
  const again = el('button', { type: 'button', onclick: () => { n = [...START]; draw(); } }, vi ? 'Giỏ ban đầu' : 'The first basket');
  function draw() {
    const sum = LABEL.map((_, k) => SORTS.reduce((t, s, i) => t + n[i] * s.v[k], 0)), ok = sum.map((v, k) => v === LABEL[k]), all = n.reduce((a, b) => a + b, 0), kids = [];
    const list = n.flatMap((c, i) => Array(c).fill(i)), wide = Math.max(1, Math.ceil(list.length / 2));
    kids.push(el('path', { d: 'M40 188 C56 -26 264 -26 280 188', fill: 'none', stroke: '#7a5230', 'stroke-width': 8 }));
    list.forEach((s, k) => { const back = k < list.length - wide, m = back ? list.length - wide : wide, j = back ? k : k - (list.length - wide); kids.push(el('g', { transform: `translate(${160 + (j - (m - 1) / 2) * Math.min(38, 226 / m)} ${back ? 146 : 196})` }, ...draw1[s]())); });
    kids.push(shape('M24 184 H296 L268 272 H52 Z', '#b98a55'), shape('M33 212 H287 M42 242 H278', 'none', { stroke: '#8a5f34', 'stroke-width': 4 }));
    kids.push(shape('M334 34 H546 V246 H334 Z', '#fffdf4'));
    const names = vi ? ['số món', '100 gam', 'đồng'] : ['things', '100 grams', 'coins'];
    LABEL.forEach((v, k) => { const y = 78 + k * 64; kids.push(text(350, y - 24, names[k], '#6b665c', 15, 'start'), text(384, y + 4, num(sum[k], 0), ok[k] ? GREEN : RED, 27), text(440, y + 4, ok[k] ? '=' : '≠', ok[k] ? GREEN : RED, 25), text(496, y + 4, num(v, 0), INK, 27)); });
    svg.replaceChildren(...kids);
    rows.forEach((r, i) => { r.row.style.display = i < 3 || four ? '' : 'none'; r.count.textContent = vi ? `${n[i]} ${SORTS[i].vi}` : `${n[i]} ${SORTS[i].en[n[i] === 1 ? 0 : 1]}`; r.less.disabled = n[i] === 0; r.more.disabled = all >= MOST; });
    modes.forEach((b, i) => b.setAttribute('aria-pressed', four === !!i));
    const saved = START[1] - n[1], same = n.every((v, i) => v === START[i]);
    const off = LABEL.map((v, k) => sum[k] - v), word = (k, d) => { const a = Math.abs(d); return vi ? [`${d > 0 ? 'thừa' : 'thiếu'} ${a} món`, `${d > 0 ? 'nặng hơn' : 'nhẹ hơn'} ${num(a * 100, 0)} gam`, `${d > 0 ? 'đắt hơn' : 'rẻ hơn'} ${a} đồng`][k] : [`${a} ${a === 1 ? 'thing' : 'things'} too ${d > 0 ? 'many' : 'few'}`, `${num(a * 100, 0)} grams too ${d > 0 ? 'heavy' : 'light'}`, `${a} ${a === 1 ? 'coin' : 'coins'} too ${d > 0 ? 'dear' : 'cheap'}`][k]; };
    let s;
    if (same) s = vi ? 'Cả ba dòng đều khớp. Đây là phép đổi của Oliver: không lấy gì ra, không bỏ gì vào.' : 'All three lines agree. This is Oliver\u2019s exchange: nothing for nothing.';
    else if (ok.every(Boolean)) s = n[1] ? (vi ? `Không ai nhận ra! Bạn đã bớt được ${saved} lọ mứt.` : `Nobody notices! You have saved ${saved} jars of jam.`) : (vi ? 'Cả ba dòng vẫn khớp, nhưng nhãn ghi "Có mứt", và ông Percy đang nhìn bạn.' : 'All three lines agree again. But the label says \u201cWith jam\u201d, and Percy is looking at you.');
    else { const t = off.map((d, k) => d ? word(k, d) : '').filter(Boolean).join(', '); s = vi ? `Khách sẽ nhận ra: ${t}.` : `Somebody notices: ${t}.`; }
    if (!four && !same && ok[0] && ok[1]) s += vi ? ' Suýt nữa thì được. Với ba loại thì dòng cuối luôn bắt được bạn.' : ' That was close. With three sorts the last line always catches you.';
    say.textContent = s;
  }
  box.append(svg, say, ...rows.map(r => r.row), el('div', { class: 'row' }, ...modes, again)); draw();
});
