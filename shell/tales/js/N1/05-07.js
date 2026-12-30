Tales.start('nameless-sheets', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BLUE = '#2b6cc4', BAND = '#f6d9c2', GRID = '#eae4d4';
  const SHEETS = [s => 240 + 10 * s * Math.sin(Math.PI / s), s => 240 - 4 * s + s * s, s => 240 + 10 * Math.sin(Math.PI / s)];
  const HIGH = [s => 10 * s, null, () => 10], CLOSE = [20, 5, 1], WINDOWS = [1, 0.5, 0.2, 0.1, 0.01];
  const times = vi ? ['60 phút', '30 phút', '12 phút', '6 phút', '36 giây'] : ['60 min', '30 min', '12 min', '6 min', '36 s'];
  let sheet = 0, close = 1, win = 0; const lost = new Set();
  // the worst instant of the window: the crests are near s = 2/(2k+1), and the fine steps in 1/s find them
  function worst(k, w) {
    if (k === 1) return w;
    let best = w;
    for (let j = 0; j <= 6000; j++) { const s = 1 / (1 / w + j / 2000); if (Math.abs(SHEETS[k](s) - 240) > Math.abs(SHEETS[k](best) - 240) + 1e-9) best = s; }
    return best;
  }
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Một tờ giấy trước giữa trưa, phóng to đúng khoảng đã chọn. Dải màu là sai số quanh 240.' : 'One sheet before noon, enlarged to the chosen window. The coloured band is the closeness around 240.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), L = 84, R = 616, T = 34, B = 296;
  const line = (x1, y1, x2, y2, c, w) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
  const text = (x, y, s, a = 'middle', c = INK) => el('text', { x, y, fill: c, 'font-size': 16, 'text-anchor': a }, s);
  const group = (words, pick) => words.map((w, i) => el('button', { type: 'button', onclick: () => { pick(i); draw(); } }, w));
  const sheets = group(vi ? ['Tờ 1', 'Tờ 2', 'Tờ 3'] : ['Sheet 1', 'Sheet 2', 'Sheet 3'], i => { sheet = i; });
  const closes = group(CLOSE.map(c => `${c} cm`), i => { close = i; }), windows = group(times, i => { win = i; });
  function draw() {
    const f = SHEETS[sheet], e = CLOSE[close], w = WINDOWS[win], bad = worst(sheet, w), off = Math.abs(f(bad) - 240), wins = off < e;
    const range = Math.max(1.5 * e, Math.min(1.12 * off, 2.6 * e)), X = s => R - (R - L) * s / w, Y = h => (T + B) / 2 - (B - T) / 2 * (h - 240) / range, kids = [];
    if (sheet === 2 && close > 0 && !wins) lost.add(win);
    const inside = el('g', { 'clip-path': 'url(#sheet-frame)' });
    kids.push(el('defs', {}, el('clipPath', { id: 'sheet-frame' }, el('rect', { x: L, y: T, width: R - L, height: B - T }))));
    kids.push(el('rect', { x: L, y: Y(240 + e), width: R - L, height: Y(240 - e) - Y(240 + e), fill: BAND }));
    for (const h of [240 - e, 240, 240 + e]) kids.push(line(L, Y(h), R, Y(h), h === 240 ? INK : RED, h === 240 ? 1 : 1.6), text(L - 10, Y(h) + 5, String(h), 'end'));
    // where the waves are finer than the screen, the curve is a filled piece between its crests
    const fine = HIGH[sheet] ? Math.sqrt(3 * w / (2 * (R - L))) : 0, pts = [];
    if (fine) {
      const a = Math.min(fine, w), top = HIGH[sheet];
      inside.append(el('polygon', { points: `${X(a)},${Y(240 + top(a))} ${R},${Y(240 + top(0))} ${R},${Y(240 - top(0))} ${X(a)},${Y(240 - top(a))}`, fill: BLUE }));
      for (let u = 1 / w; u < 1 / a; u += 0.04) pts.push(`${X(1 / u).toFixed(1)} ${Y(f(1 / u)).toFixed(1)}`);
    } else for (let i = 100; i > 0; i--) pts.push(`${X(w * i / 100).toFixed(1)} ${Y(f(w * i / 100)).toFixed(1)}`);
    if (pts.length > 1) inside.append(el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 2.5, 'stroke-linejoin': 'round' }));
    kids.push(inside, el('rect', { x: L, y: T, width: R - L, height: B - T, fill: 'none', stroke: INK, 'stroke-width': 1.6 }));
    kids.push(text(L, B + 22, times[win], 'start'), text(R, B + 22, vi ? 'giữa trưa' : 'noon', 'end'), text((L + R) / 2, B + 44, vi ? 'thời gian còn lại đến giữa trưa' : 'time left until noon'), text(12, 20, vi ? 'mực nước (cm)' : 'height (cm)', 'start'));
    if (!wins) kids.push(el('circle', { cx: X(bad), cy: Y(f(bad)), r: 8, fill: RED, stroke: '#fff', 'stroke-width': 1.5 }));
    svg.replaceChildren(...kids);
    [[sheets, sheet], [closes, close], [windows, win]].forEach(([bs, k]) => bs.forEach((b, i) => b.setAttribute('aria-pressed', String(i === k))));
    const minutes = 60 * bad, when = minutes < 1 ? (vi ? `${num(60 * minutes, 0)} giây` : `${num(60 * minutes, 0)} seconds`) : (vi ? `${num(minutes, 0)} phút` : `${num(minutes, 0)} minutes`);
    let s;
    if (wins) s = vi ? `Bạn thắng. Trong khoảng này, mực nước không bao giờ cách 240 quá ${num(off, 2)} cm, và ông Gelsoth đã cho phép tới ${e} cm.` : `You win. In this window the water is never farther than ${num(off, 2)} cm from 240, and Gelsoth allowed ${e} cm.`;
    else s = vi ? `Bạn thua. Ông Gelsoth chỉ vào lúc còn khoảng ${when} đến giữa trưa: mực nước là ${num(f(bad), 2)} cm.` : `You lose. Gelsoth points to an instant about ${when} before noon: the water stands at ${num(f(bad), 2)} cm.`;
    if (wins && close === 0) s += vi ? ' Nhưng sai số 20 cm thì tờ nào cũng thắng.' : ' But 20 cm is a kind closeness, and every sheet wins with it.';
    if (lost.size === WINDOWS.length && sheet === 2) s += vi ? ' Năm khoảng đều thua. Phóng to thêm nữa thì sóng vẫn cao như cũ.' : ' All five windows have lost. However strong the glass, the waves are as high as before.';
    say.textContent = s;
  }
  const row = (name, bs) => el('div', { class: 'row', role: 'group', 'aria-label': name }, el('span', {}, name), ...bs);
  box.append(svg, say, row(vi ? 'Tờ giấy' : 'Sheet', sheets), row(vi ? 'Sai số' : 'Closeness', closes), row(vi ? 'Khoảng' : 'Window', windows)); draw();
});
