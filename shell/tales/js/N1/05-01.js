Tales.start('noon-bet', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 226, y0 = 104, half = 36;
  const river = m => 240 + 4 * (m / 60) + (m / 60) ** 2, jump = m => m < 0 ? 236 + m / 60 : 244 + m / 30, steep = m => 180 + 24 * (m / 60);
  const bets = [                                                              // L: the place of the bet, e: how near, lump: what is written at noon
    { f: river, L: 240, e: 2, lump: 318 }, { f: river, L: 240, e: .5, lump: 318 }, { f: river, L: 318, e: 20, lump: 318 },
    { f: steep, L: 180, e: 2, lump: 184 }, { f: jump, L: 240, e: 5 }, { f: jump, L: 240, e: 3 }, { f: river, L: 240, e: .1, lump: 318 }, { f: river, L: 240.5, e: .1, lump: 318 }];
  const minutes = [60, 45, 30, 25, 20, 15, 10, 7, 5, 4, 3, 2, 1, .5, .1];
  let k = 0, i = 0, bad = null;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Tờ giấy quanh giờ trưa, dải xanh của Oliver và dải vàng của bạn' : 'The sheet near noon, with the green strip of Oliver and the gold strip that is yours' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('b', {}, '');
  const button = (s, f, a) => el('button', { type: 'button', onclick: f, ...(a ? { 'aria-label': a } : {}) }, s);
  const t = (x, y, s, size = 13, fill = '#3b3a36', a = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  const inside = m => Math.abs(bets[k].f(m) - bets[k].L) < bets[k].e - 1e-12, time = d => num(d, d < 1 ? 1 : 0);
  const cm = h => num(h, h === Math.round(h) ? 0 : 1);
  function worst(d) {                                                         // the first moment that sticks out, seen from noon
    for (let j = 1; j < 400; j++) for (const s of [-1, 1]) if (!inside(s * d * j / 400)) return s * d * j / 400;
    return null;
  }
  const none = q => !minutes.some(d => worst(d) === null) && worst(1e-6) !== null;
  function draw() {
    const q = bets[k], d = minutes[i], wide = d * 1.7, X = m => W / 2 + m / wide * (W / 2 - 34), Y = h => y0 - (h - q.L) / q.e * half, c = [];
    c.push(el('rect', { x: 34, y: 8, width: W - 68, height: 192, fill: '#fff', stroke: '#3b3a36' }), el('rect', { x: 34, y: y0 - half, width: W - 68, height: 2 * half, fill: '#2f6f4f', opacity: .2 }));
    c.push(el('rect', { x: X(-d), y: 8, width: X(d) - X(-d), height: 192, fill: '#c79a2b', opacity: .22 }));
    let path = '', on = false;
    for (let j = 0; j <= 240; j++) {
      const m = -wide + 2 * wide * j / 240, y = Y(q.f(m));
      if (Math.abs(m) < wide / 60 || y < 9 || y > 199) { on = false; continue; }
      path += `${on ? 'L' : 'M'}${X(m).toFixed(1)} ${y.toFixed(1)}`; on = true;
    }
    c.push(el('path', { d: path || 'M0 0', fill: 'none', stroke: '#1d4ed8', 'stroke-width': 3 }), el('line', { x1: W / 2, x2: W / 2, y1: 4, y2: 204, stroke: '#c79a2b', 'stroke-width': 3 }));
    if (!path) c.push(t(W / 2 + 70, Y(q.f(1)) > 100 ? 190 : 26, vi ? 'nét mực ở ngoài hình' : 'the line is off the picture', 13, '#1d4ed8'));
    if (q.lump !== undefined) { const y = Math.max(16, Math.min(192, Y(q.lump))); c.push(el('circle', { cx: W / 2, cy: y, r: 6, fill: '#3b3a36' }), t(W / 2 + 10, y + 5, String(q.lump), 13, '#3b3a36', 'start')); }
    if (bad !== null) c.push(el('circle', { cx: X(bad), cy: Math.max(16, Math.min(192, Y(q.f(bad)))), r: 11, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 }));
    c.push(t(30, y0 + 5, cm(q.L), 12, '#2f6f4f', 'end'), t(X(-d), 219, '−' + time(d), 13), t(W / 2, 219, '12:00', 13), t(X(d), 219, '+' + time(d), 13));
    svg.replaceChildren(...c); out.textContent = time(d) + (vi ? ' phút' : d === 1 ? ' minute' : ' minutes');
  }
  function show(n) {
    k = (n + bets.length) % bets.length; i = 0; bad = null; say.textContent = ''; const q = bets[k];
    ask.textContent = vi ? `Lượt ${k + 1}. Chỗ được cá: ${cm(q.L)} xăng-ti-mét. Oliver nói: "Gần đến ${cm(q.e)} xăng-ti-mét." Phải nhìn gần trưa đến mức nào?`
      : `Round ${k + 1}. The bet is on ${cm(q.L)} centimetres. Oliver says: "Within ${cm(q.e)}." How near to noon does one have to look?`; draw();
  }
  const move = s => () => { i = Math.max(0, Math.min(minutes.length - 1, i + s)); bad = null; say.textContent = ''; draw(); };
  function answer() {
    bad = worst(minutes[i]); draw(); const q = bets[k];
    if (bad !== null) say.textContent = vi ? `Oliver thắng. Có một chỗ, ${bad < 0 ? 'trước' : 'sau'} giờ trưa, nước đứng ở ${num(q.f(bad), 1)}, nằm ngoài dải xanh.` : `Oliver wins. There is a place ${bad < 0 ? 'before' : 'after'} noon where the water is at ${num(q.f(bad), 1)}, outside the strip.`;
    else say.textContent = (vi ? 'Bạn thắng. Mọi lúc gần trưa hơn thế đều nằm trong dải xanh.' : 'You win. All moments nearer to noon than that lie in the strip.') + (q.f === jump ? (vi ? ' Nhưng Oliver mới chỉ nói một con số. Hãy xem lượt sau.' : ' But Oliver has named only one number. Look at the next round.') : q.lump !== undefined && Math.abs(q.lump - q.L) >= q.e ? (vi ? ' Cục mực không tính, vì chính giờ trưa không nằm trong ván cá.' : ' The lump does not count, because noon itself is not in the bet.') : '');
  }
  function never() {
    say.textContent = none(bets[k]) ? (vi ? 'Đúng. Gần đến đâu cũng vẫn có chỗ lòi ra ngoài, nên nét mực không đi về số này.' : 'Right. However near you look, something sticks out. So the line does not go to this number.')
      : vi ? 'Có đấy. Hãy nhìn gần giờ trưa hơn.' : 'There is one. Look nearer to noon.';
  }
  box.append(ask, svg, el('div', { class: 'row' }, button('−', move(1), vi ? 'gần giờ trưa hơn' : 'nearer to noon'), out, button('+', move(-1), vi ? 'xa giờ trưa hơn' : 'further from noon'), button(vi ? 'Từ đây trở vào' : 'From here on in', answer), button(vi ? 'Gần đến đâu cũng không được' : 'No time is near enough', never)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => show(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => show(k + 1))));
  show(0);
});
