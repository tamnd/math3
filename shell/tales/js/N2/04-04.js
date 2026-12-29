Tales.start('goat-map', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', GREEN = '#4d7c5a', GOLD = '#c79a2b', SNOW = '#f7fafb', GRID = '#d6d3c8';
  // the field of sums.py: the stake is the origin, one tooth is a fiftieth of the rope
  const T0 = Math.atan2(-30, 40), place = (r, n) => [r * Math.cos(T0 + n / 50) - 40, r * Math.sin(T0 + n / 50) + 30];
  const machine = (r, n) => [Math.cos(T0 + n / 50), Math.sin(T0 + n / 50), -r / 50 * Math.sin(T0 + n / 50), r / 50 * Math.cos(T0 + n / 50)];
  const JOBS = [
    { r: 45, n: 4, near: 1, en: 'The cheese lies close by. Walk to it on the map and dig. You may be one metre off.', vi: 'Bánh pho mát ở ngay gần. Hãy đi tới nó trên bản đồ rồi đào. Được phép lệch một mét.' },
    { r: 40, n: 32, near: 2.5, en: 'This is the cheese of Edmund. You may be two and a half metres off.', vi: 'Đây là bánh pho mát của Edmund. Được phép lệch hai mét rưỡi.' },
    { r: 40, n: 32, near: 1.1, most: 9, en: 'The same cheese, but only 1.1 metres off, and with no more than 9 new machines.', vi: 'Vẫn bánh ấy, nhưng chỉ được lệch 1,1 mét, và dùng nhiều nhất 9 cỗ máy mới.' }];
  let job = 0, r, n, p, M, at, used, trail, dug;
  const svg = el('svg', { viewBox: '0 0 418 262', role: 'img', 'aria-label': t('The map with squares on the left and the snow on the right, with the way so far on both, and below them the four numbers of the machine', 'Bên trái là bản đồ kẻ ô, bên phải là tuyết, cả hai đều vẽ đường đã đi, bên dưới là bốn con số của cỗ máy') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const size = el('input', { type: 'range', min: 0, max: 5, step: 1, value: 3, 'aria-label': t('teeth at a time', 'số răng mỗi lần đi') });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const word = (x, y, s, c, big, anchor) => el('text', { x, y, fill: c || INK, 'font-size': big || 14, 'text-anchor': anchor || 'middle' }, s);
  const num = (x, d) => { const s = Math.abs(x).toFixed(d); return (x < 0 && +s ? '−' : '') + (vi ? s.replace('.', ',') : s); };
  const teeth = () => 2 ** +size.value;
  function go(a, k) {
    if (r + a < 30 || r + a > 55 || n + k < 0 || n + k > 40) { say.textContent = t('There the map ends.', 'Bản đồ hết ở đó rồi.'); return; }
    r += a; n += k; p = [p[0] + a * M[0] + k * M[2], p[1] + a * M[1] + k * M[3]]; trail.push([r, n, ...p]); draw();
  }
  const walk = [button(t('rope −5', 'dây −5'), () => go(-5, 0)), button(t('rope +5', 'dây +5'), () => go(5, 0)), button(t('teeth up', 'răng lên'), () => go(0, teeth())), button(t('teeth down', 'răng xuống'), () => go(0, -teeth()))];
  const fresh = button(t('New machine here', 'Cỗ máy mới ở đây'), () => { M = machine(r, n); at = [r, n]; used += 1; say.textContent = t('Four new numbers, for this spot.', 'Bốn con số mới, dành cho chỗ này.'); draw(); });
  const dig = button(t('Dig here', 'Đào ở đây'), () => {
    const J = JOBS[job], q = place(J.r, J.n), off = Math.hypot(p[0] - q[0], p[1] - q[1]);
    if (r !== J.r || n !== J.n) { say.textContent = t('On the map you are not at the cheese yet.', 'Trên bản đồ bạn chưa tới chỗ pho mát.'); return; }
    dug = off <= J.near && (!J.most || used <= J.most) ? 'yes' : 'no';
    say.textContent = t(`The cheese lies ${num(off, 1)} metres away from your hole. `, `Bánh pho mát cách cái hố của bạn ${num(off, 1)} mét. `) + (dug === 'yes' ? (job < 2 ? t('That is near enough.', 'Thế là đủ gần.') : t(`That is near enough, with ${used} new machines. That was the last job.`, `Thế là đủ gần, với ${used} cỗ máy mới. Xong cả ba việc.`)) : off > J.near ? t('That is too far. Take a new machine more often.', 'Thế thì xa quá. Hãy lấy cỗ máy mới thường xuyên hơn.') : t(`Near enough, but ${used} machines are too many.`, `Gần thì đủ gần, nhưng ${used} cỗ máy thì nhiều quá.`));
    draw();
  });
  const again = button(t('Once more', 'Thử lại'), () => begin()), next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  function draw() {
    const J = JOBS[job], mx = x => 14 + (x - 30) * 7.2, my = y => 206 - y * 4.4, sx = x => 326 + x * 4.4, sy = y => 190 - y * 4.4, q = place(J.r, J.n);
    const way = (pts, c) => el('polyline', { points: pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' '), fill: 'none', stroke: c, 'stroke-width': 3 });
    const dot = (x, y, c, big) => el('circle', { cx: x, cy: y, r: big, fill: c, stroke: INK, 'stroke-width': 1.3 });
    svg.replaceChildren(el('rect', { x: 0, y: 0, width: 418, height: 262, fill: '#fffdf7' }), el('rect', { x: 14, y: 26, width: 180, height: 184, fill: SNOW }), el('rect', { x: 214, y: 26, width: 190, height: 184, fill: SNOW }));
    for (let x = 30; x <= 55; x += 5) svg.append(el('line', { x1: mx(x), y1: 26, x2: mx(x), y2: 210, stroke: GRID }));
    for (let y = 0; y <= 40; y += 4) svg.append(el('line', { x1: 14, y1: my(y), x2: 194, y2: my(y), stroke: GRID }));
    svg.append(word(104, 18, t('the map', 'bản đồ'), INK, 15), word(309, 18, t('the snow', 'tuyết'), INK, 15), dot(mx(J.r), my(J.n), GOLD, 8), way(trail.map(a => [mx(a[0]), my(a[1])]), GREEN), way(trail.map(a => [sx(a[2]), sy(a[3])]), GREEN));
    if (dug) svg.append(dot(sx(q[0]), sy(q[1]), GOLD, 8));
    svg.append(dot(mx(50), my(0), RED, 5), dot(sx(0), sy(0), RED, 5), dot(mx(r), my(n), GREEN, 6), dot(sx(p[0]), sy(p[1]), dug ? INK : GREEN, 6), el('rect', { x: 14, y: 26, width: 180, height: 184, fill: 'none', stroke: INK }), el('rect', { x: 214, y: 26, width: 190, height: 184, fill: 'none', stroke: INK }));
    svg.append(word(14, 230, t(`rope ${r}, tooth ${n}`, `dây ${r}, răng ${n}`), INK, 13, 'start'), word(14, 250, t(`machine from rope ${at[0]}, tooth ${at[1]}`, `máy lấy ở dây ${at[0]}, răng ${at[1]}`), at[0] === r && at[1] === n ? GREEN : RED, 13, 'start'));
    svg.append(word(404, 230, t(`rope +1: ${num(M[0], 2)} east, ${num(M[1], 2)} north`, `dây +1: đông ${num(M[0], 2)}, bắc ${num(M[1], 2)}`), INK, 12, 'end'), word(404, 250, t(`tooth +1: ${num(M[2], 2)} east, ${num(M[3], 2)} north`, `răng +1: đông ${num(M[2], 2)}, bắc ${num(M[3], 2)}`), INK, 12, 'end'));
    many.textContent = String(teeth());
    for (const b of [...walk, fresh, dig]) b.style.display = dug ? 'none' : '';
    again.style.display = dug === 'no' ? '' : 'none'; next.style.display = dug === 'yes' && job < 2 ? '' : 'none';
  }
  const many = el('span', {}, '');
  size.addEventListener('input', draw);
  function begin() { r = 50; n = 0; p = [0, 0]; M = machine(50, 0); at = [50, 0]; used = 0; trail = [[50, 0, 0, 0]]; dug = ''; say.textContent = t(`Job ${job + 1} of 3. `, `Việc ${job + 1} trên 3. `) + t(JOBS[job].en, JOBS[job].vi); draw(); }
  box.append(svg, el('label', {}, t('teeth at a time ', 'số răng mỗi lần '), size, ' ', many), el('div', { class: 'row' }, ...walk), el('div', { class: 'row' }, fresh, dig, again, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })), say);
  begin();
});
