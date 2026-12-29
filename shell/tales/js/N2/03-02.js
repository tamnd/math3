Tales.start('long-rope', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', LAST = 40;
  // the Long Bend of sums.py in lengths of 100 metres. A peg can stand at the times -1 + k/20
  const bend = s => [3 * s * s, 3 * s - s ** 3], at = k => bend(-1 + k / 20), num = (v, d) => Tales.num(v, d);
  const all = () => [0, ...pegs, LAST], step = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const rope = () => 100 * all().slice(1).reduce((sum, k, i) => sum + step(at(all()[i]), at(k)), 0);
  function worst() {
    const T = all(), out = { d: 0, p: at(0) };
    for (let i = 1; i < T.length; i++) {
      const A = at(T[i - 1]), B = at(T[i]), n = 40;
      for (let j = 0; j <= n; j++) {
        const p = bend(-1 + (T[i - 1] + (T[i] - T[i - 1]) * j / n) / 20), d = 100 * Math.abs((B[0] - A[0]) * (p[1] - A[1]) - (B[1] - A[1]) * (p[0] - A[0])) / step(A, B);
        if (d > out.d) Object.assign(out, { d, p, A, B });
      }
    }
    return out;
  }
  const count = n => pegs.length === n ? '' : t(`Between the ends there must be ${n}, and you have ${pegs.length}.`, `Giữa hai đầu phải có đúng ${n} cọc, mà bạn đang có ${pegs.length}.`);
  const JOBS = [
    { from: 6, ok: () => pegs.length === 1 && pegs[0] === 20,
      tell: ['Job 1. Both ends have a peg. Put in one more, so that the rope becomes as long as it can with one peg.', 'Việc 1. Hai đầu đã có cọc. Bạn đóng thêm một cọc, sao cho dây dài nhất có thể với một cọc.'],
      no: () => count(1) || t('There is a place for it that needs more rope.', 'Có chỗ khác tốn nhiều dây hơn.'),
      end: ['Right, at the back of the bend, 721 metres. But at the worst place the rope is still 73 metres away.', 'Đúng rồi, ở tận trong cùng của khúc cua, 721 mét. Nhưng có chỗ dây vẫn cách đường những 73 mét.'] },
    { from: 20, ok: () => pegs.length === 3 && rope() >= 780,
      tell: ['Job 2. Now three pegs between the ends, and at least 780 metres of rope.', 'Việc 2. Giờ là ba cọc ở giữa hai đầu, và ít nhất 780 mét dây.'],
      no: () => count(3) || t(`Only ${num(Math.floor(rope()), 0)} metres. Two of the pegs are too near to each other.`, `Mới được ${num(Math.floor(rope()), 0)} mét. Có hai cọc gần nhau quá.`),
      end: ['Right. One peg gave 321 metres more than none, and two more pegs give only 59.', 'Đúng rồi. Cọc đầu tiên thêm được 321 mét, còn hai cọc nữa chỉ thêm được 59.'] },
    { from: 20, ok: () => pegs.length === 4 && worst().d < 13,
      tell: ['Job 3. Four pegs between the ends, and the rope must nowhere be more than 13 metres from the path. The blue dot shows the worst place.', 'Việc 3. Bốn cọc ở giữa hai đầu, và không chỗ nào dây được cách đường quá 13 mét. Chấm xanh chỉ chỗ tệ nhất.'],
      no: () => count(4) || t(`At the blue dot it is ${num(worst().d, 1)} metres.`, `Ở chấm xanh là ${num(worst().d, 1)} mét.`),
      end: ['Right. And this time there is no peg at the back of the bend, where the first one was the best.', 'Đúng rồi. Mà lần này không có cọc nào ở trong cùng khúc cua, chỗ tốt nhất cho cọc đầu tiên.'] },
    { from: 20, never: true, ok: () => false,
      tell: ['Job 4. Edmund has sold somebody 801 metres for this path. Put in pegs until all of it is used, or say that it cannot be done.', 'Việc 4. Edmund đã bán cho ai đó 801 mét dây cho con đường này. Bạn đóng cọc cho đến khi dùng hết dây, hoặc nói rằng không làm được.'],
      no: () => t(`${num(801 - rope(), 1)} metres are still on the ground.`, `Còn ${num(801 - rope(), 1)} mét nằm dưới đất.`),
      end: ['Right. With a peg everywhere it is 799.8, and with a million pegs it is still not over 800.', 'Đúng rồi. Chỗ nào cũng đóng cọc thì được 799,8 mét, và có một triệu cọc cũng không quá được 800.'] }];
  let job = 0, now = 0, won = false, pegs = [];
  const svg = el('svg', { viewBox: '0 0 380 300', role: 'img', 'aria-label': t('The Long Bend with pegs, and the rope from peg to peg', 'Khúc Cua Dài với các cọc, và sợi dây đi từ cọc này sang cọc kia') });
  const facts = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), P = p => [60 + 82 * p[0], 150 - 62 * p[1]], f = n => n.toFixed(1);
  const way = Q => 'M' + Q.map(p => P(p).map(f).join(' ')).join(' L'), dot = (p, r, more) => el('circle', { cx: f(P(p)[0]), cy: f(P(p)[1]), r, ...more });
  function draw() {
    const w = worst(), here = pegs.includes(now);
    svg.replaceChildren(el('rect', { width: 380, height: 300, fill: '#f7fafb' }),
      el('path', { d: way(Array.from({ length: 81 }, (_, k) => bend(-1 + k / 40))), fill: 'none', stroke: '#b9c6cf', 'stroke-width': 11, 'stroke-linecap': 'round' }),
      el('path', { d: way(all().map(at)), fill: 'none', stroke: RED, 'stroke-width': 3 }),
      dot(w.p, 5, { fill: BLUE }), ...all().map(k => dot(at(k), pegs.length > 12 ? 3 : 5.5, { fill: INK })),
      dot(at(now), 11, { fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': here ? 'none' : '4 3' }),
      el('text', { x: 365, y: 158, 'font-size': 27, fill: RED, 'text-anchor': 'end' }, `${num(rope(), 1)} m`));
    facts.textContent = t(`Rope: ${num(rope(), 1)} metres. Pegs between the ends: ${pegs.length}. At the worst place ${num(w.d, 1)} metres from the path.`, `Dây: ${num(rope(), 1)} mét. Số cọc giữa hai đầu: ${pegs.length}. Chỗ tệ nhất cách đường ${num(w.d, 1)} mét.`);
    move.value = now; move.setAttribute('aria-valuetext', t(`place ${now} of 39`, `chỗ ${now} trong 39`)); move.disabled = won;
    peg.textContent = here ? t('Peg out', 'Nhổ cọc') : t('Peg in', 'Đóng cọc'); many.textContent = pegs.length ? t('All pegs out', 'Nhổ hết cọc') : t('Pegs everywhere', 'Đóng khắp nơi');
    for (const b of [peg, many, check, never]) b.style.display = won ? 'none' : '';
    next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  const button = (s, act, name) => el('button', { type: 'button', onclick: act, ...(name && { 'aria-label': name }) }, s);
  const go = k => { if (won) return; now = Math.max(1, Math.min(LAST - 1, k)); draw(); };
  const move = el('input', { type: 'range', name: 'place', min: 1, max: LAST - 1, step: 1, value: 1, 'aria-label': t('The place on the path', 'Chỗ trên đường'), oninput: () => go(Number(move.value)) });
  const peg = button('', () => { pegs = pegs.includes(now) ? pegs.filter(k => k !== now) : [...pegs, now].sort((a, b) => a - b); draw(); });
  const many = button('', () => { pegs = pegs.length ? [] : Array.from({ length: LAST - 1 }, (_, k) => k + 1); draw(); });
  const check = button(t('Is this right?', 'Đúng chưa?'), () => { won = JOBS[job].ok(); say.textContent = won ? JOBS[job].end[vi ? 1 : 0] : JOBS[job].no(); draw(); });
  const never = button(t('That cannot be done', 'Không làm được'), () => { won = Boolean(JOBS[job].never); say.textContent = won ? JOBS[job].end[vi ? 1 : 0] : t('It can be done. Try other places for the pegs.', 'Làm được đấy. Bạn thử đóng cọc ở chỗ khác xem.'); draw(); });
  function begin() { won = false; pegs = []; now = JOBS[job].from; say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, facts, say,
    el('div', { class: 'row' }, button('←', () => go(now - 1), t('back along the path', 'lùi trên đường')), move, button('→', () => go(now + 1), t('on along the path', 'tiến trên đường'))),
    el('div', { class: 'row' }, peg, many, check, never, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
