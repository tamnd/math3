Tales.start('one-more', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300, foot = 284, unit = 64;
  const sizes = [1, 2, 3, 4, 5, 6, 8, 10, 12, 16, 20, 24, 30, 36, 40, 41, 42, 43, 44, 46, 47, 60, 80, 100, 164, 300, 1000];
  const shades = ['#e9c46a', '#b7d3b0', '#e3b39d', '#cfc3e6'], SILL = 2.75;
  let n = 1, extra = false, paid = false, lo = 1, hi = 5;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Ống thủy tinh với các phần lãi, ngưỡng ở 2,75, và thước đo với hai vạch khép dần' : 'The glass pipe with its parts, the sill at 2.75, and a scale with two marks that close in' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 14, fill = '#3b3a36', anchor = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': anchor, fill }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const e = () => (1 + 1 / n) ** n, f = () => (1 + 1 / n) ** (n + 1), y = m => foot - Math.min(m, 4.2) * unit;
  const slide = el('input', { type: 'range', min: 0, max: sizes.length - 1, step: 1, value: 0, 'aria-label': vi ? 'Số phần' : 'The number of parts', oninput: () => { n = sizes[+slide.value]; extra = paid = false; tell(); draw(); } });
  function pay() { paid = true; extra = false; lo = Math.max(lo, e()); tell(); draw(); }
  function more() { paid = extra = true; lo = Math.max(lo, e()); hi = Math.min(hi, f()); tell(); draw(); }
  function tell() {
    if (!paid) { say.textContent = vi ? `${num(n, 0)} phần, mỗi phần bằng 1/${num(n, 0)} chỗ nước đang có.` : `${num(n, 0)} ${n === 1 ? 'part' : 'parts'}, each of them 1/${num(n, 0)} of what is in the pipe.`; return; }
    const m = extra ? f() : e(), gap = Math.abs(m - SILL) * 100, far = num(gap, gap < 1 ? 2 : 1), at = num(m, 4);
    let s = m >= SILL ? (vi ? `${at}. Nước qua ngưỡng. ` : `${at}. The water is over the sill. `) : (vi ? `${at}. Còn thiếu ${far} cm. ` : `${at}. It is ${far} cm too low. `);
    if (extra) s += m >= SILL ? (vi ? 'Thử nhiều phần hơn xem có thắng nữa không.' : 'Try more parts and see if you still win.') : (vi ? 'Bạn đến muộn rồi. Từ hồi chuông 43 trở đi, thêm một phần cũng không đủ.' : 'You are too late. From bell 43 on, one part more is not enough either.');
    else s += n >= 1000 ? (vi ? 'Một nghìn phần mà vẫn chưa đến.' : 'A thousand parts, and it is not there yet.') : (vi ? 'Bạn có thể tăng số phần, hoặc xin thêm một phần.' : 'You can take more parts, or beg for one part more.');
    if (hi < 5 && lo > 1) s += vi ? ` Con số nằm giữa ${num(lo, 4)} và ${num(hi, 4)}.` : ` The number lies between ${num(lo, 4)} and ${num(hi, 4)}.`;
    say.textContent = s;
  }
  function draw() {
    const c = [el('rect', { x: 0, y: 0, width: W, height: H, fill: '#efe3cb' }), el('rect', { x: 62, y: 12, width: 84, height: foot - 12, rx: 8, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 2 })];
    c.push(el('rect', { x: 68, y: y(1), width: 72, height: unit, fill: '#8fb7c9', stroke: '#3b3a36' }), t(104, y(.5) + 5, vi ? 'vốn' : 'loan'));
    if (paid) { let h = 1; const thin = n > 60 ? 0 : n > 20 ? .4 : 1;
      if (thin) for (let k = 0; k < n; k++) { const a = h / n; c.push(el('rect', { x: 68, y: y(h + a), width: 72, height: a * unit, fill: shades[k % 4], stroke: '#3b3a36', 'stroke-width': thin })); h += a; }
      else { h = e(); c.push(el('rect', { x: 68, y: y(h), width: 72, height: (h - 1) * unit, fill: shades[0], stroke: '#3b3a36' })); }
      if (extra) c.push(el('rect', { x: 68, y: y(f()), width: 72, height: Math.max(1.5, y(h) - y(f())), fill: '#c2410c', stroke: '#3b3a36', 'stroke-width': .6 })); }
    for (let m = 0; m <= 4; m++) c.push(t(42, y(m) + 5, String(m), 15), el('line', { x1: 50, x2: 62, y1: y(m), y2: y(m), stroke: '#3b3a36', 'stroke-width': 2 }));
    c.push(el('line', { x1: 56, x2: 190, y1: y(SILL), y2: y(SILL), stroke: '#3b3a36', 'stroke-width': 3 }), t(194, y(SILL) + 5, num(SILL, 2), 15, '#3b3a36', 'start'));
    const top = 2.85, low = 2.55, z = m => 276 - (Math.max(low, Math.min(top, m)) - low) / (top - low) * 250;
    c.push(el('rect', { x: 290, y: 18, width: 116, height: 264, rx: 8, fill: '#fffdf7', stroke: '#3b3a36' }));
    c.push(el('rect', { x: 330, y: z(hi), width: 66, height: Math.max(1, z(lo) - z(hi)), fill: '#f2b632', opacity: .45 }));
    for (const m of [2.55, 2.6, 2.65, 2.7, 2.75, 2.8, 2.85]) c.push(t(324, z(m) + 4, num(m, 2), 12, '#3b3a36', 'end'), el('line', { x1: 327, x2: 334, y1: z(m), y2: z(m), stroke: '#3b3a36' }));
    if (lo > low) c.push(el('line', { x1: 330, x2: 396, y1: z(lo), y2: z(lo), stroke: '#1d4ed8', 'stroke-width': 3 }));
    if (hi < top) c.push(el('line', { x1: 330, x2: 396, y1: z(hi), y2: z(hi), stroke: '#c2410c', 'stroke-width': 3 }));
    c.push(t(236, 160, num(n, 0), 30), t(236, 180, vi ? 'phần' : n === 1 ? 'part' : 'parts', 14)); svg.replaceChildren(...c);
  }
  box.append(svg, el('div', { class: 'row' }, slide), el('div', { class: 'row' }, button(vi ? 'Cho ống trả' : 'Let the pipe pay', pay), button(vi ? 'Thêm một phần nữa' : 'One part more', more)), say);
  tell(); draw();
});
