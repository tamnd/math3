Tales.start('ledger-pages', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, BLUE = '#1d4ed8', RED = '#c2410c', GREEN = '#3f7a4f', IRON = '#4b4f55';
  // each table has the rows a b and c d, then three loads
  const jobs = [
    { name: vi ? 'Cây cầu' : 'The bridge', m: [2, 1, 4, 5], loads: [[3, 9], [4, 14], [8, 22]] },
    { name: vi ? 'Cần cẩu' : 'The crane', m: [3, 1, 6, 4], loads: [[5, 14], [7, 16], [11, 26]] },
    { name: vi ? 'Cổng sau' : 'The back gate', m: [0, 1, 1, 1], loads: [] },
    { name: vi ? 'Phà' : 'The ferry', m: [1, 2, -1, 1], loads: [[5, 1], [8, 1], [1, -4]] },
    { name: vi ? 'Thang máy' : 'The lift', m: [2, 3, 6, 8], loads: [[5, 14], [8, 22], [7, 20]] }];
  let j = 0, k = 0, kept = false, load = 0, x = 0, y = 0;
  const n = v => String(v).replace('-', '−');
  const svg = el('svg', { viewBox: `0 0 ${W} 210`, role: 'img', 'aria-label': vi ? 'Một trang sổ. Bên trái là quy tắc, bên phải là chuyến hàng, và ngoài cùng là hai quả nặng' : 'A page of the ledger. The rule is on the left, the load is on the right, and the two weights hang at the end' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div', { class: 'row' });
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const never = el('button', { type: 'button', onclick: refuse }, vi ? 'Bảng này không làm được' : 'This one cannot be done');
  const next = el('button', { type: 'button', onclick: forward });
  function stepper(name, label, get, set, min, max) {
    const out = el('output', {}, n(get()));
    const input = el('input', { type: 'range', name, min, max, step: 1, value: get(), 'aria-label': label, oninput: e => { set(+e.target.value); out.textContent = n(get()); draw(); tell(); } });
    return el('label', {}, `${label} `, input, out);
  }
  const corner = () => jobs[j].m[2] - k * jobs[j].m[0], last = () => jobs[j].m[3] - k * jobs[j].m[1];
  const right = () => { const b = jobs[j].loads[load]; return [b[0], b[1] - k * b[0]]; };
  const low = () => last() * y === right()[1], top = () => jobs[j].m[0] * x + jobs[j].m[1] * y === right()[0];
  const done = () => kept && load === jobs[j].loads.length;
  function reset() { k = 0; kept = false; load = 0; x = y = 0; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j)); controls(); draw(); tell(); }
  function controls() {
    if (!kept) rows.replaceChildren(stepper('screw', vi ? 'Con vít' : 'Screw', () => k, v => { k = v; }, -4, 4));
    else if (done()) rows.replaceChildren();
    else rows.replaceChildren(stepper('left', vi ? 'Quả nặng trái x' : 'Left weight x', () => x, v => { x = v; }, -4, 6), stepper('right', vi ? 'Quả nặng phải y' : 'Right weight y', () => y, v => { y = v; }, -4, 6));
  }
  function forward() {
    if (!kept) kept = true; else load++;
    x = y = 0; controls(); draw(); tell();
  }
  const term = (a, s) => (a === 1 ? s : a === -1 ? `−${s}` : `${n(a)}${s}`);
  const line = (a, b) => `${a ? `${term(a, 'x')} ${b < 0 ? '−' : '+'} ` : b < 0 ? '−' : ''}${term(Math.abs(b), 'y')}`;
  function tell() {
    const m = jobs[j].m, ready = kept ? !done() && low() && top() : m[0] !== 0 && corner() === 0;
    next.hidden = !ready;
    next.textContent = kept ? (load < 2 ? (vi ? 'Chuyến hàng tiếp theo' : 'Next load') : (vi ? 'Gấp sổ lại' : 'Close the ledger')) : (vi ? 'Giữ lại vế trái' : 'Keep the left side');
    if (done()) say.textContent = vi ? 'Ba chuyến hàng đều đã có hai quả nặng của mình. Vế trái chỉ làm một lần: tất cả là 21 bước tính. Ai lần nào cũng làm lại từ đầu thì mất 27 bước. Ông Edmund còn 97 chuyến nữa.' : 'All three loads have their two weights. The left side was done only once, and this makes 21 steps. Somebody who starts from nothing each time needs 27. Mr Edmund has 97 more loads.';
    else if (!kept) {
      if (ready) say.textContent = vi ? `Ở góc có số 0 rồi. Bạn đã bớt dòng trên khỏi dòng dưới ${n(k)} lần. Hãy ghi nhớ số ${n(k)} ấy.` : `There is a nought in the corner. You have taken the upper line away from the lower one ${n(k)} times. Remember this ${n(k)}.`;
      else say.textContent = vi ? `Bớt dòng trên khỏi dòng dưới ${n(k)} lần thì ở góc dưới bên trái còn ${n(corner())}. Ở đó phải là 0.` : `Take the upper line ${n(k)} times away from the lower one, and ${n(corner())} is left in the corner. It should be 0.`;
    } else {
      const [p, q] = right(), b = jobs[j].loads[load];
      const came = vi ? `Chuyến ${load + 1}: ${n(b[0])} và ${n(b[1])}. Phòng thứ nhất đã làm ra ${n(p)} và ${n(q)}.` : `Load ${load + 1}: ${n(b[0])} and ${n(b[1])}. The first room has made ${n(p)} and ${n(q)} out of it.`;
      if (ready) say.textContent = vi ? `${came} Cả hai dòng đều đúng.` : `${came} Both lines are true.`;
      else if (!low()) say.textContent = vi ? `${came} Dòng dưới cần ${line(0, last())} = ${n(q)}, mà bây giờ là ${n(last() * y)}.` : `${came} The lower line needs ${line(0, last())} = ${n(q)}, and now it is ${n(last() * y)}.`;
      else say.textContent = vi ? `Dòng dưới đúng rồi. Bây giờ đi lên: dòng trên cần ${line(m[0], m[1])} = ${n(p)}, mà bây giờ là ${n(m[0] * x + m[1] * y)}.` : `The lower line is true. Now go up. The upper line needs ${line(m[0], m[1])} = ${n(p)}, and now it is ${n(m[0] * x + m[1] * y)}.`;
    }
  }
  function refuse() {
    if (jobs[j].m[0] === 0) say.textContent = vi ? 'Đúng thế. Ở góc trên bên trái là số 0. Bớt nó đi bao nhiêu lần thì số 1 bên dưới vẫn còn nguyên. Phải đổi chỗ hai dòng trước đã.' : 'You are right. There is a nought in the corner at the upper left. Take it away as often as you like, and the 1 below stays. You must first swap the two lines.';
    else say.textContent = kept ? (vi ? 'Nhưng vế trái bạn làm xong rồi mà.' : 'But you have already done the left side.') : (vi ? 'Làm được đấy. Ở góc trên bên trái không phải số 0. Nó phải lấy mấy lần thì mới bằng số ở dưới nó?' : 'It can be done. There is no nought in the corner at the upper left. How many times must you take that number to get the one below it?');
  }
  function draw() {
    const m = jobs[j].m, t = (x0, y0, v, size, c) => el('text', { x: x0, y: y0, 'font-size': size, 'text-anchor': 'middle', fill: c }, n(v));
    const kids = [el('rect', { width: W, height: 210, fill: '#fff' }), el('rect', { x: 10, y: 14, width: 180, height: 130, rx: 8, fill: '#dfe7ee' }), el('rect', { x: 202, y: 14, width: 78, height: 130, rx: 8, fill: '#fbe0d4' })];
    kids.push(t(56, 62, m[0], 32, BLUE), t(142, 62, m[1], 32, BLUE), t(56, 120, corner(), 32, corner() ? RED : BLUE), t(142, 120, last(), 32, BLUE));
    kids.push(el('rect', { x: 22, y: 158, width: 156, height: 38, rx: 6, fill: '#d2ad55', stroke: '#3b3a36', 'stroke-width': 1.5 }), t(100, 185, `× ${n(k)}`, 24, '#3b3a36'));
    if (kept && !done()) {
      const [p, q] = right(), ok = [top() && low(), low()];
      kids.push(t(241, 62, p, 32, ok[0] ? GREEN : RED), t(241, 120, q, 32, ok[1] ? GREEN : RED), Tales.arrow(302, 134, 302, 26, GREEN, 4));
      [[x, 62, 'x'], [y, 122, 'y']].forEach(([v, y0, s]) => kids.push(el('path', { d: `M328 ${y0 + 20} L336 ${y0 - 20} H376 L384 ${y0 + 20} Z`, fill: IRON }), el('path', { d: `M348 ${y0 - 20} v-8 h16 v8`, fill: 'none', stroke: IRON, 'stroke-width': 4 }), t(356, y0 + 11, v, 24, '#fff'), t(402, y0 + 8, s, 22, '#3b3a36')));
    }
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, next, never), el('div', { class: 'row' }, ...modes)); reset();
});
