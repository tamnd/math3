Tales.start('long-table', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36';
  const COLOURS = ['#4f7f9b', '#d9a41c', '#8c5a78', '#5f8f6b', '#c26a3a', '#6b6aa0', '#b04a5a'];
  const JOBS = [3, 4, 5, 6, 7], BEST = { 3: 3, 5: 3, 7: 1 };       // how many at a time, and the fewest turns of sums.py
  let job = 0, cups, hand, turns, step;                       // step: play, won
  const svg = el('svg', { viewBox: '0 0 418 292', role: 'group', 'aria-label': t('A long table with seven cups', 'Một cái bàn dài có bảy chiếc cốc') }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s), down = () => cups.filter(Boolean).length;
  function draw() {
    const k = JOBS[job];
    svg.replaceChildren(el('rect', { x: 4, y: 4, width: 410, height: 284, rx: 8, fill: '#e3c9a4', stroke: '#6b4526', 'stroke-width': 3 }), el('rect', { x: 8, y: 214, width: 402, height: 13, fill: '#b98a55', stroke: '#6b4526', 'stroke-width': 2 }),
      el('text', { x: 209, y: 62, 'text-anchor': 'middle', 'font-size': 40, fill: '#c2410c' }, String(k)), ...Array.from({ length: k }, (_, i) => el('circle', { cx: 209 + 18 * (i - (k - 1) / 2), cy: 80, r: 5.5, fill: i < hand.length ? '#c2410c' : '#fff8ea', stroke: '#c2410c', 'stroke-width': 2 })));
    cups.forEach((over, i) => {
      const c = COLOURS[i], on = hand.includes(i);
      const g = el('g', { role: 'button', tabindex: 0, style: 'cursor:pointer', 'data-n': i + 1, 'aria-pressed': on, transform: `translate(${43 + 55 * i} 214) scale(.72)`, 'aria-label': t(`Cup ${i + 1}, ${over ? 'upside down' : 'upright'}`, `Cốc ${i + 1}, đang ${over ? 'úp' : 'ngửa'}`) },
        el('rect', { x: -38, y: -118, width: 76, height: 184, fill: 'transparent' }),
        el('path', { d: over ? 'M26 -16 C52 -14 50 -52 20 -50' : 'M26 -56 C52 -58 50 -20 20 -22', fill: 'none', stroke: c, 'stroke-width': 7 }),
        el('path', { d: over ? 'M-32 -3 L-19 -66 H19 L32 -3 Z M-13 -66 V-72 H13 V-66' : 'M-32 -68 L-19 -3 H19 L32 -68 Z', fill: c, stroke: INK, 'stroke-width': 2, 'stroke-linejoin': 'round' }),
        over ? '' : el('ellipse', { cx: 0, cy: -68, rx: 32, ry: 7, fill: '#f6efe0', stroke: INK, 'stroke-width': 2 }),
        el('text', { x: 0, y: 53, 'text-anchor': 'middle', 'font-size': 28, fill: INK }, String(i + 1)),
        on ? el('path', { d: 'M-14 -98 L0 -84 L14 -98', fill: 'none', stroke: '#c2410c', 'stroke-width': 7, 'stroke-linecap': 'round' }) : '');
      g.addEventListener('click', () => touch(i));
      g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); touch(i); box.querySelector(`[data-n="${i + 1}"]`)?.focus(); } });
      svg.append(g);
    });
    never.style.display = step === 'play' ? '' : 'none';
    next.style.display = step === 'won' && job < JOBS.length - 1 ? '' : 'none';
  }
  const end = () => job < JOBS.length - 1 ? '' : t(' That was the last question. Two times you needed a reason, and three times you needed a way.', ' Đó là câu hỏi cuối cùng. Hai lần bạn cần một lý do, và ba lần bạn cần một cách làm.');
  function touch(i) {
    if (step !== 'play') return;
    const k = JOBS[job];
    hand = hand.includes(i) ? hand.filter(x => x !== i) : [...hand, i];
    if (hand.length < k) { say.textContent = t(`Chosen: ${hand.length} of ${k}.`, `Đã chọn: ${hand.length} trên ${k}.`); draw(); return; }
    cups = cups.map((c, j) => hand.includes(j) ? !c : c); hand = []; turns += 1;
    if (down()) say.textContent = t(`Turns: ${turns}. Upside down: ${down()}.`, `Số lần lật: ${turns}. Số cốc úp: ${down()}.`);
    else {
      step = 'won';
      say.textContent = t(`All seven stand! Turns: ${turns}. `, `Cả bảy chiếc đều ngửa! Số lần lật: ${turns}. `) + (turns === BEST[k] ? t('Nobody can do it with fewer.', 'Không ai làm được với ít lần hơn.') : t(`That is a way, and one way is enough. The shortest has ${BEST[k]}.`, `Thế là có một cách, và một cách là đủ. Cách ngắn nhất cần ${BEST[k]} lần.`)) + end();
    }
    draw();
  }
  function refuse() {
    const k = JOBS[job];
    if (k % 2) { say.textContent = t(`Are you sure? With ${k} at a time the number upside down goes from odd to even, or back, at each turn. So this count forbids nothing. It does not show you a way either. Look for one.`, `Bạn có chắc không? Khi lật ${k} chiếc thì mỗi lần lật, số cốc úp đang lẻ thành chẵn, đang chẵn thành lẻ. Vậy phép đếm này chẳng cấm điều gì. Nó cũng không chỉ cho bạn cách làm. Hãy đi tìm một cách.`); return; }
    step = 'won'; hand = [];
    say.textContent = t(`Right. With ${k} at a time the number upside down changes by an even number. It is 7 at the start and stays odd, and at the end it would have to be 0.`, `Đúng. Khi lật ${k} chiếc thì số cốc úp thay đổi một số chẵn. Lúc đầu nó là 7 và cứ lẻ mãi, mà lúc xong thì phải là 0.`) + end();
    draw();
  }
  function begin() {
    const k = JOBS[job]; cups = Array(7).fill(true); hand = []; turns = 0; step = 'play';
    say.textContent = t(`Seven cups, ${k} at a time. Can all of them stand?`, `Bảy chiếc cốc, mỗi lần lật ${k} chiếc. Có làm cho tất cả ngửa lên được không?`);
    draw();
  }
  const never = button(t('It can never be done', 'Không bao giờ được'), refuse), next = button(t('Next question', 'Câu hỏi tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, say, el('div', { class: 'row' }, never, next, button(t('These cups again', 'Làm lại câu này'), begin), button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
