Tales.start('small-box', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36';
  // the small boxes of sums.py; 6 is the hole
  const JOBS = [[1, 3, 5, 4, 2, 6], [1, 2, 3, 5, 4, 6], [2, 3, 6, 1, 4, 5], [4, 1, 6, 2, 3, 5]], GOAL = '1,2,3,4,5,6';
  let job = 0, s, count, step, tick;                          // step: play, show, won
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('A box with five tiles and a hole', 'Một cái hộp có năm miếng gỗ và một ô trống') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (x, f) => el('button', { type: 'button', onclick: f }, x), txt = (x, y, v, size, c = INK) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: c }, v);
  const wrong = a => a.reduce((n, x, i) => n + a.slice(i + 1).filter(y => y < x).length, 0), home = a => { const i = a.indexOf(6); return (i < 3 ? 1 : 0) + 2 - i % 3; };
  const near = (i, j) => (Math.abs(i - j) === 3) || (Math.abs(i - j) === 1 && Math.floor(i / 3) === Math.floor(j / 3));
  const swap = (a, i) => { const b = [...a], h = b.indexOf(6); [b[i], b[h]] = [b[h], b[i]]; return b; };
  const spots = a => a.map((_, i) => i).filter(i => near(i, a.indexOf(6)));
  // the first push of a shortest way to the goal, or null if there is no way
  function way(a) {
    const from = { [GOAL]: null }, q = [GOAL.split(',').map(Number)];
    while (q.length) { const b = q.shift(); if (String(b) === String(a)) return from[String(a)]; spots(b).forEach(i => { const c = swap(b, i); if (!(String(c) in from)) { from[String(c)] = b; q.push(c); } }); }
    return null;
  }
  function draw() {
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 284, rx: 8, fill: '#e3c9a4', stroke: '#6b4526', 'stroke-width': 3 }), el('rect', { x: 65, y: 27, width: 288, height: 198, rx: 6, fill: '#8a5a2b', stroke: INK, 'stroke-width': 2.4 }));
    s.forEach((n, i) => {
      const x = 74 + 90 * (i % 3), y = 36 + 90 * Math.floor(i / 3);
      if (n === 6) { svg.append(el('rect', { x, y, width: 90, height: 90, fill: (i % 3 + Math.floor(i / 3)) % 2 ? '#5a3a22' : '#ecd6ab' })); return; }
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'data-n': n, 'aria-label': t(`tile ${n}`, `miếng số ${n}`) }, el('rect', { x: x + 1.5, y: y + 1.5, width: 87, height: 87, rx: 5, fill: '#d9b27a', stroke: '#6b4526', 'stroke-width': 2 }), txt(x + 45, y + 60, String(n), 41));
      g.addEventListener('click', () => touch(n));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(n); box.querySelector(`[data-n="${n}"]`)?.focus(); } });
      svg.append(g);
    });
    svg.append(txt(110, 268, String(wrong(s)), 26), txt(209, 268, '+', 26), txt(308, 268, String(home(s)), 26, '#1d4ed8'));
    never.style.display = step === 'play' ? '' : 'none';
    next.style.display = step === 'won' && job < JOBS.length - 1 ? '' : 'none';
  }
  const sum = () => t(`Wrong pairs: ${wrong(s)}. Steps of the hole to its corner: ${home(s)}.`, `Số cặp ngược: ${wrong(s)}. Ô trống cách góc của nó ${home(s)} bước.`);
  function touch(n) {
    if (step !== 'play') return;
    const i = s.indexOf(n);
    if (!near(i, s.indexOf(6))) { say.textContent = t(`The ${n} is not beside the hole.`, `Miếng số ${n} không nằm cạnh ô trống.`); return; }
    s = swap(s, i); count += 1;
    if (String(s) === GOAL) { step = 'won'; say.textContent = t(`In order! Pushes: ${count}.`, `Đúng thứ tự rồi! Số lần đẩy: ${count}.`) + end(); } else say.textContent = sum();
    draw();
  }
  const end = () => job < JOBS.length - 1 ? '' : t(' That was the last box. Look at the first two again: with three wrong tiles it can be done, and with two it cannot.', ' Đó là cái hộp cuối cùng. Hãy nhìn lại hai hộp đầu: sai ba miếng thì xếp được, còn sai hai miếng thì không.');
  function refuse() {
    const w = wrong(s), h = home(s);
    if ((w + h) % 2 === 0) { say.textContent = t(`Not so fast. ${w} and ${h} are ${w + h}, and that is even, as it is at the end. There is a way.`, `Khoan đã. ${w} với ${h} là ${w + h}, và đó là số chẵn, giống như lúc xong. Có đường đi đấy.`); show.style.display = ''; return; }
    step = 'won'; say.textContent = t(`Right. ${w} and ${h} are ${w + h}, and that is odd. Each push changes both numbers by an odd number, so the sum stays odd. At the end it would have to be 0.`, `Đúng. ${w} với ${h} là ${w + h}, và đó là số lẻ. Mỗi lần đẩy, cả hai số đều đổi đi một số lẻ, nên tổng cứ lẻ mãi. Mà lúc xong thì tổng phải là 0.`) + end();
    draw();
  }
  function walk() {
    clearTimeout(tick); show.style.display = 'none'; step = 'show'; count += 1; s = way(s);
    if (String(s) === GOAL) { step = 'won'; say.textContent = t('In order! The box did the last part by itself.', 'Đúng thứ tự rồi! Đoạn cuối là cái hộp tự làm.') + end(); } else { say.textContent = sum(); tick = setTimeout(walk, 700); }
    draw();
  }
  function begin() {
    clearTimeout(tick); s = [...JOBS[job]]; count = 0; step = 'play'; show.style.display = 'none';
    say.textContent = t(`Box ${job + 1}. `, `Hộp số ${job + 1}. `) + sum() + t(' Can it be put in order?', ' Có xếp đúng thứ tự được không?');
    draw();
  }
  const never = button(t('It can never be done', 'Không bao giờ được'), refuse), next = button(t('Next box', 'Hộp tiếp theo'), () => { job += 1; begin(); }), show = button(t('Show me the way', 'Chỉ đường cho tôi'), walk);
  box.append(svg, say, el('div', { class: 'row' }, never, show, next, button(t('This box again', 'Làm lại hộp này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
