Tales.start('book-binder', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // Each rod is a row of whole numbers over 1, √2, √3, √5.
  const ROD = { '1': [1, 0, 0, 0], '√2': [0, 1, 0, 0], '√3': [0, 0, 1, 0], '√5': [0, 0, 0, 1], '1 + √2': [1, 1, 0, 0] };
  const JOBS = [
    { b: [['1'], ['1', '√2'], ['1', '√2', '√3']], yes: vi ? 'Đóng xong. Quyển nào cũng nằm trong quyển sau, nên quyển dày chính là quyển cuối.' : 'Bound. Each book lies in the next one, so the thick book is simply the last one.' },
    { b: [['1', '√2'], ['1 + √2', '√3']], no: vi ? 'Đúng. Nối 1 với √2 là ra 1 + √2. Hai quyển này không quyển nào nằm trong quyển kia.' : 'Yes. 1 and √2 end to end make 1 + √2. Of these two books, neither lies in the other.' },
    { b: [['1', '√2'], ['√3', '√5']], yes: vi ? 'Đóng xong, không có đồ thừa. Chúng không nằm trong nhau mà vẫn được. Lần này là nhờ may.' : 'Bound, and there is no double. They do not lie in each other, and it is all right in spite of that. This time it was luck.' },
    { b: [['1', '√5'], ['√2', '√5'], ['1 + √2', '√5']], no: vi ? 'Đúng. Lấy hai quyển bất kỳ thì đóng chung được, nhưng cả ba thì không.' : 'Yes. Any two of these books could be bound together, but not all three.' },
    { b: [['1'], ['1', '√2'], ['1', '√2', '√3']], on: true, yes: vi ? 'Đóng xong. Đồ thừa chỉ cần một nhúm thanh. Cả nhúm đã nằm trong cùng một quyển, mà quyển ấy không có đồ thừa.' : 'Bound. A double needs only a handful of rods. They all lie in one of the books already, and that book has no double.' }];
  const W = 126, IRON = '#8a94a0', RED = '#c2410c';
  let t = 0, hot = new Set(), done = false;
  const svg = el('svg', { viewBox: '0 0 418 300', role: 'group', 'aria-label': vi ? 'Những quyển sách ghi các thanh' : 'The books with their rods' });
  const title = el('p', { style: 'font-weight:600', 'aria-live': 'polite' }), task = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const all = j => [...new Set(j.b.flat())];
  function rank(names) {
    const m = names.map(n => [...ROD[n]]); let r = 0;
    for (let c = 0; c < 4; c++) {
      const k = m.findIndex((v, i) => i >= r && v[c]);
      if (k < 0) continue;
      [m[r], m[k]] = [m[k], m[r]];
      for (let i = r + 1; i < m.length; i++) { const q = m[i][c] / m[r][c]; m[i] = m[i].map((x, s) => x - q * m[r][s]); }
      r++;
    }
    return r;
  }
  const free = names => rank(names) === names.length;
  const length = n => ROD[n].reduce((s, c, i) => s + c * Math.sqrt([1, 2, 3, 5][i]), 0);
  function rod(n, x, y, b) {
    const on = hot.has(n), f = () => { if (done) return; if (on) hot.delete(n); else hot.add(n); say.textContent = ''; draw(); };
    return el('g', { role: 'button', tabindex: 0, 'aria-pressed': on, style: 'cursor:pointer', 'aria-label': `${n}, ${vi ? 'quyển' : 'book'} ${b + 1}`, onclick: f, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } },
      el('rect', { x: x + 14, y, width: W - 22, height: 56, rx: 6, fill: on ? '#fbd9c6' : '#efe6d2' }),
      el('text', { x: x + 22, y: y + 27, 'font-size': 23, 'font-weight': on ? 700 : 400, fill: on ? RED : '#24262e' }, n),
      el('rect', { x: x + 22, y: y + 36, width: 36 * length(n), height: 11, rx: 3, fill: on ? RED : IRON, stroke: '#17181d', 'stroke-width': 1.2 }));
  }
  function draw() {
    const j = JOBS[t], bound = done && j.yes, books = bound ? [all(j)] : j.b, over = done && t === JOBS.length - 1;
    const step = j.on ? 128 : 138, wide = books.length * step - (step - W), left = bound ? 146 : j.on ? 4 : (418 - wide) / 2;
    svg.replaceChildren(el('rect', { width: 418, height: 300, fill: '#24262e' }));
    books.forEach((names, i) => {
      const x = left + i * step, h = Math.max(names.length * 64 + 18, 82);
      svg.append(el('rect', { x, y: 14, width: W, height: h, rx: 6, fill: bound ? '#7a3b2e' : '#6b7280', stroke: '#17181d', 'stroke-width': 2 }), el('rect', { x: x + 9, y: 20, width: W - 15, height: h - 12, fill: '#fffdf6' }));
      names.forEach((n, k) => svg.append(rod(n, x, 27 + 64 * k, i)));
      if (bound && j.on) for (let k = 0; k < 3; k++) svg.append(el('circle', { cx: x + 48 + 17 * k, cy: 246, r: 5, fill: '#f6dd9a' }));
    });
    if (j.on && !bound) for (let k = 0; k < 3; k++) svg.append(el('circle', { cx: 390 + 10 * k, cy: 118, r: 3.6, fill: '#f6dd9a' }));
    title.textContent = over ? (vi ? 'Xong cả năm việc. Người đóng sách đi rửa hồ dán trên tay.' : 'All five jobs are done. The bookbinder goes and washes off the glue.') : `${vi ? 'Việc' : 'Job'} ${t + 1} ${vi ? 'trong' : 'of'} ${JOBS.length}`;
    task.textContent = j.on ? (vi ? 'Cứ thế, mãi mãi: quyển sau chép lại quyển trước và thêm một thanh không làm được từ các thanh đã có. Đóng chung tất cả được không?' : 'And so on for ever: each book copies the last one and adds a rod that cannot be made from those before. Can one bind them all into one?') : (vi ? 'Không quyển nào có đồ thừa. Đóng chung thành một quyển được không?' : 'No book has a double. Can one bind them into one book?');
    bind.style.display = claim.style.display = done ? 'none' : ''; next.style.display = done && !over ? '' : 'none';
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const bind = button(vi ? 'Đem đóng' : 'Bind them', () => {
    const j = JOBS[t];
    if (j.no) { say.textContent = vi ? 'Khoan đã. Trong quyển dày sẽ có một thanh làm được từ các thanh khác. Bạn tìm xem là những thanh nào.' : 'Wait. In the thick book there would be a rod that can be made from others. Look for these rods.'; return; }
    hot.clear(); done = true; draw(); say.textContent = j.yes;
  });
  const claim = button(vi ? 'Mấy thanh này sinh đồ thừa' : 'These rods give a double', () => {
    const j = JOBS[t], names = [...hot];
    if (names.length < 2) { say.textContent = vi ? 'Trước hết hãy chạm vào những thanh tố cáo nó.' : 'First touch the rods that give it away.'; return; }
    if (free(names)) { say.textContent = `${names.join(', ')}: ${vi ? 'trong mấy thanh này, không thanh nào làm được từ các thanh còn lại.' : 'none of these can be made from the others.'}`; return; }
    if (names.some(n => !free(names.filter(m => m !== n)))) { say.textContent = vi ? 'Trong đó có đồ thừa thật, nhưng cũng có thanh chẳng liên quan. Bỏ thanh ấy ra.' : 'There is a double among them, but one of these rods has nothing to do with it. Take it out.'; return; }
    done = true; draw(); say.textContent = j.no;
  });
  const next = button(vi ? 'Việc tiếp theo' : 'Next job', () => { t++; start(); });
  const start = () => { hot = new Set(); done = false; draw(); say.textContent = vi ? 'Chạm vào một thanh để đánh dấu nó.' : 'Touch a rod to mark it.'; };
  box.append(title, task, svg, say, el('div', { class: 'row' }, bind, claim, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { t = 0; start(); })));
  start();
});
