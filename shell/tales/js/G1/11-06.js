Tales.start('six-threads', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2f6fb7', RED = '#b3261e', GREEN = '#4d7c5a';
  // a thread: the direction of its shortest way from the centre in degrees, and its distance from the centre in radii
  const THREADS = [[0, 0], [90, 0], [45, 0], [0, .5], [45, .3], [270, .25]], WAYS = [[-1, 0], [1, 0], [0, 1], [0, -1]], START = 40;
  let turn = 0, size = 0, way = -1, lost = 0; const CX = 210, CY = 176, R = 160;
  const svg = el('svg', { viewBox: '0 0 640 352', role: 'img', 'aria-label': vi ? 'Một hình tròn mép nét đứt có một sợi chỉ. Hình tròn mới của bạn phải nằm bên trong và không chạm sợi chỉ.' : 'A disc with a dashed edge and a thread. Your new disc has to lie inside and must not touch the thread.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, c = INK, z = 16, a = 'start') => el('text', { x, y, fill: c, 'font-size': z, 'text-anchor': a }, s);
  const names = vi ? ['trái', 'phải', 'lên', 'xuống'] : ['left', 'right', 'up', 'down'];
  const ask = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const sizes = (vi ? ['cỡ 1/2', 'cỡ 1/4'] : ['half the radius', 'a quarter of the radius']).map((s, k) => ask(s, () => { size = k; way = -1; draw(); }));
  const ways = names.map((s, k) => ask(s, () => { way = k; const caught = judge(); if (caught) lost++; draw(); if (!caught) (turn < 5 ? next : again).focus(); }));
  const next = ask(vi ? 'Sợi tiếp theo' : 'Next thread', () => { turn++; way = -1; draw(); sizes[size].focus(); });
  const again = ask(vi ? 'Chơi lại' : 'Start again', () => { turn = 0; way = -1; lost = 0; draw(); });
  const part = () => size ? .25 : .5;
  // '' is safe, 'edge' touches the edge of the old disc, 'thread' touches the thread or has it inside
  function judge() {
    const [a, far] = THREADS[turn], t = a * Math.PI / 180, [x, y] = WAYS[way];
    if (Math.abs(x / 2 * Math.cos(t) + y / 2 * Math.sin(t) - far) <= part() + 1e-9) return 'thread';
    return .5 + part() >= 1 - 1e-9 ? 'edge' : '';
  }
  function draw() {
    const r = START / 4 ** turn, [a, far] = THREADS[turn], t = a * Math.PI / 180, c = Math.cos(t), s = Math.sin(t), half = Math.sqrt(1.12 - far * far);
    const P = (x, y) => [CX + R * x, CY - R * y], [x1, y1] = P(far * c - half * s, far * s + half * c), [x2, y2] = P(far * c + half * s, far * s - half * c);
    const kids = [el('circle', { cx: CX, cy: CY, r: R, fill: BLUE, 'fill-opacity': .13, stroke: BLUE, 'stroke-width': 2.5, 'stroke-dasharray': '8 6' }),
      el('line', { x1, y1, x2, y2, stroke: INK, 'stroke-width': 4, 'stroke-linecap': 'round' }), el('circle', { cx: CX, cy: CY, r: 4, fill: BLUE })];
    const fault = way < 0 ? null : judge(), colour = fault ? RED : GREEN, digits = turn > 3 ? 4 : turn > 1 ? 3 : 1;
    if (way >= 0) { const [u, v] = P(WAYS[way][0] / 2, WAYS[way][1] / 2); kids.push(el('circle', { cx: u, cy: v, r: R * part(), fill: colour, 'fill-opacity': .25, stroke: colour, 'stroke-width': 3 }), el('circle', { cx: u, cy: v, r: 4, fill: colour })); }
    kids.push(text(410, 70, (vi ? 'sợi chỉ ' : 'thread ') + `${turn + 1} / 6`, INK, 20), text(410, 104, vi ? 'bán kính hình tròn xanh:' : 'radius of the blue disc:'), text(410, 128, `${num(r, digits)} cm`, BLUE, 20),
      text(410, 170, (vi ? 'số lần bị bắt: ' : 'times caught: ') + lost, INK, 16));
    svg.replaceChildren(...kids);
    sizes.forEach((b, k) => b.setAttribute('aria-pressed', String(k === size)));
    ways.forEach((b, k) => { b.setAttribute('aria-pressed', String(k === way)); b.disabled = fault === ''; });
    sizes.forEach(b => { b.disabled = fault === ''; });
    next.hidden = !(fault === '' && turn < 5);
    say.textContent = fault === null ? (vi ? 'Sợi chỉ đã nằm yên. Chọn cỡ của hình tròn mới, rồi chọn hướng đi: tâm mới cách tâm cũ nửa bán kính.' : 'The thread lies still. Choose the size of your new disc, then the way: its centre goes half a radius from the old centre.')
      : fault === 'thread' ? (vi ? 'Bị bắt: hình tròn của bạn chạm sợi chỉ. Thử cách khác.' : 'Caught: your disc touches the thread. Try something else.')
      : fault === 'edge' ? (vi ? 'Bị bắt: hình tròn của bạn chạm mép nét đứt, mà mép ấy không thuộc hình tròn xanh.' : 'Caught: your disc touches the dashed edge, and this edge does not belong to the blue disc.')
      : turn < 5 ? (vi ? 'An toàn. Mọi điểm của hình tròn mới đều tránh được sợi này, và mọi hình tròn sau sẽ nằm trong nó.' : 'Safe. Each point of the new disc is off this thread, and all later discs will lie inside it.')
      : (vi ? `An toàn sau sáu sợi. Hình tròn của bạn giờ có bán kính ${num(START / 4 ** 6, 4)} cm, và sợi thứ bảy cũng sẽ để lại chỗ trống.` : `Safe after six threads. Your disc now has the radius ${num(START / 4 ** 6, 4)} cm, and a seventh thread would leave room too.`);
  }
  box.append(svg, say, el('div', { class: 'row' }, ...sizes), el('div', { class: 'row' }, ...ways), el('div', { class: 'row' }, next, again)); draw();
});
