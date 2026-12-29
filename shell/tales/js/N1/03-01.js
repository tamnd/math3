Tales.start('square-holes', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300, x0 = 92, foot = 282;
  const bands = [
    { name: vi ? 'Dải đồng của âu 1' : 'The band of lock one', hole: n => 1 / (n * n), end: Math.PI ** 2 / 6, top: 2.2, step: .005 },
    { name: vi ? 'Dải cho vào 1, 1/2, 1/4' : 'The band that lets in 1, 1/2, 1/4', hole: n => 2 ** (1 - n), end: 2, top: 2.2, step: .005 },
    { name: vi ? 'Dải có khe 1, 1/2, 1/3' : 'The band with slits 1, 1/2, 1/3', hole: n => 1 / n, end: Infinity, top: 12, step: .1 }];
  let k = 0, asked = [], mark = 1;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bức tường có thước đo, mực nước ở từng hồi chuông, và những vạch mà bạn đã hỏi' : 'A wall with a scale, the level of the water at each bell, and the marks that you have asked about' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 13, fill = '#3b3a36', anchor = 'middle') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': anchor, fill }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const dig = () => k === 2 ? 1 : 3;
  const y = m => foot - m * 256 / bands[k].top;
  const slide = el('input', { type: 'range', min: 0, max: 2.2, step: .005, value: 1, 'aria-label': vi ? 'Vạch trên tường' : 'The mark on the wall', oninput: () => { mark = +slide.value; draw(); } });
  const choose = bands.map((b, i) => button(b.name, () => fresh(i)));
  function bell(m) { if (m >= bands[k].end) return 0; let n = 0, s = 0; while (s <= m) s += bands[k].hole(++n); return n; }
  function fresh(i) {
    k = i; asked = []; mark = 1;
    slide.max = bands[k].top; slide.step = bands[k].step; slide.value = 1;
    choose.forEach((b, j) => b.setAttribute('aria-pressed', String(j === k)));
    say.textContent = vi ? 'Đẩy kim đến một vạch, rồi hỏi âu nước.' : 'Push the pointer to a mark, and then ask the lock.'; draw();
  }
  function ask() {
    const n = bell(mark), m = num(mark, dig());
    if (!asked.some(a => a.m === mark)) asked.push({ m: mark, n });
    const lo = Math.max(...asked.filter(a => a.n).map(a => a.m), 0), hi = Math.min(...asked.filter(a => !a.n).map(a => a.m), Infinity);
    let s = n ? (vi ? `Nước vượt qua vạch ${m} ở hồi chuông ${n}. Vạch này được một sợi chỉ đỏ. ` : `The water passes mark ${m} at bell ${n}. The mark gets a red thread. `)
      : (vi ? `Nước không bao giờ vượt qua vạch ${m}. Vạch này không có chỉ. ` : `The water never passes mark ${m}. It gets no thread. `);
    if (hi - lo < .0099) s += k === 0 ? (vi ? `Chỗ nước dừng nằm giữa ${num(lo, 3)} và ${num(hi, 3)}. Bạn đã biết nó chính xác hơn một xăng-ti-mét, mà không cần biết tên nó là gì.` : `The place where it comes to rest lies between ${num(lo, 3)} and ${num(hi, 3)}. You know it to less than a centimetre, and you need no name for it.`)
      : (vi ? `Chỗ nước dừng nằm giữa ${num(lo, 3)} và ${num(hi, 3)}. Đó đúng là mép âu, ở 2. Với dải này thì Oliver đã nói đúng.` : `The place where it comes to rest lies between ${num(lo, 3)} and ${num(hi, 3)}. It is the edge itself, at 2. With this band Oliver would have been right.`);
    else if (k === 2 && mark >= 9) s += vi ? 'Lần nào cũng có một hồi chuông. Dải này không có nắp, nên cũng không có vạch đầu tiên không có chỉ.' : 'There is a bell each time. This band has no lid, and so there is no first mark without a thread.';
    else if (hi < Infinity) s += vi ? `Giữa hai bên còn ${num((hi - lo) * 100, 1)} cm.` : `There are ${num((hi - lo) * 100, 1)} cm left between the two sides.`;
    say.textContent = s; draw();
  }
  function draw() {
    const b = bands[k], c = [el('rect', { x: 0, y: 0, width: W, height: H, fill: '#eef1f4' }), el('rect', { x: 44, y: 14, width: x0 - 44, height: H - 14, fill: '#b9b4a8' })];
    const unit = k === 2 ? 2 : 1; for (let m = 0; m <= b.top; m += unit) c.push(el('line', { x1: 38, x2: 52, y1: y(m), y2: y(m), stroke: '#3b3a36', 'stroke-width': 2 }), t(32, y(m) + 5, String(m), 15, '#3b3a36', 'end'));
    let s = 0; for (let n = 1; n <= 22; n++) { s += b.hole(n); c.push(el('rect', { x: x0 + 14 + (n - 1) * 14, y: y(s), width: 10, height: H - y(s), fill: '#4f86a0' })); }
    if (k < 2) c.push(el('line', { x1: x0, x2: W, y1: y(2), y2: y(2), stroke: '#1d4ed8', 'stroke-width': 1.4, 'stroke-dasharray': '3 4' }));
    for (const a of asked) if (a.n) c.push(el('path', { d: `M${x0} ${y(a.m)} q-12 2 -18 10`, fill: 'none', stroke: '#c2410c', 'stroke-width': 2 }), el('circle', { cx: x0, cy: y(a.m), r: 4, fill: '#c2410c' }));
      else c.push(el('circle', { cx: x0, cy: y(a.m), r: 4, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 1.5 }));
    c.push(el('line', { x1: x0, x2: W - 74, y1: y(mark), y2: y(mark), stroke: '#a16207', 'stroke-width': 2 }), el('path', { d: `M${x0 + 2} ${y(mark)} l11 -6 v12 z`, fill: '#a16207' }));
    c.push(el('rect', { x: W - 74, y: y(mark) - 12, width: 66, height: 24, rx: 6, fill: '#fffdf7', stroke: '#a16207', 'stroke-width': 2 }), t(W - 41, y(mark) + 5, num(mark, dig()), 15));
    svg.replaceChildren(...c);
  }
  box.append(svg, el('div', { class: 'row' }, slide, button(vi ? 'Hỏi âu nước' : 'Ask the lock', ask)), say, el('div', { class: 'row' }, ...choose));
  fresh(0);
});
