Tales.start('turning-knob', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi';
  // A turning number is a pair [a, b] for a + bi. A job has front hands, a knob (it turns or it does not) and a goal.
  const mul = ([a, b], [c, d]) => [a * c - b * d, a * d + b * c], add = ([a, b], [c, d]) => [a + c, b + d];
  const num = v => v < 0 ? `−${-v}` : `${v}`;
  const show = ([a, b]) => !b ? num(a) : `${a ? num(a) + (b < 0 ? ' − ' : ' + ') : b < 0 ? '−' : ''}${Math.abs(b) === 1 ? '' : Math.abs(b)}i`;
  const COLOURS = ['#1d4ed8', '#2f7a4f'];
  const JOBS = [
    { front: [[1, 0]], turn: false, goal: [3, 2], ask: vi ? 'Kho dưới, núm thường, hàng đầu có một cây kim. Đưa kim đến cái vòng: sang phải 3, lên trên 2.' : 'Lower store, plain knob, one front hand. Bring the hand to the ring: 3 to the right and 2 up.', never: vi ? 'Đúng. Số thường kéo dài, rút ngắn hoặc đảo chiều cây kim, nhưng nó không bao giờ rời đường ray.' : 'That is right. A plain number makes the hand longer or shorter or turns it over, but it never leaves its rail.' },
    { front: [[1, 0]], turn: true, goal: [3, 2], ask: vi ? 'Kho trên, núm biết xoay, vẫn cây kim ấy và vẫn cái vòng ấy.' : 'Upper store, turning knob, the same hand and the same ring.', yes: vi ? 'Xong. Một cây kim ở hàng đầu và một con số: 3 + 2i.' : 'Done. One front hand and one number: 3 + 2i.' },
    { front: [[1, 0]], pick: [[2, 0], [-3, 0], [1, 1]], turn: false, goal: [3, 2], ask: vi ? 'Lại ở kho dưới. Chọn thêm một cây kim cho hàng đầu, rồi đưa kim đến cái vòng.' : 'Lower store again. Choose a second front hand, and then bring the hand to the ring.', yes: vi ? 'Xong. Cây kim thứ hai không cần đứng thẳng. Chỉ cần nó không nằm trên đường ray.' : 'Done. The second hand does not have to stand upright. It only has to leave the rail.' },
    { front: [[1, 0], [0, 1]], turn: true, goal: [0, 0], all: true, ask: vi ? 'Kho trên, hai cây kim ở hàng đầu. Dùng cả hai, không cây nào 0 lần, sao cho cuối cùng kim về số không.' : 'Upper store, two front hands. Use both, neither of them 0 times, so that you end at nought.', yes: vi ? 'Kim về số không. Vậy ở kho trên có một cây thừa: xoay cây này thì ra cây kia.' : 'You are at nought. So in the upper store one of the two is a double: turn the one, and you have the other.' },
    { front: [[1, 0], [0, 1]], turn: false, goal: [0, 0], all: true, ask: vi ? 'Vẫn hai cây kim ấy, nhưng ở kho dưới. Dùng cả hai, không cây nào 0 lần, sao cho kim về số không.' : 'The same two hands in the lower store. Use both, neither of them 0 times, so that you end at nought.', never: vi ? 'Đúng. Cây thứ nhất chỉ đi ngang, cây thứ hai chỉ đi lên xuống, không cây nào xóa được việc của cây kia. Ở đây không cây nào thừa.' : 'That is right. One hand only goes to and fro, the other one only up and down, and neither can undo the other. Here nothing is double.' }];
  const U = 36, X = 209, Y = 172, at = ([a, b]) => [X + U * a, Y - U * b];
  let t = 0, front = [], n = [], done = false;
  const svg = el('svg', { viewBox: '0 0 418 344', role: 'img' });
  const title = el('p', { style: 'font-weight:600', 'aria-live': 'polite' }), task = el('p', { 'aria-live': 'polite' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), knobs = el('div');
  const txt = (x, y, s, size, fill, anchor = 'middle') => el('text', { x, y, 'text-anchor': anchor, 'font-size': size, fill }, s);
  function hand(p, q, c, w, side = 0) {
    let [x, y] = at(p), [u, v] = at(q); const L = Math.hypot(u - x, v - y); if (!L) return [];
    const sx = side * (v - y) / L, sy = side * (x - u) / L; x += sx; u += sx; y += sy; v += sy;
    const a = (u - x) / L, b = (v - y) / L, h = Math.min(18, L * .55), k = h * .5;
    return [el('line', { x1: x, y1: y, x2: u - a * h * .8, y2: v - b * h * .8, stroke: c, 'stroke-width': w }), el('path', { d: `M${u} ${v} L${u - a * h - b * k} ${v - b * h + a * k} L${u - a * h + b * k} ${v - b * h - a * k} Z`, fill: c })];
  }
  function draw() {
    const j = JOBS[t], total = front.reduce((s, f, k) => add(s, mul(n[k], f)), [0, 0]), [gx, gy] = at(j.goal);
    svg.replaceChildren(el('rect', { width: 418, height: 344, fill: '#24262e' }), el('rect', { x: 9, y: 9, width: 400, height: 326, rx: 8, fill: '#f3ead6' }));
    for (let k = -5; k <= 5; k++) svg.append(el('line', { x1: X + U * k, y1: 10, x2: X + U * k, y2: 334, stroke: '#d8cba8' }));
    for (let k = -4; k <= 4; k++) svg.append(el('line', { x1: 10, y1: Y + U * k, x2: 408, y2: Y + U * k, stroke: '#d8cba8' }));
    if (!j.turn && front.length === 1) svg.append(el('line', { x1: 10, y1: Y, x2: 408, y2: Y, stroke: '#a7a08c', 'stroke-width': 10 }));
    front.forEach((f, k) => svg.append(...hand([0, 0], f, COLOURS[k], 15).map(e => (e.setAttribute('opacity', .3), e))));
    let p = [0, 0];
    front.forEach((f, k) => { const q = add(p, mul(n[k], f)); const flat = p[0] * q[1] === p[1] * q[0]; svg.append(...hand(p, q, COLOURS[k], 7, k && flat ? 13 : 0)); p = q; });
    if (front.length > 1) svg.append(...hand([0, 0], total, '#c2410c', 4));
    svg.append(el('circle', { cx: gx, cy: gy, r: 15, fill: 'none', stroke: done ? '#2f7a4f' : '#c2410c', 'stroke-width': 5 }), el('circle', { cx: X, cy: Y, r: 6, fill: '#24262e' }));
    svg.append(el('rect', { x: 14, y: 14, width: 150, height: 40, rx: 6, fill: '#24262e' }), txt(89, 42, vi ? (j.turn ? 'Kho trên' : 'Kho dưới') : (j.turn ? 'Upper store' : 'Lower store'), 22, '#f6dd9a'));
    svg.setAttribute('aria-label', vi ? `Kim đang ở ${show(total)}, cái vòng ở ${show(j.goal)}` : `The hand is at ${show(total)}, the ring is at ${show(j.goal)}`);
    const over = done && t === JOBS.length - 1;
    title.textContent = over ? (vi ? 'Xong cả năm việc. Hai kho đều đúng.' : 'All five jobs are done. Both stores are right.') : `${vi ? 'Việc' : 'Job'} ${t + 1} ${vi ? 'trong' : 'of'} ${JOBS.length}`;
    task.textContent = j.ask; knobs.replaceChildren();
    if (!done) {
      front.forEach((f, k) => {
        const name = vi ? `Kim ${show(f)}` : `Hand ${show(f)}`, steps = j.turn ? [[1, 0], [-1, 0], [0, 1], [0, -1]] : [[1, 0], [-1, 0]];
        knobs.append(el('div', { class: 'row' }, el('span', { style: `font-weight:600;color:${COLOURS[k]}` }, `${f[0] && f[1] ? name.replace(show(f), `(${show(f)})`) : name} × ${n[k][1] ? `(${show(n[k])})` : show(n[k])}`), ...steps.map(s => button((s[0] + s[1] > 0 ? '+' : '') + show(s), () => step(k, s), `${name}: ${s[0] + s[1] > 0 ? '+' : ''}${show(s)}`))));
      });
      if (j.pick) knobs.append(el('div', { class: 'row' }, el('span', {}, vi ? 'Kim thứ hai:' : 'Second hand:'), ...j.pick.map(f => button(show(f), () => { front = [[1, 0], f]; n = [[0, 0], [0, 0]]; draw(); say.textContent = vi ? `Hàng đầu bây giờ là 1 và ${show(f)}.` : `The front hands are now 1 and ${show(f)}.`; }, vi ? `Chọn ${show(f)}` : `Choose ${show(f)}`))));
    }
    never.style.display = empty.style.display = done ? 'none' : ''; next.style.display = done && !over ? '' : 'none';
  }
  function step(k, s) {
    const m = n.map((x, i) => i === k ? add(x, s) : x); let p = [0, 0];
    const far = m.some((x, i) => { p = add(p, mul(x, front[i])); return Math.abs(p[0]) > 5 || Math.abs(p[1]) > 4; });
    if (far) { say.textContent = vi ? 'Đi nữa là ra ngoài mặt số.' : 'One more, and it would be off the dial.'; return; }
    n = m;
    const j = JOBS[t], there = p[0] === j.goal[0] && p[1] === j.goal[1], free = n.filter(([a, b]) => !a && !b).length;
    done = there && !(j.all && free); draw();
    if (done) say.textContent = j.yes;
    else if (there) say.textContent = vi ? 'Đúng là số không, nhưng phải dùng cả hai cây kim.' : 'That is nought, but both hands must be used.';
    else say.textContent = vi ? `Kim đang ở ${show(p)}.` : `The hand is at ${show(p)}.`;
  }
  const button = (s, f, label) => el('button', { type: 'button', onclick: f, ...(label ? { 'aria-label': label } : {}) }, s);
  const empty = button(vi ? 'Về số không' : 'Back to nought', () => { n = front.map(() => [0, 0]); draw(); say.textContent = vi ? 'Kim đang ở 0.' : 'The hand is at 0.'; });
  const never = button(vi ? 'Không làm được' : 'It cannot be done', () => {
    const j = JOBS[t];
    if (!j.never) { say.textContent = j.pick ? (vi ? 'Làm được đấy. Thử một cây kim thứ hai khác xem.' : 'It can be done. Try another second hand.') : (vi ? 'Làm được đấy. Thử tiếp đi.' : 'It can be done. Go on trying.'); return; }
    done = true; draw(); say.textContent = j.never;
  });
  const next = button(vi ? 'Việc tiếp theo' : 'Next job', () => { t++; start(); });
  const start = () => { front = JOBS[t].front; n = front.map(() => [0, 0]); done = false; draw(); say.textContent = JOBS[t].turn ? (vi ? 'Nút có chữ i cộng thêm cây kim đã xoay một phần tư vòng.' : 'A button with an i adds the hand after a quarter turn.') : (vi ? 'Núm này chỉ kéo dài, rút ngắn hoặc đảo chiều.' : 'This knob makes the hand longer or shorter or turns it over.'); };
  box.append(title, task, svg, knobs, say, el('div', { class: 'row' }, empty, never, next, button(vi ? 'Làm lại từ đầu' : 'Start again', () => { t = 0; start(); })));
  start();
});
