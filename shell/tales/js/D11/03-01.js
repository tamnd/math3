Tales.start('one-grumbler', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c';
  const START = [[-5, -5, 4, 6], [3, 1, 1, -6], [2, 4, -4, 1]], LID = 42, FEW = 3, MOST = 6;      // the numbers of sums.py
  let frame, turns, marks;
  const m = v => v < 0 ? `−${-v}` : String(v), sum = a => a.reduce((x, y) => x + y, 0), total = () => sum(frame.map(sum));
  const sums = () => [...frame.map((r, i) => ({ k: 'r', n: i, v: sum(r) })), ...frame[0].map((_, j) => ({ k: 'c', n: j, v: sum(frame.map(r => r[j])) }))];
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('A frame with twelve discs in three rows of four', 'Một cái khung có mười hai cái đĩa, xếp ba hàng, mỗi hàng bốn cái') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), Y = v => 262 - 222 * v / LID;
  const name = q => q.k === 'r' ? t(`Row ${q.n + 1}`, `Hàng ${q.n + 1}`) : t(`Column ${q.n + 1}`, `Cột ${q.n + 1}`);
  function draw() {
    const X = 30, U = 58, T = 34;
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 284, rx: 8, fill: '#fbf4e4', stroke: '#6b4526', 'stroke-width': 3 }),
      el('rect', { x: X - 10, y: T - 10, width: 4 * U + 20, height: 3 * U + 20, rx: 10, fill: '#b98a55', stroke: '#6b4526', 'stroke-width': 4 }));
    frame.forEach((row, i) => row.forEach((v, j) => svg.append(el('circle', { cx: X + U * (j + .5), cy: T + U * (i + .5), r: 23, fill: v < 0 ? '#f1b9a6' : '#fff8ea', stroke: INK, 'stroke-width': 2 }),
      el('text', { x: X + U * (j + .5), y: T + U * (i + .5) + 9, 'text-anchor': 'middle', 'font-size': 25, fill: INK }, m(v)))));
    svg.append(el('line', { x1: 380, y1: 40, x2: 380, y2: 262, stroke: '#d8d2c2', 'stroke-width': 14, 'stroke-linecap': 'round' }), el('line', { x1: 362, y1: Y(LID), x2: 398, y2: Y(LID), stroke: '#8a5a2b', 'stroke-width': 6 }),
      ...marks.map((v, i) => el('line', { x1: i === marks.length - 1 ? 362 : 371, y1: Y(v), x2: i === marks.length - 1 ? 398 : 389, y2: Y(v), stroke: i === marks.length - 1 ? RED : INK, 'stroke-width': i === marks.length - 1 ? 6 : 3 })),
      el('text', { x: 380, y: 32, 'text-anchor': 'middle', 'font-size': 19, fill: '#8a5a2b' }, String(LID)));
    sums().forEach((q, i) => {
      const row = q.k === 'r', cx = row ? X + 4 * U + 41 : X + U * (q.n + .5), cy = row ? T + U * (q.n + .5) : T + 3 * U + 41, bad = q.v < 0;
      const g = el('g', { 'data-n': i, role: 'button', tabindex: bad ? 0 : -1, 'aria-disabled': !bad, style: bad ? 'cursor:pointer' : '', 'aria-label': `${name(q)}: ${m(q.v)}` },
        el('rect', { x: cx - 24, y: cy - 24, width: 48, height: 48, fill: 'transparent' }),
        el('rect', { x: cx - 21, y: cy - 21, width: 42, height: 42, rx: 6, fill: bad ? RED : '#e6efe2', stroke: INK, 'stroke-width': 1.6 }),
        el('text', { x: cx, y: cy + 8, 'text-anchor': 'middle', 'font-size': 23, fill: bad ? '#fff' : INK }, m(q.v)));
      g.addEventListener('click', () => touch(q));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(q); (box.querySelector(`[data-n="${i}"][tabindex="0"]`) || box.querySelector('[data-n][tabindex="0"]') || box.querySelector('button'))?.focus(); } });
      svg.append(g);
    });
  }
  function touch(q) {
    if (q.v >= 0) { say.textContent = t(`${name(q)} makes ${m(q.v)}. That is not below nought, so you may not turn it.`, `${name(q)} có tổng ${m(q.v)}. Tổng ấy không âm, nên không được lật.`); return; }
    const old = total();
    frame = frame.map((r, i) => r.map((v, j) => (q.k === 'r' ? i : j) === q.n ? -v : v)); turns += 1; marks.push(total());
    const left = sums().filter(x => x.v < 0).length;
    const head = t(`${name(q)} made ${m(q.v)}, and now it makes ${-q.v}. The sum of all goes from ${old} to ${total()}.`, `${name(q)} có tổng ${m(q.v)}, bây giờ là ${-q.v}. Tổng của tất cả đi từ ${old} lên ${total()}.`);
    if (left) say.textContent = head + t(` It grumbles in ${left} ${left === 1 ? 'place' : 'places'}.`, ` Nó còn càu nhàu ở ${left} chỗ.`);
    else say.textContent = head + t(` Quiet, after ${turns} turns. `, ` Im rồi, sau ${turns} lần lật. `) + (turns === FEW ? t('Nobody can do it with fewer. Can you make it last longer?', 'Không ai làm được với ít lần hơn. Bạn có kéo dài được lâu hơn không?') : turns === MOST ? t('Nobody can make it last longer.', 'Không ai kéo dài được lâu hơn thế.') : t(`The shortest way has ${FEW} turns and the longest has ${MOST}.`, `Đường ngắn nhất có ${FEW} lần lật, đường dài nhất có ${MOST} lần.`));
    draw();
  }
  function begin() {
    frame = START.map(r => [...r]); turns = 0; marks = [total()];
    say.textContent = t('One place is red. Touch it, and that row turns over.', 'Có một chỗ màu đỏ. Hãy chạm vào đó, và hàng ấy lật.');
    draw();
  }
  box.append(svg, say, el('div', { class: 'row' }, button(t('Start again', 'Chơi lại từ đầu'), begin)));
  begin();
});
