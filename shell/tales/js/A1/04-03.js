Tales.start('clubs', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', W = 420, H = 260, U = 13, X = 210, Y = 130;
  const clubs = [
    { name: vi ? 'Hội Soi Gương' : 'Mirror club', rule: 'x = y', ok: (x, y) => x === y, good: true, why: vi ? 'Hai bên cùng cộng như nhau thì vẫn giống nhau.' : 'If the same is added on both sides, they stay the same.' },
    { name: vi ? 'Sắc lệnh thứ nhất' : 'First decree', rule: 'x = 2', ok: x => x === 2, why: vi ? 'Bức tranh tối không ở trong đó, và 2 + 2 không phải là 2.' : 'The dark picture is not in it, and 2 + 2 is not 2.' },
    { name: vi ? 'Hội Vui Vẻ' : 'Good Cheer', rule: vi ? 'x và y không dưới 0' : 'x and y not below 0', ok: (x, y) => x >= 0 && y >= 0, why: vi ? 'Lấy một bức tranh ra là nhân nó với −1, và thế là xuống dưới số không.' : 'To take a picture away is to multiply it by −1, and that leads below nought.' },
    { name: vi ? 'Hội ném ky' : 'Skittles club', rule: vi ? 'x = 0 hoặc y = 0' : 'x = 0 or y = 0', ok: (x, y) => x === 0 || y === 0, why: vi ? 'Một thành viên của đường này cộng một thành viên của đường kia thì rơi ra ngoài.' : 'One member from each line, and the sum is outside.' },
    { name: vi ? 'Sắc lệnh thứ hai' : 'Second decree', rule: 'x − 2y = 0', ok: (x, y) => x === 2 * y, good: true, why: vi ? 'Quy tắc cộng các bội của các con số, và bên phải là số không.' : 'The rule adds up multiples of the numbers, and on the right there is nought.' },
    { name: vi ? 'Bác Henry' : 'Henry', rule: 'x = 0, y = 0', ok: (x, y) => x === 0 && y === 0, good: true, why: vi ? 'Tối cộng tối là tối. Đây là vương quốc nhỏ nhất.' : 'Dark plus dark is dark. This is the smallest kingdom.' }];
  let k = 0, seen = false, u = [0, 0], v = [0, 0], out = null, hand = 0;
  const members = () => { const m = []; for (let y = 4; y >= -4; y--) for (let x = -4; x <= 4; x++) if (clubs[k].ok(x, y)) m.push([x, y]); return m; };
  const show = p => `(${p.map(x => num(x, 1)).join(vi ? '; ' : ', ')})`;
  const button = (t, f) => el('button', { type: 'button', onclick: f }, t);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Bản đồ có các điểm xanh của hội, hai mũi tên u và v, và kết quả' : 'A map with the green points of the club, the two arrows u and v, and the result' });
  const have = el('p', { class: 'say' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const tabs = clubs.map((c, i) => button(c.name, () => { k = i; reset(); }));
  svg.addEventListener('click', e => {
    const r = svg.getBoundingClientRect(), x = ((e.clientX - r.left) * W / r.width - X) / U / 2, y = (Y - (e.clientY - r.top) * H / r.height) / U / 2;
    const m = members().sort((a, b) => Math.hypot(a[0] - x, a[1] - y) - Math.hypot(b[0] - x, b[1] - y))[0];
    if (hand) v = m; else u = m; hand = 1 - hand; out = null; draw(); say.textContent = '';
  });
  function draw() {
    const at = p => [X + 2 * U * p[0], Y - 2 * U * p[1]], kids = [el('rect', { width: W, height: H, fill: '#fffdf7' })];
    kids.push(el('line', { x1: 0, x2: W, y1: Y, y2: Y, stroke: '#b8ad94', 'stroke-width': 1.5 }), el('line', { x1: X, x2: X, y1: 0, y2: H, stroke: '#b8ad94', 'stroke-width': 1.5 }));
    for (let x = -4; x <= 4; x++) for (let y = -4; y <= 4; y++) { const [cx, cy] = at([x, y]), mine = clubs[k].ok(x, y); kids.push(el('circle', { cx, cy, r: mine ? 6.5 : 2.2, fill: mine ? '#4d7c5a' : '#cfc7b4' })); }
    for (const [p, c, s] of [[u, '#1d4ed8', 'u'], [v, '#6b4aa0', 'v']]) { const [x, y] = at(p); if (p[0] || p[1]) kids.push(arrow(X, Y, x, y, c, 4)); kids.push(el('text', { x: x + 10, y: y - 8, 'font-size': 18, 'font-weight': 700, fill: c }, s)); }
    if (out) { const f = Math.max(1, Math.abs(out[0]) / 7.6, Math.abs(out[1]) / 4.7), [x, y] = at(out.map(a => a / f)), inside = clubs[k].ok(...out); if (out[0] || out[1]) kids.push(arrow(X, Y, x, y, inside ? '#3b3a36' : '#c2410c', 3)); kids.push(inside ? el('circle', { cx: x, cy: y, r: 10, fill: 'none', stroke: '#3b3a36', 'stroke-width': 3 }) : el('path', { d: `M${x - 8} ${y - 8} l16 16 m0 -16 l-16 16`, stroke: '#c2410c', 'stroke-width': 5, 'stroke-linecap': 'round' })); }
    svg.replaceChildren(...kids); have.textContent = `${clubs[k].rule}.  u = ${show(u)},  v = ${show(v)}`;
  }
  const move = which => { const m = members(), now = which ? v : u, i = m.findIndex(p => p[0] === now[0] && p[1] === now[1]), next = m[(i + (which ? 3 : 1)) % m.length]; if (which) v = next; else u = next; out = null; draw(); say.textContent = ''; };
  function test(head, p) { out = p; const inside = clubs[k].ok(...p); if (!inside) seen = true; draw(); say.textContent = `${head} = ${show(p)}. ` + (inside ? (vi ? 'Vẫn ở trong hội.' : 'Still in the club.') : (vi ? 'Nó rơi ra khỏi hội!' : 'It has fallen out of the club!')); }
  function judge(yes) {
    const c = clubs[k];
    if (yes && c.good) say.textContent = (vi ? 'Đúng, được đóng dấu. ' : 'Right, it gets the stamp. ') + c.why;
    else if (yes) say.textContent = seen ? (vi ? 'Nhưng bạn vừa thấy một bức rơi ra ngoài.' : 'But you have seen one fall out.') : (vi ? 'Khoan đã. Hãy hỏi đủ ba câu: bức tranh tối, tổng, và bội.' : 'Wait. Ask all three questions: the dark one, a sum, and a multiple.');
    else if (seen) say.textContent = (vi ? 'Đúng, không phải là vương quốc. ' : 'Right, it is not a kingdom. ') + c.why;
    else say.textContent = vi ? 'Hãy cho cô Clara xem một bức rơi ra ngoài đã.' : 'First show Clara one that falls out.';
  }
  function reset() { const m = members(); seen = false; out = null; hand = 0; u = m[Math.floor(m.length / 3)]; v = m[m.length - 1]; tabs.forEach((b, i) => b.setAttribute('aria-pressed', i === k)); draw(); say.textContent = vi ? 'Chạm vào một điểm xanh, hoặc dùng các nút.' : 'Tap a green point, or use the buttons.'; }
  const plus = (a, b) => a.map((x, i) => x + b[i]), times = (c, a) => a.map(x => c * x || 0);
  box.append(el('div', { class: 'row' }, ...tabs), svg, have, say,
    el('div', { class: 'row' }, button(vi ? 'Dời u' : 'Move u', () => move(0)), button(vi ? 'Dời v' : 'Move v', () => move(1)), button('u + v', () => test('u + v', plus(u, v))), button('−1 · u', () => test('−1 · u', times(-1, u))), button('2 · u', () => test('2 · u', times(2, u))), button('0 · u', () => test('0 · u', [0, 0]))),
    el('div', { class: 'row' }, button(vi ? 'Là một vương quốc' : 'It is a kingdom', () => judge(true)), button(vi ? 'Không phải' : 'It is not', () => judge(false))));
  reset();
});
