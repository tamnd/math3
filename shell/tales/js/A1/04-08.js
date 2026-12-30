Tales.start('stern-clerk', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', W = 420, H = 300, U = 22, X = 210, Y = 150;
  const px = x => X + U * x, py = y => Y - U * y;
  const line = (a, b) => el('line', { x1: px(a[0]), y1: py(a[1]), x2: px(b[0]), y2: py(b[1]), stroke: '#4d7c5a', 'stroke-width': 4, opacity: .55 });
  // the same rules are in sums.py
  const list = [
    { name: vi ? 'Hai con phố' : 'The two streets', rule: vi ? 'x = 0 hoặc y = 0' : 'x = 0 or y = 0', ok: (x, y) => x === 0 || y === 0, first: [[2, 0], [-3, 0]],
      draw: () => [line([-9.5, 0], [9.5, 0]), line([0, -6.8], [0, 6.8])],
      why: vi ? 'Lấy mỗi phố một người thì tổng nằm giữa đồng cỏ.' : 'One member from each street, and the sum lies in the meadow.' },
    { name: vi ? 'Góc phần tư' : 'The quarter', rule: 'x ≥ 0, y ≥ 0', ok: (x, y) => x >= 0 && y >= 0, first: [[2, 1], [1, 2]],
      draw: () => [el('rect', { x: X, y: 0, width: W - X, height: Y, fill: '#4d7c5a', opacity: .22 })],
      why: vi ? 'Tổng nào cũng ở trong, nhưng −1 lần một thành viên thì rơi ra ngoài.' : 'All sums are at home, but −1 times a member is not.' },
    { name: vi ? 'Hình tròn' : 'The disc', rule: 'x² + y² ≤ 4', ok: (x, y) => x * x + y * y <= 4, first: [[1, 0], [0, 1]],
      draw: () => [el('circle', { cx: X, cy: Y, r: 2 * U, fill: '#4d7c5a', opacity: .22 })],
      why: vi ? 'Mũi tên nào khác vector 0 cũng có một bội dài hơn 2.' : 'Each arrow that is not zero has a multiple longer than 2.' },
    { name: vi ? 'Đường thẳng lệch gốc' : 'The line beside the zero', rule: 'x + y = 1', ok: (x, y) => x + y === 1, first: [[2, -1], [-1, 2]],
      draw: () => [line([-5.8, 6.8], [7.8, -6.8])],
      why: vi ? 'Thiếu vector 0, và ở mọi tổng thì x + y = 2.' : 'The zero is missing, and each sum has x + y = 2.' },
    { name: vi ? 'Các điểm nguyên' : 'The whole-number points', rule: vi ? 'x và y là số nguyên' : 'x and y are whole numbers', ok: (x, y) => Number.isInteger(x) && Number.isInteger(y), first: [[3, 1], [-1, 2]],
      draw: () => [],
      why: vi ? 'Tổng nào cũng tốt, bội nguyên nào cũng tốt. Chỉ một nửa là làm lộ chuyện.' : 'All sums are good, and so is each whole multiple. Only the half gives it away.' },
    { name: vi ? 'Hai núm buộc nhau' : 'The knobs on a stick', rule: 'x = y', ok: (x, y) => x === y, good: true, first: [[2, 2], [-3, -3]],
      draw: () => [line([-6.8, -6.8], [6.8, 6.8])],
      why: vi ? '(r; r) + (s; s) = (r + s; r + s) và a(r; r) = (ar; ar). Lập luận bằng chữ, nên đúng với mọi thành viên.' : '(r, r) + (s, s) = (r + s, r + s) and a(r, r) = (ar, ar). This is an argument with letters, so it holds for all members.' },
    { name: vi ? 'Ông vua một mình' : 'The king alone', rule: 'x = 0, y = 0', ok: (x, y) => x === 0 && y === 0, good: true, first: [[0, 0], [0, 0]],
      draw: () => [],
      why: vi ? '0 + 0 = 0 và a · 0 = 0. Đây là không gian con nhỏ nhất.' : '0 + 0 = 0 and a · 0 = 0. This is the smallest subspace.' }];
  const done = new Set();
  let k = 0, seen = false, u = [0, 0], v = [0, 0], out = null, hand = 0;
  const members = () => { const m = []; for (let y = 3; y >= -3; y--) for (let x = -4; x <= 4; x++) if (list[k].ok(x, y)) m.push([x, y]); return m; };
  const show = p => `(${p.map(x => num(x, Number.isInteger(x) ? 0 : 1)).join(vi ? '; ' : ', ')})`;
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Mặt phẳng với hồ sơ màu xanh, hai mũi tên u và v, và kết quả' : 'The plane with the applicant in green, the arrows u and v, and the result' });
  const have = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const tabs = list.map((c, i) => button(c.name, () => { k = i; reset(); }));
  svg.addEventListener('click', e => {
    const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) * W / r.width - X) / U, y = (Y - (e.clientY - r.top) * H / r.height) / U;
    const m = members().sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
    if (hand) v = m; else u = m;
    hand = 1 - hand; out = null; say.textContent = ''; draw();
  });
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }),
      el('line', { x1: 0, x2: W, y1: Y, y2: Y, stroke: '#b8ad94', 'stroke-width': 1.5 }), el('line', { x1: X, x2: X, y1: 0, y2: H, stroke: '#b8ad94', 'stroke-width': 1.5 }),
      ...list[k].draw()];
    for (let x = -9; x <= 9; x++) for (let y = -6; y <= 6; y++) { const mine = list[k].ok(x, y); kids.push(el('circle', { cx: px(x), cy: py(y), r: mine ? 4 : 1.6, fill: mine ? '#4d7c5a' : '#cfc7b4' })); }
    for (const [p, c, s, dx] of [[u, '#1d4ed8', 'u', 8], [v, '#6b4aa0', 'v', -16]]) {
      if (p[0] || p[1]) kids.push(arrow(X, Y, px(p[0]), py(p[1]), c, 3.5));
      kids.push(el('text', { x: px(p[0]) + dx, y: py(p[1]) - 8, 'font-size': 17, 'font-weight': 700, fill: c }, s));
    }
    if (out) {
      const x = px(out[0]), y = py(out[1]), inside = list[k].ok(...out);
      if (out[0] || out[1]) kids.push(arrow(X, Y, x, y, inside ? '#3b3a36' : '#c2410c', 2.5));
      kids.push(inside ? el('circle', { cx: x, cy: y, r: 9, fill: 'none', stroke: '#3b3a36', 'stroke-width': 3 }) : el('path', { d: `M${x - 8} ${y - 8} l16 16 m0 -16 l-16 16`, stroke: '#c2410c', 'stroke-width': 4.5, 'stroke-linecap': 'round' }));
    }
    svg.replaceChildren(...kids);
    have.textContent = `${list[k].name}: ${list[k].rule}. u = ${show(u)}, v = ${show(v)}.`;
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === k); b.textContent = (done.has(i) ? '✓ ' : '') + list[i].name; });
  }
  function move(second) {
    const m = members(), now = second ? v : u, i = m.findIndex(p => p[0] === now[0] && p[1] === now[1]), next = m[(i + 1) % m.length];
    if (second) v = next; else u = next;
    out = null; say.textContent = ''; draw();
  }
  function test(head, p) {
    out = p.map(x => x || 0);
    const inside = list[k].ok(...out);
    if (!inside) seen = true;
    draw();
    say.textContent = `${head} = ${show(out)}. ` + (inside ? (vi ? 'Kết quả vẫn ở trong.' : 'This is at home.') : (vi ? 'Kết quả rơi ra ngoài!' : 'This is not at home!'));
  }
  function judge(yes) {
    const c = list[k];
    if (yes && !c.good) say.textContent = seen ? (vi ? 'Nhưng bạn vừa thấy một kết quả rơi ra ngoài.' : 'But you have seen a result that is not at home.')
      : (vi ? 'Khoan đã. Hãy thử thêm: lấy hai thành viên ở hai chỗ khác nhau, và thử đủ các bội.' : 'Wait. Try more: take two members from different places, and try all the multiples.');
    else if (!yes && !seen) say.textContent = c.good && out ? (vi ? 'Bạn chưa có bằng chứng nào. Có khi chẳng có bằng chứng nào cả.' : 'You have no evidence yet. Perhaps there is none.')
      : (vi ? 'Muốn trả lại hồ sơ, bạn phải tìm ra một kết quả rơi ra ngoài đã.' : 'To refuse it, you must first find a result that is not at home.');
    else {
      done.add(k); draw();
      say.textContent = (yes ? (vi ? 'Đúng, nhận hồ sơ. ' : 'Right, it is admitted. ') : (vi ? 'Đúng, trả lại hồ sơ. ' : 'Right, it is refused. ')) + c.why + ' '
        + (done.size === list.length ? (vi ? 'Bạn đã xét xong cả bảy hồ sơ.' : 'You have judged all seven.') : (vi ? `Đã xong ${done.size} trên ${list.length}.` : `Done: ${done.size} of ${list.length}.`));
    }
  }
  function reset() {
    seen = false; out = null; hand = 0; [u, v] = list[k].first;
    draw(); say.textContent = vi ? 'Chạm vào một điểm xanh để chọn u, rồi v, hoặc dùng các nút.' : 'Tap a green point to choose u, then v, or use the buttons.';
  }
  const times = (c, a) => a.map(x => c * x);
  box.append(el('div', { class: 'row' }, ...tabs), svg, have, say,
    el('div', { class: 'row' }, button(vi ? 'Đổi u' : 'Next u', () => move(false)), button(vi ? 'Đổi v' : 'Next v', () => move(true)), button('u + v', () => test('u + v', u.map((x, i) => x + v[i]))),
      button('−1 · u', () => test('−1 · u', times(-1, u))), button('½ · u', () => test('½ · u', times(.5, u))), button('2 · u', () => test('2 · u', times(2, u))), button('0 · u', () => test('0 · u', times(0, u)))),
    el('div', { class: 'row' }, button(vi ? 'Nhận: đây là không gian con' : 'Admit: it is a subspace', () => judge(true)), button(vi ? 'Trả lại' : 'Refuse', () => judge(false))));
  reset();
});
