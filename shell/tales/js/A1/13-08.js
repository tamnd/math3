Tales.start('cross-turner', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, rad = Math.PI / 180;
  // each machine sends (x, y) to (a x + b y, c x + d y)
  const machines = [
    { m: [3, 0, 4, 5], name: T('Machine 3 0 / 4 5', 'Máy 3 0 / 4 5'), why: T('Both arms now lie on the axes of the ellipse.', 'Lúc này hai cánh nằm đúng trên hai trục của hình elip.') },
    { m: [1, 1, 0, 1], name: T('Machine 1 1 / 0 1', 'Máy 1 1 / 0 1'), why: T('This machine has another special cross. Each machine has its own.', 'Chữ thập đặc biệt của cỗ máy này nằm chỗ khác. Mỗi cỗ máy có một chữ thập riêng.') },
    { m: [0, -2, 2, 0], name: T('Machine 0 −2 / 2 0', 'Máy 0 −2 / 2 0'), why: T('Try another place. Here each place is right. This machine turns and enlarges, its ellipse is a circle, and a circle has no longest direction.', 'Thử xoay sang chỗ khác xem. Chỗ nào cũng vuông cả. Cỗ máy này chỉ xoay và phóng to, elip của nó là hình tròn, mà hình tròn thì không có chiều nào dài nhất.') },
    { m: [1, 2, 3, 1], name: T('Machine 1 2 / 3 1', 'Máy 1 2 / 3 1'), why: T('This machine has a mirror in it: orange and blue have changed sides. The special cross is there all the same.', 'Trong cỗ máy này có một tấm gương: cam và xanh đổi bên cho nhau. Vậy mà chữ thập đặc biệt vẫn có.') }];
  let g = 0, turn = 0;
  const go = p => { const [a, b, c, d] = machines[g].m; return [a * p[0] + b * p[1], c * p[0] + d * p[1]]; };
  const arms = () => { const t = turn * rad; return [[Math.cos(t), Math.sin(t)], [-Math.sin(t), Math.cos(t)]]; };
  const lengths = () => arms().map(p => Math.hypot(...go(p)));
  const angle = () => { const [u, v] = arms().map(go); return Math.acos((u[0] * v[0] + u[1] * v[1]) / Math.hypot(...u) / Math.hypot(...v)) / rad; };
  const svg = el('svg', { viewBox: '0 0 440 250', role: 'img', 'aria-label': T('A disc with a cross that can be turned, and the ellipse with the two arms that come out of the machine', 'Hình tròn có chữ thập xoay được, và hình elip với hai cánh từ cỗ máy đi ra') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', name: 'turn', min: 0, max: 90, step: 1, value: 0, 'aria-label': T('Turn of the cross in degrees', 'Góc xoay của chữ thập, tính bằng độ'), oninput: () => { turn = +slider.value; draw(); tell(); } });
  function draw() {
    const [a, b, c, d] = machines[g].m, s = a * a + b * b + c * c + d * d, most = Math.sqrt((s + Math.sqrt(Math.max(0, s * s - 4 * (a * d - b * c) ** 2))) / 2);
    const k = Math.min(112 / most, 46), L = p => [90 + 62 * p[0], 125 - 62 * p[1]], R = p => [312 + k * p[0], 125 - k * p[1]];
    const out = [el('rect', { width: 440, height: 250, fill: '#fff' })];
    const ring = Array.from({ length: 72 }, (_, i) => [Math.cos(i * 5 * rad), Math.sin(i * 5 * rad)]);
    for (const [at, f] of [[L, p => p], [R, go]]) {
      out.push(el('polygon', { points: ring.map(p => at(f(p)).map(x => x.toFixed(1)).join(',')).join(' '), fill: '#f0d9ae', stroke: '#8a5a24', 'stroke-width': 2 }));
      arms().forEach((p, i) => { const q = f(p), col = ['#d9720f', '#2b6cb0'][i], [x, y] = at([0, 0]), back = at([-q[0], -q[1]]);
        out.push(el('line', { x1: x, y1: y, x2: back[0], y2: back[1], stroke: col, 'stroke-width': 2, 'stroke-dasharray': '5 4' }), arrow(x, y, ...at(q), col, [5, 3][i])); });
    }
    out.push(arrow(160, 125, 192, 125, '#26262b', 2));
    svg.replaceChildren(...out);
  }
  const deg = x => `${num(x, 1)}°`;
  function tell() { const [p, q] = lengths(); say.textContent = `${machines[g].name}. ${T(`The cross is turned by ${turn}°. It comes out with a corner of ${deg(angle())}, and its arms are ${num(p, 2)} and ${num(q, 2)} long.`, `Chữ thập đã xoay ${turn}°. Góc đi ra rộng ${deg(angle())}, hai cánh dài ${num(p, 2)} và ${num(q, 2)}.`)}`; }
  function test() {
    const a = angle(), off = a - 90, [p, q] = lengths().sort((x, y) => y - x);
    if (Math.abs(off) < 1.5) { say.textContent = T(`Square, as nearly as whole degrees allow. The singular values are about ${num(p, 2)} and ${num(q, 2)}. ${machines[g].why}`, `Vuông rồi, tính đến từng độ một. Hai giá trị kỳ dị vào khoảng ${num(p, 2)} và ${num(q, 2)}. ${machines[g].why}`); return; }
    say.textContent = off < 0 ? T(`Not yet. ${deg(a)} is too narrow by ${deg(-off)}. Where is it too wide?`, `Chưa. Góc ${deg(a)} còn hẹp mất ${deg(-off)}. Xoay đến đâu thì góc lại rộng quá?`) : T(`Not yet. ${deg(a)} is too wide by ${deg(off)}. Where is it too narrow?`, `Chưa. Góc ${deg(a)} rộng quá ${deg(off)}. Xoay đến đâu thì góc lại hẹp quá?`);
  }
  const move = d => () => { turn = Math.max(0, Math.min(90, turn + d)); slider.value = turn; draw(); tell(); };
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  box.append(svg, say, el('div', { class: 'row' }, button(T('1° less', 'Bớt 1°'), move(-1)), slider, button(T('1° more', 'Thêm 1°'), move(1))),
    el('div', { class: 'row' }, button(T('It is square now', 'Bây giờ vuông rồi'), test), button(T('Next machine', 'Cỗ máy khác'), () => { g = (g + 1) % machines.length; turn = 0; slider.value = 0; draw(); tell(); })));
  draw(); tell();
});

Tales.start('letter-beans', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, five = [0, 1, 2, 3, 4];
  const letters = [
    { name: 'L', least: 2, rows: ['10000', '10000', '10000', '10000', '11111'] },
    { name: 'H', least: 2, rows: ['10001', '10001', '11111', '10001', '10001'] },
    { name: 'X', least: 3, rows: ['10001', '01010', '00100', '01010', '10001'] },
    { name: 'N', least: 4, rows: ['10001', '11001', '10101', '10011', '10001'] }];
  let g = 0, pieces = [], left = [1, 1, 1, 1, 1], top = [1, 0, 0, 0, 0];
  const goal = (i, j) => +letters[g].rows[i][j], beans = (i, j) => pieces.reduce((s, p) => s + p.left[i] * p.top[j], 0);
  const svg = el('svg', { viewBox: '0 0 400 230', role: 'img', 'aria-label': T('The letter to build, and beside it the table with the two strips and the beans', 'Chữ cần ghép, bên cạnh là bảng với hai dải giấy và những hạt đậu') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function draw() {
    const out = [el('rect', { width: 400, height: 230, fill: '#fff' })], c = 28, x = 208, y = 66;
    five.forEach(i => five.forEach(j => {
      out.push(el('rect', { x: 14 + 22 * j, y: 80 + 22 * i, width: 22, height: 22, fill: goal(i, j) ? '#26262b' : '#fff', stroke: '#8b8b93' }));
      out.push(el('rect', { x: x + c * j, y: y + c * i, width: c, height: c, fill: goal(i, j) ? '#efe7d3' : '#fff', stroke: '#8b8b93' }));
      const n = beans(i, j), at = { cx: x + c * j + c / 2, cy: y + c * i + c / 2 };
      if (n) out.push(el('circle', { ...at, r: 9, fill: n > goal(i, j) ? '#c0392b' : '#8a5a24' }));
      if (n > 1) out.push(el('text', { x: at.cx, y: at.cy + 5, 'text-anchor': 'middle', 'font-size': 14, fill: '#fff' }, `${n}`));
      if (left[i] * top[j]) out.push(el('circle', { ...at, r: 12, fill: 'none', stroke: '#d9720f', 'stroke-width': 2, 'stroke-dasharray': '4 3' }));
    }));
    five.forEach(k => { for (const [v, u, w] of [[left[k], x - 40, y + c * k], [top[k], x + c * k, y - 40]])
      out.push(el('rect', { x: u + 1, y: w + 1, width: c - 2, height: c - 2, rx: 3, fill: v ? '#d9720f' : '#fff', stroke: '#d9720f' }), el('text', { x: u + c / 2, y: w + c / 2 + 5, 'text-anchor': 'middle', 'font-size': 14, fill: v ? '#fff' : '#26262b' }, `${v}`)); });
    svg.replaceChildren(...out);
    buttons.forEach(([b, list, k]) => { b.setAttribute('aria-pressed', !!list()[k]); b.textContent = list()[k]; });
  }
  function count() { let miss = 0, extra = 0; five.forEach(i => five.forEach(j => { const d = beans(i, j) - goal(i, j); if (d < 0) miss -= d; else extra += d; })); return [miss, extra]; }
  function tell() {
    const [miss, extra] = count(), n = pieces.length, L = letters[g];
    if (!miss && !extra) { say.textContent = n === L.least ? T(`The ${L.name} is there, with ${n} pieces. It cannot be done with fewer.`, `Ghép xong chữ ${L.name} bằng ${n} mảnh. Không ai ghép được bằng ít mảnh hơn.`) : T(`The ${L.name} is there, with ${n} pieces. It can be done with fewer.`, `Ghép xong chữ ${L.name} bằng ${n} mảnh. Vẫn còn cách dùng ít mảnh hơn.`); return; }
    say.textContent = T(`Letter ${L.name}. Pieces on the table: ${n}. Beans that are still missing: ${miss}. Beans too many: ${extra}.`, `Chữ ${L.name}. Số mảnh đã đặt: ${n}. Còn thiếu ${miss} hạt đậu, thừa ${extra} hạt.`);
  }
  const buttons = [], button = (t, f, more = {}) => el('button', { type: 'button', onclick: f, ...more }, t);
  const strip = (name, list) => el('div', { class: 'row' }, el('span', {}, name), ...five.map(k => {
    const b = button('', () => { list()[k] = 1 - list()[k]; draw(); }, { 'aria-label': `${name} ${k + 1}`, style: 'min-width:2.4em' });
    buttons.push([b, list, k]); return b; }));
  const both = [strip(T('Left strip', 'Dải bên trái'), () => left), strip(T('Upper strip', 'Dải phía trên'), () => top)];
  box.append(svg, say, ...both, el('div', { class: 'row' },
    button(T('Lay the beans', 'Đặt đậu'), () => { if (pieces.length < 9) pieces.push({ left: [...left], top: [...top] }); draw(); tell(); }),
    button(T('Take the last piece back', 'Bỏ mảnh vừa đặt'), () => { pieces.pop(); draw(); tell(); }),
    button(T('Next letter', 'Chữ khác'), () => { g = (g + 1) % letters.length; pieces = []; draw(); tell(); })));
  draw(); tell();
});
