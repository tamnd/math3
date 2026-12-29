Tales.start('rule-at-noon', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 290, INK = '#3b3a36', PALE = '#fffdf7', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#4d7c5a', MAX = 6;
  const HOURS = [9, 10, 11, 12], at = (r, x) => r[0] + r[1] * x + r[2] * x * x, minus = n => String(n).replace('-', '−');
  const JOBS = [
    { tab: t('One rule', 'Một điều luật'), from: [6, 1, 0], jam: [true, true, false], rules: [3], text: t('The first two wheels have come through the steam. Set the third one, so that the valve is shut at noon.', 'Hai bánh đầu đã qua được hơi nước. Hãy đặt bánh thứ ba sao cho giữa trưa van đóng.') },
    { tab: t('Two rules', 'Hai điều luật'), from: [0, 0, 0], jam: [false, false, false], rules: [1, 3], text: t('The valve must be shut at ten and at noon, but not all day. A valve below nought means that it lets something in.', 'Van phải đóng lúc mười giờ và lúc giữa trưa, nhưng không được đóng cả ngày. Van ở dưới số không nghĩa là nó hút vào.') },
    { tab: t('Three rules', 'Ba điều luật'), from: [0, 0, 0], jam: [false, false, false], rules: [1, 2, 3], text: t('The valve must be shut at ten, at eleven and at noon, but not all day.', 'Van phải đóng lúc mười giờ, mười một giờ và giữa trưa, nhưng không được đóng cả ngày.') }
  ];
  const WHY = [
    [t('the wheels have only whole numbers', 'bánh xe chỉ có số nguyên'), t('With halves and thirds it does not work either. Finer wheels are not a new direction.', 'Có cả một nửa và một phần ba thì cũng không được. Bánh xe mịn hơn không cho thêm chiều nào.')],
    [t('noon comes too soon after eleven', 'giữa trưa đến sớm quá, ngay sau mười một giờ'), t('Other hours would make no difference. Any three different hours do the same.', 'Đổi sang giờ khác cũng vậy thôi. Ba giờ khác nhau nào cũng thế.')],
    [t('three wheels, less three rules, is nought', 'ba bánh xe bớt ba điều luật thì còn không'), '']
  ];
  let j = 0, v = [6, 1, 0], why = false; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('What the valve does from nine to noon, and the three wheels', 'Cái van làm gì từ chín giờ đến giữa trưa, và ba bánh xe') });
  const task = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), reasons = el('div', { class: 'row' });
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q.tab)), NAME = ['1', 'x', 'x²'];
  const moves = [0, 1, 2].flatMap(i => [1, -1].map(d => el('button', { type: 'button', 'aria-label': t(`wheel ${NAME[i]} ${d > 0 ? 'up' : 'down'}`, `bánh ${NAME[i]} ${d > 0 ? 'lên' : 'xuống'}`), onclick: () => move(i, d) }, `${NAME[i]} ${d > 0 ? '+' : '−'}`)));
  const never = el('button', { type: 'button', onclick: () => {
    if (j === 2) { why = true; say.textContent = t('Right. And why not?', 'Đúng. Vì sao lại không?'); draw(); } else say.textContent = j ? t('It can be done. Put the third wheel on 1, and look for the others.', 'Làm được đấy. Bạn để bánh thứ ba ở 1, rồi tìm hai bánh kia.') : t('It can be done. At noon the third wheel counts nine times.', 'Làm được đấy. Giữa trưa thì bánh thứ ba được tính chín lần.');
  } }, t('It cannot be done', 'Không làm được'));
  WHY.forEach(([n, r], i) => reasons.append(el('button', { type: 'button', onclick: () => { say.textContent = r || t('Yes. Each new rule takes one direction away. After three of them only the valve that is always shut is left.', 'Đúng. Mỗi điều luật mới lấy đi một chiều. Sau ba điều thì chỉ còn cái van lúc nào cũng đóng.'); if (i === 2) { done[2] = true; draw(); } } }, n)));
  function open(i) { j = i; v = [...JOBS[i].from]; why = false; say.textContent = t('Turn a wheel.', 'Hãy xoay một bánh xe.'); draw(); }
  function move(i, d) {
    const q = JOBS[j];
    if (q.jam[i]) { say.textContent = t('This number has come through the steam. It stays.', 'Con số này đã đi qua hơi nước. Nó đứng yên.'); return; }
    if (Math.abs(v[i] + d) > MAX) { say.textContent = t('The wheel does not turn any further.', 'Bánh xe không xoay thêm được nữa.'); return; }
    v[i] += d; const ok = q.rules.every(x => at(v, x) === 0), nil = v.every(x => x === 0);
    say.textContent = HOURS.map((h, x) => `${h}: ${minus(at(v, x))}`).join(' · ') + '. ';
    if (ok && nil) say.textContent += t('All rules are kept, but the valve does nothing all day.', 'Luật nào cũng giữ, nhưng cả ngày cái van chẳng làm gì.');
    else if (ok) { done[j] = true; say.textContent += j ? t('Both rules are kept. All other answers are multiples of this one, so one signal is enough.', 'Cả hai luật đều được giữ. Mọi đáp số khác đều là bội của nó, nên một tín hiệu là đủ.') : t('At noon the valve is shut. No other number does it, and nobody had to send it.', 'Giữa trưa van đóng. Không còn số nào khác làm được, mà cũng chẳng ai phải gửi nó đi.'); }
    draw();
  }
  function draw() {
    const q = JOBS[j], X = x => 60 + 74 * x, Y = y => 104 - 9 * Math.max(-10, Math.min(10, y)), k = [el('rect', { width: W, height: H, fill: '#2f343b' }), el('rect', { x: 20, y: 8, width: 300, height: 192, fill: '#eef2f3' })];
    const T = (x, y, s, z = 15, c = PALE, m = {}) => el('text', { x, y, 'font-size': z, 'text-anchor': 'middle', fill: c, ...m }, s);
    k.push(el('line', { x1: 26, y1: Y(0), x2: 314, y2: Y(0), stroke: INK, 'stroke-width': 1.6 }));
    let d = ''; for (let i = 0; i <= 60; i++) { const y = at(v, i / 20); d += Math.abs(y) > 10.4 ? '' : `${d && Math.abs(at(v, (i - 1) / 20)) <= 10.4 ? 'L' : 'M'}${X(i / 20)} ${Y(y)} `; }
    if (d) k.push(el('path', { d, fill: 'none', stroke: BLUE, 'stroke-width': 3 }));
    HOURS.forEach((h, x) => {
      const y = at(v, x), rule = q.rules.includes(x);
      if (rule) k.push(el('rect', { x: X(x) - 9, y: Y(0) - 9, width: 18, height: 18, fill: 'none', stroke: y === 0 ? GREEN : RED, 'stroke-width': 3 }));
      if (Math.abs(y) <= 10) k.push(el('circle', { cx: X(x), cy: Y(y), r: 5.5, fill: INK })); else k.push(T(X(x), y > 0 ? 24 : 194, y > 0 ? '▲' : '▼', 14, INK));
      k.push(T(X(x), 222, h, 16), T(X(x), 244, minus(y), 17, rule ? (y === 0 ? '#9ed0ab' : '#ffb089') : PALE, { 'font-weight': 700 }));
    });
    k.push(T(388, 24, q.rules.map(x => `${HOURS[x]}: 0`).join('  '), 14));
    [0, 1, 2].forEach(i => k.push(el('circle', { cx: 372, cy: 66 + 72 * i, r: 27, fill: q.jam[i] ? '#c9ced3' : '#dfb95a', stroke: PALE, 'stroke-width': 2, 'stroke-dasharray': '7 4' }), T(372, 74 + 72 * i, minus(v[i]), 23, INK, { 'font-weight': 700 }), T(424, 72 + 72 * i, NAME[i], 19)));
    k.push(T(W / 2, 276, `${minus(v[0])} ${v[1] < 0 ? '−' : '+'} ${Math.abs(v[1])}x ${v[2] < 0 ? '−' : '+'} ${Math.abs(v[2])}x²`, 19));
    svg.replaceChildren(...k); task.textContent = q.text; reasons.style.display = why && j === 2 ? '' : 'none';
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === j); b.textContent = JOBS[i].tab + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), task, svg, el('div', { class: 'row' }, ...moves), say, el('div', { class: 'row' }, never), reasons); open(0);
});
