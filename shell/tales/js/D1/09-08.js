Tales.start('moving-pins', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#c2570c', BAND = '#e2c9a0', WOOD = '#a87b4f';
  const PATTERN = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [0, 3]];
  const PLATES = { I: [13, 15, 25, 26, 34, 45, 46], II: [12, 14, 16, 23, 24, 35, 56], III: [13, 14, 23, 24, 26, 35, 56] };
  // order[k] is the pin at place k; the places go round clockwise from the top
  let plate = 'I', order = [1, 2, 3, 4, 5, 6], held = 0, moves = 0, tried = false;
  const ends = n => [Math.floor(n / 10), n % 10], on = new Set(PATTERN.map(([a, b]) => Math.min(a, b) * 6 + Math.max(a, b)));
  const good = (n, o) => { const [a, b] = ends(n).map(v => o.indexOf(v)); return on.has(Math.min(a, b) * 6 + Math.max(a, b)); };
  const count = o => PLATES[plate].filter(n => good(n, o)).length;
  const orders = a => a.length < 2 ? [a] : a.flatMap((x, i) => orders([...a.slice(0, i), ...a.slice(i + 1)]).map(r => [x, ...r]));
  const best = () => Math.max(...orders([1, 2, 3, 4, 5, 6]).map(count));
  const at = [0, 1, 2, 3, 4, 5].map(k => [320 + 145 * Math.sin(Math.PI * k / 3), 185 - 145 * Math.cos(Math.PI * k / 3)]);
  const svg = el('svg', { viewBox: '0 0 640 370', role: 'img', 'aria-label': vi ? 'Sáu chiếc ghim nằm trên hình mẫu. Sợi khớp với hình mẫu vẽ nét liền màu cam, sợi không khớp vẽ nét đứt.' : 'Six pins on the pattern. A thread that lies on a line of the pattern is orange and solid, the others are dashed.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (words, onclick) => el('button', { type: 'button', onclick }, words);
  function begin() { order = [1, 2, 3, 4, 5, 6]; held = 0; moves = 0; tried = false; draw(); }
  function press(v) {
    tried = false;
    if (!held) held = v;
    else {
      if (held !== v) { const i = order.indexOf(held), j = order.indexOf(v); [order[i], order[j]] = [order[j], order[i]]; moves++; }
      held = 0;
    }
    draw();
  }
  const plates = Object.keys(PLATES).map(k => button((vi ? 'Tấm ' : 'Plate ') + k, () => { plate = k; begin(); }));
  const pins = [1, 2, 3, 4, 5, 6].map(v => button(String(v), () => press(v)));
  pins.forEach((b, i) => b.setAttribute('aria-label', (vi ? 'Ghim ' : 'Pin ') + (i + 1)));
  const again = button(vi ? 'Làm lại từ đầu' : 'Start again', begin), all = button(vi ? 'Thử cả 720 cách đặt' : 'Try all 720 places', () => { tried = true; held = 0; draw(); });
  function draw() {
    const kids = [el('rect', { x: 130, y: 6, width: 380, height: 358, rx: 10, fill: '#f8f1e3', stroke: WOOD, 'stroke-width': 2 })];
    const line = (a, b, stroke, w, more = {}) => el('line', { x1: at[a][0], y1: at[a][1], x2: at[b][0], y2: at[b][1], stroke, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
    PATTERN.forEach(([a, b]) => kids.push(line(a, b, BAND, 20)));
    const threads = [...PLATES[plate]].sort((p, q) => good(p, order) - good(q, order));
    threads.forEach(n => { const [a, b] = ends(n).map(v => order.indexOf(v)); kids.push(good(n, order) ? line(a, b, ORANGE, 6) : line(a, b, INK, 3, { 'stroke-dasharray': '3 8' })); });
    order.forEach((v, k) => {
      const g = el('g', { onclick: () => press(v), style: 'cursor:pointer' });
      g.append(el('circle', { cx: at[k][0], cy: at[k][1], r: v === held ? 26 : 21, fill: BLUE, stroke: v === held ? ORANGE : '#fff', 'stroke-width': v === held ? 6 : 2 }), el('text', { x: at[k][0], y: at[k][1] + 7, fill: '#fff', 'font-size': 21, 'font-weight': 700, 'text-anchor': 'middle' }, String(v)));
      kids.push(g);
    });
    svg.replaceChildren(...kids);
    plates.forEach((b, i) => b.setAttribute('aria-pressed', String(Object.keys(PLATES)[i] === plate)));
    pins.forEach((b, i) => b.setAttribute('aria-pressed', String(i + 1 === held)));
    const n = count(order);
    let s = vi ? `Tấm ${plate}: ${n} trong 7 sợi nằm trên hình mẫu. Đã đổi chỗ ${moves} lần.` : `Plate ${plate}: ${n} of the 7 threads ${n === 1 ? 'lies' : 'lie'} on the pattern. Exchanges so far: ${moves}.`;
    if (held) s += vi ? ` Ghim ${held} đang được chọn. Ghim này đổi chỗ với ghim nào?` : ` Pin ${held} is chosen. With which pin shall it change places?`;
    else if (n === 7) s += vi ? ' Tấm này đã xong.' : ' This plate is finished.';
    if (tried) {
      const top = best();
      s += vi ? ` Trong cả 720 cách đặt ghim, nhiều nhất là ${top} sợi khớp.` : ` Among all 720 ways to place the pins the best has ${top} good threads.`;
      s += top === 7 ? (vi ? ' Tấm này làm xong được.' : ' This plate can be finished.') : (vi ? ' Tấm này không bao giờ xong. Bạn thử tìm một tam giác trong các sợi chỉ.' : ' This plate can never be finished. Look for a triangle of threads.');
    }
    say.textContent = s;
  }
  box.append(svg, say, el('div', { class: 'row' }, ...plates), el('div', { class: 'row' }, ...pins), el('div', { class: 'row' }, again, all)); draw();
});
