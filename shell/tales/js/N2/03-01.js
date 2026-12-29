Tales.start('mule-clock', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, INK = '#3b3a36', RED = '#c2410c', BLUE = '#1d4ed8', M = 17;
  // the mule of sums.py. now is the time after half past two in steps of a quarter of a minute, 60 steps for a leg
  const C = [[0, 0], [8, 4], [0, 8], [8, 12], [0, 16]], SPOT = [8, 8], num = (v, d) => Tales.num(v, d);
  const leg = s => Math.min(3, Math.floor(s / 60)), tau = s => s / 60 - leg(s);
  const where = s => { const u = tau(s), q = 3 * u * u - 2 * u ** 3, a = C[leg(s)], b = C[leg(s) + 1]; return [a[0] + q * (b[0] - a[0]), a[1] + q * (b[1] - a[1])]; };
  const speed = s => 6 * tau(s) * (1 - tau(s)), slow = s => speed(s) < 0.1;
  const away = (s, p) => 100 * Math.hypot(where(s)[0] - p[0], where(s)[1] - p[1]);
  const clock = s => { const m = 150 + Math.floor(s / 4), r = 15 * (s % 4); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}` + (r ? ':' + r : ''); };
  const JOBS = [
    { from: 40, ok: s => away(s, C[2]) < 3.5,
      tell: ['Job 1. Bring the mule to the corner without a name, on the left in the middle.', 'Việc 1. Đưa con la đến khúc ngoặt không tên, ở bên trái, giữa bản đồ.'],
      no: s => t(`She is still ${Math.round(away(s, C[2]))} metres away from it.`, `Nó còn cách chỗ ấy ${Math.round(away(s, C[2]))} mét.`),
      end: ['Right. And you had a whole minute for it, because she hardly moves there.', 'Đúng rồi. Mà bạn có cả một phút để làm việc ấy, vì ở đó nó gần như không nhúc nhích.'] },
    { from: 122, ok: s => leg(s) === 2 && speed(s) >= 1.495,
      tell: ['Job 2. Oliver wants to race her on the third leg. When is her arrow the longest there?', 'Việc 2. Oliver muốn chạy thi với nó trên chặng thứ ba. Ở chặng ấy, lúc nào mũi tên của nó dài nhất?'],
      no: s => leg(s) === 2 ? t('It can be longer.', 'Vẫn còn dài hơn được nữa.') : t('This is not the third leg.', 'Đây không phải chặng thứ ba.'),
      end: ['Right. 1.5 metres in a second, in the middle of the leg. In this snow nobody holds that for long.', 'Đúng rồi. 1,5 mét mỗi giây, ở giữa chặng. Trên thứ tuyết này không ai chạy thế được lâu.'] },
    { from: 90, need: 3, ok: s => slow(s) && s > 62,
      tell: ['Job 3. The buckle opens only if she is slower than 0.10 metres in a second. Barsev can see her up to the larch, so it must be later than that. Find all three places.', 'Việc 3. Chỉ mở được khóa túi khi nó đi chậm hơn 0,10 mét mỗi giây. Barsev nhìn thấy nó cho đến cây thông trụi lá, nên phải là sau đó. Hãy tìm đủ ba chỗ.'],
      no: s => slow(s) ? t('The buckle would open, but Barsev sees you.', 'Khóa thì mở được, nhưng Barsev nhìn thấy bạn.') : t('Too fast. The buckle slips out of your fingers.', 'Nhanh quá. Cái khóa tuột khỏi tay bạn.'),
      end: ['Right. Each time it is a corner of the path. Elsewhere her arrow is never nought.', 'Đúng rồi. Lần nào cũng là một chỗ ngoặt. Ở những chỗ khác, mũi tên của nó không bao giờ bằng không.'] },
    { from: 100, never: true, ok: () => false,
      tell: ['Job 4. Oliver waits at the blue dot, in the middle between two corners. When does she pass him?', 'Việc 4. Oliver đợi ở chấm xanh, chính giữa hai khúc ngoặt. Lúc nào thì nó đi ngang qua cậu?'],
      no: s => t(`Now there are ${Math.round(away(s, SPOT))} metres between her and Oliver.`, `Lúc này nó cách Oliver ${Math.round(away(s, SPOT))} mét.`),
      end: ['Right. She is never nearer than 358 metres. The middle of the time is one thing, and the middle of the map is another.', 'Đúng rồi. Không lúc nào nó đến gần hơn 358 mét. Chính giữa về thời gian là một chuyện, chính giữa trên bản đồ là chuyện khác.'] }];
  let job = 0, now = 0, won = false, found = [];
  const svg = el('svg', { viewBox: '0 0 380 310', role: 'img', 'aria-label': t('The zigzag path with the mule on it, and beside it her arrow', 'Con đường gấp khúc với con la trên đó, và bên cạnh là mũi tên của nó') });
  const facts = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), P = p => [42 + M * p[0], 291 - M * p[1]];
  const word = (x, y, s, size, c, a = 'middle') => el('text', { x, y, 'font-size': size, fill: c || INK, 'text-anchor': a }, s);
  function draw() {
    const s = now, a = C[leg(s)], b = C[leg(s) + 1], v = speed(s), d = [(b[0] - a[0]) / Math.sqrt(80), (b[1] - a[1]) / Math.sqrt(80)], [x, y] = P(where(s)), O = [283, 236], tip = [O[0] + 62 * v * d[0], O[1] - 62 * v * d[1]];
    const f = n => n.toFixed(1), back = (k, w) => `${f(tip[0] - k * d[0] - w * d[1])} ${f(tip[1] + k * d[1] - w * d[0])}`, head = Math.min(15, 62 * v);
    svg.replaceChildren(el('rect', { width: 380, height: 310, fill: '#f7fafb' }), el('path', { d: 'M' + C.map(p => P(p).join(' ')).join(' L'), fill: 'none', stroke: '#b9c6cf', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }),
      el('circle', { cx: P(SPOT)[0], cy: P(SPOT)[1], r: 6, fill: BLUE }), ...found.map(k => el('circle', { cx: P(C[k])[0], cy: P(C[k])[1], r: 13, fill: 'none', stroke: BLUE, 'stroke-width': 3 })),
      el('circle', { cx: f(x), cy: f(y), r: 8, fill: '#8a7768', stroke: INK, 'stroke-width': 2 }),
      word(283, 60, clock(s), 34), word(283, 88, t('her arrow', 'mũi tên của nó'), 15),
      el('circle', { cx: O[0], cy: O[1], r: 4, fill: INK }));
    if (v > 0.005) svg.append(el('line', { x1: O[0], y1: O[1], x2: f(tip[0] - head * 0.8 * d[0]), y2: f(tip[1] + head * 0.8 * d[1]), stroke: RED, 'stroke-width': 5 }), el('path', { d: `M${f(tip[0])} ${f(tip[1])} L${back(head, head * 0.45)} L${back(head, -head * 0.45)} Z`, fill: RED }));
    const e = where(s);
    facts.textContent = t(`${clock(s)}. Place: ${num(e[0], 2)} east, ${num(e[1], 2)} north. Speed: ${num(v, 2)} metres in a second.`, `${clock(s)}. Chỗ đứng: ${num(e[0], 2)} đông, ${num(e[1], 2)} bắc. Tốc độ: ${num(v, 2)} mét mỗi giây.`);
    move.value = s; move.setAttribute('aria-valuetext', clock(s)); move.disabled = won; now0.style.display = never.style.display = won ? 'none' : ''; next.style.display = won && job < JOBS.length - 1 ? '' : 'none';
  }
  const button = (s, f, name) => el('button', { type: 'button', onclick: f, 'aria-label': name || s }, s);
  const go = v => { if (won) return; now = Math.max(0, Math.min(240, v)); draw(); };
  const move = el('input', { type: 'range', name: 'time', min: 0, max: 240, step: 1, value: 0, 'aria-label': t('The time', 'Thời gian'), oninput: () => go(Number(move.value)) });
  const now0 = button(t('Now', 'Bây giờ'), () => {
    const j = JOBS[job], k = Math.round(now / 60);
    if (!j.ok(now)) say.textContent = j.no(now);
    else if (j.need && found.includes(k)) say.textContent = t('You have been here already.', 'Chỗ này bạn đã tìm ra rồi.');
    else { if (j.need) found.push(k); won = found.length >= (j.need || 0); say.textContent = won ? j.end[vi ? 1 : 0] : t(`The buckle opens. ${j.need - found.length} to go.`, `Khóa mở ra. Còn ${j.need - found.length} chỗ nữa.`); }
    draw();
  });
  const never = button(t('There is no such time', 'Không có lúc nào như thế'), () => {
    won = Boolean(JOBS[job].never);
    say.textContent = won ? JOBS[job].end[vi ? 1 : 0] : t('There is one. Move the clock a little more.', 'Có đấy. Bạn thử chỉnh đồng hồ thêm xem.');
    draw();
  });
  function begin() { won = false; found = []; now = JOBS[job].from; say.textContent = JOBS[job].tell[vi ? 1 : 0]; draw(); }
  const next = button(t('Next job', 'Việc tiếp theo'), () => { job += 1; begin(); });
  box.append(svg, facts, say,
    el('div', { class: 'row' }, button('←', () => go(now - 1), t('a quarter of a minute back', 'lùi một phần tư phút')), move, button('→', () => go(now + 1), t('a quarter of a minute on', 'tiến một phần tư phút'))),
    el('div', { class: 'row' }, now0, never, next, button(t('Start again', 'Chơi lại từ đầu'), () => { job = 0; begin(); })));
  begin();
});
