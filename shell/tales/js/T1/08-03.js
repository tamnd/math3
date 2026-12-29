Tales.start('tower-flag', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', D = [7, 13, 19, 60, 61, 62, 29, 31, 2, 3];
  let i = 0, at, open, looks, F;
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img', 'aria-label': vi ? 'Ngọn tháp và phân số của tầng này' : 'The tower and the fraction of this floor' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const fmt = n => String(n < 0n ? -n : n).replace(/\B(?=(\d{3})+(?!\d))/g, vi ? '.' : ',');
  const sign = n => (n < 0n ? '−' : '+') + fmt(n);
  const put = (x, y, s, size, c, anchor) => el('text', { x, y, 'text-anchor': anchor || 'middle', 'font-size': size, 'font-weight': 700, fill: c || '#3b3a36' }, s);
  function floors(d, n) {
    const a0 = Math.floor(Math.sqrt(d)), out = [];
    let m = 0, q = 1, a = a0, p0 = 1n, q0 = 0n, p = BigInt(a0), r = 1n;
    while (out.length < n) {
      out.push([a, p, r, p * p - BigInt(d) * r * r]);
      m = a * q - m; q = (d - m * m) / q; a = Math.floor((a0 + m) / q);
      [p0, q0, p, r] = [p, r, BigInt(a) * p + p0, BigInt(a) * r + q0];
    }
    return out;
  }
  function start(k) { i = (i + k + D.length) % D.length; F = floors(D[i], 26); at = 0; open = false; looks = 0; draw(); }
  function step(k) { at = Math.max(0, Math.min(23, at + k)); open = false; draw(); }
  function weigh() { if (!open) looks += 1; open = true; draw(); }
  function draw() {
    const [, x, y, m] = F[at], top = F[0][0], kids = [], from = Math.max(0, at - 3), won = open && m === 1n;
    kids.push(put(180, 24, vi ? `Tháp của ${D[i]}, tầng ${at + 1}` : `Tower for ${D[i]}, floor ${at + 1}`, 19));
    for (let k = 0; k < 5; k++) {
      const n = from + k, cx = 52 + 64 * k, here = n === at, seen = n <= at + 1;
      kids.push(el('rect', { x: cx - 28, y: 42, width: 56, height: 46, fill: here ? '#dbe7fb' : '#fff', stroke: here ? '#1d4ed8' : '#3b3a36', 'stroke-width': here ? 4 : 1.6, 'stroke-dasharray': n > at ? '5 4' : 'none' }));
      kids.push(put(cx, 74, seen ? F[n][0] : '?', 24, seen ? '#3b3a36' : '#a8a294'));
      if (here && open) kids.push(el('path', { d: `M${cx - 8} 132 V94 l24 9 l-24 9`, fill: won ? '#c2410c' : 'none', stroke: won ? '#c2410c' : '#8a857a', 'stroke-width': 3, 'stroke-linejoin': 'round' }));
    }
    kids.push(put(180, 164, fmt(x), 27), el('path', { d: 'M90 174 H270', stroke: '#3b3a36', 'stroke-width': 3 }), put(180, 203, fmt(y), 27));
    kids.push(put(344, 184, open ? sign(m) : '?', 22, won ? '#c2410c' : '#3b3a36', 'end'));
    svg.replaceChildren(...kids);
    let t = vi ? `Nóc tháp là ${top}. Tầng ${at + 1} cho ${fmt(x)} và ${fmt(y)}. Tầng sau là ${F[at + 1][0]}. ` : `The roof is ${top}. Floor ${at + 1} gives ${fmt(x)} and ${fmt(y)}. The next floor is ${F[at + 1][0]}. `;
    if (!open) t += vi ? 'Lá cờ có ở đây không? Cân thử, hay đi tiếp?' : 'Does the flag stand here? Weigh, or go on?';
    else if (won) t = (vi ? `Thừa đúng một! Lá cờ của ${D[i]} ở tầng ${at + 1}. ` : `One too many! The flag for ${D[i]} stands on floor ${at + 1}. `) + (looks === 1 ? (vi ? 'Bạn chỉ cân một lần.' : 'You weighed only once.') : (vi ? `Bạn đã cân ${looks} lần.` : `You weighed ${looks} times.`));
    else if (m === -1n) t += vi ? 'Thiếu một. Gần lắm rồi, nhưng nằm nhầm phía. Bạn đi thêm một vòng nữa.' : 'One too few. That is near, but on the wrong side. Go round once more.';
    else t += vi ? `${m > 0n ? 'Thừa' : 'Thiếu'} ${fmt(m)}. Không có cờ ở đây.` : `That is ${fmt(m)} too ${m > 0n ? 'many' : 'few'}. No flag here.`;
    say.textContent = t;
  }
  box.append(
    el('div', { class: 'row' }, btn(vi ? 'Số trước' : 'Number before', () => start(-1)), btn(vi ? 'Số sau' : 'Next number', () => start(1))),
    svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Lùi một tầng' : 'One floor back', () => step(-1)), btn(vi ? 'Tầng tiếp theo' : 'Next floor', () => step(1)), btn(vi ? 'Cân' : 'Weigh', weigh)));
  start(0);
});
