Tales.start('stick-and-glass', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 300, L = 40, S = 340, CY = 150, HH = 140;
  const rounds = [
    { f: t => t * t / 10, a: 10, v: 2, from: 1.6, step: .1, w: 5, k: 2.7, cork: true },
    { f: t => t * t / 10, a: 4, v: .8, from: 1.1, step: .1, w: 3, k: 1.3, cork: true },
    { f: x => Math.sqrt(x), a: 4, v: .25, from: .4, step: .05, w: 3.5, k: .5 },
    { f: x => x ** 3, a: 0, v: 0, from: .5, step: .25, w: 1, k: 1.2, last: true }];
  let k = 0, m = 0, z = 0, done = false;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Đường cong và cái que nhìn qua kính' : 'The curve and the stick seen through the glass' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), slope = el('b', {}), power = el('b', {});
  const show = (x, d = 6) => { x = +x.toFixed(d); return num(x, (String(x).split('.')[1] || '').length); };
  const button = (s, f, l) => el('button', { type: 'button', onclick: f, ...(l ? { 'aria-label': l } : {}) }, s);
  const q = () => rounds[k], width = () => q().w / 10 ** z, gap = () => (q().f(q().a + width()) - q().f(q().a)) / width() - m;
  function draw() {
    const { f, a, k: s } = q(), w = width(), X = x => L + S / 2 + x / w * S / 2, Y = y => CY - y / (s * w) * HH, c = [];
    c.push(el('defs', {}, el('clipPath', { id: 'glass-clip' }, el('rect', { x: L, y: CY - HH, width: S, height: 2 * HH }))));
    c.push(el('rect', { x: L, y: CY - HH, width: S, height: 2 * HH, fill: '#fff', stroke: '#c79a2b', 'stroke-width': 3 + 2 * z }));
    let p = ''; for (let j = 0; j <= 200; j++) { const x = -w + 2 * w * j / 200; p += `${j ? 'L' : 'M'}${X(x).toFixed(1)} ${Y(f(a + x) - f(a)).toFixed(1)}`; }
    const g = el('g', { 'clip-path': 'url(#glass-clip)' }, el('path', { d: p, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 6, opacity: .8 }),
      el('line', { x1: X(-w), x2: X(w), y1: Y(-m * w), y2: Y(m * w), stroke: done ? '#15803d' : '#c2410c', 'stroke-width': 3, 'stroke-dasharray': done ? 'none' : '11 6' }));
    c.push(g, el('circle', { cx: X(0), cy: Y(0), r: 5.5, fill: '#3b3a36' })); svg.replaceChildren(...c);
    slope.textContent = (vi ? 'độ dốc ' : 'slope ') + show(m); power.textContent = z ? `× ${num(10 ** z, 0)}` : (vi ? 'không kính' : 'no glass');
  }
  function tell() {
    const g = show(Math.abs(gap()), 5), w = show(width(), 4);
    say.textContent = vi ? `Từ điểm ấy đến mép phải là ${w}. Ở mép phải, khe hở chia cho ${w} được ${g}.` : `From the point to the right edge it is ${w}. At the right edge the gap divided by ${w} is ${g}.`;
  }
  const turn = d => () => { done = false; m = Math.round((m + d * q().step) * 100) / 100; draw(); tell(); };
  const zoom = d => () => { z = Math.max(0, Math.min(3, z + d)); draw(); tell(); };
  function claim() {
    const { v, last } = q(); z = 3; done = m === v; draw();
    if (done) say.textContent = last ? (vi ? 'Đúng, và nó nằm ngang. Bây giờ bạn bỏ kính ra mà xem: bên trái đường cong ở dưới que, bên phải nó ở trên. Tiếp tuyến này đi xuyên qua đường cong.' : 'Yes, and it lies flat. Now take the glass away and look: on the left the curve is below the stick, on the right above it. This tangent goes through the curve.')
      : vi ? `Đúng. Kính mạnh gấp nghìn mà vẫn không thấy khe hở nào. Độ dốc ở đây là ${show(v)}.` : `Yes. Even a thousand times larger there is no gap to be seen. The slope here is ${show(v)}.`;
    else say.textContent = vi ? `Chưa. Đường cong đã thẳng, mà que vẫn lệch. Khe hở tính cho mỗi đơn vị còn ${show(Math.abs(gap()), 2)}, và kính nào cũng thấy.` : `No. The curve is straight by now, and the stick still stands off. The gap for each unit stays at ${show(Math.abs(gap()), 2)}, in each stronger glass.`;
  }
  function go(n) {
    k = (n + rounds.length) % rounds.length; m = q().from; z = 0; done = false; say.textContent = '';
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + (q().cork ? (vi ? `Nước trong máng, ở giây thứ ${q().a}.` : `The water in the race, at ${q().a} seconds.`) : q().last ? (vi ? 'Đường cong x nhân x nhân x, ở chỗ 0.' : 'The curve x times x times x, at the place 0.') : vi ? 'Đường cong của căn, ở chỗ 4.' : 'The curve of the root, at the place 4.'); draw();
  }
  box.append(ask, svg, el('div', { class: 'row' }, button('−', turn(-1), vi ? 'xoay que thoải hơn' : 'turn the stick flatter'), slope, button('+', turn(1), vi ? 'xoay que dốc hơn' : 'turn the stick steeper')),
    el('div', { class: 'row' }, button(vi ? 'Kính yếu hơn' : 'Weaker glass', zoom(-1)), power, button(vi ? 'Kính mạnh hơn' : 'Stronger glass', zoom(1))),
    el('div', { class: 'row' }, button(vi ? 'Que này đúng' : 'This stick is right', claim)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
