Tales.start('both-sides', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 300, INK = '#3b3a36', IRON = '#6d7680', PAPER = '#fffdf7', OIL = '#a9772e', RED = '#c2410c', BLUE = '#1d4ed8', TIN = '#c9ced3', GREEN = '#15803d';
  const m = n => String(n).replace('-', '−'), name = g => g.map(m).join(vi ? '; ' : ', '), dot = (a, b) => a.reduce((s, x, i) => s + x * b[i], 0);
  const ROWS = [[1, 2, 1], [2, 4, 2], [1, 1, 0]], GONE = [1, -1, 1];
  const WANT = [[0, 1, 1], [1, 0, 0], [2, 3, 1], [1, 1, 1], [1, 0, -1]];
  let j = 0, D = [1, 1, 1], B = [0, 0, 0], k = 0, seen = [], solved = false; const done = [false, false, false];
  const pots = () => ROWS.map(r => dot(r, D)), front = () => [0, 1, 2].map(i => B.reduce((s, b, r) => s + b * ROWS[r][i], 0)), can = g => dot(g, GONE) === 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The small machine with its dials, its pots and the strips', 'Cái máy nhỏ với các mặt số, các bình và các nhãn') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), rowA = el('div', { class: 'row' }), rowB = el('div', { class: 'row' });
  const TABS = [t('In front', 'Đằng trước'), t('Behind', 'Đằng sau'), t('One pot less', 'Bớt một bình')];
  const tabs = TABS.map((s, i) => el('button', { type: 'button', onclick: () => open(i) }, s));
  const mk = (A, i, s, fn, lim) => el('span', { style: 'white-space:nowrap' }, s + ' ', ...[[-1, '−'], [1, '+']].map(([d, c]) => el('button', { type: 'button', 'aria-label': `${s} ${c}`, onclick: () => { if (Math.abs(A[i] + d) > lim) return; A[i] += d; fn(); draw(); } }, c)));
  function turned() {
    const p = pots(), z = D.every(v => !v), n = p.filter(v => !v).length;
    if (z) say.textContent = t('All dials on nought. Then the pots are empty, of course. That does not count.', 'Mặt số nào cũng ở số không thì tất nhiên bình rỗng. Thế thì không tính.');
    else if (n === 3) { done[0] = true; say.textContent = t(`Found: ${name(D)}. The dials are turned and all pots are empty. There is only this one direction. So of three dials 3 − 1 = 2 are left.`, `Tìm ra rồi: ${name(D)}. Mặt số thì đã xoay mà bình nào cũng rỗng. Chỉ có đúng một chiều như thế. Vậy ba mặt số còn lại 3 − 1 = 2.`); }
    else if (!p[2]) say.textContent = t('The third pot is empty. Dial 1 and dial 2 cancel each other there. Now try dial 3.', 'Bình thứ ba rỗng. Ở đó mặt 1 và mặt 2 trừ nhau hết. Giờ thử mặt 3 xem.');
    else if (!p[0]) say.textContent = t('The first pot is empty, and the second one with it. That is always so. Now the third pot.', 'Bình thứ nhất rỗng, và bình thứ hai cũng rỗng theo. Lúc nào cũng thế. Còn bình thứ ba.');
    else say.textContent = t('There is still something in the pots.', 'Trong bình vẫn còn dầu.');
  }
  function wrote() {
    if (solved) return; const f = front(), w = WANT[k];
    if (f.every((v, i) => v === w[i])) finish(t(`It came out. And look: at the forgotten setting 1, −1, 1 this strip shows nought.`, `Ra rồi. Và bạn nhìn này: ở vị trí bị quên 1; −1; 1 thì nhãn này chỉ không.`));
    else say.textContent = t(`In front ${name(f)} comes out. Wanted is ${name(w)}.`, `Đằng trước ra ${name(f)}. Cần ${name(w)}.`);
  }
  function finish(s) { solved = true; if (!seen.includes(k)) seen.push(k); say.textContent = s; if (seen.length === WANT.length) { done[1] = true; say.textContent += ' ' + t('That was the last strip. Those that come out are exactly those that show nought there.', 'Đó là nhãn cuối cùng. Những nhãn ra được chính là những nhãn chỉ không ở chỗ ấy.'); } }
  function never() {
    if (solved) return; const w = WANT[k];
    if (can(w)) say.textContent = t(`But it can. At 1, −1, 1 the strip ${name(w)} shows nought. Search on.`, `Ra được đấy. Ở vị trí 1; −1; 1 nhãn ${name(w)} chỉ không. Bạn tìm tiếp đi.`);
    else finish(t(`Right. At 1, −1, 1 this strip shows ${m(dot(w, GONE))}, but there all pots are empty. No gauge behind can know anything about it.`, `Đúng. Ở vị trí 1; −1; 1 nhãn này chỉ ${m(dot(w, GONE))}, mà lúc ấy bình nào cũng rỗng. Chẳng đồng hồ nào đằng sau biết được gì.`));
    draw();
  }
  function next() { k = (k + 1) % WANT.length; solved = false; B.fill(0); say.textContent = t(`Wanted is ${name(WANT[k])}. Can it come out in front?`, `Cần ${name(WANT[k])}. Nhãn này có ra được đằng trước không?`); draw(); }
  function count(n) {
    if (n === 1) { done[2] = true; say.textContent = t('Right, one. The second strip only says the first one twice. In front two directions are forgotten, for example 1, 0, −1 and 2, −1, 0. And 3 − 2 = 1.', 'Đúng, một. Nhãn thứ hai chỉ nói lại nhãn thứ nhất hai lần. Đằng trước thì hai chiều bị quên, chẳng hạn 1; 0; −1 và 2; −1; 0. Và 3 − 2 = 1.'); }
    else say.textContent = n === 2 ? t('There are two strips. But look at them side by side. Does the second one say anything that the first one does not?', 'Đúng là có hai nhãn. Nhưng bạn đặt chúng cạnh nhau mà xem. Nhãn thứ hai có nói gì mà nhãn thứ nhất chưa nói không?') : t('That is the number of dials, and there are only two strips.', 'Đó là số mặt số, mà ở đây chỉ có hai nhãn.');
    draw();
  }
  function open(i) {
    j = i; rowA.replaceChildren(); rowB.replaceChildren();
    if (i === 0) { D = [1, 1, 1]; rowA.append(...[0, 1, 2].map(x => mk(D, x, t(`Dial ${x + 1}`, `Mặt ${x + 1}`), turned, 5))); say.textContent = t('Turn the dials until all three pots are empty. But not all dials may stand on nought.', 'Xoay các mặt số cho đến khi cả ba bình đều rỗng. Nhưng không được để tất cả các mặt ở số không.'); }
    if (i === 1) { k = 0; solved = false; seen = []; B = [0, 0, 0]; rowA.append(...[0, 1, 2].map(x => mk(B, x, t(`Pot ${x + 1}`, `Bình ${x + 1}`), wrote, 4))); rowB.append(el('button', { type: 'button', onclick: never }, t('It cannot come out', 'Không ra được')), el('button', { type: 'button', onclick: next }, t('Next strip', 'Nhãn tiếp theo'))); say.textContent = t('Write a label behind, so that 0, 1, 1 comes out in front.', 'Hãy viết một nhãn ở đằng sau, sao cho đằng trước ra 0; 1; 1.'); }
    if (i === 2) { rowA.append(...[1, 2, 3].map(n => el('button', { type: 'button', onclick: () => count(n) }, String(n)))); say.textContent = t('The third pot is gone. How many of the strips still say something new?', 'Bình thứ ba bị mang đi rồi. Trong các nhãn còn lại, mấy cái nói điều mới?'); }
    draw();
  }
  function draw() {
    const q = [el('rect', { width: W, height: H, fill: '#f6f1e3' })], n = j === 2 ? 2 : 3;
    const txt = (x, y, s, z, c = INK, a = 'middle') => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': a, fill: c }, s);
    const strip = (x, y, a, c = INK, z = 34) => { q.push(el('rect', { x: x - a.length * z / 2 - 5, y: y - 19, width: a.length * z + 10, height: 38, rx: 4, fill: TIN, stroke: c, 'stroke-width': c === INK ? 1.6 : 3 })); a.forEach((v, i) => q.push(el('rect', { x: x - a.length * z / 2 + i * z + 2, y: y - 14, width: z - 4, height: 28, fill: PAPER, stroke: INK }), txt(x - a.length * z / 2 + i * z + z / 2, y + 6, m(v), 17, c))); };
    const Y = i => 52 + i * 62, p = pots();
    for (let i = 0; i < n; i++) {
      strip(j ? 214 : 226, Y(i), ROWS[i], j === 2 && done[2] && i === 1 ? IRON : INK);
      const x = 350, lab = j === 1, v = lab ? B[i] : p[i], f = Math.min(40, Math.abs(p[i]) * 3);
      q.push(el('rect', { x: x - 24, y: Y(i) - 25, width: 48, height: 50, rx: 5, fill: PAPER, stroke: j === 0 && !v ? GREEN : INK, 'stroke-width': j === 0 && !v ? 4 : 2.2 }));
      if (j === 0 && f) q.push(el('rect', { x: x - 21, y: Y(i) + 22 - f, width: 42, height: f, rx: 3, fill: OIL, opacity: .55 }));
      if (j < 2) q.push(txt(x, Y(i) + 7, m(v), 20, lab ? RED : INK));
      q.push(el('line', { x1: j ? 274 : 286, y1: Y(i), x2: 324, y2: Y(i), stroke: IRON, 'stroke-width': 2.4 }));
      if (lab) q.push(txt(394, Y(i) + 7, '×', 18, IRON));
    }
    if (j !== 1) for (let i = 0; i < 3; i++) q.push(el('circle', { cx: 62, cy: Y(i), r: 25, fill: PAPER, stroke: INK, 'stroke-width': 3.5 }), txt(62, Y(i) + 8, j ? '' : m(D[i]), 22), el('line', { x1: 90, y1: Y(i), x2: j ? 154 : 166, y2: 114, stroke: '#b7a48c', 'stroke-width': 2.4 }));
    if (j === 1) {
      const f = front(), w = WANT[k], ok = solved && can(w);
      q.push(el('line', { x1: 14, y1: 216, x2: W - 14, y2: 216, stroke: '#c9c2b0', 'stroke-width': 2 }));
      strip(110, 258, w, solved ? (ok ? GREEN : IRON) : BLUE); strip(350, 258, f, ok ? GREEN : RED);
      q.push(txt(230, 266, ok ? '=' : solved ? '≠' : '?', 26));
    } else if (j === 0) { const z = p.every(v => !v) && D.some(v => v); q.push(txt(230, 262, z ? '3 − 1 = 2' : t('What is forgotten?', 'Cái gì bị quên?'), 22, z ? GREEN : IRON)); }
    else q.push(txt(230, 240, done[2] ? '3 − 2 = 1' : t('How many are new?', 'Mấy cái mới?'), 22, done[2] ? GREEN : IRON));
    svg.replaceChildren(...q);
    shows.textContent = j === 0 ? t(`Dials ${name(D)}. Pots ${name(p)}.`, `Mặt số ${name(D)}. Bình ${name(p)}.`) : j === 1 ? t(`Behind ${name(B)}. In front ${name(front())}. Strip ${k + 1} of ${WANT.length}.`, `Đằng sau ${name(B)}. Đằng trước ${name(front())}. Nhãn ${k + 1} trên ${WANT.length}.`) : t('Two gauges behind, three dials in front.', 'Đằng sau hai đồng hồ, đằng trước ba mặt số.');
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = TABS[i] + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, rowA, rowB, say); open(0);
});
