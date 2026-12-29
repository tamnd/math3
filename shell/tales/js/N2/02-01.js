Tales.start('how-much-room', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', WIRE = '#5d6b75';
  const ROPES = [90, 9, 0.9, 0.09], NAMES = [['90 m', '90 m'], ['9 m', '9 m'], ['90 cm', '90 cm'], ['9 cm', '9 cm']], R = 62, CX = 200, CY = 118;
  // the five jobs of sums.py: the distance of the place in lengths, and the longest rope that fits, or −1 for none
  const JOBS = [
    { d: 2, best: 0,
      tell: ['Job 1. A sheep stands 2 lengths from the post.', 'Việc 1. Một con cừu đứng cách cây cọc 2 đoạn.'],
      end: ['There are 100 metres to the wire.', 'Từ đó ra rào còn 100 mét.'] },
    { d: 2.9, best: 1,
      tell: ['Job 2. Edmund goes nearer to the wire: 2.9 lengths.', 'Việc 2. Edmund ra gần rào hơn: 2,9 đoạn.'],
      end: ['There are 10 metres to the wire.', 'Từ đó ra rào còn 10 mét.'] },
    { d: 2.99, best: 2,
      tell: ['Job 3. Nearer still: 2.99 lengths. "Now you have no room," says Edmund.', 'Việc 3. Gần hơn nữa: 2,99 đoạn. "Giờ thì hết chỗ nhé," Edmund nói.'],
      end: ['One metre is left, and that is room enough for a short rope. Edmund can go as near as he likes. You only need a shorter rope.', 'Còn một mét, đủ chỗ cho một sợi dây ngắn. Edmund ra gần bao nhiêu cũng được. Bạn chỉ cần dây ngắn hơn.'] },
    { d: 3, best: -1,
      tell: ['Job 4. Edmund puts his finger on the wire: 3 lengths.', 'Việc 4. Edmund đặt ngón tay lên đúng sợi dây thép: 3 đoạn.'],
      end: ['Each circle has a piece in and a piece out, also the smallest. This is the edge.', 'Vòng nào cũng có một phần ở trong và một phần ở ngoài, kể cả vòng nhỏ nhất. Đây chính là biên.'] },
    { d: 3.02, best: 2, out: true,
      tell: ['Job 5. Alice stands outside, 3.02 lengths from the post. Now the rope must stay outside.', 'Việc 5. Alice đứng ở ngoài, cách cây cọc 3,02 đoạn. Lần này sợi dây phải nằm hẳn ở ngoài.'],
      end: ['Alice is out by 2 metres, so she has room too. All five jobs are done.', 'Alice ở ngoài rào 2 mét, nên cô cũng có chỗ. Xong cả năm việc.'] }];
  let job = 0, rope = 0, won = false, tried = new Set();
  const svg = el('svg', { viewBox: '0 0 418 246', role: 'img', 'aria-label': t('A place near the fence with a circle around it', 'Một nơi gần hàng rào và một vòng tròn quanh nó') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const word = (x, y, s, c, anchor) => el('text', { x, y, fill: c, 'font-size': 15, 'font-weight': 'bold', 'text-anchor': anchor || 'middle', 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 4 }, s);
  const button = (s, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || s }, s);
  const ropes = NAMES.map((n, i) => button(vi ? n[1] : n[0], () => walk(i), t(`Walk around with ${n[0]} of rope`, `Đi một vòng với sợi dây ${n[1]}`)));
  const none = button(t('No rope helps', 'Dây nào cũng không được'), () => never());
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  // the circle has always the same size on the screen, and the fence moves: this is a magnifying glass
  function draw() {
    const j = JOBS[job], scale = R / ROPES[rope], x = Math.max(-400, Math.min(900, CX + (3 - j.d) * 100 * scale)), big = 300 * scale;
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 246, fill: '#dfe3dc' }));
    if (big < 4000) svg.append(el('circle', { cx: x - big, cy: CY, r: big, fill: '#dcebd0', stroke: WIRE, 'stroke-width': 4 }));
    else svg.append(el('rect', { x: -20, y: -20, width: Math.max(0, x + 20), height: 290, fill: '#dcebd0' }), el('line', { x1: x, y1: -10, x2: x, y2: 260, stroke: WIRE, 'stroke-width': 4 }));
    const fits = j.best >= 0 && rope >= j.best, c = fits ? GREEN : RED;
    svg.append(el('circle', { cx: CX, cy: CY, r: R, fill: c, 'fill-opacity': .16, stroke: c, 'stroke-width': 3.4 }), el('line', { x1: CX, y1: CY, x2: CX, y2: CY - R, stroke: c, 'stroke-width': 2.4 }), el('circle', { cx: CX, cy: CY, r: 6, fill: INK }));
    svg.append(word(CX + 8, CY - 28, NAMES[rope][vi ? 1 : 0], c, 'start'));
    if (x > 60) svg.append(word(Math.min(56, x - 40), 230, t('in', 'trong'), INK));
    if (x < 360) svg.append(word(Math.max(372, x + 40), 230, t('out', 'ngoài'), INK));
    next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  function walk(i) {
    const j = JOBS[job]; rope = i; tried.add(i);
    if (won) { say.textContent = t('Look as long as you like. The job is done.', 'Cứ xem thoải mái. Việc này xong rồi.'); draw(); return; }
    if (i === j.best) { won = true; say.textContent = t(`Right, that is the longest one that fits. ${j.end[0]}`, `Đúng, đó là sợi dài nhất còn vừa. ${j.end[1]}`); }
    else if (j.best < 0) say.textContent = tried.size > 3 ? t('A piece in, a piece out. You have tried them all.', 'Một phần trong, một phần ngoài. Bạn đã thử hết các sợi rồi.') : t('You cross the wire. A piece of the circle is in and a piece is out.', 'Bạn bước qua rào mất rồi. Một phần vòng tròn ở trong, một phần ở ngoài.');
    else if (i < j.best) say.textContent = t('Too long. You cross the wire.', 'Dài quá. Bạn bước qua rào mất rồi.');
    else say.textContent = t('It fits, but there is a longer one that fits too.', 'Vừa đấy, nhưng còn sợi dài hơn cũng vừa.');
    draw();
  }
  function never() {
    const j = JOBS[job];
    if (won) return;
    if (j.best < 0) { won = true; rope = 3; say.textContent = t(`Right. ${j.end[0]}`, `Đúng. ${j.end[1]}`); }
    else say.textContent = t('There is some room between this place and the wire. Try a shorter rope.', 'Giữa nơi này và rào vẫn còn chỗ. Hãy thử sợi ngắn hơn.');
    draw();
  }
  function begin() { rope = 0; won = false; tried = new Set(); say.textContent = t(...JOBS[job].tell); draw(); }
  box.append(svg, say, el('div', { class: 'row' }, ...ropes), el('div', { class: 'row' }, none, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
