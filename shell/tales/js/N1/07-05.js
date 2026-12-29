Tales.start('flour-from-behind', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 440, H = 344, INK = '#3b3a36', RED = '#c2410c';
  const books = [{ f: t => t * t, d: t => 2 * t, T: 4, N: 16, grid: [4, 8, 12, 16] }, { f: t => t ** 3 + t, d: t => 3 * t * t + 1, T: 2, N: 10, grid: [2, 4, 6, 8, 10] }];
  const rounds = [{ n: 4, s: 4 }, { n: 9, s: 1 }, { n: 16, s: 2 }, { n: 1, s: 3 }, { k: 1, n: 2, s: 2 }, { n: 0, s: 1 }];
  let k = 0, t = 4, back = false;
  const r = () => rounds[k], book = () => books[r().k || 0], show = x => { const v = +x.toFixed(2); return num(v, (String(v).split('.')[1] || '').length); };
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tờ giấy có đường vẽ và cái thước' : 'The sheet with its line and the ruler' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), here = el('b', {});
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const hours = x => vi ? `${show(x)} giờ` : `${show(x)} hour${x === 1 ? '' : 's'}`, sacks = x => vi ? `${show(x)} bao` : `${show(x)} sack${x === 1 ? '' : 's'}`;
  function draw() {
    const { f, d, T, N, grid } = book(), A = 176, B = 276, w = back ? B : A, h = back ? A : B, x = (W - w) / 2, y = back ? 262 : 306, c = [];
    const p = (a, n) => back ? [x + n / N * B, y - a / T * A] : [x + a / T * A, y - n / N * B];
    const l = (a, b, s, z) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: s, 'stroke-width': z, 'stroke-linecap': 'round' });
    const mark = (q, s, side) => el('text', { x: q[0] + (side ? -10 : 0), y: q[1] + (side ? 6 : 24), 'text-anchor': side ? 'end' : 'middle', 'font-size': 18, fill: INK }, s);
    c.push(el('rect', { x, y: y - h, width: w, height: h, fill: '#fff', stroke: INK, 'stroke-width': 1.6 }));
    for (let a = 1; a <= T; a++) c.push(l(p(a, 0), p(a, N), '#d8d2c4', 1.2), mark(p(a, 0), a, back));
    for (const n of grid) c.push(l(p(0, n), p(0, n).map((v, i) => v + p(T, n)[i] - p(0, n)[i]), '#d8d2c4', 1.2), mark(p(0, n), n, !back));
    c.push(el('path', { d: 'M' + Array.from({ length: 81 }, (_, i) => p(T * i / 80, f(T * i / 80)).map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: '#1d4f7c', 'stroke-width': 4 }));
    const o = p(t, f(t)), q = p(t + 1, f(t) + d(t)), u = [q[0] - o[0], q[1] - o[1]], z = Math.hypot(...u), e = [o[0] - u[0] / z * 62, o[1] - u[1] / z * 62], g = [o[0] + u[0] / z * 62, o[1] + u[1] / z * 62];
    c.push(l(e, g, INK, 11), l(e, g, '#e0b865', 8), el('circle', { cx: o[0], cy: o[1], r: 6, fill: RED, stroke: '#fff', 'stroke-width': 1.4 }));
    const word = (a, b, s, m) => el('text', { x: a, y: b, 'text-anchor': m, 'font-size': 17, 'font-style': 'italic', fill: INK }, s), H1 = vi ? 'giờ' : 'hours', S1 = vi ? 'bao' : 'sacks';
    c.push(word(x + w + 14, y + 6, back ? S1 : H1, 'start'), word(x - 8, y - h - 10, back ? H1 : S1, 'middle')); svg.replaceChildren(...c);
    here.textContent = back ? `${sacks(f(t))} → ${hours(t)}` : `${hours(t)} → ${sacks(f(t))}`;
  }
  const move = s => { t = Math.min(book().T, Math.max(0, t + s)); say.textContent = ''; draw(); };
  function read() {
    const { f, d } = book(), n = f(t), want = r().n, m = d(t), min = 60 / m;
    back = true; draw();
    if (n !== want) { say.textContent = (vi ? `Ở đây thì trên xe có ${sacks(n)}, mà phải là ${show(want)}.` : `Here ${sacks(n)} would be on the sledge, and it should be ${show(want)}.`) + (t === want ? (vi ? ` Bạn tìm số ${want} ở hàng giờ. Hãy tìm nó ở hàng bao.` : ` You looked for the ${want} among the hours. Look for it among the sacks.`) : ''); return; }
    if (!m) { say.textContent = vi ? 'Mặt trước: cái thước nằm bẹp, mỗi giờ 0 bao. Mặt sau: nó dựng đứng, và không có con số nào cả.' : 'From the front the ruler lies flat, 0 sacks an hour. From behind it stands upright, and there is no number.'; return; }
    say.textContent = (vi ? `Mặt trước: mỗi giờ ${sacks(m)}. Mặt sau: mỗi bao 1/${show(m)} giờ, tức là ${show(min)} phút. ` : `From the front: ${sacks(m)} an hour. From behind: 1/${show(m)} of an hour for a sack, ${show(min)} minutes. `) + (min <= 10 ? (vi ? 'Xe đợi được, không mất tiền.' : 'The sledge may wait, and it costs nothing.') : vi ? 'Xe đến sớm quá, mất hai cu-ron.' : 'The sledge is too early. Two crowns.');
  }
  function go(n) {
    k = (n + rounds.length) % rounds.length; t = r().s; back = false; say.textContent = ''; const w = r().n;
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + (r().k ? (vi ? 'Một cối xay khác, sau t giờ có t³ + t bao. ' : 'A different mill, with t³ + t sacks after t hours. ') : '') + (w ? (vi ? `Trên xe có ${sacks(w)}. Thêm một bao nữa thì mất bao lâu?` : `There ${w === 1 ? 'is' : 'are'} ${sacks(w)} on the sledge. How long does one more take?`) : vi ? 'Trên xe chưa có gì. Ở khoảnh khắc đầu tiên, mỗi bao mất bao lâu?' : 'There is nothing on the sledge yet. How long does a sack take at the pace of the first instant?'); draw();
  }
  box.append(ask, svg, el('div', { class: 'row' }, button(vi ? 'Sớm hơn' : 'Earlier', () => move(-.5)), button(vi ? 'Muộn hơn' : 'Later', () => move(.5)), here),
    el('div', { class: 'row' }, button(vi ? 'Lật tờ giấy' : 'Turn the sheet', () => { back = !back; draw(); }), button(vi ? 'Đọc ở đây' : 'Read here', read)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
