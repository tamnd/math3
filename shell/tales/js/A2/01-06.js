Tales.start('plain-plates', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // A plate is a list of six numbers: the upper row, then the lower one. The first five plates are Forsolk's, the other six are plain.
  const FIVE = [[1, 1, 1, 0, 0, 0], [0, 0, 0, 1, 1, 1], [1, 0, 0, 1, 0, 0], [0, 1, 0, 0, 1, 0], [0, 0, 1, 0, 0, 1]];
  const SIX = [0, 1, 2, 3, 4, 5].map(k => [0, 1, 2, 3, 4, 5].map(i => +(i === k)));
  const JOBS = [
    { set: FIVE, goal: [1, 2, 1, 0, 1, 0], ask: vi ? 'Làm tấm người ta đặt từ năm tấm của Forsolk.' : 'Make the plate that is ordered from Forsolk\'s five.', yes: vi ? 'Xong. Hàng trên và cột giữa.' : 'Done. The upper row and the middle column.' },
    { set: FIVE, goal: [1, 0, 0, 0, 0, 0], ask: vi ? 'Vẫn năm tấm ấy. Bây giờ chỉ cần một số một ở góc.' : 'The same five. Now only a single one in the corner.', never: vi ? 'Đúng. Lấy hai cột đầu cộng chéo: từ các hàng đầy và cột đầy thì hai tổng luôn bằng nhau, còn ở đây một bên là 1, bên kia là 0.' : 'That is right. Add the first two columns crosswise. With full rows and full columns both sums are always the same, and here one is 1 and the other one is 0.' },
    { set: FIVE, goal: [0, 0, 0, 0, 0, 0], all: true, ask: vi ? 'Dùng cả năm tấm, không tấm nào 0 lần, sao cho tấm trong khung toàn số không.' : 'Use all five, none of them 0 times, so that the plate in the frame is blank.', yes: vi ? 'Trơn bóng. Vậy trong năm tấm có một tấm thừa: bốn tấm kia làm ra được nó.' : 'Quite blank. So one of the five is a double: the other four can make it.' },
    { set: SIX, goal: [1, 2, 0, 0, -1, 3], ask: vi ? 'Bây giờ có sáu tấm đơn. Chạm thẳng vào các ô để làm tấm đã rơi trúng chân Oliver.' : 'Now you have the six plain plates. Touch the places themselves, and make the plate that fell on Oliver\'s foot.', yes: vi ? 'Xong. Bạn chỉ việc đọc nó ra, và không có cách nào khác.' : 'Done. You only had to read it out, and there is no other way.' },
    { set: SIX, goal: [0, 0, 0, 0, 0, 0], all: true, ask: vi ? 'Dùng cả sáu tấm đơn, không tấm nào 0 lần, sao cho tấm trong khung toàn số không.' : 'Use all six plain plates, none of them 0 times, so that the plate in the frame is blank.', never: vi ? 'Đúng. Mỗi ô chỉ có một tấm lo được. Dùng tấm ấy thì ô ấy khác không. Không tấm nào thừa.' : 'That is right. Only one plate can do anything about each place. If you use it, the place is not nought. None of the six is a double.' }];
  let t = 0, n = [], sign = 1, done = false;
  const svg = el('svg', { viewBox: '0 0 418 366', role: 'group', 'aria-label': vi ? 'Tấm đồng được đặt, tấm trong khung và các tấm ở hàng đầu' : 'The plate that is ordered, the plate in the frame, and the front plates' });
  const title = el('p', { style: 'font-weight:600', 'aria-live': 'polite' }), task = el('p', { 'aria-live': 'polite' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const num = v => v < 0 ? `−${-v}` : `${v}`;
  const now = () => [0, 1, 2, 3, 4, 5].map(i => JOBS[t].set.reduce((s, p, k) => s + n[k] * p[i], 0));
  const NAMES = vi ? ['hàng trên', 'hàng dưới', 'cột thứ nhất', 'cột thứ hai', 'cột thứ ba'] : ['upper row', 'lower row', 'first column', 'second column', 'third column'];
  const PLACE = vi ? ['trên, một', 'trên, hai', 'trên, ba', 'dưới, một', 'dưới, hai', 'dưới, ba'] : ['above, first', 'above, second', 'above, third', 'below, first', 'below, second', 'below, third'];
  const press = (label, k, ...kids) => { const f = () => touch(k); return el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-label': label, onclick: f, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } }, ...kids); };
  const txt = (x, y, s, size, fill = '#24262e') => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill }, s);
  function head(k, x, y) {
    const icon = FIVE[k].map((a, i) => el('rect', { x: x + 7 + 14 * (i % 3), y: y + 14 + 14 * (i > 2), width: 12, height: 12, fill: a ? '#fffdf6' : '#8a6a2a' }));
    return press(`${NAMES[k]}, ${num(n[k])}`, k, el('rect', { x, y, width: 88, height: 54, rx: 7, fill: '#c79a2b', stroke: n[k] ? '#e8762c' : '#17181d', 'stroke-width': n[k] ? 5 : 2 }), ...icon, txt(x + 68, y + 35, num(n[k]), 24));
  }
  function draw() {
    const j = JOBS[t], m = now(), five = j.set === FIVE;
    svg.replaceChildren(el('rect', { width: 418, height: 366, fill: '#24262e' }));
    svg.append(txt(54, 50, vi ? 'Đặt hàng' : 'Ordered', 20, '#f6dd9a'), txt(54, 144, vi ? 'Trong' : 'In the', 20, '#f6dd9a'), txt(54, 168, vi ? 'khung' : 'frame', 20, '#f6dd9a'));
    svg.append(el('rect', { x: 112, y: 10, width: 294, height: 78, rx: 7, fill: '#8a94a0' }), el('rect', { x: 112, y: 110, width: 294, height: 142, rx: 7, fill: '#d9b45a' }));
    for (let i = 0; i < 6; i++) {
      const x = 163 + 96 * (i % 3), y = 148 + 66 * (i > 2), ok = m[i] === j.goal[i];
      svg.append(txt(x, 40 + 36 * (i > 2), num(j.goal[i]), 26));
      const cell = [el('rect', { x: x - 43, y: y - 29, width: 86, height: 58, rx: 5, fill: ok ? '#fffdf6' : '#f3c98b', stroke: five ? 'none' : '#17181d', 'stroke-width': 2 }), txt(x, y + 11, num(m[i]), 32)];
      if (five) svg.append(...cell); else svg.append(press(`${PLACE[i]}, ${num(n[i])}`, i, ...cell));
    }
    if (five) svg.append(head(0, 12, 182), head(1, 12, 246), head(2, 119, 268), head(3, 215, 268), head(4, 311, 268));
    svg.append(txt(209, 354, sign > 0 ? (vi ? 'Mỗi lần chạm là cộng một lần.' : 'Each touch adds the plate once.') : (vi ? 'Mỗi lần chạm là bớt một lần.' : 'Each touch takes it away once.'), 20, sign > 0 ? '#f6dd9a' : '#f3a08b'));
    const over = done && t === JOBS.length - 1;
    title.textContent = over ? (vi ? 'Xong cả năm việc. Forsolk viết số sáu.' : 'All five jobs are done. Forsolk writes a six.') : `${vi ? 'Việc' : 'Job'} ${t + 1} ${vi ? 'trong' : 'of'} ${JOBS.length}`;
    task.textContent = j.ask;
    turn.textContent = sign > 0 ? (vi ? 'Chuyển sang bớt' : 'Take away instead') : (vi ? 'Chuyển sang cộng' : 'Add instead');
    turn.style.display = empty.style.display = never.style.display = done ? 'none' : ''; next.style.display = done && !over ? '' : 'none';
  }
  function touch(k) {
    if (done) return;
    if (Math.abs(n[k] + sign) > 9) { say.textContent = vi ? 'Chín lần là quá đủ rồi.' : 'Nine times is quite enough.'; return; }
    n[k] += sign;
    const j = JOBS[t], m = now(), same = m.every((a, i) => a === j.goal[i]), used = !j.all || n.every(Boolean);
    done = same && used; draw();
    if (done) say.textContent = j.yes;
    else if (same) say.textContent = vi ? `Trơn thật, nhưng còn ${n.filter(a => !a).length} tấm đang dùng 0 lần.` : `It is blank, but ${n.filter(a => !a).length} of the plates are used 0 times.`;
    else { const w = m.filter((a, i) => a !== j.goal[i]).length; say.textContent = vi ? `Còn ${w} chỗ chưa đúng.` : w === 1 ? 'One place is still wrong.' : `${w} places are still wrong.`; }
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const turn = button('', () => { sign = -sign; draw(); });
  const empty = button(vi ? 'Lấy hết ra' : 'Empty the frame', () => start());
  const never = button(vi ? 'Không làm được' : 'It cannot be done', () => {
    const j = JOBS[t];
    if (!j.never) { say.textContent = vi ? 'Làm được đấy. Thử tiếp đi.' : 'It can be done. Go on trying.'; return; }
    done = true; draw(); say.textContent = j.never;
  });
  const next = button(vi ? 'Việc tiếp theo' : 'Next job', () => { t++; start(); });
  const start = () => { n = JOBS[t].set.map(() => 0); sign = 1; done = false; draw(); say.textContent = JOBS[t].set === FIVE ? (vi ? 'Chạm vào một tấm của Forsolk. Con số bên cạnh cho biết đã dùng nó mấy lần.' : 'Touch one of Forsolk\'s plates. The number beside it says how often it is used.') : (vi ? 'Chạm vào một ô để dùng tấm đơn của ô ấy.' : 'Touch a place to use the plain plate that belongs to it.'); };
  box.append(title, task, svg, say, el('div', { class: 'row' }, turn, empty, never, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { t = 0; start(); })));
  start();
});
