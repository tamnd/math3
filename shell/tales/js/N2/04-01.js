Tales.start('slope-clock', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', BLUE = '#2f6690';
  // the snow of sums.py, in metres from the stake
  const g = (a, b) => -.4 * a + .3 * b - (a * a + 2 * b * b) / 4000, STEPS = [1, 3, 10, 30, 100, 200];
  const num = x => { const s = Math.abs(x).toFixed(2); return (x < -.004 ? '−' : x > .004 ? '+' : '') + (vi ? s.replace('.', ',') : s); };
  const JOBS = [
    { en: 'Find a direction in which it goes up 0.30 for each metre, as Barsev says.', vi: 'Hãy tìm một hướng đi lên 0,30 cho mỗi mét, như lời Barsev.', ok: v => Math.abs(v - .3) <= .012 },
    { en: 'Find a direction in which it goes down 0.40 for each metre, like the apple.', vi: 'Hãy tìm một hướng đi xuống 0,40 cho mỗi mét, như quả táo.', ok: v => Math.abs(v + .4) <= .012 },
    { en: 'A loaded mule goes down, but not more than 0.10 for each metre. Find a way for her.', vi: 'Con la chở nặng chịu đi xuống, nhưng mỗi mét không quá 0,10. Hãy tìm lối cho nó.', ok: v => v >= -.1 && v <= -.04 }];
  let job = 0, done = false;
  const svg = el('svg', { viewBox: '0 0 418 330', role: 'img', 'aria-label': t('A stick turns around the red stake like the hand of a clock, and below it is the cut through the snow in this direction', 'Một cây gậy quay quanh cọc đỏ như kim đồng hồ, bên dưới là lát cắt của tuyết theo hướng ấy') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const turn = el('input', { type: 'range', min: 0, max: 355, step: 5, value: 20, 'aria-label': t('direction', 'hướng') });
  const step = el('input', { type: 'range', min: 0, max: 5, step: 1, value: 4, 'aria-label': t('length of the step', 'độ dài của bước') });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c, size, anchor) => el('text', { x, y, fill: c || INK, 'font-size': size || 14, 'text-anchor': anchor || 'middle' }, s);
  const n = () => STEPS[+step.value], ang = () => +turn.value * Math.PI / 180, slope = () => { const k = n(), a = ang(); return g(k * Math.cos(a), k * Math.sin(a)) / k; };
  const check = button(t('This way', 'Lối này'), () => {
    if (n() > 1) say.textContent = t(`With a step of ${n()} metres you measure the shoulder and not the stake. Take a shorter one.`, `Bước dài ${n()} mét thì bạn đang đo cả sườn núi, không phải chỗ cây cọc. Hãy bước ngắn hơn.`);
    else if (JOBS[job].ok(Math.round(slope() * 1000) / 1000)) { done = true; say.textContent = t(`Right, the slope here is ${num(slope())}.`, `Đúng, độ dốc ở đây là ${num(slope())}.`) + (job === 2 ? t(' That was the last job. There is a second answer to each of the three.', ' Xong cả ba việc. Mỗi việc đều còn một đáp án thứ hai.') : ''); }
    else say.textContent = t(`Here the slope is ${num(slope())}. Turn a little more.`, `Ở đây độ dốc là ${num(slope())}. Xoay thêm chút nữa đi.`);
    draw();
  });
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  function draw() {
    const CX = 104, CY = 104, R = 72, a = ang(), k = n(), v = slope();
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 330, fill: '#f7fafb' }), el('circle', { cx: CX, cy: CY, r: R, fill: '#fff', stroke: '#b9c6cf', 'stroke-width': 2 }));
    for (const [d, s] of [[0, t('E', 'Đ')], [90, t('N', 'B')], [180, t('W', 'T')], [270, t('S', 'N')]]) svg.append(word(CX + 88 * Math.cos(d * Math.PI / 180), CY - 88 * Math.sin(d * Math.PI / 180) + 5, s, INK, 15));
    svg.append(el('line', { x1: CX, y1: CY, x2: CX + R * Math.cos(a), y2: CY - R * Math.sin(a), stroke: BLUE, 'stroke-width': 7, 'stroke-linecap': 'round' }), el('circle', { cx: CX, cy: CY, r: 6, fill: RED }));
    svg.append(word(306, 56, t(`step: ${k} m`, `bước: ${k} m`), INK, 17), word(306, 88, (g(k * Math.cos(a), k * Math.sin(a)) < 0 ? t('down ', 'xuống ') : t('up ', 'lên ')) + num(Math.abs(g(k * Math.cos(a), k * Math.sin(a)))).replace('+', '') + ' m', INK, 17), word(306, 128, num(v), v < 0 ? RED : GREEN, 30), word(306, 150, t('for each metre', 'cho mỗi mét'), INK, 14));
    // the cut: the picture is always one and a half steps wide on both sides
    const W = 1.4 * k, S = 180 / W, Z = 262, p = [];
    for (let i = -40; i <= 40; i += 1) { const x = W * i / 40; p.push(`${(209 + S * x).toFixed(1)},${(Z - S * g(x * Math.cos(a), x * Math.sin(a))).toFixed(1)}`); }
    const X = 209 + S * k, Y = Z - S * g(k * Math.cos(a), k * Math.sin(a));
    svg.append(el('polygon', { points: `29,330 ${p.join(' ')} 389,330`, fill: '#dde8ee' }), el('polyline', { points: p.join(' '), fill: 'none', stroke: '#6b7f8c', 'stroke-width': 3 }));
    svg.append(el('line', { x1: 209, y1: Z, x2: X, y2: Z, stroke: BLUE, 'stroke-width': 5, 'stroke-linecap': 'round' }), el('line', { x1: X, y1: Z, x2: X, y2: Y, stroke: v < 0 ? RED : GREEN, 'stroke-width': 4 }), el('rect', { x: 206, y: Z - 44, width: 6, height: 46, fill: RED }));
    check.style.display = done ? 'none' : ''; next.style.display = done && job < 2 ? '' : 'none';
  }
  const moved = () => { if (done) { done = false; ask(); } draw(); };
  turn.addEventListener('input', moved); step.addEventListener('input', moved);
  function ask() { say.textContent = t(`Job ${job + 1} of 3. `, `Việc ${job + 1} trên 3. `) + t(JOBS[job].en, JOBS[job].vi); }
  function begin() { done = false; ask(); draw(); }
  box.append(svg, el('label', {}, t('direction ', 'hướng '), turn), el('label', {}, t('step ', 'bước '), step, t(' long', ' dài')), say, el('div', { class: 'row' }, check, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; turn.value = 20; step.value = 4; begin(); })));
  begin();
});
