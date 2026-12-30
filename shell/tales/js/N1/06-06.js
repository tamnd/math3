Tales.start('four-ropes', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#1f6fb2', RED = '#c2410c', PALE = '#eae4d4';
  const H = [800, 805, 810, 815, 820, 827, 835, 843, 851, 862, 874, 887, 901, 915, 929, 941, 952, 962, 972, 981, 990, 999, 1007, 1014, 1020, 1024, 1026,
    1024, 1020, 1014, 1007, 1000, 993, 986, 980, 976, 974, 975, 978, 982, 987, 991, 996, 1006, 1014, 1025, 1037, 1049, 1062, 1075, 1088, 1102, 1117,
    1133, 1149, 1165, 1181, 1197, 1213, 1229, 1244, 1258, 1272, 1286, 1300];
  const path = km => { const i = Math.max(0, Math.min(Math.floor(km * 20 + 1e-9), 63)); return H[i] + (km * 20 - i) * (H[i + 1] - H[i]); };
  const first = ok => { let n = 1; while (!ok(n)) n++; return n; };
  // each slope: name, height, where the picture ends, and Oliver's two places in kilometres for a rope of r metres
  const SLOPES = [
    { name: vi ? 'đường lên lều' : 'path of the hut', f: path, a: 0, b: 3.2, low: 800, high: 1300, ends: true,
      pair: r => { const a = r === 100 ? 2.7 : 2.65; return [a, a + r / 1000]; } },
    { name: vi ? 'bờ dốc' : 'bank', f: x => 100 * Math.sqrt(x), a: 0, b: 1, low: 0, high: 100, ends: true, pair: r => [0, r / 1000] },
    { name: vi ? 'bức tường' : 'wall', f: x => 100 / x, a: .1, b: 1, from: 0, low: 0, high: 1000, ends: false,
      pair: r => { const n = first(k => 1000 / (k * (k + 1)) < r); return [1 / (n + 1), 1 / n]; } },
    { name: vi ? 'ngọn đồi' : 'hill', f: x => 10 * x * x, a: 0, b: 4, low: 0, high: 160, ends: false,
      pair: r => { const n = first(k => 1000 / k < r); return [n, n + 1 / n]; } },
  ];
  const ROPES = [100, 30, 10, 1], good = (i, r) => i === 0 ? r <= 30 : i === 1 ? r <= 10 : false;
  const big = x => { const s = String(Math.round(x)); return x >= (vi ? 1e4 : 1e3) ? s.replace(/\B(?=(\d{3})+$)/g, vi ? ' ' : ',') : s; };
  // as many digits as are needed, without zeros at the end
  const short = (x, d) => { const [a, b = ''] = num(x, d).split(/[.,]/), c = b.replace(/0+$/, ''); return big(Number(a)) + (c ? (vi ? ',' : '.') + c : ''); };
  const place = x => short(x, x < .1 ? 4 : 3), metres = x => short(x, x < 1 ? 3 : 2);
  let slope = 1, rope = 100, looked = false; const tried = SLOPES.map(() => new Set());
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Bên trái là cả con dốc. Bên phải là chỗ của hai người đi bộ, phóng to: khung rộng bằng sợi dây và cao 10 mét.' : 'On the left the whole slope. On the right the place of the two walkers, enlarged: the frame is as wide as the rope and 10 metres high.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const line = (x1, y1, x2, y2, c, w, more = {}) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 16, a = 'middle') => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': a }, s);
  const curve = pts => el('path', { d: 'M' + pts.map(p => p.map(v => v.toFixed(1)).join(' ')).join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 4, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' });
  const dot = (x, y, c = RED) => el('circle', { cx: x, cy: y, r: 8, fill: c, stroke: '#fff', 'stroke-width': 1.5 });
  const slopes = SLOPES.map((s, i) => el('button', { type: 'button', onclick: () => { slope = i; looked = false; draw(); } }, s.name));
  const ropes = ROPES.map(r => el('button', { type: 'button', onclick: () => { rope = r; looked = false; draw(); } }, r + ' m'));
  const look = el('button', { type: 'button', onclick: () => { looked = true; tried[slope].add(rope); draw(); } }, vi ? 'Cho Oliver đi tìm' : 'Let Oliver look');
  function draw() {
    const s = SLOPES[slope], from = s.from ?? s.a, kids = [];
    const X = x => 62 + 232 * (x - from) / (s.b - from), Y = y => 290 - 220 * (y - s.low) / (s.high - s.low);
    for (const v of [s.low, (s.low + s.high) / 2, s.high]) kids.push(line(62, Y(v), 294, Y(v), PALE, 1.4), text(49, Y(v) + 5, big(v), INK, 15, 'end'));
    kids.push(line(62, 290, 294, 290, INK, 1.6), text(62, 312, num(from, 0), INK, 15), text(294, 312, num(s.b, s.b % 1 ? 1 : 0), INK, 15), text(178, 312, 'km', INK, 15), text(10, 20, vi ? 'cả con dốc (m)' : 'the whole slope (m)', INK, 16, 'start'));
    kids.push(curve(Array.from({ length: 129 }, (_, k) => { const x = s.a + (s.b - s.a) * k / 128; return [X(x), Y(s.f(x))]; })));
    if (slope === 2) kids.push(el('circle', { cx: X(0), cy: 290, r: 7, fill: '#fff', stroke: BLUE, 'stroke-width': 3 }));
    // the frame: as wide as the rope, 10 metres high
    const L = 372, R = 602, T = 104, B = 264;
    kids.push(el('rect', { x: L, y: T, width: R - L, height: B - T, fill: '#fbeee2', stroke: RED, 'stroke-width': 2 }), text(L, 20, vi ? 'phóng to' : 'enlarged', INK, 16, 'start'), text((L + R) / 2, B + 24, (vi ? 'dây ' : 'rope ') + rope + ' m', RED, 16), text(L - 8, (T + B) / 2 + 5, '10 m', RED, 16, 'end'));
    let words;
    if (!looked) {
      kids.push(text((L + R) / 2, (T + B) / 2 + 12, '?', INK, 36));
      words = vi ? `Con dốc: ${s.name}. Dây: ${rope} m. Bạn đoán xem, dây này có dùng được không?` : `Slope: ${s.name}. Rope: ${rope} m. What do you think, is this rope good?`;
    } else {
      const [p, q] = s.pair(rope), low = Math.min(s.f(p), s.f(q)), gap = Math.abs(s.f(q) - s.f(p)), ok = good(slope, rope), apart = (q - p) * 1000;
      const U = x => L + (R - L) * (x - p) * 1000 / rope, V = y => B - (B - T) * (y - low) / 10;
      // a steep curve leaves the frame through the top; it is cut off a little above it
      const pts = Array.from({ length: 401 }, (_, k) => { const x = p + (q - p) * k / 400; return [U(x), V(s.f(x))]; }).filter(a => a[1] > 56);
      kids.push(curve(pts));
      if (ok) kids.push(dot(U(p), V(s.f(p))), dot(U(q), V(s.f(q))));
      else { const up = s.f(q) > s.f(p), end = up ? pts[pts.length - 1] : pts[0]; kids.push(up ? dot(U(p), B) : dot(U(q), B), text(Math.max(L + 40, Math.min(R - 40, end[0])), 48, (vi ? 'lên đến ' : 'up to ') + short(gap, 1) + ' m', RED, 16)); }
      const far = p >= s.b;
      if (far) kids.push(text(290, 58, vi ? `Oliver ở km ${big(p)} →` : `Oliver is at km ${big(p)} →`, RED, 16, 'end'));
      else if (s.f(p) > s.high) kids.push(text(80, 64, vi ? '↑ Oliver ở trên này' : '↑ Oliver is up here', RED, 16, 'start'));
      else kids.push(dot(X(p), Y(s.f(p))), dot(X(q), Y(s.f(q))));
      const less = slope < 2 ? (vi ? 'gần ' : 'almost ') : '';
      words = vi ? `Hai người đứng ở km ${place(p)} và km ${place(q)}, cách nhau ${less}${metres(apart)} m. Độ cao chênh nhau ${slope === 3 ? 'hơn ' : less}${slope === 3 ? '20' : metres(gap)} m. ` : `The two stand at km ${place(p)} and km ${place(q)}, ${less}${metres(apart)} m apart. Their heights differ by ${slope === 3 ? 'a little more than ' : less}${slope === 3 ? '20' : metres(gap)} m. `;
      if (ok) words += vi ? 'Oliver không tìm được cặp nào tệ hơn. Dây này dùng được.' : 'Oliver finds no pair that is worse. This rope is good.';
      else if (rope > 1) words += vi ? 'Dây này bị loại. Thử sợi ngắn hơn nhé?' : 'This rope is lost. Try a shorter one?';
      else words += vi ? 'Sợi dây ngắn nhất cũng bị loại. Dây có ngắn hơn nữa thì Oliver chỉ phải đi xa hơn thôi.' : 'Even the shortest rope is lost. With a still shorter one Oliver only has to go farther.';
      const done = [0, 1].every(i => ROPES.some(r => good(i, r) && tried[i].has(r))) && [2, 3].every(i => tried[i].has(1));
      if (done) words += vi ? ' Bốn con dốc đã xong: hai con dốc đủ hai đầu mút thì có dây, hai con dốc kia thì không.' : ' All four slopes are done: the two with both their ends have a rope, and the other two have none.';
    }
    svg.replaceChildren(...kids); say.textContent = words;
    slopes.forEach((b, i) => b.setAttribute('aria-pressed', String(i === slope)));
    ropes.forEach((b, i) => b.setAttribute('aria-pressed', String(ROPES[i] === rope)));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...slopes), el('div', { class: 'row' }, ...ropes), el('div', { class: 'row' }, look)); draw();
});
