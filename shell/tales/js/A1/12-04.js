Tales.start('forty-bowls', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', RED = '#c2410c', GREEN = '#4d7c5a', INK = '#3b3a36', GOLD = '#c79a2b', CLAY = '#d2a57c', GREY = '#8d8473';
  // a, b, c of the floor ax² + 2bxy + cy², in hairs
  const BOWLS = [[3, 1, 3], [1, 2, 1], [1, 1, 1], [4, 6, 8]];
  let n = 0, d = 0, seen = new Map(), done = false, right = 0, at = .56, moving = 0, note = '';
  const svg = el('svg', { viewBox: '0 -18 640 418', role: 'img', 'aria-label': vi ? 'Một cái bát nhìn từ trên xuống, có viên bi trên đường vàng.' : 'A bowl from above, with a marble on the golden line.' });
  const task = el('p', { style: 'font-weight:bold' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const q = k => { const [a, b, c] = BOWLS[n], t = k * Math.PI / 12, x = Math.cos(t), y = Math.sin(t); return Math.round((a * x * x + 2 * b * x * y + c * y * y) * 1e6) / 1e6; };
  const OX = 200, OY = 200, R = 160, P = (r, k) => [OX + R * r * Math.cos(k * Math.PI / 12), OY - R * r * Math.sin(k * Math.PI / 12)];
  const line = (a, b, c, w, more = {}) => el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, 'stroke-width': w, 'stroke-linecap': 'round', ...more });
  const text = (x, y, s, c = INK, size = 18, anchor = 'start', more = {}) => el('text', { x, y, fill: c, 'font-size': size, 'text-anchor': anchor, ...more }, s);
  const floor = () => { const [a, b, c] = BOWLS[n], k = m => m === 1 ? '' : m; return `${k(a)}x² + ${2 * b}xy + ${k(c)}y²`; };
  const deg = k => num(15 * k, 0) + '°';
  function draw() {
    const kids = [el('circle', { cx: OX, cy: OY, r: 186, fill: CLAY, stroke: INK, 'stroke-width': 3 }), el('circle', { cx: OX, cy: OY, r: 170, fill: done ? '#dcb58f' : '#e5e3dc' })];
    kids.push(line(P(1.02, d), P(-1.02, d), GOLD, 4, { 'stroke-dasharray': '9 8' }));
    for (const [k, v] of seen) for (const s of [1, -1]) {
      const c = v > 0 ? GREEN : v < 0 ? RED : GREY;
      if (v === 0) kids.push(line(P(.62 * s, k), P(.96 * s, k), c, 4, { 'stroke-dasharray': '2 8' }));
      else kids.push(arrow(...P((v > 0 ? .96 : .64) * s, k), ...P((v > 0 ? .64 : .96) * s, k), c, 4));
    }
    kids.push(text(OX + 196, OY + 6, 'x', INK, 22, 'start', { 'font-style': 'italic' }), text(OX, 2, 'y', INK, 22, 'middle', { 'font-style': 'italic' }));
    const [mx, my] = P(at, d);
    kids.push(el('circle', { cx: mx, cy: my, r: 12, fill: '#3f8285', stroke: INK, 'stroke-width': 1.8 }), el('circle', { cx: mx - 4, cy: my - 4, r: 3, fill: '#fff' }));
    [[vi ? 'lăn về đáy' : 'comes back', GREEN], [vi ? 'nằm yên' : 'stays there', GREY], [vi ? 'lăn đi mất' : 'runs away', RED]].forEach(([s, c], i) => kids.push(line([436, 58 + 32 * i], [462, 58 + 32 * i], c, 5, i === 1 ? { 'stroke-dasharray': '2 8' } : {}), text(476, 64 + 32 * i, s, c)));
    kids.push(text(436, 176, (vi ? 'số đường đã thử: ' : 'lines tested: ') + num(seen.size, 0) + (vi ? '/12' : ' of 12')));
    if (done) {
      const [a, b, c] = BOWLS[n], t = a * c - b * b;
      kids.push(text(436, 226, floor()), text(436, 260, `a = ${num(a, 0)}`, GREEN), text(436, 294, `ac − b² = ${num(t, 0)}`, t > 0 ? GREEN : t < 0 ? RED : GREY));
    }
    svg.replaceChildren(...kids);
    task.textContent = done && n === 3 ? (vi ? `Xong cả bốn cái bát, đoán đúng ${num(right, 0)}.` : `All four bowls are done, and ${num(right, 0)} of your answers were right.`) : vi ? `Bát ${num(n + 1, 0)} trên 4. Từ đường nào viên bi cũng lăn về đáy chứ?` : `Bowl ${num(n + 1, 0)} of 4. Does the marble come back from every line?`;
    say.textContent = note || (vi ? `Đường vàng đang ở góc ${deg(d)}.` : `The golden line stands at ${deg(d)}.`);
    next.style.display = done ? '' : 'none'; next.textContent = n === 3 ? (vi ? 'Chơi lại' : 'Play again') : vi ? 'Bát tiếp theo' : 'Next bowl';
    for (const x of [back, on, go, keep, tub]) x.disabled = done;
  }
  function roll(k, after) {
    const v = q(k), end = v > 0 ? 0 : v < 0 ? .9 : .56, me = ++moving, stop = () => { at = end; after(); };
    d = k; at = .56;
    if (v === 0 || matchMedia('(prefers-reduced-motion: reduce)').matches) { stop(); return; }
    const t0 = performance.now();
    const step = now => {
      if (me !== moving) return;
      const t = (now - t0) / 1000;
      if (t > 1.5) { stop(); return; }
      at = v > 0 ? .56 * Math.cos(6 * t) * Math.exp(-2.6 * t) : Math.min(.9, .56 + .5 * t * t);
      draw(); requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  const words = k => {
    const v = q(k), h = num(Math.abs(v), 1);
    return v > 0 ? (vi ? `Ở góc ${deg(k)}, viên bi lăn về đáy. Cách đáy một đốt, chỗ ấy cao hơn ${h} sợi tóc.` : `At ${deg(k)} the marble comes back. One finger from the middle the floor is higher by ${h} hairs.`)
      : v < 0 ? (vi ? `Ở góc ${deg(k)}, viên bi lăn đi mất. Cách đáy một đốt, chỗ ấy thấp hơn ${h} sợi tóc.` : `At ${deg(k)} the marble runs away. One finger from the middle the floor is lower by ${h} hairs.`)
        : vi ? `Ở góc ${deg(k)}, viên bi nằm yên chỗ được đặt. Nó không lăn về.` : `At ${deg(k)} the marble stays where you put it. It does not come back.`;
  };
  function test() {
    const k = d; note = '';
    roll(k, () => { seen.set(k, q(k)); note = words(k); draw(); });
  }
  function judge(good) {
    const [a, b, c] = BOWLS[n], t = a * c - b * b, truth = t > 0;
    moving++; done = true; if (good === truth) right++;
    const sums = vi ? ` Phép thử nhanh: a = ${num(a, 0)}, ac − b² = ${num(t, 0)}.` : ` The quick test: a = ${num(a, 0)}, ac − b² = ${num(t, 0)}.`;
    if (truth) {
      note = (good ? (vi ? 'Đúng, đây là một cái bát tốt.' : 'Right, this is a good bowl.') : vi ? 'Tiếc quá, cái bát này tốt mà. Đường nào cũng dốc lên.' : 'What a pity, this bowl was good. It goes up on every line.') + sums;
      at = 0; draw(); return;
    }
    let bad = [...seen.keys()].find(k => q(k) <= 0);
    const met = bad !== undefined;
    if (!met) for (let k = 0; k < 12; k++) if (bad === undefined || q(k) < q(bad)) bad = k;
    roll(bad, () => {
      seen.set(bad, q(bad));
      note = (good ? (vi ? 'Không phải bát tốt đâu. ' : 'This is not a good bowl. ') + words(bad)
        : met ? (vi ? 'Đúng, cho nó về bể đất.' : 'Right, into the tub with it.') : (vi ? 'Đoán đúng, dù cậu chưa bắt được đường nào. ' : 'Right, but you had not caught it yet. ') + words(bad)) + sums;
      draw();
    });
  }
  const button = (label, act) => el('button', { type: 'button', onclick: act }, label);
  const turn = s => () => { moving++; d = (d + s + 12) % 12; at = .56; note = ''; draw(); };
  const back = button(vi ? '↻ xoay đường vàng' : '↻ turn the line', turn(-1)), on = button(vi ? '↺ xoay đường vàng' : '↺ turn the line', turn(1)), go = button(vi ? 'Thả viên bi' : 'Let the marble go', test);
  const keep = button(vi ? 'Bát tốt, giữ lại' : 'Good, keep it', () => judge(true)), tub = button(vi ? 'Cho về bể đất' : 'Into the tub', () => judge(false));
  const next = button('', () => { moving++; if (n === 3) { n = 0; right = 0; } else n++; d = 0; seen = new Map(); done = false; at = .56; note = ''; draw(); });
  box.append(task, svg, say, el('div', { class: 'row' }, back, on, go, keep, tub, next));
  draw();
});
