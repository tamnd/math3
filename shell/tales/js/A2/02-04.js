Tales.start('ring-and-net', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 330, INK = '#3b3a36', PALE = '#fffdf7', RED = '#c2410c', GOLD = '#c79a2b', GREEN = '#4d7c5a', START = [5, 1, 1], TOP = [9, 5, 3];
  const JOBS = [
    [t('Nobody notices', 'Không ai hay'), t('Bring the ring to another place, so that the net and the chain show the same as at the beginning.', 'Hãy đưa cái vòng sang chỗ khác, sao cho cả lưới lẫn xích đều chỉ như lúc đầu.')],
    [t('Only the net', 'Chỉ lưới biết'), t('Move the ring so that the shadow on the net is somewhere else, but the chain shows the same as at the beginning.', 'Hãy dời cái vòng sao cho bóng trên lưới sang chỗ khác, còn xích vẫn chỉ như lúc đầu.')],
    [t('Only the chain', 'Chỉ xích biết'), t('Move the ring so that the shadow on the net is where it was at the beginning, but the chain shows something else.', 'Hãy dời cái vòng sao cho bóng trên lưới vẫn ở chỗ lúc đầu, còn xích thì chỉ số khác.')]
  ];
  const WHY = [
    [t('the table is too small', 'cái bàn nhỏ quá'), t('On a larger table the ring would have more places, and it still would not work. The size is not the reason.', 'Bàn to hơn thì vòng có nhiều chỗ hơn, và vẫn không được. Lý do không nằm ở cỡ bàn.')],
    [t('Gilmirk sees only the net', 'Gilmirk chỉ nhìn thấy cái lưới'), ''],
    [t('the second lamp is weaker', 'ngọn đèn thứ hai yếu hơn'), t('It is the same lamp as the first one. Ask what the man beside it can see.', 'Nó giống hệt ngọn đèn thứ nhất. Bạn hãy hỏi người ngồi cạnh nó nhìn thấy gì.')]
  ];
  let j = 0, v = [...START], why = false; const done = [false, false, false];
  const net = r => [r[0] - 2 * r[1], r[2]], mark = r => r[0] - 2 * r[1] - 2 * r[2], minus = n => String(n).replace('-', '−'), S = net(START), M = mark(START);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('The table with the ring, the net and the chain', 'Cái bàn có vòng, cái lưới và sợi xích') });
  const task = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), reasons = el('div', { class: 'row' });
  const tabs = JOBS.map((q, i) => el('button', { type: 'button', onclick: () => open(i) }, q[0]));
  const NAMES = [[t('right', 'phải'), 0, 1], [t('left', 'trái'), 0, -1], [t('back', 'lùi'), 1, 1], [t('forward', 'tiến'), 1, -1], [t('up', 'lên'), 2, 1], [t('down', 'xuống'), 2, -1]];
  const moves = NAMES.map(([n, i, d]) => el('button', { type: 'button', onclick: () => move(i, d) }, n));
  const never = el('button', { type: 'button', onclick: () => {
    if (j === 2) { why = true; say.textContent = t('Right. Alice did not find a way either. Why not?', 'Đúng. Alice cũng không tìm ra cách nào. Vì sao thế?'); draw(); } else say.textContent = j ? t('It can be done. Two to the right for the chain, and then something else than one back.', 'Làm được đấy. Sang phải hai cho cái xích, rồi làm gì đó khác với lùi một.') : t('It can be done. Think of the slat on the table.', 'Làm được đấy. Bạn hãy nghĩ đến nan mành trên bàn.');
  } }, t('It cannot be done', 'Không làm được'));
  WHY.forEach(([n, r], i) => reasons.append(el('button', { type: 'button', onclick: () => { say.textContent = r || t('Yes. If the net shows the same, then he does the same. What the first curtain has forgotten, the second one can never bring back.', 'Đúng. Lưới vẫn thế thì ông cũng làm y như thế. Cái gì lớp màn thứ nhất đã quên thì lớp thứ hai không bao giờ lấy lại được.'); if (i === 1) { done[2] = true; draw(); } } }, n)));
  function open(i) { j = i; v = [...START]; why = false; say.textContent = t('Move the ring.', 'Hãy dời cái vòng.'); draw(); }
  function move(i, d) {
    if (v[i] + d < 0 || v[i] + d > TOP[i]) { say.textContent = t('The ring does not go any further there.', 'Phía ấy cái vòng không đi thêm được nữa.'); return; }
    v[i] += d; const home = v.every((x, k) => x === START[k]), a = String(net(v)) === String(S), b = mark(v) === M;
    say.textContent = home ? t('The ring is back at the beginning.', 'Cái vòng lại về chỗ cũ.') : `${t('Net', 'Lưới')}: ${a ? t('the same', 'như cũ') : t('changed', 'đã đổi')}. ${t('Chain', 'Xích')}: ${b ? t('the same', 'như cũ') : t('changed', 'đã đổi')}. `;
    if (!home && j === 0 && a && b) { done[0] = true; say.textContent += t('Two to the right and one back, or the other way round. Both curtains have forgotten this.', 'Sang phải hai và lùi một, hoặc ngược lại. Cả hai lớp màn đều quên điều này.'); }
    if (j === 1 && !a && b) { done[1] = true; say.textContent += t('This is what the second curtain forgets and the first one does not.', 'Đây là điều mà lớp màn thứ hai quên còn lớp thứ nhất thì không.'); }
    draw();
  }
  function draw() {
    const k = [el('rect', { width: W, height: H, fill: '#2f343b' }), el('rect', { x: 18, y: 40, width: 199, height: 138, fill: '#dfe3e6', stroke: INK, 'stroke-width': 1.6 }), el('rect', { x: 236, y: 40, width: 214, height: 138, fill: '#eef2f3' })];
    const hx = x => 32 + 19 * x, hy = y => 54 + 22 * y, nx = p => 243 + 10.4 * (p + 10), ny = q => 160 - 32 * q, T = (x, y, s, z = 15, c = PALE, m = {}) => el('text', { x, y, 'font-size': z, 'text-anchor': 'middle', fill: c, ...m }, s), L = (x1, y1, x2, y2, c, w = 1) => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w });
    k.push(T(118, 26, t('table', 'bàn')), T(343, 26, t('net', 'lưới')));
    for (let x = 0; x < 10; x++) for (let y = 0; y < 6; y++) k.push(el('circle', { cx: hx(x), cy: hy(y), r: 3, fill: '#8b939b' }));
    k.push(el('circle', { cx: hx(START[0]), cy: hy(START[1]), r: 9, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }), el('circle', { cx: hx(v[0]), cy: hy(v[1]), r: 9, fill: 'none', stroke: GOLD, 'stroke-width': 5 }), el('circle', { cx: hx(v[0]), cy: hy(v[1]), r: 3.4, fill: INK }));
    for (let p = -10; p < 10; p++) k.push(L(nx(p), 52, nx(p), 170, p === 0 ? RED : '#8b6a3c', p === 0 ? 2.6 : p % 5 ? .8 : 1.6));
    for (let q = 0; q < 4; q++) k.push(L(240, ny(q), 446, ny(q), '#8b6a3c', 1));
    [-10, -5, 0, 5, 9].forEach(p => k.push(T(nx(p), 196, minus(p), 13)));
    const n = net(v), s = mark(v), same = String(n) === String(S);
    k.push(el('circle', { cx: nx(S[0]), cy: ny(S[1]), r: 11, fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-dasharray': '3 3' }), el('circle', { cx: nx(n[0]), cy: ny(n[1]), r: 7.5, fill: '#4b535c', stroke: same ? GREEN : RED, 'stroke-width': 2.4 }));
    k.push(T(118, 204, `${v[0]}, ${v[1]}, ${v[2]}`, 20, PALE, { 'font-weight': 700 }), T(118, 226, t(`notch ${v[2]}`, `nấc ${v[2]}`), 14), T(343, 222, `${minus(n[0])}, ${n[1]}`, 20, PALE, { 'font-weight': 700 }));
    k.push(T(W / 2, 256, t('chain', 'xích')), el('rect', { x: W / 2 - 36, y: 266, width: 72, height: 50, rx: 6, fill: PALE, stroke: s === M ? GREEN : RED, 'stroke-width': 4 }), T(W / 2, 301, minus(s), 28, INK, { 'font-weight': 700 }));
    svg.replaceChildren(...k); task.textContent = JOBS[j][1]; reasons.style.display = why && j === 2 ? '' : 'none';
    tabs.forEach((b, i) => { b.setAttribute('aria-pressed', i === j); b.textContent = JOBS[i][0] + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), task, svg, el('div', { class: 'row' }, ...moves), say, el('div', { class: 'row' }, never), reasons); open(0);
});
