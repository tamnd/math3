Tales.start('snow-roofs', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', BLUE = '#1d4ed8';
  const S = 42, at = ([a, b]) => [32 + a * S, 246 - b * S], less = (p, q) => [p[0] - q[0], p[1] - q[1]], SHED = [7, 5];
  // the four jobs of sums.py. In job 3 the board counts from the shed of Edmund
  const JOBS = [
    { from: [2, 2], to: [3, 1], nought: [0, 0],
      tell: ['Job 1. Barsev stands at the well, 2, 2. The hut is at 3, 1.', 'Việc 1. Barsev đứng ở giếng, 2, 2. Lán ở 3, 1.'],
      end: ['From the well it is one east and one south: where to, minus where from.', 'Từ giếng thì đó là một về đông, một về nam: nơi đến trừ nơi đi.'] },
    { from: [8, 4], to: [3, 1], nought: [0, 0],
      tell: ['Job 2. Barsev stands at 8, 4. The hut is still at 3, 1.', 'Việc 2. Barsev đứng ở 8, 4. Lán vẫn ở 3, 1.'],
      end: ['The hut has not moved, and the step is a different one, because he started somewhere else.', 'Lán không hề dời chỗ, vậy mà bước lại khác, vì ông xuất phát từ nơi khác.'] },
    { from: [1, 5], to: [3, 1], nought: SHED,
      tell: ['Job 3. Now Edmund reads out the numbers, and he counts from his own shed. Barsev stands at −6, 0 and the hut is at −4, −4.', 'Việc 3. Giờ Edmund đọc số, và ông đếm từ nhà kho của mình. Barsev đứng ở −6, 0 và lán ở −4, −4.'],
      end: ['Count from the clock, and Barsev was at 1, 5 and the hut is at 3, 1. All places have other numbers. The step is the same: 2, −4.', 'Nếu đếm từ đồng hồ thì Barsev ở 1, 5 và lán ở 3, 1. Nơi nào cũng đổi số. Riêng bước thì vẫn thế: 2, −4.'] },
    { from: [3, 1], to: [5, 3], also: SHED, nought: [0, 0],
      tell: ['Job 4. Barsev is in the hut at 3, 1. Send him to the middle between the hut and the shed at 7, 5.', 'Việc 4. Barsev ở lán 3, 1. Hãy đưa ông đến đúng giữa lán và nhà kho 7, 5.'],
      end: ['The whole step is 4, 4, and half of it is 2, 2. That is the First Hut. All loads are in the right place.', 'Cả bước là 4, 4, nửa bước là 2, 2. Đó chính là Lán Một. Mọi chuyến hàng đã ở đúng chỗ.'] }];
  let job = 0, here, step, trail, shouts, won;
  const minus = n => String(n).replace('-', '−'), pair = p => p.map(minus).join(', '), seen = p => pair(less(p, JOBS[job].nought));
  const svg = el('svg', { viewBox: '0 0 418 276', role: 'img', 'aria-label': t('A map with squares of snow. Barsev and the hut are on it', 'Bản đồ tuyết chia ô. Trên đó có Barsev và lán') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), east = el('b', {}), north = el('b', {});
  const line = (a, b, c, w, dash) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-dasharray': dash || 'none' });
  const word = (x, y, s, c, anchor) => el('text', { x, y, fill: c, 'font-size': 15, 'font-weight': 'bold', 'text-anchor': anchor || 'middle', 'paint-order': 'stroke', stroke: '#f7fafb', 'stroke-width': 4 }, s);
  function roof(p, c) {
    const [x, y] = at(p);
    return el('g', { transform: `translate(${x} ${y})` }, el('path', { d: 'M-17 9 L0 -8 L17 9 Z', fill: '#fff', stroke: c, 'stroke-width': 2.4, 'stroke-linejoin': 'round' }), el('rect', { x: -4, y: -16, width: 9, height: 15, fill: '#a5533a', stroke: INK }));
  }
  function draw() {
    const j = JOBS[job], o = at(j.nought), h = at(here);
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 276, fill: '#f7fafb' }));
    for (let i = 0; i < 10; i += 1) svg.append(line([32 + i * S, 36], [32 + i * S, 246], '#d8d2c2', 1));
    for (let i = 0; i < 6; i += 1) svg.append(line([32, 246 - i * S], [410, 246 - i * S], '#d8d2c2', 1));
    svg.append(line([o[0], 28], [o[0], 256], BLUE, 2), line([24, o[1]], [414, o[1]], BLUE, 2), el('circle', { cx: o[0], cy: o[1], r: 5, fill: BLUE }));
    trail.forEach(([a, b]) => svg.append(line(at(a), at(b), RED, 3, '3 7')));
    svg.append(roof(j.also ? [3, 1] : j.to, GREEN));
    if (j.also) svg.append(roof(j.also, INK));
    if (j.also && won) svg.append(roof(j.to, RED));
    // Barsev is a hat, a beard and a coat
    svg.append(el('g', { transform: `translate(${h[0]} ${h[1]})` }, el('path', { d: 'M-8 -2 H8 L11 18 H-11 Z', fill: '#8a5a3b', stroke: INK }), el('circle', { cx: 0, cy: -9, r: 7.5, fill: '#f0cba8' }), el('path', { d: 'M-7 -8 C-6 2 6 2 7 -8 C3 -5 -3 -5 -7 -8 Z', fill: '#7b5a3a' }), el('path', { d: 'M-7 -12 C-6 -22 6 -22 7 -12 Z M-12 -12 H12', fill: '#4d5a3a', stroke: '#4d5a3a', 'stroke-width': 3, 'stroke-linecap': 'round' })));
    svg.append(word(h[0] + (here[0] > 7 ? -16 : 18), h[1] - 16, seen(here), INK, here[0] > 7 ? 'end' : 'start'));
    const goal = j.also ? [3, 1] : j.to, g = at(goal);
    if (!won) svg.append(word(g[0], g[1] + 25, seen(goal), GREEN));
    if (j.also) svg.append(word(at(j.also)[0] + 18, at(j.also)[1] - 14, seen(j.also), INK, 'start'));
    east.textContent = minus(step[0]); north.textContent = minus(step[1]);
    next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
    call.style.display = won ? 'none' : '';
  }
  function shout() {
    const j = JOBS[job], to = [here[0] + step[0], here[1] + step[1]];
    if (!step[0] && !step[1]) { say.textContent = t('Nought and nought. Barsev nods and stays where he is.', 'Không và không. Barsev gật đầu rồi đứng yên.'); return; }
    if (to[0] < 0 || to[0] > 9 || to[1] < 0 || to[1] > 5) { say.textContent = t(`That would take him to ${seen(to)}, off the map. Barsev shakes his head. Try another step.`, `Đi thế thì ông đến ${seen(to)}, ra ngoài bản đồ mất. Barsev lắc đầu. Hãy thử bước khác.`); return; }
    const asPlace = String(step) === String(less(j.also ? [5, 3] : j.to, j.nought));
    trail.push([here, to]); here = to; shouts += 1;
    won = String(to) === String(j.to);
    if (won) say.textContent = t(`Barsev is there. Shouts: ${shouts}. ${j.end[0]}`, `Barsev đến nơi rồi. Số lần gọi: ${shouts}. ${j.end[1]}`);
    else say.textContent = (asPlace ? t('You called out the place, and he took it as a step. ', 'Bạn gọi tên một nơi, còn ông hiểu là một bước. ') : '') + t(`Now he stands at ${seen(here)}. Count from there.`, `Giờ ông đứng ở ${seen(here)}. Hãy tính từ đó.`);
    step = [0, 0]; draw();
  }
  function begin() {
    here = JOBS[job].from; step = [0, 0]; trail = []; shouts = 0; won = false;
    say.textContent = t(...JOBS[job].tell); draw();
  }
  const button = (s, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || s }, s);
  const turn = (k, d) => () => { if (won) return; step[k] = Math.max(-9, Math.min(9, step[k] + d)); draw(); };
  const call = button(t('Shout', 'Gọi to'), shout), next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say,
    el('div', { class: 'row' }, el('span', {}, t('to the east ', 'về phía đông '), east), button('−', turn(0, -1), t('one less to the east', 'bớt một về đông')), button('+', turn(0, 1), t('one more to the east', 'thêm một về đông'))),
    el('div', { class: 'row' }, el('span', {}, t('to the north ', 'về phía bắc '), north), button('−', turn(1, -1), t('one less to the north', 'bớt một về bắc')), button('+', turn(1, 1), t('one more to the north', 'thêm một về bắc'))),
    el('div', { class: 'row' }, call, next, button(t('This job again', 'Làm lại việc này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
