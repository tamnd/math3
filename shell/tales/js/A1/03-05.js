Tales.start('mirror', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 212, u = 14, ox = 326, oy = 118;
  const house = [[0, 0], [2, 0], [2, 1], [1, 2], [0, 1]], door = [[1.2, 0], [1.7, 0], [1.7, 0.8], [1.2, 0.8]];
  const Q = [0, -1, 1, 0], S = [2, 0, 0, 1];
  // a is the plate that goes first; the village writes b a (arrow)
  const jobs = [
    { name: vi ? 'Hạ cầu' : 'Bridge down', a: Q, b: S },
    { name: vi ? 'Kéo cầu lên' : 'Bridge up', a: [0.5, 0, 0, 1], b: [0, 1, -1, 0] },
    { name: vi ? 'Nghiêng rồi xoay' : 'Lean, then turn', a: [1, 1, 0, 1], b: Q },
    { name: vi ? 'Hai máy kéo dài' : 'Two stretchers', a: S, b: [1, 0, 0, 3] },
    { name: vi ? 'Bác Thomas đã dán' : 'Thomas has glued it', a: Q, b: S, glued: true }];
  const mul = (p, q) => [p[0] * q[0] + p[1] * q[2], p[0] * q[1] + p[1] * q[3], p[2] * q[0] + p[3] * q[2], p[2] * q[1] + p[3] * q[3]];
  const flip = m => [m[0], m[2], m[1], m[3]], go = (m, [x, y]) => [m[0] * x + m[1] * y, m[2] * x + m[3] * y];
  let j = 0, line = [], turned = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Trên là dòng của ngôi làng, dưới là dòng cho lâu đài, bên phải là ngôi nhà mà lâu đài nhận được và ngôi nhà nét đứt phải có' : 'Above the line of the village, below the line for the castle, on the right the house that the castle gets and the dashed house that it should get' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const num = v => (vi ? String(v).replace('.', ',') : String(v)).replace('-', '−');
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const mirror = i => () => { line[i] = { m: flip(line[i].m), f: !line[i].f }; draw(); tell(); };
  const left = el('button', { type: 'button', onclick: mirror(0) }, vi ? 'Soi gương tấm trái' : 'Mirror the left plate');
  const right = el('button', { type: 'button', onclick: mirror(1) }, vi ? 'Soi gương tấm phải' : 'Mirror the right plate');
  const swap = el('button', { type: 'button', onclick: change }, vi ? 'Đổi chỗ hai tấm' : 'Change places');
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Không làm được' : 'This cannot be done');
  // the castle reads p q downwards; for the village that is the machine flip(p q)
  const got = () => flip(mul(line[0].m, line[1].m)), want = () => mul(jobs[j].b, jobs[j].a), done = () => String(got()) === String(want());
  function reset() { line = [{ m: jobs[j].b, f: false }, { m: jobs[j].a, f: false }]; turned = false; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); draw(); tell(); }
  function change() {
    if (jobs[j].glued) { say.textContent = vi ? 'Keo của bác Thomas là keo dán hộp bưu phẩm. Hai tấm không nhúc nhích.' : 'Thomas uses the glue for parcels. The plates do not move.'; return; }
    line.reverse(); turned = !turned; draw(); tell();
  }
  function tell() {
    if (done()) {
      say.textContent = j === 3 ? (vi ? 'Đúng rồi, và bạn đặt thế nào nó cũng đúng. Hai tấm này là ảnh trong gương của chính chúng, và chúng còn đổi chỗ được cho nhau.' : 'It is right, and it stays right whatever you do. Both plates are their own mirror images, and these two may change places.')
        : (vi ? 'Đúng rồi. Lâu đài nhận được đúng cỗ máy của ngôi làng. Tấm đi trước lại nằm cạnh mũi tên, chỉ có điều mũi tên giờ ở phía bên kia.' : 'It is right. The castle gets the same machine as the village. The plate that goes first is next to the arrow again, only the arrow is on the other side now.');
      return;
    }
    say.textContent = line[0].f && line[1].f && !turned ? (vi ? 'Cả hai tấm đều đã soi gương, vậy mà ngôi nhà vẫn chưa đúng. Trong lâu đài, tấm nào đi trước?' : 'Both plates have been in the mirror, and the house is still wrong. Which plate goes first in the castle?')
      : (vi ? 'Ngôi nhà vàng là cái lâu đài nhận được. Ngôi nhà nét đứt là cái phải có.' : 'The golden house is what the castle gets. The dashed one is what it should get.');
  }
  function refuse() {
    if (jobs[j].glued) say.textContent = vi ? 'Đúng thế. Bốn cách soi gương đều không ra. Tấm gương đổi cả thứ tự, mà keo thì không cho đổi. Phải viết tấm thiệp mới thôi.' : 'You are right. None of the four ways to mirror them will do. The mirror turns the order round too, and the glue does not let you. Thomas needs a new card.';
    else say.textContent = done() ? (vi ? 'Nhưng nó đang đúng rồi mà.' : 'But it is right already.') : (vi ? 'Làm được đấy. Có hai tấm và một thứ tự: tất cả chỉ có tám cách đặt.' : 'It can be done. There are two plates and one order, so there are only eight ways to lay them.');
  }
  const grid = (x, y, rows, w, h, fill, c) => [el('rect', { x, y, width: w * rows[0].length, height: h * rows.length, rx: 4, fill, stroke: '#3b3a36', 'stroke-width': 1.6 }),
    ...rows.flatMap((r, i) => r.map((v, k) => el('text', { x: x + w * (k + 0.5), y: y + h * (i + 0.5) + 6, 'font-size': 17, 'text-anchor': 'middle', fill: c }, num(v))))];
  const plate = (x, y, m, c) => grid(x, y - 24, [[m[0], m[1]], [m[2], m[3]]], 32, 24, '#d2ad55', c || '#3b3a36');
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fff' })], q = jobs[j];
    kids.push(...plate(12, 52, q.b), ...plate(86, 52, q.a), ...grid(160, 28, [['x'], ['y']], 28, 24, '#fff', '#c2410c'));
    kids.push(el('line', { x1: 12, x2: 212, y1: 100, y2: 100, stroke: '#bcd6df', 'stroke-width': 6 }));
    kids.push(...grid(8, 144, [['x', 'y']], 26, 24, '#fff', '#c2410c'), ...plate(72, 156, line[0].m, line[0].f ? '#1d4ed8' : ''), ...plate(146, 156, line[1].m, line[1].f ? '#1d4ed8' : ''));
    for (let k = -6; k <= 6; k++) kids.push(el('line', { x1: ox + u * k, x2: ox + u * k, y1: oy - 7 * u, y2: oy + 6 * u, stroke: k ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.1 }));
    for (let k = -6; k <= 7; k++) kids.push(el('line', { x1: ox - 6 * u, x2: ox + 6 * u, y1: oy - u * k, y2: oy - u * k, stroke: k ? '#e2ddd0' : '#9a958a', 'stroke-width': 1.1 }));
    const pts = (l, m) => l.map(p => go(m, p)).map(([x, y]) => `${(ox + u * x).toFixed(1)},${(oy - u * y).toFixed(1)}`).join(' ');
    kids.push(el('polygon', { points: pts(house, got()), fill: '#c79a2b', 'fill-opacity': 0.5, stroke: '#3b3a36', 'stroke-width': 2 }), el('polygon', { points: pts(door, got()), fill: '#8a5a3a' }));
    for (const l of [house, door]) kids.push(el('polygon', { points: pts(l, want()), fill: 'none', stroke: '#c2410c', 'stroke-width': 2, 'stroke-dasharray': '5 4' }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, el('div', { class: 'row' }, left, right, swap), el('div', { class: 'row' }, never), el('div', { class: 'row' }, ...modes)); reset();
});
