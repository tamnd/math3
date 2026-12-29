Tales.start('two-cards', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8';
  // the stands of sums.py: from, to, and whether there is a way
  const JOBS = [{ from: [3, 4, 12], to: [0, 5, 12], way: true }, { from: [3, 4, 12], to: [4, 6, 12], way: false }, { from: [0, 0, 25], to: [9, 12, 20], way: true }, { from: [0, 5, 10], to: [5, 5, 5], way: false }];
  let job = 0, s, picked, last, count, step;                  // step: play, why, won
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('Three cards, a label and a wheel', 'Ba lá bài, một cái nhãn và một bánh xe') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (x, f) => el('button', { type: 'button', onclick: f }, x), why = el('div', { class: 'row' });
  const plain = x => { const r = Math.round(x * 1e4) / 1e4, v = String(r === 0 ? 0 : r); return (Math.abs(r - x) > 1e-9 ? '≈' : '') + (vi ? v.replace('.', ',') : v).replace('-', '−'); };
  const squares = a => a.reduce((n, x) => n + x * x, 0), list = a => a.map(plain).join(vi ? '; ' : ', '), sorted = a => [...a].sort((x, y) => x - y);
  const txt = (x, y, v, size, c) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, fill: c }, v);
  function draw() {
    const { to } = JOBS[job], X = 209, Y = 192, R = 78;
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 284, rx: 8, fill: '#e3c9a4', stroke: '#6b4526', 'stroke-width': 3 }),
      el('rect', { x: 312, y: 20, width: 92, height: 70, rx: 6, fill: '#c08a4e', stroke: '#6b4526', 'stroke-width': 2 }), ...to.map((n, i) => txt(358, 40 + 21 * i, plain(n), 19, '#fff')),
      el('circle', { cx: X, cy: Y, r: R, fill: '#fffdf6', stroke: BLUE, 'stroke-width': 4 }), el('path', { d: `M${X - R} ${Y} H${X + R} M${X} ${Y - R} V${Y + R}`, stroke: '#c9c2b0', 'stroke-width': 1.6 }));
    if (last) {
      const r = Math.hypot(...last[0]);
      if (r > 0) last.forEach(([a, b], i) => { const x = X + R * a / r, y = Y - R * b / r, c = i ? RED : '#b9a88a'; svg.append(el('line', { x1: X, y1: Y, x2: x, y2: y, stroke: c, 'stroke-width': 4 }), el('circle', { cx: x, cy: y, r: i ? 8 : 6, fill: c })); });
    }
    s.forEach((n, i) => {
      const on = picked === i, x = 74 + 92 * i, v = plain(n);
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-pressed': on ? 'true' : 'false', 'aria-label': t(`card ${v}`, `lá bài ${v}`) }, el('rect', { x: x - 40, y: 21, width: 80, height: 66, rx: 6, fill: '#fff', stroke: on ? RED : INK, 'stroke-width': on ? 4 : 2.4 }), txt(x, 63, v, v.length > 6 ? 17 : v.length > 4 ? 21 : 28, INK));
      g.addEventListener('click', () => touch(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(i); } });
      svg.append(g);
    });
    why.style.display = step === 'why' ? '' : 'none';
    never.style.display = step === 'play' ? '' : 'none';
    next.style.display = step === 'won' && job < JOBS.length - 1 ? '' : 'none';
  }
  function touch(i) {
    if (step === 'won') return;
    step = 'play';
    if (picked === null) { picked = i; say.textContent = t(`${plain(s[i])} goes in on the left. Which card goes in on the right?`, `${plain(s[i])} vào bên trái. Lá nào vào bên phải?`); draw(); return; }
    if (picked === i) { picked = null; say.textContent = t('You take the card out again.', 'Bạn lấy lá bài ra.'); draw(); return; }
    const a = s[picked], b = s[i], c = (3 * a - 4 * b) / 5, d = (4 * a + 3 * b) / 5, clean = x => Math.abs(x - Math.round(x)) < 1e-9 ? Math.round(x) : x;
    s[picked] = clean(c); s[i] = clean(d); last = [[a, b], [c, d]]; picked = null; count += 1;
    if (sorted(s).every((x, k) => Math.abs(x - sorted(JOBS[job].to)[k]) < 1e-9)) { step = 'won'; say.textContent = t(`${list(s)}. That is the label! Turns of the crank: ${count}.`, `${list(s)}. Đúng như trên nhãn! Số lần quay: ${count}.`) + end(); }
    else say.textContent = t(`On the stand are now ${list(s)}. Their sum is ${plain(s[0] + s[1] + s[2])}. The thread on the wheel is as long as before.`, `Trên giá bây giờ là ${list(s)}. Tổng của chúng là ${plain(s[0] + s[1] + s[2])}. Sợi chỉ trên bánh xe vẫn dài như trước.`);
    draw();
  }
  const end = () => job < JOBS.length - 1 ? '' : t(' That was the last stand. There the sums were the same, 15 and 15, and still it could not be done.', ' Đó là giá bài cuối cùng. Ở đó hai tổng bằng nhau, 15 và 15, vậy mà vẫn không làm được.');
  function doubt() { step = 'why'; picked = null; say.textContent = t('It cannot be done? Then the changer wants to know why.', 'Không làm được à? Vậy người đổi số muốn biết vì sao.'); draw(); }
  function answer(k) {
    const { from, to, way } = JOBS[job], p = squares(from), q = squares(to);
    if (k === 1) { step = 'play'; say.textContent = t('The plain sum changes at nearly every turn. So it cannot forbid anything.', 'Tổng thường thì gần như lần quay nào cũng đổi. Vậy nó chẳng cấm được gì.'); }
    else if (k === 2) { step = 'play'; say.textContent = t('Fractions come, and fractions can go away again. That is no reason.', 'Phân số đến, rồi phân số cũng có thể đi. Đó chưa phải là lý do.'); }
    else if (way) { step = 'play'; say.textContent = t(`Do the sum: the stand gives ${p}, and the label gives ${q}. They are the same. Here there is a way.`, `Hãy tính xem: giá bài cho ${p}, và cái nhãn cho ${q}. Hai số bằng nhau. Ở đây có đường đi.`); }
    else { step = 'won'; say.textContent = t(`Right. The squares on the stand give ${p}, and those of the label give ${q}. No crank gets from one to the other.`, `Đúng. Các bình phương trên giá cho ${p}, còn của cái nhãn cho ${q}. Không cái cần nào quay từ số này sang số kia được.`) + end(); }
    draw();
  }
  function begin() {
    const { from, to } = JOBS[job];
    s = [...from]; picked = null; last = null; count = 0; step = 'play';
    say.textContent = t(`Stand ${job + 1}. You have ${list(from)}, and the label says ${list(to)}. Tap the card for the left slot first.`, `Giá bài ${job + 1}. Bạn có ${list(from)}, và cái nhãn ghi ${list(to)}. Hãy chạm vào lá bài cho khe bên trái trước.`);
    draw();
  }
  const never = button(t('It cannot be done', 'Không làm được'), doubt), next = button(t('Next stand', 'Giá bài tiếp theo'), () => { job += 1; begin(); });
  why.append(...[t('The squares give different sums', 'Tổng các bình phương khác nhau'), t('The plain sums are different', 'Hai tổng thường khác nhau'), t('Fractions come out', 'Ra toàn phân số')].map((x, k) => button(x, () => answer(k))));
  box.append(svg, say, why, el('div', { class: 'row' }, never, next, button(t('This stand again', 'Làm lại giá bài này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
