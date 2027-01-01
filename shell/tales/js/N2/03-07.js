// The road in pieces: left, straight and right, each as long as a quarter circle of radius 1. When does the mule come home?
Tales.start('homeward-mule', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c2410c', BLUE = '#2a6fbb', GREY = '#8a8a8a', GRID = '#e8e2d4';
  const MOST = 16, TURN = { L: 1, S: 0, R: -1 }, COLOR = { L: RED, S: INK, R: BLUE };
  const SIDE = vi ? ['đông', 'bắc', 'tây', 'nam'] : ['east', 'north', 'west', 'south'];
  let road = '';
  // all places of the road: a list of points for each piece, and the place and direction at its end
  function walk() {
    let x = 0, y = 0, way = 0;
    return [...road].map(p => {
      const a = way * Math.PI / 2, n = TURN[p], pts = [];
      for (let k = 0; k <= 16; k++) {
        const u = k / 16 * Math.PI / 2;
        const f = n ? Math.sin(u) : u, side = n * (1 - Math.cos(u));
        pts.push([x + f * Math.cos(a) - side * Math.sin(a), y + f * Math.sin(a) + side * Math.cos(a)]);
      }
      [x, y] = pts[16]; way = (way + n + 4) % 4;
      return { p, pts, way };
    });
  }
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Con đường của con la trên giấy kẻ ô. Những mẩu đã chọn nối tiếp nhau từ điểm xuất phát.' : 'The road of the mule on squared paper. The chosen pieces follow each other from the start.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function show() {
    const way = walk(), all = [[0, 0], ...way.flatMap(w => w.pts)], xs = all.map(a => a[0]), ys = all.map(a => a[1]);
    const lo = [Math.min(...xs, -1.5), Math.min(...ys, -1)], hi = [Math.max(...xs, 1.5), Math.max(...ys, 1)];
    const unit = Math.min(64, 560 / (hi[0] - lo[0] + .8), 270 / (hi[1] - lo[1] + .8));
    const X = x => 320 + unit * (x - (lo[0] + hi[0]) / 2), Y = y => 165 - unit * (y - (lo[1] + hi[1]) / 2);
    const kids = [], from = [Math.ceil((lo[0] + hi[0]) / 2 - 320 / unit), Math.ceil((lo[1] + hi[1]) / 2 - 165 / unit)];
    for (let x = from[0]; X(x) < 640; x++) kids.push(el('line', { x1: X(x), x2: X(x), y1: 0, y2: 330, stroke: GRID }));
    for (let y = from[1]; Y(y) > 0; y++) kids.push(el('line', { x1: 0, x2: 640, y1: Y(y), y2: Y(y), stroke: GRID }));
    way.forEach((w, i) => {
      kids.push(el('polyline', { points: w.pts.map(a => `${X(a[0])},${Y(a[1])}`).join(' '), fill: 'none', stroke: COLOR[w.p], 'stroke-width': 5, 'stroke-linecap': 'round' }));
      const [x, y] = w.pts[16]; if (i < way.length - 1) kids.push(el('circle', { cx: X(x), cy: Y(y), r: 4, fill: INK }));
    });
    kids.push(el('circle', { cx: X(0), cy: Y(0), r: 11, fill: 'none', stroke: INK, 'stroke-width': 3 }));
    const last = way.at(-1), [x, y] = last ? last.pts[16] : [0, 0], dir = last ? last.way : 0, a = dir * Math.PI / 2;
    kids.push(Tales.arrow(X(x), Y(y), X(x) + 42 * Math.cos(a), Y(y) - 42 * Math.sin(a), GREY, 4), el('circle', { cx: X(x), cy: Y(y), r: 7, fill: INK }));
    svg.replaceChildren(...kids);
    const far = Math.hypot(x, y), home = road && far < 1e-6, turned = [...road].reduce((s, p) => s + TURN[p], 0);
    const list = road ? [...road].join(' ') : vi ? 'chưa có mẩu nào' : 'no piece yet';
    const count = vi ? `${road.length} mẩu` : road.length === 1 ? '1 piece' : `${road.length} pieces`;
    const turn = vi ? `Tổng góc đã xoay: ${num(90 * turned, 0)}°.` : `Turned in all: ${num(90 * turned, 0)}°.`;
    const where = home && dir === 0 ? (vi ? 'Về đến nhà! Đúng chỗ cũ, và mặt quay về hướng đông.' : 'Home! The same place, and she looks to the east.')
      : home ? (vi ? `Đúng chỗ cũ, nhưng mặt quay về hướng ${SIDE[dir]}. Chưa tính là về nhà.` : `The right place, but she looks to the ${SIDE[dir]}. That is not home yet.`)
      : road ? (vi ? `Còn cách nhà ${num(far, 2)}, mặt quay về hướng ${SIDE[dir]}.` : `She is ${num(far, 2)} from home and looks to the ${SIDE[dir]}.`)
      : vi ? 'Con la đang ở nhà, mặt quay về hướng đông. Hãy chọn một mẩu.' : 'The mule is at home and looks to the east. Choose a piece.';
    say.textContent = `${list} (${count}). ${road ? turn + ' ' : ''}${where}`;
    for (const b of adds) b.disabled = road.length >= MOST;
    back.disabled = fresh.disabled = !road;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); show(); } }, label);
  const add = (p, label, name) => button(label, name, () => { if (road.length < MOST) road += p; });
  const adds = vi
    ? [add('L', '↰ L', 'Thêm một mẩu rẽ trái'), add('S', '↑ S', 'Thêm một mẩu thẳng'), add('R', 'R ↱', 'Thêm một mẩu rẽ phải')]
    : [add('L', '↰ L', 'Add a piece to the left'), add('S', '↑ S', 'Add a straight piece'), add('R', 'R ↱', 'Add a piece to the right')];
  const back = button(vi ? 'Bỏ mẩu cuối' : 'One back', vi ? 'Bỏ mẩu cuối cùng' : 'Take the last piece away', () => { road = road.slice(0, -1); });
  const fresh = button(vi ? 'Làm lại' : 'New road', vi ? 'Xóa cả con đường' : 'Take all pieces away', () => { road = ''; });
  box.append(svg, say, el('div', { class: 'row' }, ...adds, back, fresh));
  show();
});
