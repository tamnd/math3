Tales.start('rooms', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 300, C = ['#c2410c', '#1d4ed8', '#4d7c5a'];
  const N = { row: vi ? 'phòng nghe' : 'what it hears', nul: vi ? 'phòng lặng' : 'the quiet room', col: vi ? 'phòng hình dạng' : 'what it cuts', left: vi ? 'tủ thước' : 'the gauges' };
  const machines = [
    { name: vi ? 'Máy của ông Edmund' : 'Edmund\'s machine', A: [[1, 2, 3], [2, 4, 6]], r: 1, want: [[3, 6], [-1, -2], [1, 1]], g: [-2, 1] },
    { name: vi ? 'Máy hai ý kiến' : 'Two opinions', A: [[1, 0, 1], [0, 1, 1]], r: 2, want: [[1, 1], [2, -1], [0, 3]] },
    { name: vi ? 'Máy hỏng' : 'The broken one', A: [[0, 0, 0], [0, 0, 0]], r: 0, want: [[0, 0], [1, 0], [0, 1]] },
  ];
  const minus = s => String(s).replace(/-/g, '−'), list = v => minus(`(${v.join(', ')})`), cut = (A, x) => A.map(r => r.reduce((s, a, i) => s + a * x[i], 0));
  const rank = L => { const p = L.some(v => v.some(t => t)), q = L.some(a => L.some(b => [[0, 1], [0, 2], [1, 2]].some(([i, j]) => a[i] * b[j] !== a[j] * b[i]))), d = L.some(a => L.some(b => L.some(c => a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]) !== 0))); return d ? 3 : q ? 2 : p ? 1 : 0; };
  let m = 0, x = [0, 0, 0], quiet = [], made = [];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Cỗ máy ba tay quay hai lưỡi giũa và bản vẽ ngôi nhà của nó' : 'The machine with three handles and two files, and the plan of its house' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' }), tests = el('div', { class: 'row' });
  const ms = machines.map((q, i) => el('button', { type: 'button', onclick: () => { m = i; reset(); } }, q.name));
  function draw() {
    const q = machines[m], y = cut(q.A, x), kids = [el('rect', { width: W, height: H, fill: '#e9dfc8' })], t = (a, b, s, size, c) => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': 'middle', fill: c || '#3b3a36' }, s);
    kids.push(el('rect', { x: 110, y: 16, width: 150, height: 112, rx: 8, fill: '#7d8c86', stroke: '#3b3a36', 'stroke-width': 2 }), el('rect', { x: 130, y: 36, width: 110, height: 66, rx: 4, fill: '#d3a63c' }));
    q.A.forEach((r, j) => r.forEach((v, i) => kids.push(t(155 + 30 * i, 63 + 28 * j, v, 20))));
    x.forEach((v, i) => kids.push(el('line', { x1: 110, y1: 34 + 38 * i, x2: 76, y2: 34 + 38 * i, stroke: '#4c5a61', 'stroke-width': 5 }), el('circle', { cx: 62, cy: 34 + 38 * i, r: 16, fill: '#fffdf7', stroke: C[i], 'stroke-width': 4 }), t(62, 40 + 38 * i, minus(v), 17)));
    kids.push(el('line', { x1: 284, y1: 72, x2: 400, y2: 72, stroke: '#8a8578', 'stroke-width': 1.5 }));
    y.forEach((v, j) => { const h = Math.min(50, 3.4 * Math.abs(v)); kids.push(el('rect', { x: 304 + 50 * j, y: v < 0 ? 72 - h : 72, width: 22, height: Math.max(h, 1), fill: '#f2cf63', stroke: '#3b3a36' }), t(315 + 50 * j, 144, minus(v), 21)); });
    const found = rank(quiet), room = (a, b, w, h, on, dark, label, n) => { if (!h) return; kids.push(el('rect', { x: a, y: b, width: w, height: 26 * h, fill: on ? (dark ? '#5f7d97' : '#fbe7a8') : '#d8cfb8', stroke: '#3b3a36', 'stroke-width': 2 })); kids.push(t(a + w / 2, b + 13 * h + 5, on ? `${label} · ${n}` : '?', 13, on && dark ? '#fffdf7' : '#3b3a36')); };
    const all = found === 3 - q.r, top = 172;
    room(30, top, 160, q.r, all, false, N.row, q.r); room(30, top + 26 * q.r, 160, 3 - q.r, all, true, N.nul, 3 - q.r);
    const seen = q.r === 0 ? all : rank(made.map(v => [...v, 0])) === q.r;
    room(230, top, 160, q.r, seen, false, N.col, q.r); room(230, top + 26 * q.r, 160, 2 - q.r, seen, true, N.left, 2 - q.r);
    svg.replaceChildren(...kids);
  }
  function tell(done) {
    const q = machines[m], y = cut(q.A, x), zero = y.every(v => v === 0), turned = x.some(v => v), need = 3 - q.r;
    if (turned && zero) {
      const before = rank(quiet); quiet.push(x.slice()); const now = rank(quiet);
      if (now > before) say.textContent = vi ? `${list(x)}: tay quay đã xoay mà giũa đứng yên. Hướng lặng thứ ${now}.${now === need ? ` Phòng lặng rộng ${need} bước, không còn hướng nào mới nữa.` : ' Có còn hướng nào không phải là bội của nó không?'}` : `${list(x)}: the handles are turned and the files stand still. Quiet direction number ${now}.${now === need ? ` The quiet room is ${need} wide, and there is no new one left.` : ' Is there one that is not a multiple of it?'}`;
      else say.textContent = vi ? `${list(x)}: vẫn lặng, nhưng trộn được từ những cách đã tìm thấy.` : `${list(x)}: quiet as well, but it can be mixed from what you have found.`;
    } else {
      if (turned) made.push(y);
      say.textContent = done || (vi ? `Tay quay ${list(x)}, giũa cắt ${list(y)}.` : `Handles ${list(x)}, the files cut ${list(y)}.`);
    }
    draw();
  }
  function step(i, d) { x[i] = Math.max(-6, Math.min(6, x[i] + d)); tell(); }
  function check(w) {
    const q = machines[m], y = cut(q.A, x);
    if (y[0] === w[0] && y[1] === w[1]) { say.textContent = vi ? `${list(w)} đã cắt xong, với tay quay ở ${list(x)}.` : `${list(w)} is cut, with the handles at ${list(x)}.`; return; }
    const g = q.r === 0 ? w.some(v => v) : q.g && q.g[0] * w[0] + q.g[1] * w[1] !== 0;
    if (g) say.textContent = q.r === 0 ? (vi ? `${list(w)} thì không bao giờ được. Máy này không cắt gì cả.` : `Never ${list(w)}. This machine cuts nothing at all.`) : (vi ? `${list(w)} thì không bao giờ được. Thước đo chỉ ${minus(q.g[0] * w[0] + q.g[1] * w[1])} chứ không phải 0.` : `Never ${list(w)}. The gauge shows ${minus(q.g[0] * w[0] + q.g[1] * w[1])} and not 0.`);
    else say.textContent = vi ? `${list(w)} cắt được đấy. Bây giờ giũa đang ở ${list(y)}.` : `${list(w)} is possible. At the moment the files stand at ${list(y)}.`;
  }
  function reset() {
    x = [0, 0, 0]; quiet = []; made = []; ms.forEach((b, i) => b.setAttribute('aria-pressed', i === m));
    rows.replaceChildren(...[0, 1, 2].flatMap(i => [el('button', { type: 'button', onclick: () => step(i, -1) }, vi ? `Tay ${i + 1} lui` : `Handle ${i + 1} back`), el('button', { type: 'button', onclick: () => step(i, 1) }, vi ? `Tay ${i + 1} tới` : `Handle ${i + 1} on`)]));
    tests.replaceChildren(...machines[m].want.map(w => el('button', { type: 'button', onclick: () => check(w) }, vi ? `Cắt ${list(w)}?` : `Cut ${list(w)}?`)), el('button', { type: 'button', onclick: reset }, vi ? 'Làm lại từ đầu' : 'Start again'));
    draw(); say.textContent = vi ? 'Mọi tay quay ở số 0. Hãy vặn thử.' : 'All handles stand at nought. Turn one.';
  }
  box.append(svg, say, rows, tests, el('div', { class: 'row' }, ...ms)); reset();
});
