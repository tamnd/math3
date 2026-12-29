Tales.start('ledger', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 460, H = 292, K = 42, X = 344, Y = 150, INK = '#3b3a36', GOLD = '#c79a2b', COL = ['#1d4ed8', '#c2410c', '#4d7c5a'];
  const n0 = x => num(x, 0), tup = v => `(${v.map(n0).join(', ')})`;
  const rack = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [1, 1, 0], [1, -1, 0], [0, 1, -1], [1, 1, 1], [2, -1, -1]];
  const gates = [
    { name: '(x + y, z)', f: ([x, y, z]) => [x + y, z], out: 2 },
    { name: '(x − y, y − z)', f: ([x, y, z]) => [x - y, y - z], out: 2 },
    { name: 'x + y + z', f: ([x, y, z]) => [x + y + z], out: 1 }
  ];
  let g = 0, keys = [0, 1, 2], done = [0, 0, 0];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Cái hộp có ba ngăn, và những gì đi ra ở phía bên kia' : 'The box with three hollows, and what comes out on the far side' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), page = el('p');
  const pick = gates.map((q, i) => el('button', { type: 'button', onclick: () => { g = i; draw(); hint(); } }, q.name));
  const rods = rack.map((k, i) => el('button', { type: 'button', onclick: () => toggle(i) }, tup(k)));
  const write = el('button', { type: 'button', onclick: () => judge() }, vi ? 'Ghi vào sổ' : 'Write the line');
  const det = m => m[0][0] * (m[1][1] * m[2][2] - m[1][2] * m[2][1]) - m[0][1] * (m[1][0] * m[2][2] - m[1][2] * m[2][0]) + m[0][2] * (m[1][0] * m[2][1] - m[1][1] * m[2][0]);
  const nought = v => v.every(q => q === 0), par = (a, b) => a.length === 1 ? true : a[0] * b[1] === a[1] * b[0];
  function hint() { say.textContent = keys.length < 3 ? (vi ? `Trong hộp còn trống ${3 - keys.length} ngăn. Hãy chọn thêm thanh.` : `There ${keys.length === 2 ? 'is one empty hollow' : `are ${3 - keys.length} empty hollows`} in the box. Choose more rods.`) : (vi ? 'Hộp đã đầy. Nhìn xem cái gì đi ra, rồi ghi vào sổ, hoặc đổi thanh khác.' : 'The box is full. Look at what comes out, and write the line, or change a rod.'); }
  function toggle(i) {
    if (keys.includes(i)) keys = keys.filter(k => k !== i);
    else if (keys.length === 3) { say.textContent = vi ? 'Hộp chỉ có ba ngăn. Hãy bấm vào một thanh trong hộp để lấy nó ra trước.' : 'The box has only three hollows. Take a rod out first: press one that is in the box.'; return; }
    else keys.push(i);
    draw(); hint();
  }
  function judge() {
    const q = gates[g];
    if (keys.length < 3) { hint(); return; }
    if (!det(keys.map(k => rack[k]))) { say.textContent = vi ? 'Lớp nhung đẩy một thanh ra. Một trong ba thanh này ghép được từ hai thanh kia, nên hộp thật ra chưa đầy.' : 'The velvet pushes one out. One of these three rods can be made from the other two, so the box is not full at all.'; return; }
    const all = keys.map(k => q.f(rack[k])), live = all.filter(v => !nought(v)), gone = 3 - live.length;
    const good = live.length === q.out && (live.length < 2 || !par(live[0], live[1]));
    if (!good) {
      const twin = live.length === 2 || (live.length === 3 && live.some((v, i) => live.some((w, j) => i < j && par(v, w))));
      say.textContent = (vi ? `Bạn sẽ ghi: vào 3, ra ${live.length}, quên ${gone}. Dòng này cộng thì đúng, nhưng nó sai. ` : `You would write: in 3, out ${live.length}, forgotten ${gone}. This line adds up, and it is wrong. `) + (twin ? (vi ? 'Bên kia có hai thứ nằm trên cùng một con phố, nên chỉ cần một. Cổng này quên một thứ mà trong hộp của bạn chưa có.' : 'On the far side two things lie on the same street, and one of them would be enough. The gate forgets something that is not in your box yet.') : (vi ? 'Bên kia là một mặt phẳng, hai mũi tên là đủ, và mũi thứ ba ghép được từ chúng.' : 'The far side is flat, so two arrows are enough there, and the third one can be made from them.'));
      return;
    }
    done[g] = 1; draw();
    const ok = vi ? `Đúng. Vào 3, ra ${q.out}, quên ${3 - q.out}. Thanh nào trong hộp cũng hoặc bị quên, hoặc đi ra và cần đến.` : `Right. In 3, out ${q.out}, forgotten ${3 - q.out}. Each rod in the box is either forgotten, or it comes out and is needed.`;
    say.textContent = ok + ' ' + (done.every(Boolean) ? (vi ? 'Cả ba dòng đã xong. Bạn có để ý không: chẳng dòng nào có số 0 ở cột cuối. Ba số đi vào mà bên kia chỉ có một mặt phẳng, nên cổng nào cũng phải quên một cái gì đó.' : 'All three lines are done. Did you notice that none of them has a 0 in the last column? Three numbers go in and the far side is flat, so each such gate must forget something.') : (vi ? 'Giờ đến cánh cổng khác. Hoặc thử một hộp khác cho cánh cổng này: nếu hộp đúng, ba con số không đổi.' : 'Now take another gate. Or try another box for this one: if the box is a true one, the three numbers do not change.'));
  }
  function draw() {
    const q = gates[g], kids = [el('rect', { width: W, height: H, fill: '#fffdf7' }), el('rect', { x: 10, y: 30, width: 124, height: 166, rx: 12, fill: '#b4434a' }), el('rect', { x: X - 2.6 * K, y: 14, width: 5.2 * K, height: 264, fill: '#f4f0e4' })];
    for (let i = -3; i <= 3; i++) { if (Math.abs(i) < 3) kids.push(el('line', { x1: X + K * i, x2: X + K * i, y1: 14, y2: 278, stroke: i ? '#d9d2bf' : '#8d877a' })); kids.push(el('line', { x1: X - 2.6 * K, x2: X + 2.6 * K, y1: Y + K * i, y2: Y + K * i, stroke: i ? '#d9d2bf' : '#8d877a' })); }
    if (q.out === 1) kids.push(el('line', { x1: X - 2.6 * K, x2: X + 2.6 * K, y1: Y, y2: Y, stroke: GOLD, 'stroke-width': 12, opacity: .35 }));
    let zeros = 0;
    for (let i = 0; i < 3; i++) {
      const y = 39 + 50 * i, k = keys[i];
      kids.push(el('rect', { x: 18, y, width: 108, height: 44, rx: 10, fill: '#fff', stroke: '#8d877a', 'stroke-dasharray': '6 4' }));
      if (k === undefined) continue;
      const v = q.f(rack[k]), p = [v[0], v.length > 1 ? v[1] : 0], n = Math.hypot(...p), off = n ? [-p[1] / n * 5 * (i - 1), -p[0] / n * 5 * (i - 1)] : 0;
      kids.push(el('text', { x: 72, y: y + 28, 'font-size': 16, 'text-anchor': 'middle', fill: COL[i] }, tup(rack[k])), Tales.arrow(138, y + 22, 164, y + 22, COL[i], 2.4), el('text', { x: 170, y: y + 28, 'font-size': 15, fill: nought(v) ? '#9a7415' : COL[i] }, v.length > 1 ? tup(v) : n0(v[0])));
      if (n) kids.push(Tales.arrow(X + off[0], Y + off[1], X + K * p[0] + off[0], Y - K * p[1] + off[1], COL[i], 3.6)); else kids.push(el('circle', { cx: X, cy: Y, r: 10 + 5 * zeros++, fill: 'none', stroke: COL[i], 'stroke-width': 2.4 }));
    }
    kids.push(el('circle', { cx: X, cy: Y, r: 4.5, fill: GOLD, stroke: INK }), el('text', { x: 72, y: 222, 'font-size': 14, 'text-anchor': 'middle', fill: INK }, vi ? 'hộp ba ngăn' : 'the box'));
    svg.replaceChildren(...kids); pick.forEach((b, i) => b.setAttribute('aria-pressed', i === g)); rods.forEach((b, i) => b.setAttribute('aria-pressed', keys.includes(i)));
    page.textContent = (vi ? 'Trong sổ: ' : 'In the book: ') + (done.some(Boolean) ? gates.map((q, i) => done[i] ? `${q.name}: 3 = ${q.out} + ${3 - q.out}` : '').filter(Boolean).join(' · ') : (vi ? 'chưa có dòng nào.' : 'no line yet.'));
  }
  box.append(svg, say, el('div', { class: 'row' }, ...pick), el('div', { class: 'row' }, ...rods), el('div', { class: 'row' }, write), page); draw(); hint();
});
