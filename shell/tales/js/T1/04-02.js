Tales.start('clicking-drum', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', halls = [7, 11, 13, 17];
  let p = 11, a = 5, open = false, rounds = 0, hits = 0;
  const svg = el('svg', { viewBox: '0 0 360 262', role: 'img', 'aria-label': vi ? 'Vành trống và những hạt đậu' : 'The rim of the drum and the beans' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), nums = el('div', { class: 'row' });
  const btn = (label, f, name) => { const b = el('button', { type: 'button', onclick: f }, label); if (name) b.setAttribute('aria-label', name); return b; };
  const half = () => (p - 1) / 2, ks = () => [...Array(half()).keys()].map(i => i + 1);
  const total = () => ks().reduce((s, k) => s + Math.floor(k * a / p), 0), wrong = () => ks().filter(k => k * a % p > p / 2).length;
  const oe = n => n % 2 ? (vi ? 'lẻ' : 'odd') : (vi ? 'chẵn' : 'even');
  const put = (x, y, s, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, s);
  function draw() {
    const kids = [], at = (i, r) => [130 + r * Math.sin(2 * Math.PI * i / p), 131 - r * Math.cos(2 * Math.PI * i / p)], f = xy => xy.map(v => v.toFixed(1)).join(' ');
    const arc = (i, j, c) => el('path', { d: `M${f(at(i, 98))} A98 98 0 0 1 ${f(at(j, 98))} L${f(at(j, 70))} A70 70 0 0 0 ${f(at(i, 70))} Z`, fill: c, stroke: '#3b3a36', 'stroke-width': 1.6 });
    kids.push(el('circle', { cx: 130, cy: 131, r: 70, fill: '#b08a5b', stroke: '#3b3a36', 'stroke-width': 1.6 }), arc(0.5, p / 2, '#fffdf7'), arc(p / 2, p - 0.5, '#57544d'), put(130, 141, String(p), 30, '#fffdf7'));
    const used = new Set(open ? ks().map(k => k * a % p) : []);
    for (let i = 0; i < p; i++) {
      const [x, y] = at(i, 84), [u, v] = at(i, 114);
      if (used.has(i)) kids.push(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: 9, fill: i > p / 2 ? '#c8553d' : '#5c7f4a', stroke: '#fffdf7', 'stroke-width': 2 }));
      kids.push(put(u.toFixed(1), (v + 6).toFixed(1), String(i), 16, used.has(i) && i > p / 2 ? '#b3401f' : '#3b3a36'));
    }
    const gap = Math.min(26, 190 / half());
    ks().forEach((k, i) => { const y = 34 + i * gap, n = Math.floor(k * a / p); kids.push(el('text', { x: 268, y, 'font-size': 16, fill: '#3b3a36' }, `${k * a}`), el('text', { x: 312, y, 'font-size': 17, 'font-weight': 700, fill: '#1d4ed8' }, String(n))); });
    kids.push(el('line', { x1: 264, y1: 42 + (half() - 1) * gap, x2: 340, y2: 42 + (half() - 1) * gap, stroke: '#3b3a36', 'stroke-width': 1.6 }), el('text', { x: 312, y: 62 + (half() - 1) * gap, 'font-size': 19, 'font-weight': 700, fill: '#1d4ed8' }, String(total())));
    svg.replaceChildren(...kids);
  }
  function show() {
    open = false; draw();
    picks.forEach((b, i) => b.setAttribute('aria-pressed', halls[i] === p)); [...nums.children].forEach(b => b.setAttribute('aria-pressed', Number(b.textContent) === a));
    const t = total();
    say.textContent = vi ? `Trống ${p}, nút thắt cách nhau ${a} gang. Cả thảy ${t} tiếng tách. Số hạt đậu ở nửa đen là lẻ hay chẵn?` : `The drum of ${p}, a knot at each ${a} spans. Altogether it clicks ${t} ${t === 1 ? 'time' : 'times'}. Are the beans on the black half odd or even?`;
  }
  function hall(q) {
    p = q; if (a % p === 0 || a >= p) a = 5;
    nums.replaceChildren(...[2, 3, 4, 5, 6, 7, 9, 15].filter(n => n % p).map(n => btn(String(n), () => { a = n; show(); }))); show();
  }
  function guess(odd) {
    if (open) { say.textContent = vi ? 'Vành trống mở rồi. Bạn chọn số khác nhé.' : 'The rim is uncovered already. Choose another number.'; return; }
    const w = wrong(), ok = (w % 2 === 1) === odd, t = total(), same = w % 2 === t % 2;
    open = true; rounds++; if (ok) hits++; draw();
    say.textContent = (ok ? (vi ? 'Đúng! ' : 'Right! ') : (vi ? 'Không phải. ' : 'No. '))
      + (vi ? `Nửa đen có ${w} hạt, số ${oe(w)}. Cổng ${a % p} ${w % 2 ? 'đóng' : 'mở'}. ` : `On the black half there ${w === 1 ? 'is 1 bean' : `are ${w} beans`}: ${oe(w)}. Gate ${a % p} ${w % 2 ? 'stays shut' : 'opens'}. `)
      + (a % 2 ? '' : same ? (vi ? 'Lần này tiếng tách nói trúng, nhưng với số chẵn thì không tin được. ' : 'This time the clicks were right, but with an even number one cannot trust them. ') : (vi ? 'Số thắt nút là số chẵn, nên tiếng tách nói sai. ' : 'The number is even, so the clicks have told you nothing. '))
      + (vi ? `Bạn đúng ${hits} trên ${rounds} lượt.` : `You have ${hits} right out of ${rounds}.`);
  }
  const picks = halls.map(q => btn(String(q), () => hall(q), vi ? `Trống ${q}` : `The drum of ${q}`));
  box.append(el('div', { class: 'row' }, el('span', {}, vi ? 'Trống:' : 'Drum:'), ...picks), el('div', { class: 'row' }, el('span', {}, vi ? 'Số:' : 'Number:'), nums), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Lẻ' : 'Odd', () => guess(true)), btn(vi ? 'Chẵn' : 'Even', () => guess(false))));
  hall(11);
});
