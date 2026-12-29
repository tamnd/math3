Tales.start('backwards-path', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 226, M = 32;
  // each path has 65 poles, one for each 32 metres; the gorge has no path between pole 27 and pole 35
  const ours = [800, 805, 810, 815, 820, 827, 835, 843, 851, 862, 874, 887, 901, 915, 929, 941, 952, 962, 972, 981, 990, 999, 1007, 1014, 1020, 1024, 1026, 1024, 1020, 1014, 1007, 1000, 993, 986, 980, 976, 974, 975, 978, 982, 987, 992, 997, 1005, 1014, 1025, 1037, 1049, 1062, 1075, 1088, 1102, 1117, 1133, 1149, 1165, 1181, 1197, 1213, 1229, 1244, 1258, 1272, 1286, 1300];
  const level = ours.map((h, i) => i <= 24 ? 800 + i * 7.5 : i <= 36 ? 980 : 980 + (i - 36) * 10);
  const gorge = ours.map((h, i) => i <= 27 ? 800 + i * 6 : i < 35 ? null : 962 + (i - 35) * 11);
  // name, heights, length of the longest piece
  const paths = [[vi ? 'Con đường của mình' : 'Our path', ours, 896], [vi ? 'Có đoạn bằng phẳng' : 'With a level piece', level, 896], [vi ? 'Có vực' : 'With a gorge', gorge, 928]];
  let k = 0, a = 0, b = 64, shown = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bên trái là con đường: từ chỗ đến độ cao. Bên phải là chính con đường ấy lật nghiêng: từ độ cao đến chỗ' : 'On the left the path, from the place to the height. On the right the same path on its side, from the height to the place' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, g) => el('button', { type: 'button', onclick: g }, s);
  const text = (x, y, s, size = 15, c = '#3b3a36', p = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': p, fill: c }, s);
  const slider = (label, set) => { const i = el('input', { type: 'range', min: 0, max: 64, step: 1, 'aria-label': label, oninput: () => { set(Number(i.value)); shown = false; fresh(); draw(); } }); return i; };
  const left = slider(vi ? 'Đầu dưới của đoạn' : 'Lower end of the piece', v => { a = Math.min(v, 63); if (b <= a) b = a + 1; });
  const right = slider(vi ? 'Đầu trên của đoạn' : 'Upper end of the piece', v => { b = Math.max(v, 1); if (a >= b) a = b - 1; });
  const S = 176, px = i => 14 + i / 64 * S, py = h => 196 - (h - 790) / 520 * S, qx = h => 228 + (h - 790) / 520 * S, qy = i => 196 - i / 64 * S;
  const ends = () => { const h = paths[k][1]; let u = a, v = b; while (h[u] === null) u++; while (h[v] === null) v--; return [u, v]; };
  // what is wrong with the piece: more places for one height, a level part, or a jump
  function fault() {
    const h = paths[k][1], [u, v] = ends(); let up = 0, down = 0, turn = 0;
    if (u >= v) return ['none'];
    for (let i = u; i < v; i++) {
      if (h[i] === null || h[i + 1] === null) continue;
      const d = h[i + 1] - h[i];
      if (d === 0) return ['level', h[i], Math.max(u, 24), Math.min(v, 36)];
      if (d > 0) { if (down && !turn) turn = i; up = 1; } else { if (up && !turn) turn = i; down = 1; }
    }
    if (turn) {
      // ask for the height that has the most places, and take the middle one of all such heights
      const at = y => { const r = []; for (let i = u; i < v; i++) if ((h[i] <= y && y < h[i + 1]) || (h[i] >= y && y > h[i + 1])) r.push((i + (y - h[i]) / (h[i + 1] - h[i])) * M); if (h[v] === y) r.push(v * M); return r; };
      const all = Array.from({ length: 501 }, (_, i) => 800 + i), most = Math.max(...all.map(y => at(y).length)), good = all.filter(y => at(y).length === most), y = good[Math.floor(good.length / 2)];
      return ['more', y, at(y)];
    }
    if (k === 2 && u <= 27 && v >= 35) return ['jump'];
    return ['good'];
  }
  function curve(X, Y, from, to, c, w) {
    const h = paths[k][1]; let d = '', pen = false;
    for (let i = from; i <= to; i++) { if (h[i] === null) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(i).toFixed(1)}`; pen = true; }
    return el('path', { d, fill: 'none', stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
  }
  function draw() {
    const h = paths[k][1], f = shown ? fault() : [], ok = f[0] === 'good', c = shown ? ok ? '#15803d' : '#c2410c' : '#1d4ed8', o = [];
    for (const x of [14, 228]) o.push(el('rect', { x, y: 20, width: S, height: S, fill: '#fffdf7', stroke: '#b9c3ca' }));
    o.push(el('rect', { x: px(a), y: 20, width: px(b) - px(a), height: S, fill: '#d9a514', opacity: .2 }));
    o.push(curve(px, i => py(h[i]), 0, 64, '#c9d1d6', 3), curve(px, i => py(h[i]), a, b, c, 4));
    if (shown) {
      if (f[0] === 'more') for (const x of f[2]) o.push(el('line', { x1: qx(f[1]), x2: qx(f[1]), y1: 196, y2: 20, stroke: '#3b3a36', 'stroke-width': 1.5, 'stroke-dasharray': '4 4' }), el('circle', { cx: qx(f[1]), cy: qy(x / M), r: 6, fill: '#c2410c' }), el('circle', { cx: px(x / M), cy: py(f[1]), r: 6, fill: '#c2410c' }));
      if (f[0] === 'jump') o.push(el('line', { x1: qx(962), x2: qx(962), y1: qy(27), y2: qy(35), stroke: '#c2410c', 'stroke-width': 2, 'stroke-dasharray': '3 4' }));
      o.push(curve(i => qx(h[i]), qy, a, b, c, 4));
    } else o.push(text(316, 118, '?', 44, '#b9c3ca'));
    o.push(text(102, 216, vi ? 'chỗ' : 'place'), text(316, 216, vi ? 'độ cao' : 'height'), text(14, 14, vi ? 'độ cao' : 'height', 15, '#3b3a36', 'start'), text(228, 14, vi ? 'chỗ' : 'place', 15, '#3b3a36', 'start'));
    svg.replaceChildren(...o); left.value = a; right.value = b;
  }
  const len = () => { const [u, v] = ends(); return Math.max(0, v - u) * M; }, m = x => `${num(x, Math.abs(x - Math.round(x)) < 1e-6 ? 0 : 1)} m`;
  function fresh() { say.textContent = vi ? `Đoạn này đi từ cọc ${a} đến cọc ${b}. Lật nó lên xem sao!` : `The piece goes from pole ${a} to pole ${b}. Turn it and see!`; }
  function turn() {
    shown = true; const f = fault(), n = len(), best = paths[k][2];
    if (f[0] === 'none') say.textContent = vi ? 'Trong đoạn này không có đường. Đây là cái vực.' : 'There is no path in this piece. This is the gorge.';
    else if (f[0] === 'more') {
      const s = f[2].map(m), last = s.pop();
      say.textContent = vi ? `Hỏi ${m(f[1])} thì có ${s.length === 1 ? 'hai' : 'ba'} câu trả lời: ${s.join(', ')} và ${last}. Trong đoạn này con đường quay đầu.` : `Ask for ${m(f[1])}, and there are ${s.length === 1 ? 'two' : 'three'} answers: ${s.join(', ')} and ${last}. The path turns round inside of your piece.`;
    }
    else if (f[0] === 'level') say.textContent = vi ? `Hỏi ${m(f[1])} thì câu trả lời là: ở đâu đó giữa ${m(f[2] * M)} và ${m(f[3] * M)}. Đoạn ấy bằng phẳng.` : `Ask for ${m(f[1])}, and the answer is: somewhere between ${m(f[2] * M)} and ${m(f[3] * M)}. The path is level there.`;
    else if (f[0] === 'jump') say.textContent = vi ? `Hỏi 962 m thì mép này của vực ở chỗ ${m(864)}, mép kia ở chỗ ${m(1120)}. Độ cao chỉ xê dịch một sợi tóc mà chỗ nhảy qua cả cái vực.` : `Ask for 962 m, and one edge of the gorge is at ${m(864)}, and the other edge is at ${m(1120)}. The height moves by a hair, and the place jumps over the gorge.`;
    else say.textContent = (vi ? `Đọc ngược được! Mỗi độ cao có đúng một chỗ, và không có cú nhảy nào. Đoạn của bạn dài ${m(n)}.` : `It can be read backwards! Each height has exactly one place, and nothing jumps. Your piece is ${m(n)} long.`)
      + (n < best ? (vi ? ' Còn có đoạn dài hơn.' : ' There is a longer one.') : k === 0 ? (vi ? ' Không có đoạn nào dài hơn. Nhưng căn lều không nằm trong đoạn này!' : ' There is no longer one. But the hut is not in it!') : (vi ? ' Không có đoạn nào dài hơn.' : ' There is no longer one.'));
    draw();
  }
  function start(i) { k = i; a = 0; b = 64; shown = false; tabs.forEach((x, j) => x.setAttribute('aria-pressed', i === j)); fresh(); draw(); }
  const tabs = paths.map(([s], i) => button(s, () => start(i)));
  box.append(el('div', { class: 'row' }, ...tabs), svg, left, right, say, el('div', { class: 'row' }, button(vi ? 'Lật con đường' : 'Turn the path', turn), button(vi ? 'Làm lại' : 'Again', () => start(k))));
  start(0);
});
