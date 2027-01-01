Tales.start('round-walk', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const W = 360, H = 540, S = 82, cx = 180, cy = 176, R = Math.sqrt(3), BLUE = '#2a6fbb', ORANGE = '#d9730d', INK = '#2b2b2b', GREY = '#8a8a8a', PALE = '#e6e6e6';
  const p = t => 3 * t - t ** 3, h = (x, y) => 1200 + 100 * (p(x) + p(y)), rad = a => a * Math.PI / 180;
  const at = a => [R * Math.cos(rad(a)), R * Math.sin(rad(a))], high = a => h(...at(a));
  const slope = a => { const [x, y] = at(a); return 300 * ((1 - y * y) * Math.cos(rad(a)) - (1 - x * x) * Math.sin(rad(a))); };
  const P = (x, y) => [cx + S * x, cy - S * y], X = a => 48 + a * 290 / 360, Y = v => 500 - (v - 800) * 120 / 800;
  let deg = 200, seen = {}, chosen = false;
  // the contour line of one height, as short strokes through the triangles of a fine net
  const contour = (level, n = 64) => {
    let d = '';
    const q = i => -2 + 4 * (i + .003) / (n + .006), v = (i, j) => h(q(i), q(j)) - level;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const third of [[i + 1, j], [i, j + 1]]) {
      const c = [[i, j], third, [i + 1, j + 1]], w = c.map(k => v(...k)), cut = [];
      for (let k = 0; k < 3; k++) {
        const m = (k + 1) % 3, a = w[k], b = w[m];
        if (a > 0 !== b > 0) { const t = a / (a - b); cut.push(P(q(c[k][0]) + t * (q(c[m][0]) - q(c[k][0])), q(c[k][1]) + t * (q(c[m][1]) - q(c[k][1])))); }
      }
      if (cut.length === 2) d += `M${cut[0].map(z => z.toFixed(1))}L${cut[1].map(z => z.toFixed(1))}`;
    }
    return d;
  };
  const stroke = (d, colour, width) => el('path', { d, fill: 'none', stroke: colour, 'stroke-width': width, 'stroke-linecap': 'round' });
  const thin = Array.from({ length: 15 }, (_, k) => contour(850 + 50 * k)).join('');
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': T('The map of the hut with its contour lines and the round path, a walker on the path, and below it the heights of the places that you have visited', 'Bản đồ quanh nhà gỗ với các đường mức và con đường tròn, một người đi trên đường, và bên dưới là độ cao của những chỗ đã đi qua') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slide = el('input', { type: 'range', min: 0, max: 360, step: 1, value: deg, 'aria-label': T('Angle of the walker on the round path', 'Góc của người đi trên đường tròn'), oninput: () => { deg = +slide.value; chosen = false; draw(); } });
  const button = (label, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, label);
  const turn = d => button(`${d < 0 ? '−' : '+'}${Math.abs(d)}°`, () => { deg = (deg + d + 360) % 360; chosen = false; });
  function verdict() {
    const off = Math.min(Math.abs(deg - 45), 360 - Math.abs(deg - 45)), s = slope(deg);
    if (off === 0) return T('This is the highest place of the whole round. HERE.', 'Đây là chỗ cao nhất của cả vòng. ĐÂY rồi.');
    if (off <= 4) return T(`You are ${off}° beside the highest place, and less than 5 metres below it.`, `Bạn chỉ lệch ${off}° so với chỗ cao nhất, và thấp hơn chưa tới 5 mét.`);
    if (Math.abs(s) < 30) return high(deg) > high(deg + 8)
      ? T('From here the path goes down to both sides. But look at the curve: this top is not the highest.', 'Từ đây đi về phía nào đường cũng xuống. Nhưng hãy nhìn đường cong: chỗ nhô này chưa phải cao nhất.')
      : T('Here the path is level, but it goes up to both sides.', 'Ở đây đường nằm ngang, nhưng đi về phía nào cũng lên.');
    return s > 0 ? T('Here the path still goes up counterclockwise.', 'Ở đây đường vẫn còn lên nếu đi ngược chiều kim đồng hồ.') : T('Here the path still goes up clockwise.', 'Ở đây đường vẫn còn lên nếu đi theo chiều kim đồng hồ.');
  }
  function draw() {
    const [x, y] = at(deg), v = high(deg), s = slope(deg), me = P(x, y), kids = [el('rect', { width: W, height: H, fill: '#fff', rx: 8 })];
    const line = (a, b, colour, width) => kids.push(el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: colour, 'stroke-width': width }));
    const text = (q, r, words, fill = INK, anchor = 'middle', size = 14) => kids.push(el('text', { x: q, y: r, fill, 'text-anchor': anchor, 'font-size': size }, words));
    const dot = (q, r, fill) => kids.push(el('circle', { cx: q[0], cy: q[1], r, fill }));
    kids.push(stroke(thin, '#b5ab95', 1), el('rect', { x: cx - 2 * S, y: cy - 2 * S, width: 4 * S, height: 4 * S, fill: 'none', stroke: INK, 'stroke-width': 1.5 }));
    kids.push(stroke(contour(v), BLUE, 3), el('circle', { cx, cy, r: R * S, fill: 'none', stroke: ORANGE, 'stroke-width': 4 }));
    kids.push(el('polygon', { points: `${cx - 8},${cy + 7} ${cx - 8},${cy - 2} ${cx},${cy - 10} ${cx + 8},${cy - 2} ${cx + 8},${cy + 7}`, fill: INK }));
    dot(me, 9, INK);
    for (const k of [800, 1200, 1600]) { line([48, Y(k)], [338, Y(k)], PALE, 1); text(42, Y(k) + 5, String(k), GREY, 'end'); }
    for (const k of [0, 90, 180, 270, 360]) text(X(k), 522, `${k}°`, GREY);
    text(48, 366, T('height in metres', 'độ cao (mét)'), INK, 'start');
    if (chosen) kids.push(el('polyline', { points: Array.from({ length: 181 }, (_, k) => `${X(2 * k)},${Y(high(2 * k))}`).join(' '), fill: 'none', stroke: BLUE, 'stroke-width': 2 }));
    seen[deg] = v;
    for (const k in seen) dot([X(+k), Y(seen[k])], 2.8, ORANGE);
    dot([X(deg), Y(v)], 7, INK);
    svg.replaceChildren(...kids);
    slide.value = deg; slide.setAttribute('aria-valuetext', T(`${deg} degrees`, `${deg} độ`));
    const mm = Math.round(Math.abs(s)), way = mm < 5 ? T('the path is level, or nearly', 'đường nằm ngang, hoặc gần như thế') : s > 0 ? T(`${mm} millimetres up`, `lên ${mm} mi-li-mét`) : T(`${mm} millimetres down`, `xuống ${mm} mi-li-mét`);
    say.textContent = T(`You stand at ${deg}°, at (${num(x, 2)}, ${num(y, 2)}). Height: ${num(v, 0)} metres. One metre farther counterclockwise: ${way}. `, `Bạn đứng ở góc ${deg}°, tại (${num(x, 2)}; ${num(y, 2)}). Độ cao: ${num(v, 0)} mét. Đi thêm một mét ngược chiều kim đồng hồ: ${way}. `) + (chosen ? verdict() : '');
  }
  box.append(svg, slide, say, el('div', { class: 'row' }, turn(-10), turn(-1), turn(1), turn(10)),
    el('div', { class: 'row' }, button(T('My bench stands here', 'Ghế của tôi ở đây'), () => { chosen = true; }), button(T('Clear the dots', 'Xóa các chấm'), () => { seen = {}; chosen = false; })));
  draw();
});
