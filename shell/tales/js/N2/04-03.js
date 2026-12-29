Tales.start('fitting-door', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', WOOD = '#8a5a33', SNOW = '#f7fafb', SKY = '#cfe3ee';
  // the snow and the plaster of sums.py, both with the stake at the origin
  const shoulder = (a, b) => -.4 * a + .3 * b - (a * a + 2 * b * b) / 4000, plaster = (a, b) => a || b ? a * a * b / (a * a + b * b) : 0;
  const DIST = [100, 30, 10, 3, 1, .1, .01];
  const JOBS = [
    { en: 'Leave the door level. Make the gap smaller than one centimetre.', vi: 'Cứ để cánh cửa nằm ngang. Hãy làm cho khe hở nhỏ hơn một xăng-ti-mét.', f: shoulder },
    { en: 'Now make the gap per metre 0.01 or less. Coming nearer is not enough.', vi: 'Giờ hãy làm cho khe hở trên mỗi mét còn 0,01 hoặc ít hơn. Lại gần thôi thì không đủ.', f: shoulder },
    { en: 'The second plaster of Edmund. Find the door that fits at the stake, or say that there is none.', vi: 'Mô hình thạch cao thứ hai của Edmund. Hãy tìm cánh cửa khít ở chỗ cọc, hoặc nói là không có.', f: plaster }];
  let job = 0, done = false;
  const svg = el('svg', { viewBox: '0 0 418 250', role: 'img', 'aria-label': t('Two cuts through the snow and the door, one to the east and one to the north, and below them the worst gap at this distance and the gap per metre', 'Hai lát cắt qua tuyết và cánh cửa, một về hướng đông và một về hướng bắc, bên dưới là khe hở lớn nhất ở khoảng cách ấy và khe hở trên mỗi mét') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const range = (min, max, step, value, label) => el('input', { type: 'range', min, max, step, value, 'aria-label': label });
  const east = range(-12, 12, 1, 0, t('tilt to the east', 'độ nghiêng về đông')), north = range(-12, 12, 1, 0, t('tilt to the north', 'độ nghiêng về bắc')), near = range(0, DIST.length - 1, 1, 0, t('nearer to the stake', 'lại gần cọc hơn'));
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c, size, anchor) => el('text', { x, y, fill: c || INK, 'font-size': size || 14, 'text-anchor': anchor || 'middle' }, s);
  const comma = s => vi ? s.replace('.', ',') : s, tilt = x => (x < 0 ? '−' : x > 0 ? '+' : '') + comma(Math.abs(x).toFixed(2));
  const long = m => comma(m >= 1 ? `${+m.toPrecision(3)} m` : m >= .01 ? `${+(m * 100).toPrecision(2)} cm` : `${+(m * 1000).toPrecision(2)} mm`);
  const P = () => +east.value / 20, Q = () => +north.value / 20, D = () => DIST[+near.value];
  const gap = () => { let w = 0; for (let k = 0; k < 24; k += 1) { const a = D() * Math.cos(k * Math.PI / 12), b = D() * Math.sin(k * Math.PI / 12); w = Math.max(w, Math.abs(P() * a + Q() * b - JOBS[job].f(a, b))); } return w; };
  const right = s => { done = true; say.textContent = s; };
  const fits = button(t('It fits', 'Khít rồi'), () => {
    const g = gap(), r = g / D();
    if (job === 0) {
      if (P() || Q()) say.textContent = t('For this job the door has to stay level.', 'Trong việc này cánh cửa phải nằm ngang.');
      else if (g < .01) right(t(`Right, the gap is ${long(g)}. And per metre it is still ${comma(r.toFixed(2))}. So it is small, and it does not fit.`, `Đúng, khe hở còn ${long(g)}. Nhưng tính trên mỗi mét thì vẫn là ${comma(r.toFixed(2))}. Nhỏ thì có nhỏ, mà khít thì không khít.`));
      else say.textContent = t(`The gap is still ${long(g)}. Come nearer.`, `Khe hở vẫn còn ${long(g)}. Hãy lại gần hơn.`);
    } else if (job === 1 && r <= .01) right(t(`Right. Down 0.40 to the east, up 0.30 to the north. This is the only one of the ${25 * 25} doors that beats the distance.`, `Đúng. Về đông xuống 0,40, về bắc lên 0,30. Trong ${25 * 25} cách đặt cửa, chỉ cách này thắng được khoảng cách.`));
    else say.textContent = t(`Per metre the gap is ${comma(r.toFixed(3))}. `, `Khe hở trên mỗi mét là ${comma(r.toFixed(3))}. `) + (job === 1 ? t('Come nearer and see whether it falls. If it stands still, tilt the door.', 'Lại gần hơn xem nó có giảm không. Nếu nó đứng yên thì phải nghiêng cửa.') : t('Come nearer. Does it change at all?', 'Lại gần hơn đi. Nó có thay đổi chút nào không?'));
    draw();
  });
  const none = button(t('No door fits', 'Không cửa nào khít'), () => { right(t('Right. Tilt it as you like, the gap per metre never falls below 0.25 here, however near you come. That was the last job.', 'Đúng. Nghiêng kiểu gì thì ở đây khe hở trên mỗi mét cũng không xuống dưới 0,25, lại gần đến đâu cũng vậy. Xong cả ba việc.')); draw(); });
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  function draw() {
    const d = D(), f = JOBS[job].f, g = gap(), r = g / d;
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 250, fill: '#fffdf7' }));
    [[106, t('east', 'đông'), P(), x => f(x, 0)], [312, t('north', 'bắc'), Q(), x => f(0, x)]].forEach(([cx, name, p, h]) => {
      const s = 92 / d, cy = 96, pts = []; for (let i = -20; i <= 20; i += 1) { const x = d * i / 20; pts.push(`${(cx + s * x).toFixed(1)},${(cy - s * h(x)).toFixed(1)}`); }
      svg.append(el('rect', { x: cx - 92, y: 30, width: 184, height: 132, fill: SKY }), el('polygon', { points: `${cx - 92},162 ${pts.join(' ')} ${cx + 92},162`, fill: SNOW }), el('polyline', { points: pts.join(' '), fill: 'none', stroke: '#6b7f8c', 'stroke-width': 3 }));
      svg.append(el('line', { x1: cx - 92, y1: cy + 92 * p, x2: cx + 92, y2: cy - 92 * p, stroke: WOOD, 'stroke-width': 5, opacity: .85 }), el('circle', { cx, cy, r: 6, fill: RED, stroke: INK }), el('rect', { x: cx - 92, y: 30, width: 184, height: 132, fill: 'none', stroke: INK, 'stroke-width': 1.5 }), word(cx, 20, `${name} ${tilt(p)}`, INK, 16));
    });
    svg.append(word(106, 184, t(`${long(d)} from the stake`, `cách cọc ${long(d)}`), INK, 14), word(106, 222, long(g), INK, 26), word(106, 242, t('worst gap', 'khe hở lớn nhất'), INK, 13), word(312, 222, comma(r < .0995 ? r.toPrecision(2) : r.toFixed(3)), r <= .01 ? GREEN : RED, 26), word(312, 242, t('gap per metre', 'khe hở trên mỗi mét'), INK, 13));
    fits.style.display = done ? 'none' : ''; none.style.display = done || job < 2 ? 'none' : ''; next.style.display = done && job < 2 ? '' : 'none';
  }
  const moved = () => { if (done) { done = false; ask(); } draw(); };
  for (const x of [east, north, near]) x.addEventListener('input', moved);
  function ask() { say.textContent = t(`Job ${job + 1} of 3. `, `Việc ${job + 1} trên 3. `) + t(JOBS[job].en, JOBS[job].vi); }
  function begin() { done = false; near.value = 0; ask(); draw(); }
  box.append(svg, el('label', {}, t('tilt east ', 'nghiêng về đông '), east), el('label', {}, t('tilt north ', 'nghiêng về bắc '), north), el('label', {}, t('far ', 'xa '), near, t(' near', ' gần')), say, el('div', { class: 'row' }, fits, none, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; east.value = 0; north.value = 0; begin(); })));
  begin();
});
