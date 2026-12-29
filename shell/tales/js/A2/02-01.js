Tales.start('slat-finder', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 250, K = 21, R = 28;
  const X = s => 241 + K * s, Y = y => 70 + R * y, INK = '#3b3a36', GOLD = '#c79a2b', RED = '#c2410c', PALE = '#fffdf7', n0 = x => num(x, 0), name = h => `(${h[0]}${vi ? '; ' : ', '}${h[1]})`;
  const JOBS = [
    { lamp: 2, want: [3], tab: t('Mark 3', 'Vạch 3'), text: t('Find all holes whose pin throws its shadow on 3.', 'Hãy tìm mọi lỗ mà kim cắm vào thì bóng rơi lên số 3.') },
    { lamp: 2, want: [0], tab: t('Mark 0', 'Vạch 0'), text: t('Find all holes whose pin throws its shadow on 0.', 'Hãy tìm mọi lỗ mà kim cắm vào thì bóng rơi lên số 0.') },
    { lamp: 1, want: [3], tab: t('Another lamp', 'Đèn chỗ khác'), text: t('Somebody has moved the lamp. Now the light goes only one hole to the left for each row. Find all holes for the mark 3 again.', 'Có người dời cái đèn. Bây giờ qua mỗi hàng ánh sáng chỉ lệch sang trái một lỗ. Hãy tìm lại mọi lỗ cho số 3.') },
    { lamp: 2, want: [1, 4], tab: t('Two at once', 'Hai số một lúc'), text: t('Find one hole whose pin throws its shadow on 1 and on 4 at the same time.', 'Hãy tìm một lỗ mà kim cắm vào thì bóng rơi lên số 1 và cả số 4 cùng một lúc.') }
  ];
  const WHY = [
    [t('1 and 4 are too far apart', '1 và 4 cách nhau xa quá'), t('Then 1 and 2 ought to work, and they are neighbours. Try it. The distance is not the reason.', 'Thế thì 1 và 2 phải được chứ, chúng ở sát nhau mà. Bạn thử xem. Lý do không phải vì xa.')],
    [t('the table is too small', 'cái bàn bé quá'), t('Think of a table without an edge. Then each slat is longer, but it still runs beside the next one and never comes near it.', 'Cứ tưởng tượng một cái bàn không có mép. Nan mành sẽ dài thêm, nhưng nó vẫn chạy bên cạnh nan kia và chẳng bao giờ lại gần.')],
    [t('each pin throws one shadow', 'mỗi cây kim chỉ có một bóng'), '']
  ];
  let j = 0, cur = [5, 1], last = null, got = [], why = false; const done = JOBS.map(() => false);
  const mark = h => h[0] - JOBS[j].lamp * h[1], all = () => { const r = []; for (let x = 0; x < 10; x++) for (let y = 0; y < 6; y++) if (mark([x, y]) === JOBS[j].want[0]) r.push([x, y]); return r; };
  const has = h => got.some(p => p[0] === h[0] && p[1] === h[1]);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'group', tabindex: 0, 'aria-label': t('The signal table from above. The arrow keys move a ring, and Enter puts in a pin', 'Bàn tín hiệu nhìn từ trên xuống. Phím mũi tên dời cái vòng, phím Enter cắm kim') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), task = el('p'), reasons = el('div', { class: 'row' });
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q.tab));
  const never = el('button', { type: 'button', onclick: () => {
    if (j < 3) { say.textContent = t(`It can be done. You have found ${got.length}, and there are more. From a pin that is right, go along the light.`, `Làm được đấy. Bạn đã tìm ra ${got.length} lỗ, và vẫn còn nữa. Từ một cây kim đúng, hãy đi dọc theo ánh sáng.`); if (got.length === all().length) say.textContent = t('But you have done it already.', 'Nhưng bạn đã làm xong rồi mà.'); return; }
    why = true; say.textContent = t('Good. And why not?', 'Được. Thế vì sao không?'); draw();
  } }, t('It cannot be done', 'Không làm được'));
  function open(i) { j = i; got = []; last = null; why = false; say.textContent = t('Put a pin into a hole.', 'Hãy cắm kim vào một lỗ.'); draw(); }
  function put(h) {
    cur = last = h; const s = mark(h), q = JOBS[j];
    if (j === 3) say.textContent = q.want.includes(s) ? t(`The pin in ${name(h)} throws its shadow on ${n0(s)}. That is one half of the order. Where is the other half?`, `Kim ở ${name(h)} có bóng rơi lên số ${n0(s)}. Thế là được một nửa lệnh. Còn nửa kia đâu?`) : t(`The pin in ${name(h)} throws its shadow on ${n0(s)}, and nowhere else.`, `Kim ở ${name(h)} có bóng rơi lên số ${n0(s)}, ngoài ra không rơi vào đâu nữa.`);
    else if (s !== q.want[0]) say.textContent = t(`The pin in ${name(h)} throws its shadow on ${n0(s)}. That is another slat. It lies ${Math.abs(s - q.want[0])} to the side of the one you want.`, `Kim ở ${name(h)} có bóng rơi lên số ${n0(s)}. Đó là một nan mành khác, lệch ${Math.abs(s - q.want[0])} vạch so với nan bạn cần.`);
    else if (has(h)) say.textContent = t('There is a pin in this hole already.', 'Lỗ này có kim rồi.');
    else {
      got.push(h); const left = all().length - got.length;
      say.textContent = left ? t(`Right, ${name(h)} says ${n0(s)}. There ${left === 1 ? 'is one more' : `are ${left} more`} on this slat.`, `Đúng, ${name(h)} cho số ${n0(s)}. Trên nan mành này còn ${left} lỗ nữa.`) : t(`That is the whole slat, ${got.length} holes and one signal. `, `Thế là đủ cả nan mành: ${got.length} lỗ mà chỉ một tín hiệu. `) + [t('Each one is two to the right and one row back from the one before.', 'Lỗ sau cách lỗ trước hai lỗ sang phải và một hàng ra xa.'), t('This one goes through the corner. All other slats are this one, pushed to the side.', 'Nan này đi qua góc bàn. Mọi nan khác đều là nó, đẩy sang bên.'), t('With another lamp the slats run another way. The lamp decides what is forgotten.', 'Đèn khác thì nan mành chạy hướng khác. Cái đèn quyết định điều gì bị quên.')][j];
      if (!left) done[j] = true;
    }
    draw();
  }
  WHY.forEach(([a, b], i) => reasons.append(el('button', { type: 'button', onclick: () => { if (i < 2) { say.textContent = b; return; } done[3] = true; say.textContent = t('Yes. A hole on two slats would need two shadows. So no two slats ever meet, and no hole is left out.', 'Đúng. Lỗ nào nằm trên hai nan thì phải có hai bóng. Vì thế chẳng nan nào chạm nan nào, và cũng không lỗ nào bị bỏ sót.'); draw(); } }, a)));
  svg.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) { cur = [Math.min(9, Math.max(0, cur[0] + d[0])), Math.min(5, Math.max(0, cur[1] + d[1]))]; draw(); } else if (e.key === 'Enter' || e.key === ' ') put(cur); else return;
    e.preventDefault();
  });
  function draw() {
    const q = JOBS[j], kids = [el('rect', { width: W, height: H, fill: '#2f333b' }), el('rect', { width: W, height: 58, fill: '#eef2f3' })];
    const lit = last ? mark(last) : null;
    for (let s = -10; s < 10; s++) { const w = q.want.includes(s); if (w) kids.push(el('rect', { x: X(s) - 10, y: 8, width: 20, height: 20, rx: 3, fill: PALE, stroke: RED, 'stroke-width': 2 })); kids.push(el('text', { x: X(s), y: 22, 'font-size': 12, 'text-anchor': 'middle', fill: w ? RED : INK, 'font-weight': w || s === lit ? 700 : 400 }, n0(s))); }
    kids.push(el('rect', { x: X(0) - 14, y: 58, width: 9 * K + 28, height: 5 * R + 26, fill: '#dfe3e6', stroke: INK, 'stroke-width': 1.6 }));
    if (lit !== null) { kids.push(el('rect', { x: X(lit) - 3, y: 32, width: 6, height: 27, fill: '#7d858c' })); if (last[1]) kids.push(el('line', { x1: X(last[0]), y1: Y(last[1]), x2: X(lit), y2: Y(0), stroke: '#e0a800', 'stroke-width': 5, opacity: .6 })); }
    for (let x = 0; x < 10; x++) for (let y = 0; y < 6; y++) {
      const h = [x, y], on = has(h), here = last && last[0] === x && last[1] === y;
      kids.push(el('circle', { cx: X(x), cy: Y(y), r: on || here ? 7 : 3.4, fill: on || here ? INK : '#8b939b' }));
      if (on) kids.push(el('circle', { cx: X(x), cy: Y(y), r: 2.6, fill: '#ffd95e' }));
      if (cur[0] === x && cur[1] === y) kids.push(el('circle', { cx: X(x), cy: Y(y), r: 10, fill: 'none', stroke: GOLD, 'stroke-width': 2 }));
      kids.push(el('rect', { x: X(x) - K / 2, y: Y(y) - R / 2, width: K, height: R, fill: 'transparent', style: 'cursor:pointer', onclick: () => put(h) }));
    }
    for (let x = 0; x < 10; x++) kids.push(el('text', { x: X(x), y: 243, 'font-size': 12, 'text-anchor': 'middle', fill: PALE }, x));
    for (let y = 0; y < 6; y++) kids.push(el('text', { x: X(0) - 24, y: Y(y) + 4, 'font-size': 12, 'text-anchor': 'middle', fill: PALE }, y));
    kids.push(el('text', { x: 100, y: 130, 'font-size': 15, 'text-anchor': 'middle', fill: PALE }, t('Shadow on', 'Bóng rơi lên')), el('text', { x: 100, y: 166, 'font-size': 30, 'text-anchor': 'middle', fill: PALE }, lit === null ? '?' : n0(lit)));
    svg.replaceChildren(...kids); task.textContent = q.text; reasons.style.display = why && j === 3 ? '' : 'none';
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === j); b.textContent = JOBS[i].tab + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), task, svg, say, el('div', { class: 'row' }, never), reasons); open(0);
});
