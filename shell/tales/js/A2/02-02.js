Tales.start('two-orders', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 272, K = 23, R = 28;
  const X = x => 34 + K * x, Y = y => 72 + R * y, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#4d7c5a', PALE = '#fffdf7', name = h => `(${h[0]}${vi ? '; ' : ', '}${h[1]})`;
  const SLAT = s => { const r = []; for (let y = 0; y < 6; y++) if (s + 2 * y < 10) r.push([s + 2 * y, y]); return r; }, A = SLAT(3), B = SLAT(2);
  const JOBS = [
    [t('Three sums', 'Ba cách cộng'), t('The orders are 3 (round) and 2 (square). Choose one pin of each, until you have found three different holes for the sum.', 'Hai lệnh là 3 (tròn) và 2 (vuông). Mỗi lệnh chọn một cây kim, cho đến khi bạn tìm được ba lỗ khác nhau làm tổng.')],
    [t('Make it go wrong', 'Làm cho sai'), t('Choose two pins so that the shadow of the sum does not fall on 5.', 'Hãy chọn hai cây kim sao cho bóng của tổng không rơi vào số 5.')],
    [t('The pots', 'Mấy cái xô'), t('Now Gilmirk has made the rule. He sends "0" for 0 and 1, and "2" for 2 and 3. Take one number from the pot 0 and one from the pot 2. Find two choices whose sums belong in different pots.', 'Bây giờ là luật của Gilmirk. 0 và 1 ông đều gửi là "0", 2 và 3 ông đều gửi là "2". Hãy lấy một số trong xô 0 và một số trong xô 2. Tìm hai cách lấy mà tổng rơi vào hai xô khác nhau.')]
  ];
  const WHY = [
    [t('16 is too few pairs', 'mới có 16 cặp thì ít quá'), t('With a larger table there would be more pairs. They would all give 5 as well. The number of pairs is not the reason.', 'Bàn to hơn thì có nhiều cặp hơn, và cặp nào cũng vẫn ra 5. Lý do không nằm ở số cặp.')],
    [t('two walks along the light are again one', 'hai quãng đi dọc ánh sáng cộng lại vẫn là đi dọc ánh sáng'), ''],
    [t('3 and 2 are small', '3 và 2 bé'), t('Large orders behave in the same way. And the numbers of Gilmirk are small too. Look at the third job.', 'Lệnh lớn cũng y như vậy. Mà số của Gilmirk cũng bé đấy thôi. Bạn xem việc thứ ba.')]
  ];
  let j = 0, a = null, b = null, why = false, seen = []; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The table with the pins of two orders, and the hole of the sum', 'Cái bàn với kim của hai lệnh, và lỗ của tổng') });
  const task = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), rowA = el('div', { class: 'row' }), rowB = el('div', { class: 'row' }), reasons = el('div', { class: 'row' });
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q[0]));
  const never = el('button', { type: 'button', onclick: () => {
    if (j === 1) { why = true; say.textContent = t('Right, nobody has ever managed it. But why?', 'Đúng, chưa ai làm được cả. Nhưng vì sao?'); draw(); } else say.textContent = j ? t('It can be done. Begin with the two smallest numbers, and then take the two largest.', 'Làm được đấy. Lấy hai số bé nhất trước, rồi lấy hai số lớn nhất.') : t(`It can be done. You have ${seen.length} so far.`, `Làm được đấy. Đến giờ bạn có ${seen.length} lỗ.`);
  } }, t('It cannot be done', 'Không làm được'));
  WHY.forEach(([n, r], i) => reasons.append(el('button', { type: 'button', onclick: () => { say.textContent = r || t('Yes. The other pin is a walk along the light away, in both orders. Together this is again a walk along the light, and the shadow does not notice it.', 'Đúng. Ở lệnh nào cũng vậy, cây kim kia chỉ cách một quãng dọc theo ánh sáng. Cộng lại vẫn là một quãng dọc theo ánh sáng, và cái bóng không hay biết gì.'); if (i === 1) { done[1] = true; draw(); } } }, n)));
  function open(i) { j = i; a = b = null; why = false; seen = []; say.textContent = t('Choose one from each row.', 'Mỗi hàng chọn một.'); draw(); }
  function pick(first, v) {
    if (first) a = v; else b = v;
    if (a === null || b === null) { draw(); return; }
    if (j < 2) {
      const s = [A[a][0] + B[b][0], A[a][1] + B[b][1]], off = s[0] > 9 || s[1] > 5, fresh = !seen.includes(String(s)); if (fresh) seen.push(String(s));
      say.textContent = `${name(A[a])} + ${name(B[b])} = ${name(s)}. ` + (off ? t('This hole is on the floor, and its shadow falls on 5. ', 'Lỗ này nằm dưới sàn, và bóng của nó rơi vào số 5. ') : t('The shadow falls on 5. ', 'Bóng rơi vào số 5. '));
      if (j === 0) { if (seen.length > 2) { done[0] = true; say.textContent += t('Three different holes, and one shadow. The two orders have one sum after all.', 'Ba lỗ khác nhau mà chỉ một cái bóng. Vậy là hai lệnh vẫn có đúng một tổng.'); } else say.textContent += fresh ? t(`This is hole number ${seen.length}.`, `Đây là lỗ thứ ${seen.length}.`) : t('You have had this hole before.', 'Lỗ này bạn đã có rồi.'); } else say.textContent += t('That did not go wrong.', 'Chưa sai được.');
    } else {
      const s = a + 2 + b, pot = s < 4 ? 2 : 4; if (!seen.includes(pot)) seen.push(pot);
      say.textContent = `${a} + ${2 + b} = ${s}. ` + t(`This belongs in the pot ${pot}. `, `Số này thuộc về xô ${pot}. `);
      if (seen.length > 1) { done[2] = true; say.textContent += t('The same two pots, and two answers. So one cannot add these pots. A small difference does not stay small.', 'Vẫn hai cái xô ấy mà ra hai câu trả lời. Vậy là không cộng những cái xô này được. Khác nhau một tí, cộng lại thì không còn là một tí.'); }
    }
    draw();
  }
  function table() {
    const k = [el('rect', { width: W, height: H, fill: '#2f333b' }), el('rect', { width: W, height: 58, fill: '#eef2f3' })], c = (x, y, r, f, m = {}) => el('circle', { cx: X(x), cy: Y(y), r, fill: f, ...m }), q = (x, y, r, f, m = {}) => el('rect', { x: X(x) - r, y: Y(y) - r, width: 2 * r, height: 2 * r, fill: f, ...m });
    k.push(el('rect', { x: X(0) - 14, y: 58, width: 9 * K + 28, height: 5 * R + 28, fill: '#dfe3e6', stroke: INK, 'stroke-width': 1.6 }));
    const s = a !== null && b !== null ? [A[a][0] + B[b][0], A[a][1] + B[b][1]] : null;
    for (let x = 0; x < 10; x++) k.push(el('text', { x: X(x), y: 24, 'font-size': 14, 'text-anchor': 'middle', fill: s && x === 5 ? RED : INK, 'font-weight': s && x === 5 ? 700 : 400 }, x));
    if (s) k.push(el('rect', { x: X(5) - 3, y: 32, width: 6, height: 28, fill: '#7d858c' }), el('line', { x1: X(s[0]), y1: Y(s[1]), x2: X(5), y2: Y(0), stroke: '#ffd95e', 'stroke-width': 8, opacity: .7 }));
    for (let x = 0; x < 18; x++) for (let y = 0; y < 7; y++) k.push(c(x, y, 2.6, x < 10 && y < 6 ? '#8b939b' : '#6b727a'));
    A.forEach((h, i) => k.push(c(...h, a === i ? 9 : 5.5, BLUE, { stroke: a === i ? INK : PALE, 'stroke-width': a === i ? 3 : 1 })));
    B.forEach((h, i) => k.push(q(...h, b === i ? 8 : 5, GREEN, { stroke: b === i ? INK : PALE, 'stroke-width': b === i ? 3 : 1 })));
    if (s) k.push(c(...s, 10, 'none', { stroke: RED, 'stroke-width': 3 }), c(...s, 4, RED));
    return k;
  }
  function pots() {
    const k = [el('rect', { width: W, height: H, fill: '#f6f1e3' })], hit = a !== null && b !== null ? (a + 2 + b < 4 ? 2 : 4) : null;
    [0, 2, 4].forEach((n, i) => {
      const x = 90 + 140 * i;
      k.push(el('path', { d: `M${x - 54} 60 L${x + 54} 60 L${x + 42} 150 L${x - 42} 150 Z`, fill: '#8d959c', stroke: hit === n ? RED : INK, 'stroke-width': hit === n ? 5 : 2 }), el('text', { x, y: 42, 'font-size': 20, 'text-anchor': 'middle', 'font-weight': 700, fill: INK }, n));
      [n, n + 1].forEach((v, m) => { const on = (i === 0 && a === m) || (i === 1 && b === m); k.push(el('circle', { cx: x - 22 + 44 * m, cy: 104, r: 17, fill: on ? '#ffd95e' : PALE, stroke: INK, 'stroke-width': on ? 3.5 : 1.4 }), el('text', { x: x - 22 + 44 * m, y: 111, 'font-size': 19, 'text-anchor': 'middle', fill: INK }, v)); });
    });
    k.push(el('text', { x: W / 2, y: 220, 'font-size': 28, 'text-anchor': 'middle', fill: hit ? RED : INK }, `${a === null ? '?' : a} + ${b === null ? '?' : 2 + b} = ${hit ? a + 2 + b : '?'}`));
    return k;
  }
  function draw() {
    svg.replaceChildren(...(j < 2 ? table() : pots())); task.textContent = JOBS[j][1]; reasons.style.display = why && j === 1 ? '' : 'none';
    const mk = (first, cur) => (j < 2 ? (first ? A : B).map(name) : first ? ['0', '1'] : ['2', '3']).map((n, i) => el('button', { type: 'button', 'aria-pressed': cur === i, 'aria-label': `${first ? t('first', 'thứ nhất') : t('second', 'thứ hai')}: ${n}`, onclick: () => { pick(first, i); (first ? rowA : rowB).children[i + 1].focus(); } }, n));
    rowA.replaceChildren(el('span', {}, j < 2 ? '3 ●' : '0:'), ...mk(true, a)); rowB.replaceChildren(el('span', {}, j < 2 ? '2 ■' : '2:'), ...mk(false, b));
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = JOBS[i][0] + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), task, svg, rowA, rowB, say, el('div', { class: 'row' }, never), reasons); open(0);
});
