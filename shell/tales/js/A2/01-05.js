Tales.start('three-stamps', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // A panel is a number from 1 to 7, and its three binary digits are the switches. Pressing one on another is the exclusive or.
  const AT = { 4: [209, 40], 6: [128, 158], 5: [290, 158], 7: [209, 206], 2: [56, 292], 3: [209, 292], 1: [362, 292] };
  const LINES = [[4, 6, 2], [2, 3, 1], [1, 5, 4], [4, 7, 3], [2, 7, 5], [1, 7, 6], [6, 3, 5]];
  const word = k => k.toString(2).padStart(3, '0');
  const JOBS = [
    { n: 3, ask: vi ? 'Chọn ba bảng để làm ra được cả tám kiểu.' : 'Choose three panels with which you can make all eight settings.', good: s => made(s).size === 8, yes: vi ? 'Được cả tám kiểu. Có 28 bộ ba như thế.' : 'All eight settings. There are 28 threes like this.', no: vi ? 'Chỉ được bốn kiểu. Ba bảng này nằm trên một đường: hai cái làm ra cái thứ ba.' : 'Only four settings. These three lie on one line: two of them make the third one.' },
    { n: 3, ask: vi ? 'Bây giờ chọn một bộ ba hỏng.' : 'Now choose a bad three.', good: s => bad(s), yes: vi ? 'Hỏng thật. Thêm bảng 000 vào thì đây là một mặt phẳng qua số không, có bốn điểm.' : 'A bad one indeed. With 000 it is a plane through nought, and it has four points.', no: vi ? 'Bộ này tốt, nó làm ra cả tám kiểu. Lần này thế lại là sai.' : 'This one is good and makes all eight. For once that is wrong.' },
    { n: 2, ask: vi ? 'Chỉ chọn hai bảng, và làm ra cả tám kiểu.' : 'Choose only two panels, and make all eight settings.', good: () => false, no: vi ? 'Mới được bốn kiểu.' : 'That makes four settings.', never: vi ? 'Đúng. Hai bảng chỉ cho 2 · 2 = 4 đơn hàng, mà có tám kiểu.' : 'That is right. Two panels give only 2 · 2 = 4 orders, and there are eight settings.' },
    { n: 4, ask: vi ? 'Chọn bốn bảng, trong đó không có bộ ba hỏng nào.' : 'Choose four panels with no bad three among them.', good: s => !bad(s), yes: vi ? 'Được. Ba bảng còn lại nằm trên cùng một đường. Lần nào cũng thế.' : 'Done. The three that are left lie on one line. It is always so.', no: vi ? 'Trong đó có một bộ ba hỏng, đường màu đỏ.' : 'There is a bad three among them, on the red line.' },
    { n: 5, ask: vi ? 'Chọn năm bảng, trong đó không có bộ ba hỏng nào.' : 'Choose five panels with no bad three among them.', good: () => false, no: vi ? 'Trong đó có một bộ ba hỏng, đường màu đỏ.' : 'There is a bad three among them, on the red line.', never: vi ? 'Đúng. Qua mỗi bảng chỉ có ba đường. Bốn bảng kia nằm trên ba đường ấy, nên có hai bảng chung một đường.' : 'That is right. Only three lines go through a panel. The other four lie on these three lines, so two of them share one.' }];
  let t = 0, front = [], done = false, shown = false;
  const svg = el('svg', { viewBox: '0 0 418 416', role: 'group', 'aria-label': vi ? 'Bảy cái bảng và tám kiểu bật tắt' : 'Seven panels and eight settings' });
  const title = el('p', { style: 'font-weight:600', 'aria-live': 'polite' }), task = el('p', { 'aria-live': 'polite' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const made = s => { let out = [0]; for (const p of s) out = out.concat(out.map(x => x ^ p)); return new Set(out); };
  const badLines = s => LINES.filter(l => l.every(p => s.includes(p))), bad = s => badLines(s).length > 0;
  function panel(k) {
    const [x, y] = AT[k], on = front.includes(k), f = () => touch(k);
    return el('g', { role: 'button', tabindex: 0, 'aria-pressed': on, style: 'cursor:pointer', 'aria-label': `${vi ? 'bảng' : 'panel'} ${word(k)}`, onclick: f, onkeydown: e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); f(); } } },
      el('rect', { x: x - 46, y: y - 23, width: 92, height: 46, rx: 7, fill: on ? '#fffdf6' : '#8a94a0', stroke: on ? '#e8762c' : '#17181d', 'stroke-width': on ? 6 : 2 }),
      ...[...word(k)].map((c, i) => el('circle', { cx: x - 27 + 27 * i, cy: y, r: 11, fill: c === '1' ? '#f2b632' : '#3d4049', stroke: '#17181d', 'stroke-width': 1.5 })));
  }
  function draw() {
    const m = made(front), red = shown ? badLines(front) : [];
    svg.replaceChildren(el('rect', { width: 418, height: 416, fill: '#24262e' }));
    for (const l of LINES) {
      const a = { fill: 'none', stroke: red.includes(l) ? '#ef4444' : '#8b8371', 'stroke-width': red.includes(l) ? 8 : 3 };
      if (l === LINES[6]) svg.append(el('circle', { cx: 209, cy: 206, r: 87, ...a }));
      else svg.append(el('line', { x1: AT[l[0]][0], y1: AT[l[0]][1], x2: AT[l[2]][0], y2: AT[l[2]][1], ...a }));
    }
    for (const k of [4, 6, 5, 7, 2, 3, 1]) svg.append(panel(k));
    for (let k = 0; k < 8; k++) svg.append(el('rect', { x: 7 + 51 * k, y: 350, width: 47, height: 50, rx: 6, fill: m.has(k) ? '#f6dd9a' : '#3d4049' }), el('text', { x: 30.5 + 51 * k, y: 382, 'text-anchor': 'middle', 'font-size': 22, fill: m.has(k) ? '#24262e' : '#a8a59c' }, word(k)));
    const over = done && t === JOBS.length - 1;
    title.textContent = over ? (vi ? 'Xong cả năm việc. Forsolk viết số ba.' : 'All five jobs are done. Forsolk writes a three.') : `${vi ? 'Việc' : 'Job'} ${t + 1} ${vi ? 'trong' : 'of'} ${JOBS.length}`;
    task.textContent = JOBS[t].ask;
    ready.style.display = never.style.display = done ? 'none' : ''; next.style.display = done && !over ? '' : 'none';
  }
  function touch(k) {
    if (done) return;
    shown = false;
    if (front.includes(k)) front = front.filter(x => x !== k);
    else if (front.length === JOBS[t].n) { draw(); say.textContent = vi ? `Chỉ ${JOBS[t].n} bảng thôi. Cất bớt một cái trước đã.` : `Only ${JOBS[t].n} panels. Put one back first.`; return; }
    else front = [...front, k];
    draw(); say.textContent = vi ? `Hàng đầu: ${front.length}. Làm ra được ${made(front).size} kiểu.` : `In front: ${front.length}. Settings that you can make: ${made(front).size}.`;
  }
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const ready = button(vi ? 'Xong rồi' : 'Ready', () => {
    const j = JOBS[t];
    if (front.length < j.n) { say.textContent = vi ? `Cần ${j.n} bảng, mới có ${front.length}.` : `The job says ${j.n} panels. There are ${front.length}.`; return; }
    shown = true; done = j.good(front); draw(); say.textContent = done ? j.yes : j.no;
  });
  const never = button(vi ? 'Không làm được' : 'It cannot be done', () => {
    const j = JOBS[t];
    if (!j.never) { say.textContent = vi ? 'Làm được đấy. Thử tiếp đi.' : 'It can be done. Go on trying.'; return; }
    done = true; draw(); say.textContent = j.never;
  });
  const next = button(vi ? 'Việc tiếp theo' : 'Next job', () => { t++; start(); });
  const start = () => { front = []; done = shown = false; draw(); say.textContent = vi ? 'Chạm vào một bảng để bày nó lên hàng đầu, chạm lần nữa để cất đi.' : 'Touch a panel to put it in front, and touch it again to put it back.'; };
  box.append(title, task, svg, say, el('div', { class: 'row' }, ready, never, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { t = 0; start(); })));
  start();
});
