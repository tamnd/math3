Tales.start('warm-bricks', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', COAT = ['#9aa0a6', '#8a5a2b', '#b3122f'];
  const NAME = [['grey', 'xám'], ['brown', 'nâu'], ['crimson', 'đỏ']], name = k => t(...NAME[k]);
  // the families of sums.py; goal = the colour that is asked for (null: any); egg = one more lizard, and the reader chooses its colour
  const JOBS = [{ s: [1, 2, 4], goal: null }, { s: [3, 4, 5], goal: null }, { s: [3, 6, 1], goal: 2 }, { s: [4, 5, 6], goal: 2, egg: true }];
  let job = 0, s, picked, step, count, hatched;                // step: egg, play, won
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('Three shelves with lizards', 'Ba ngăn có tắc kè') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (x, f) => el('button', { type: 'button', onclick: f }, x), pick = el('div', { class: 'row' });
  const over = () => s.map(n => n % 3), list = a => a.join(', ');
  // which colour can win: the two others must have the same remainder
  const winner = () => [0, 1, 2].find(k => (s[(k + 1) % 3] - s[(k + 2) % 3]) % 3 === 0 && (JOBS[job].goal === null || JOBS[job].goal === k));
  const alike = () => [0, 1, 2].find(k => s[k] === s[0] + s[1] + s[2]);
  function lizard(x, y, k, z) {
    const legs = 'M-12 0 C-24 3 -24 -9 -34 -5 M-7 -4 l-3 -8 l-6 1 M-7 4 l-3 8 l-6 -1 M6 -4 l3 -8 l6 1 M6 4 l3 8 l6 -1', c = COAT[k];
    return el('g', { transform: `translate(${x} ${y}) scale(${z})` }, el('path', { d: legs, fill: 'none', stroke: INK, 'stroke-width': 5.4, 'stroke-linecap': 'round' }), el('path', { d: legs, fill: 'none', stroke: c, 'stroke-width': 3, 'stroke-linecap': 'round' }),
      el('path', { d: 'M-15 0 C-10 -8 6 -8 11 -4 C15 -8 25 -5 26 0 C25 5 15 8 11 4 C6 8 -10 8 -15 0 Z', fill: c, stroke: INK, 'stroke-width': 1.4 }),
      k === 1 ? el('path', { d: 'M-10 0 H9', stroke: '#f0d9a8', 'stroke-width': 2.6, 'stroke-linecap': 'round' }) : '', ...(k === 2 ? [-9, -3, 3, 9].map(i => el('circle', { cx: i, cy: 0, r: 1.8, fill: '#ffd9d0' })) : []),
      ...[-5, 5].flatMap(e => [el('circle', { cx: 18, cy: e, r: 3.2, fill: '#fff', stroke: INK, 'stroke-width': .8 }), el('circle', { cx: 18.8, cy: e, r: 1.5, fill: INK })]));
  }
  function draw() {
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 284, rx: 8, fill: '#c99a6c', stroke: '#6b4526', 'stroke-width': 3 }));
    s.forEach((n, k) => {
      const y = 52 + 94 * k, on = picked === k;
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'aria-pressed': on ? 'true' : 'false', 'aria-label': t(`${name(k)}, ${n}`, `màu ${name(k)}, ${n} con`) },
        el('rect', { x: 14, y: y - 40, width: 390, height: 82, rx: 8, fill: '#fbf4e4', stroke: on ? '#c2410c' : '#8a5a38', 'stroke-width': on ? 4 : 2 }),
        ...Array.from({ length: n }, (_, i) => { const two = n > 6, r = two ? i % 2 : 0, c = two ? Math.floor(i / 2) : i; return lizard((two ? 46 : 58) + (two ? 40 : 52) * c + (two ? 4 * Math.floor(c / 3) : 8 * Math.floor(c / 3)), y + (two ? 34 * r - 17 : 0), k, two ? .62 : .84); }),
        el('text', { x: 382, y: y + 11, 'text-anchor': 'middle', 'font-size': 28, fill: INK }, String(n)));
      g.addEventListener('click', () => touch(k));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(k); } });
      svg.append(g);
    });
    pick.style.display = step === 'egg' ? '' : 'none';
    never.style.display = step === 'play' ? '' : 'none';
    next.style.display = step === 'won' && job < JOBS.length - 1 ? '' : 'none';
  }
  function touch(k) {
    if (step !== 'play') return;
    if (!s[k]) { say.textContent = t(`There is no ${name(k)} one that could meet anybody.`, `Không có con ${name(k)} nào để gặp ai cả.`); return; }
    if (picked === null) { picked = k; say.textContent = t(`A ${name(k)} one, and whom does it meet?`, `Một con ${name(k)}, và nó gặp con màu nào?`); draw(); return; }
    if (picked === k) { picked = null; say.textContent = t('Two of the same colour look at each other, and nothing happens.', 'Hai con cùng màu nhìn nhau, và chẳng có gì xảy ra.'); draw(); return; }
    const third = 3 - k - picked;
    s = s.map((n, i) => i === third ? n + 2 : n - 1); picked = null; count += 1;
    const all = alike(), { goal } = JOBS[job];
    if (all !== undefined && (goal === null || all === goal)) { step = 'won'; say.textContent = t(`All of them are ${name(all)}, after ${count} meetings.`, `Tất cả đều ${name(all)}, sau ${count} lần gặp.`) + last(); }
    else if (all !== undefined) say.textContent = t(`All of them are ${name(all)}, and nobody can change any more. But they were to be ${name(goal)}.`, `Tất cả đều ${name(all)}, và không con nào đổi màu được nữa. Nhưng đề bài muốn chúng ${name(goal)}.`);
    else say.textContent = t(`Both are ${name(third)} now. By threes there are over: ${list(over())}.`, `Bây giờ cả hai đều ${name(third)}. Xếp từng bộ ba thì dư: ${list(over())}.`);
    draw();
  }
  const last = () => job < JOBS.length - 1 ? '' : t(' That was the last family. A colour can win when the two others have the same number over.', ' Đó là gia đình cuối cùng. Một màu có thể thắng khi hai màu kia có cùng số dư.');
  function refuse() {
    picked = null;
    if (winner() !== undefined) {
      const [a, b] = [0, 1, 2].filter(k => k !== winner());
      say.textContent = t(`Not so fast. By threes there are over: ${list(over())}. The ${name(a)} and the ${name(b)} ones have the same number over, and so they can go away together.`, `Khoan đã. Xếp từng bộ ba thì dư: ${list(over())}. Màu ${name(a)} và màu ${name(b)} có cùng số dư, nên chúng có thể cùng nhau biến mất.`)
        + (s[a] !== s[b] ? t(' First make them equally many.', ' Trước hết hãy làm cho chúng bằng nhau.') : t(' And they are equally many already.', ' Mà chúng còn đang bằng nhau nữa.'));
      draw(); return;
    }
    if (JOBS[job].egg) {
      step = 'egg'; const was = name(hatched); s = [...JOBS[job].s];
      say.textContent = t(`Right. With one more ${was} one they can never all be crimson. The egg closes again. Choose another colour.`, `Đúng. Thêm một con ${was} thì không bao giờ tất cả cùng đỏ được. Quả trứng khép lại. Hãy chọn màu khác.`);
      draw(); return;
    }
    step = 'won'; say.textContent = t(`Right. By threes there are over: ${list(over())}. All three are different, and at each meeting all three go one step back together. They never become the same.`, `Đúng. Xếp từng bộ ba thì dư: ${list(over())}. Cả ba số khác nhau, và mỗi lần gặp thì cả ba cùng lùi một bước. Chúng không bao giờ bằng nhau.`);
    draw();
  }
  function hatch(k) {
    hatched = k; count = 0; s = JOBS[job].s.map((n, i) => n + (i === k)); step = 'play';
    say.textContent = t(`A ${name(k)} one hatches. By threes there are over: ${list(over())}. Can all of them become crimson now?`, `Nở ra một con ${name(k)}. Xếp từng bộ ba thì dư: ${list(over())}. Bây giờ tất cả có hóa đỏ được không?`);
    draw();
  }
  function begin() {
    const { goal, egg } = JOBS[job];
    s = [...JOBS[job].s]; picked = null; count = 0; step = egg ? 'egg' : 'play';
    const [a, b, c] = s;
    say.textContent = t(`Family ${job + 1} has ${a} grey, ${b} brown and ${c} crimson lizards.`, `Gia đình ${job + 1}. Có ${a} xám, ${b} nâu và ${c} đỏ.`)
      + (goal === null ? t(' Make them all alike.', ' Hãy làm cho tất cả cùng màu.') : t(' All of them must become crimson.', ' Tất cả phải hóa đỏ.'))
      + (egg ? t(' This cannot be done with these alone, but an egg is waiting. Which colour shall hatch?', ' Chỉ với những con này thì không được, nhưng có một quả trứng đang đợi. Con màu gì sẽ nở ra?') : '');
    draw();
  }
  const never = button(t('It can never be done', 'Không bao giờ được'), refuse), next = button(t('Next family', 'Gia đình tiếp theo'), () => { job += 1; begin(); });
  pick.append(...[0, 1, 2].map(k => button(t(`A ${name(k)} one`, `Một con ${name(k)}`), () => hatch(k))));
  box.append(svg, say, pick, el('div', { class: 'row' }, never, next, button(t('This family again', 'Làm lại gia đình này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
