Tales.start('clock-witness', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', RED = '#c0392b', GOLD = '#d9a441', PAPER = '#fffdf7', GREEN = '#3f7d4c';
  const CLOCKS = [7, 9, 10, 11];
  // Each bill: the two factors, how far the answers are from the right one, and the least number of clocks (0: no clock can do it).
  const BILLS = [[23, 46, [27, 0, 110], 1], [4738, 687, [70, 270000, 0], 1], [347, 58, [90, 630, 0, 77], 2], [905, 764, [0, 6930], 0]];
  let at = 0, called = [], told = false;
  const svg = el('svg', { viewBox: '0 0 420 236', role: 'img', 'aria-label': vi ? 'Một phép nhân, bốn chiếc đồng hồ và các đáp số' : 'A product, four clocks and the answers' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p', {}), who = el('div', { class: 'row' }), end = el('div', { class: 'row' }), pages = el('div', { class: 'row' });
  const btn = (t, f, on) => el('button', { type: 'button', onclick: f, 'aria-pressed': on ? 'true' : 'false' }, t);
  const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? ' ' : ',');
  const right = () => BILLS[at][0] * BILLS[at][1], answers = () => BILLS[at][2].map(d => right() + d), left = () => answers().filter(v => called.every(n => (v - right()) % n === 0));
  function face(x, n) {
    const on = called.includes(n), h = right() % n, kids = [el('circle', { cx: x, cy: 88, r: 42, fill: PAPER, stroke: on ? GREEN : INK, 'stroke-width': on ? 4 : 2 })];
    for (let k = 0; k < n; k++) { const a = 2 * Math.PI * k / n; kids.push(el('text', { x: x + 32 * Math.sin(a), y: 92 - 32 * Math.cos(a), 'text-anchor': 'middle', 'font-size': 11, 'font-weight': on && k === h ? 700 : 400, fill: on && k === h ? RED : INK }, String(k))); }
    if (on) { const a = 2 * Math.PI * h / n; kids.push(el('line', { x1: x, y1: 88, x2: x + 22 * Math.sin(a), y2: 88 - 22 * Math.cos(a), stroke: INK, 'stroke-width': 3, 'stroke-linecap': 'round' })); }
    return el('g', {}, ...kids, el('circle', { cx: x, cy: 88, r: 3, fill: INK }));
  }
  function draw() {
    const [a, b] = BILLS[at], list = answers(), ok = left(), w = 400 / list.length, kids = [el('rect', { width: 420, height: 236, fill: '#e9e2d2' }), el('text', { x: 210, y: 30, 'text-anchor': 'middle', 'font-size': 22, fill: INK }, `${num(a)} · ${num(b)}`), ...CLOCKS.map((n, i) => face(60 + i * 100, n))];
    list.forEach((v, i) => {
      const x = 10 + (i + .5) * w, out = !ok.includes(v);
      kids.push(el('rect', { x: x - w / 2 + 4, y: 148, width: w - 8, height: 40, rx: 4, fill: PAPER, stroke: out ? RED : told && v === right() ? GREEN : INK, 'stroke-width': told && v === right() ? 4 : 2 }), el('text', { x, y: 175, 'text-anchor': 'middle', 'font-size': list.length > 3 ? 18 : 20, fill: INK, opacity: out ? .5 : 1 }, num(v)));
      if (out) kids.push(el('path', { d: `M${x - 26} 154 L${x + 26} 182 M${x + 26} 154 L${x - 26} 182`, stroke: RED, 'stroke-width': 4, 'stroke-linecap': 'round' }));
      if (called.length) kids.push(el('text', { x, y: 212, 'text-anchor': 'middle', 'font-size': 15, fill: INK }, called.map(n => v % n).join(' · ')));
    });
    if (called.length) kids.push(el('path', { d: 'M10 220 H410', stroke: GOLD, 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
    task.textContent = vi ? 'Việc của bạn: gọi thật ít đồng hồ mà chỉ còn lại một đáp số chưa bị gạch.' : 'Your job: call as few clocks as possible, until only one answer is not crossed out.';
    pages.replaceChildren(el('span', {}, vi ? 'Hóa đơn:' : 'Bill:'), ...BILLS.map((_, i) => btn(String(i + 1), () => open(i), i === at)));
    who.replaceChildren(el('span', {}, vi ? 'Gọi đồng hồ:' : 'Call the clock:'), ...CLOCKS.map(n => btn(vi ? `${n} giờ` : `${n} hours`, () => call(n), called.includes(n))));
    end.replaceChildren(btn(vi ? 'Tính hẳn ra' : 'Work it out', reckon), btn(vi ? 'Làm lại' : 'Start again', () => open(at)));
  }
  function open(i) { at = i; called = []; told = false; draw(); say.textContent = vi ? `Hóa đơn ${i + 1}. Có ${answers().length} đáp số, và một đáp số đúng. Bạn gọi đồng hồ nào trước?` : `Bill ${i + 1}. There are ${answers().length} answers, and one of them is right. Which clock do you call first?`; }
  function call(n) {
    if (called.includes(n)) { say.textContent = vi ? 'Đồng hồ này đã nói rồi.' : 'This clock has already spoken.'; return; }
    const before = left().length; called = [...called, n]; draw();
    const now = left().length, best = BILLS[at][3], a = vi ? `Đồng hồ ${n} giờ nói: đáp số phải ở số ${right() % n}. ` : `The clock with ${n} hours says: it has to be at the ${right() % n}. `;
    let z;
    if (now === 1) z = called.length === best ? (vi ? `Chỉ còn một đáp số, và ít đồng hồ hơn thì không được. Các đồng hồ không chứng minh nó đúng. Nhưng bạn biết là có một đáp số đúng.` : 'One answer is left, and it cannot be done with fewer clocks. The clocks do not prove that it is right. But you know that one of them is.') : (vi ? `Chỉ còn một đáp số. Bạn đã gọi ${called.length} đồng hồ, mà ${best} là đủ. Bạn tìm được không?` : `One answer is left. You have called ${called.length} clocks, and ${best} would do. Can you find how?`);
    else if (called.length === 4) z = vi ? 'Cả bốn đồng hồ đều không chê ai. Hai đáp số hơn kém nhau 6 930, tức là 7 · 9 · 10 · 11. Bây giờ chỉ còn cách tính hẳn ra.' : 'No clock has anything against either of them. They differ by 6,930, and that is 7 · 9 · 10 · 11. Now one can only work it out.';
    else z = now < before ? (vi ? `Nó gạch ${before - now}, còn lại ${now}.` : `It crosses out ${before - now}, and ${now} are left.`) : (vi ? 'Nó không gạch thêm ai.' : 'It does not cross out anybody new.');
    say.textContent = a + z;
  }
  function reckon() { told = true; draw(); say.textContent = vi ? `${num(BILLS[at][0])} · ${num(BILLS[at][1])} = ${num(right())}. Việc này lâu hơn hỏi đồng hồ, nhưng nó nói được chữ có.` : `${num(BILLS[at][0])} · ${num(BILLS[at][1])} = ${num(right())}. That takes longer than a clock, but it can say yes.`; }
  box.append(task, pages, svg, who, end, say);
  open(0);
});
