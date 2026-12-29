Tales.start('two-listeners', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', BLUE = '#1d4ed8', SHOWN = 8;
  // the five animals of sums.py: the place at sound k, and where they come to
  const JOBS = [
    { at: k => [64 / 2 ** (k - 1), 48 / 2 ** (k - 1)], to: [0, 0],
      name: ['a slow, low bell', 'một tiếng chuông trầm và chậm'],
      end: ['It is the old ewe. Both numbers go to nought, so she comes to the post.', 'Đó là cừu già. Cả hai số cùng về không, nên nó đến cây cọc.'] },
    { at: k => [60 / k, 40 * (k % 2)], to: null,
      name: ['a clear, quick bell', 'một tiếng chuông trong và nhanh'],
      end: ['It is Certainly. The east number goes to nought, but the north number jumps for ever.', 'Đó là Chắc Chắn. Số đông về không, nhưng số bắc cứ nhảy mãi.'] },
    { at: k => [40 + 40 / k, 30 - 30 / k], to: [40, 30],
      name: ['a bell with a crack', 'một tiếng chuông nứt'],
      end: ['It comes to the place 40, 30. A place need not be the post.', 'Nó đến nơi có số 40, 30. Nơi đến đâu cứ phải là cây cọc.'] },
    { at: k => [50 * Math.cos(k * Math.PI / 5), 50 * Math.sin(k * Math.PI / 5)], to: null,
      name: ['a bell that never tires', 'một tiếng chuông không biết mệt'],
      end: ['It walks in a circle. The distance to the post is always 50, and still it comes to no place.', 'Nó đi vòng tròn. Lúc nào cũng cách cọc 50, vậy mà không đến nơi nào cả.'] },
    { at: k => [(k % 2 ? -1 : 1) * 60 / k, 40 / k], to: [0, 0],
      name: ['a bell that staggers', 'một tiếng chuông loạng choạng'],
      end: ['It jumps from side to side, but the jumps go to nought too. It comes to the post. All five animals are heard.', 'Nó nhảy từ bên này sang bên kia, nhưng bước nhảy cũng nhỏ dần về không. Nó đến cây cọc. Bạn đã nghe đủ năm con.'] }];
  let job = 0, heard = 1, guess = null, right = 0;
  const S = 1.72, X = 232, Y = 134, px = ([a, b]) => [X + a * S, Y - b * S];
  const svg = el('svg', { viewBox: '0 0 418 268', role: 'img', 'aria-label': t('A list with the numbers of the two listeners, and a map in the fog', 'Bảng ghi số của hai người nghe, và một tấm bản đồ trong sương') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const word = (x, y, s, c, anchor, size) => el('text', { x, y, fill: c, 'font-size': size || 14, 'text-anchor': anchor || 'middle' }, s);
  const show = x => { const r = Math.abs(x) < 0.05 ? 0 : x; return Tales.num(r, 1).replace(/[.,]0$/, '').replace('-', '−'); };
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const more = button(t('Next sound', 'Tiếng tiếp theo'), () => { heard = Math.min(SHOWN + 1, heard + 1); if (heard > SHOWN) say.textContent = t('After that you listened until sound 100. Now decide.', 'Sau đó bạn nghe đến tận tiếng thứ 100. Giờ hãy quyết định.'); draw(); });
  const yes = button(t('It comes to a place', 'Nó đến một nơi'), () => decide(true)), no = button(t('It comes to none', 'Nó không đến nơi nào'), () => decide(false));
  const next = button(t('Next animal', 'Con tiếp theo'), () => { job += 1; begin(); });
  function draw() {
    const j = JOBS[job], open = guess !== null, rows = [];
    for (let k = 1; k <= Math.min(heard, SHOWN); k += 1) rows.push(k);
    if (heard > SHOWN) rows.push(100);
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 268, fill: '#fffdf8' }), el('rect', { x: 128, y: 0, width: 290, height: 268, fill: open ? '#dcebd0' : '#e4ebee' }));
    svg.append(word(52, 22, t('east', 'đông'), BLUE), word(104, 22, t('north', 'bắc'), RED));
    rows.forEach((k, i) => { const p = j.at(k), y = 46 + i * 24 + (k === 100 ? 6 : 0); svg.append(word(6, y, String(k), '#77736a', 'start', 11), word(72, y, show(p[0]), BLUE, 'end'), word(122, y, show(p[1]), RED, 'end')); });
    svg.append(el('line', { x1: X, y1: Y, x2: 412, y2: Y, stroke: BLUE, 'stroke-width': 2 }), el('line', { x1: X, y1: Y, x2: X, y2: 14, stroke: RED, 'stroke-width': 2 }), el('rect', { x: X - 5, y: Y - 11, width: 10, height: 22, rx: 2, fill: '#b08a5a', stroke: INK }));
    if (!open) svg.append(...[[180, 60], [300, 90], [350, 200], [200, 210], [270, 160]].map(([x, y]) => el('ellipse', { cx: x, cy: y, rx: 70, ry: 26, fill: '#fff', opacity: .7 })), word(273, 232, t('fog', 'sương mù'), '#77736a'));
    else {
      if (j.to) { const [x, y] = px(j.to); svg.append(el('circle', { cx: x, cy: y, r: 15, fill: 'none', stroke: GREEN, 'stroke-width': 4 })); }
      const p = []; for (let k = 1; k <= 60; k += 1) p.push(px(j.at(k)));
      svg.append(el('polyline', { points: p.slice(0, 14).map(q => q.join(',')).join(' '), fill: 'none', stroke: INK, 'stroke-width': 1, opacity: .4 }));
      p.forEach(([x, y], i) => svg.append(el('circle', { cx: x, cy: y, r: Math.max(2, 5.5 - i * .4), fill: INK })));
    }
    more.style.display = !open && heard <= SHOWN ? '' : 'none';
    yes.style.display = no.style.display = open ? 'none' : '';
    next.style.display = open && job < JOBS.length - 1 ? '' : 'none';
  }
  function decide(g) {
    const j = JOBS[job], good = g === !!j.to; guess = g; if (good) right += 1;
    say.textContent = (good ? t('Right. ', 'Đúng rồi. ') : t('Look at the map. ', 'Hãy nhìn bản đồ. ')) + t(...j.end) + (job === JOBS.length - 1 ? t(` You were right ${right} times out of 5.`, ` Bạn đoán đúng ${right} trên 5 lần.`) : '');
    draw();
  }
  function begin() { heard = 1; guess = null; say.textContent = t(`Animal ${job + 1}: ${JOBS[job].name[0]}. Where is it going?`, `Con thứ ${job + 1}: ${JOBS[job].name[1]}. Nó đang đi đâu?`); draw(); }
  box.append(svg, say, el('div', { class: 'row' }, more, yes, no, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; right = 0; begin(); })));
  begin();
});
