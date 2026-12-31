// The painter's bet: choose the order of the islands so that the rule of the first free bucket opens as many buckets as it can.
Tales.start('first-bucket', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#2b2b2b', DARK = [1, 3];
  const FILL = ['#f5f1e8', '#cf4a3c', '#ffffff', '#2a6fbb', '#f3c63b', '#f4a9c0'], LETTER = vi ? ' ĐTXVH' : ' RWBYP';
  const NAME = vi ? ['', 'đỏ', 'trắng', 'xanh', 'vàng', 'hồng'] : ['', 'red', 'white', 'blue', 'yellow', 'pink'];
  // the places are those of sums.py; aim is the number of buckets to open; left names the islands whose letter stands to the left, clear of the bridges
  const MAPS = [
    { aim: 3, left: 'FK', at: { A: [230, 50], C: [410, 50], E: [500, 140], F: [410, 230], G: [230, 230], K: [140, 140] }, lines: ['AC', 'CE', 'EF', 'FG', 'GK', 'KA'] },
    { aim: 4, left: 'CEM', at: { A: [170, 40], C: [60, 230], E: [390, 130], F: [580, 230], G: [250, 130], K: [490, 200], L: [470, 40], M: [150, 200] }, lines: ['GA', 'GM', 'MC', 'GE', 'EL', 'EK', 'KF'] }];
  let map = 0, order = [];
  const svg = el('svg', { viewBox: '0 0 640 340', role: 'img', 'aria-label': vi ? 'Bản đồ các đảo và cầu. Bên dưới là năm thùng sơn, thùng đã mở có màu và chữ cái.' : 'The map with its islands and bridges. Below it are the five buckets. An open bucket shows its paint and its letter.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), islands = el('div', { class: 'row' });
  const near = d => MAPS[map].lines.filter(l => l.includes(d)).map(l => l.replace(d, ''));
  function paints() {
    const paint = {};
    for (const d of order) {
      const taken = near(d).map(n => paint[n]);
      paint[d] = [1, 2, 3, 4, 5].find(k => !taken.includes(k));
    }
    return paint;
  }
  const letter = (x, y, k, size = 20) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: DARK.includes(k) ? '#fff' : INK }, LETTER[k]);
  function draw(paint, open) {
    const { at, lines, left } = MAPS[map], kids = lines.map(l => el('line', { x1: at[l[0]][0], y1: at[l[0]][1], x2: at[l[1]][0], y2: at[l[1]][1], stroke: INK, 'stroke-width': 4 }));
    for (const [d, [x, y]] of Object.entries(at)) {
      const k = paint[d] || 0, side = left.includes(d) ? -1 : 1;
      kids.push(el('circle', { cx: x, cy: y, r: 21, fill: FILL[k], stroke: INK, 'stroke-width': 2.5, onclick: () => visit(d) }));
      if (k) kids.push(letter(x, y + 7, k), el('text', { x: x + 22 * side, y: y - 13, 'text-anchor': side < 0 ? 'end' : 'start', 'font-size': 25, fill: INK }, d));
      else kids.push(el('text', { x, y: y + 7, 'text-anchor': 'middle', 'font-size': 20, fill: INK, 'pointer-events': 'none' }, d));
    }
    for (let k = 1; k <= 5; k++) {
      const x = 180 + 70 * (k - 1), full = k <= open;
      kids.push(el('polygon', { points: `${x - 20},290 ${x + 20},290 ${x + 15},330 ${x - 15},330`, fill: full ? FILL[k] : '#dedbd2', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': full ? 'none' : '4 3' }));
      if (full) kids.push(letter(x, 317, k));
    }
    svg.replaceChildren(...kids);
  }
  function tell(paint, open) {
    const { aim, at } = MAPS[map], last = order.at(-1), all = order.length === Object.keys(at).length;
    if (!last) return vi ? `Chưa đảo nào được sơn. Hãy chọn một đảo. Cần mở ${aim} thùng, dù 2 thùng là đủ.` : `All islands are bare. Choose one. Try to open ${aim} buckets, although 2 are enough.`;
    let s = vi ? `Đảo ${last} thành màu ${NAME[paint[last]]}. Thứ tự: ${order.join(', ')}. Đã mở ${open} thùng. ` : `Island ${last} becomes ${NAME[paint[last]]}. Order: ${order.join(', ')}. Buckets open: ${open}. `;
    if (open >= aim) s += map ? (vi ? 'Bạn đã thắng cược!' : 'You have won the bet!') : (vi ? 'Khởi động xong! Bây giờ đến bản đồ tám đảo.' : 'That was the warm-up. Now take the eight islands.');
    else if (all) s += vi ? `Đảo nào cũng sơn xong mà chưa mở đến ${aim} thùng. Hãy lùi lại hoặc làm lại từ đầu.` : `All islands are painted, and the aim was ${aim}. Take a step back, or begin again.`;
    return s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  function show() {
    const paint = paints(), open = Math.max(0, ...Object.values(paint));
    draw(paint, open);
    say.textContent = tell(paint, open);
    for (const b of islands.children) b.style.opacity = (b.disabled = order.includes(b.textContent)) ? 0.35 : 1;
    other.textContent = map ? (vi ? 'Vòng sáu đảo' : 'Ring of six') : (vi ? 'Tám đảo' : 'Eight islands');
  }
  function visit(d) { if (!order.includes(d)) { order.push(d); show(); } }
  function load(k) {
    map = k; order = [];
    islands.replaceChildren(...Object.keys(MAPS[k].at).map(d => button(d, vi ? `Sơn đảo ${d}` : `Paint island ${d}`, () => visit(d))));
    show();
  }
  const other = button('', '', () => load(1 - map));
  other.removeAttribute('aria-label');
  box.append(svg, say, islands, el('div', { class: 'row' },
    button(vi ? 'Lùi một bước' : 'One step back', vi ? 'Lùi lại một đảo' : 'Take back the last island', () => { order.pop(); show(); }),
    button(vi ? 'Làm lại' : 'Begin again', vi ? 'Làm lại từ đầu' : 'Make all islands bare again', () => load(map)),
    other));
  load(0);
});
