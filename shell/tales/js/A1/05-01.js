Tales.start('walks', (box, lang) => {
  const { el, arrow } = Tales, vi = lang === 'vi', W = 420, H = 280, S = 40, OX = 170, OY = 190;
  const keys = { t: { name: 'Thomas', v: [2, 1], c: '#1d4ed8' }, w: { name: 'William', v: [-1, 0], c: '#4d7c5a' }, c: { name: 'Clara', v: [1, 1], c: '#c2410c' } };
  const jobs = [
    { name: vi ? 'Cửa nhà Clara' : 'Clara\'s door', use: ['t', 'w'], mark: [1, 1], ask: vi ? 'Chìa của Clara nằm dưới cống. Cánh cửa muốn (1, 1).' : 'Clara\'s key is in the drain. The door wants (1, 1).' },
    { name: vi ? 'Cửa nhà Thomas' : 'Thomas\'s door', use: ['w', 'c'], mark: [2, 1], ask: vi ? 'Lần này không có chìa của Thomas. Cánh cửa muốn (2, 1).' : 'This time Thomas\'s key is missing. The door wants (2, 1).' },
    { name: vi ? 'Nhà kho' : 'The shed', use: ['t', 'w'], mark: [-2, 1], ask: vi ? 'Cửa nhà kho muốn (−2, 1).' : 'The door of the shed wants (−2, 1).' },
    { name: vi ? 'Về nhà với ba chìa' : 'Home with three keys', use: ['t', 'w', 'c'], ask: vi ? 'Hãy đi ra rồi trở về (0, 0) bằng ba chiếc chìa.' : 'Set out with three keys and come home to (0, 0).' },
    { name: vi ? 'Về nhà với hai chìa' : 'Home with two keys', use: ['t', 'w'], never: true, ask: vi ? 'Hãy đi ra rồi trở về (0, 0) bằng hai chiếc chìa.' : 'Set out with two keys and come home to (0, 0).' }];
  let j = 0, steps = [];
  const pair = v => `(${v.map(c => String(c).replace('-', '−')).join(', ')})`;
  const net = k => steps.reduce((s, q) => s + (q.k === k ? q.d : 0), 0);
  const place = (n = steps.length) => steps.slice(0, n).reduce((p, q) => p.map((c, i) => c + q.d * keys[q.k].v[i]), [0, 0]);
  const X = p => OX + S * p[0], Y = p => OY - S * p[1];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Giấy kẻ ô: chốt thứ nhất đi ngang, chốt thứ hai đi dọc, dấu đỏ là chỗ cánh cửa muốn' : 'Squared paper: the first bolt goes across, the second one goes up, and the red mark is what the door wants' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), rows = el('div');
  const modes = jobs.map((q, i) => el('button', { type: 'button', onclick: () => { j = i; reset(); } }, q.name));
  const never = el('button', { type: 'button', onclick: () => refuse() }, vi ? 'Không thể làm được' : 'It cannot be done');
  const again = el('button', { type: 'button', onclick: () => reset() }, vi ? 'Làm lại từ đầu' : 'Start again');
  const state = () => jobs[j].use.map(k => `${keys[k].name} ${String(net(k)).replace('-', '−')}`).join(', ') + (vi ? `. Hai chốt đứng ở ${pair(place())}.` : `. The bolts stand at ${pair(place())}.`);
  function reset() {
    steps = []; modes.forEach((b, i) => b.setAttribute('aria-pressed', i === j));
    rows.replaceChildren(...jobs[j].use.map(k => {
      const label = el('span', {}, `${keys[k].name} ${pair(keys[k].v)}`); label.style.minWidth = '9em'; label.style.color = keys[k].c;
      const b = (d, s, a) => el('button', { type: 'button', 'aria-label': a, onclick: () => turn(k, d) }, s);
      return el('div', { class: 'row' }, label, b(1, vi ? 'Vặn tới' : 'Forward', `${keys[k].name}: ${vi ? 'vặn tới một vòng' : 'one turn forward'}`), b(-1, vi ? 'Vặn lui' : 'Back', `${keys[k].name}: ${vi ? 'vặn lui một vòng' : 'one turn back'}`));
    }));
    draw(); say.textContent = `${jobs[j].ask} ${state()}`;
  }
  function turn(k, d) {
    const p = place().map((c, i) => c + d * keys[k].v[i]);
    if (p[0] < -4 || p[0] > 6 || p[1] < -2 || p[1] > 4) { say.textContent = vi ? 'Chốt chạm vào mép cửa sổ. Hãy vặn chìa khác.' : 'The bolt knocks against the frame of the window. Turn another key.'; return; }
    steps.push({ k, d }); draw(); verdict();
  }
  function verdict() {
    const q = jobs[j], p = place();
    if (q.mark) { say.textContent = p.every((c, i) => c === q.mark[i]) ? (vi ? `Cạch. Cửa mở. ${state()}` : `Click. The door is open. ${state()}`) : state(); return; }
    if (p[0] || p[1]) { say.textContent = state(); return; }
    if (q.use.every(k => net(k) === 0)) { say.textContent = vi ? `Bạn về nhà, nhưng chìa nào cũng đã được vặn trả lại. Tính ra mỗi chìa 0 vòng, nên đó chưa phải là một chuyến đi. ${state()}` : `You are home, but you have turned each key back again. That makes nought turns of each, and it is not a walk. ${state()}`; return; }
    say.textContent = vi ? `Bạn đã về nhà. ${state()} Vậy ba chìa này phụ thuộc nhau, và có một chìa thừa.` : `You are home. ${state()} So the three keys are dependent, and one of them is too many.`;
  }
  function refuse() {
    if (jobs[j].never) say.textContent = vi ? 'Đúng thế. Chỉ chìa của Thomas làm chốt thứ hai chuyển động, nên cuối cùng nó phải được vặn 0 vòng. Khi đó chìa của William cũng phải được vặn 0 vòng. Hai chìa này độc lập.' : 'You are right. Only Thomas\'s key moves the second bolt, so in the end it has nought turns. Then William\'s key must have nought turns as well. The two keys are independent.';
    else say.textContent = vi ? 'Làm được đấy. Hãy thử thêm.' : 'It can be done. Try again.';
  }
  function draw() {
    const kids = [el('rect', { width: W, height: H, fill: '#efe6d2' })];
    for (let i = -4; i <= 6; i++) kids.push(el('line', { x1: X([i, 0]), x2: X([i, 0]), y1: 10, y2: 270, stroke: i ? '#d8d2c2' : '#a59c88', 'stroke-width': 1.5 }));
    for (let i = -2; i <= 4; i++) kids.push(el('line', { x1: 10, x2: 410, y1: Y([0, i]), y2: Y([0, i]), stroke: i ? '#d8d2c2' : '#a59c88', 'stroke-width': 1.5 }));
    const m = jobs[j].mark || [0, 0], mx = X(m), my = Y(m);
    if (jobs[j].mark) for (const d of [1, -1]) kids.push(el('line', { x1: mx - 10, x2: mx + 10, y1: my - 10 * d, y2: my + 10 * d, stroke: '#c2410c', 'stroke-width': 5, 'stroke-linecap': 'round' }));
    else kids.push(el('circle', { cx: mx, cy: my, r: 13, fill: 'none', stroke: '#c2410c', 'stroke-width': 4 }));
    for (let i = Math.max(0, steps.length - 12); i < steps.length; i++) { const a = place(i), b = place(i + 1); kids.push(arrow(X(a), Y(a), X(b), Y(b), keys[steps[i].k].c, 4)); }
    const p = place(); kids.push(el('circle', { cx: X(p), cy: Y(p), r: 7, fill: '#d3a63c', stroke: '#3b3a36', 'stroke-width': 2 }));
    svg.replaceChildren(...kids);
  }
  box.append(svg, say, rows, el('div', { class: 'row' }, never, again), el('div', { class: 'row' }, ...modes)); reset();
});
