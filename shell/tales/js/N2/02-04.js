Tales.start('straight-or-bent', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', NEED = 0.4;
  const DARK = ['#e9f0f3', '#cfdfe7', '#adc7d5', '#86a9bc', '#5f879d'], S = 140, X = 209, Y = 164;
  // the three drifts of sums.py: x and y count tens of metres, and the height is in metres
  const DRIFTS = [
    { f: (x, y) => x * x * y / (x ** 4 + y * y), none: false },
    { f: (x, y) => x * x * y / (x * x + y * y), none: true },
    { f: (x, y) => x * y / (x * x + y * y), none: false }];
  let drift = 0, bent = false, step = 100, done = false, timer = 0;
  const svg = el('svg', { viewBox: '0 0 418 312', role: 'img', 'aria-label': t('Old snow from above with the way of the goat, and below it the height of the snow along this way', 'Tuyết cũ nhìn từ trên xuống với đường đi của con dê, và bên dưới là độ cao của tuyết dọc theo đường ấy') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slider = el('input', { type: 'range', min: -4, max: 4, step: 1, value: 0, 'aria-label': t('how steep the way is', 'đường dốc bao nhiêu') });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c, anchor, size) => el('text', { x, y, fill: c, 'font-size': size || 13, 'text-anchor': anchor || 'middle' }, s);
  const size = () => 2 ** (+slider.value / 2), way = x => bent ? size() * x * x : size() * x;
  // the way starts at the edge of the picture and ends just before the post
  const start = () => Math.min(1.3, bent ? Math.sqrt(1 / size()) : 1 / size()), at = k => start() * (1 - k / 100) + 1e-7;
  const height = x => DRIFTS[drift].f(x, way(x));
  const kind = button('', () => { bent = !bent; halt(); draw(); });
  const walk = button(t('Walk', 'Đi'), () => { halt(); step = 0; timer = setInterval(() => { step += 4; if (step >= 100) { step = 100; halt(); judge(); } draw(); }, 40); });
  const none = button(t('No way works', 'Không đường nào được'), () => {
    halt();
    if (DRIFTS[drift].none) win(t('Right. Here the height is at most the distance to the north. It goes to nought on all ways together.', 'Đúng rồi. Ở đây độ cao nhiều nhất bằng quãng cách về phía bắc. Nó về không trên mọi con đường cùng một lúc.'));
    else say.textContent = t('There is one. Try the other kind of way too.', 'Có đấy. Hãy thử cả loại đường kia.');
    draw();
  });
  const next = button(t('Next post', 'Cây cọc tiếp theo'), () => { drift += 1; begin(); });
  function halt() { clearInterval(timer); step = 100; }
  function win(s) { done = true; say.textContent = s + (drift === 2 ? t(' That was the last post.', ' Đó là cây cọc cuối cùng.') : ''); }
  function judge() {
    const h = Math.round(height(at(100)) * 100), cm = t(`${h} centimetres at the post. `, `Ở cây cọc là ${h} xăng-ti-mét. `);
    if (h < NEED * 100) { say.textContent = cm + t('The salt stays where it is.', 'Tảng muối vẫn ở nguyên đó.'); return; }
    win(cm + (drift ? t('The salt is yours, and even on a straight way. On another straight way you get another height.', 'Muối về tay bạn, mà đi thẳng cũng được. Đi đường thẳng khác thì ra độ cao khác.') : t('The salt is yours. No straight way would have done it.', 'Muối về tay bạn. Không đường thẳng nào làm được thế.')));
  }
  function draw() {
    const N = 40, cells = DARK.map(() => ''), w = 1.3 * 2 / 52, f = DRIFTS[drift].f;
    // the snow is drawn in small squares, one path for each of the five shades
    for (let i = 0; i < 52; i += 1) for (let j = 0; j < N / 2; j += 1) {
      const x = -1.3 + (i + .5) * w, y = (j + .5) * w, h = f(Math.abs(x), y);
      cells[Math.max(0, Math.min(4, Math.floor(h * 10)))] += `M${(X + (x - w / 2) * S).toFixed(1)} ${(Y - (y + w / 2) * S).toFixed(1)}h${(w * S + .3).toFixed(1)}v${(w * S + .3).toFixed(1)}h-${(w * S + .3).toFixed(1)}z`;
    }
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 312, fill: '#fffdf8' }), ...cells.map((d, i) => el('path', { d, fill: DARK[i] })));
    const p = [], q = [];
    for (let k = 0; k <= 100; k += 1) { const x = at(k); p.push(`${(X + S * x).toFixed(1)},${(Y - S * way(x)).toFixed(1)}`); q.push(`${40 + 3.4 * k},${(284 - height(x) * 180).toFixed(1)}`); }
    svg.append(el('line', { x1: X - 1.3 * S, y1: Y, x2: X + 1.3 * S, y2: Y, stroke: '#b08a5a', 'stroke-width': 3 }), el('polyline', { points: p.join(' '), fill: 'none', stroke: RED, 'stroke-width': 3 }), el('circle', { cx: X, cy: Y, r: 7, fill: '#b08a5a', stroke: INK, 'stroke-width': 2 }));
    const [gx, gy] = p[step].split(',');
    svg.append(el('circle', { cx: gx, cy: gy, r: 7, fill: '#fff', stroke: INK, 'stroke-width': 3 }));
    svg.append(el('line', { x1: 40, y1: 284, x2: 380, y2: 284, stroke: INK, 'stroke-width': 2 }), el('line', { x1: 40, y1: 284 - NEED * 180, x2: 380, y2: 284 - NEED * 180, stroke: GREEN, 'stroke-width': 2, 'stroke-dasharray': '6 5' }), word(36, 288 - NEED * 180, '40', GREEN, 'end'), word(36, 288, '0', INK, 'end'));
    svg.append(el('polyline', { points: q.slice(0, step + 1).join(' '), fill: 'none', stroke: RED, 'stroke-width': 3 }), word(380, 303, t('the post', 'cây cọc'), INK, 'end'), word(40, 303, t('height on the way, in cm', 'độ cao trên đường đi, cm'), INK, 'start'));
    kind.textContent = bent ? t('Take a straight way', 'Đổi sang đường thẳng') : t('Take a bent way', 'Đổi sang đường cong');
    walk.style.display = none.style.display = done ? 'none' : '';
    next.style.display = done && drift < 2 ? '' : 'none';
  }
  slider.addEventListener('input', () => { halt(); draw(); });
  function begin() { halt(); done = false; bent = false; slider.value = 0; say.textContent = t(`Post ${drift + 1} of 3. You need 40 centimetres of snow when you arrive.`, `Cây cọc ${drift + 1} trên 3. Khi đến nơi bạn cần 40 xăng-ti-mét tuyết dưới chân.`); draw(); }
  box.append(svg, el('label', {}, t('flat ', 'thoải '), slider, t(' steep', ' dốc')), say, el('div', { class: 'row' }, kind, walk, none, next, button(t('Start again', 'Chơi lại từ đầu'), () => { drift = 0; begin(); })));
  begin();
});
