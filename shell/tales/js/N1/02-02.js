Tales.start('rope-bet', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 230, y0 = 100, half = 34;
  const river = n => 20 + (n % 2 ? 20 : -20) / n;
  const bets = [
    { f: river, L: 20, e: 1, goes: true },
    { f: river, L: 20, e: .5, goes: true },
    { f: river, L: 19, e: .5, goes: false },
    { f: river, L: 20, e: .1, goes: true },
    { f: n => n % 2 ? 10 : 30, L: 10, e: 5, goes: false },
    { f: n => n < 8 ? 35 - n : 25 + 6 / n, L: 25, e: .25, goes: true },
    { f: n => n % 50 ? 12 : 13, L: 12, e: .5, goes: false },
    { f: river, L: 20, e: .01, goes: true }];
  let k = 0, N = 1, bad = 0;
  const far = 400000, inside = (q, n) => Math.abs(q.f(n) - q.L) < q.e - 1e-12;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Những ngọn đèn quanh sợi thừng đã chọn, và dải xanh quanh chỗ được cá' : 'The lamps round the rope that you chose, and the green strip round the place of the bet' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('b', {}, '1');
  const button = (s, f, a) => el('button', { type: 'button', onclick: f, ...(a ? { 'aria-label': a } : {}) }, s);
  const t = (x, y, s, size = 13, fill = '#3b3a36', a = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  const near = e => vi ? (e >= 1 ? `${e} mét` : e === .5 ? 'nửa mét' : `${num(e * 100, 0)} xăng-ti-mét`) : (e === 1 ? 'one metre' : e > 1 ? `${e} metres` : e === .5 ? 'half a metre' : `${num(e * 100, 0)} centimetre${e === .01 ? '' : 's'}`);
  const place = (q, n) => q.f(n) === Math.round(q.f(n)) ? num(q.f(n), 0) : num(q.f(n), q.e < .1 ? 3 : 2);
  function draw() {
    const q = bets[k], c = [], from = Math.max(1, (bad || N) - 5), py = m => y0 - (m - q.L) / q.e * half;
    c.push(el('rect', { x: 44, width: 366, y: y0 - half, height: 2 * half, fill: '#2f6f4f', opacity: .18 }), el('line', { x1: 44, x2: 410, y1: y0, y2: y0, stroke: '#2f6f4f', 'stroke-width': 2, 'stroke-dasharray': '7 5' }));
    c.push(t(38, y0 + 5, String(q.L), 14, '#2f6f4f', 'end'));
    for (let i = 0; i < 14; i++) {
      const n = from + i, x = 58 + i * 26, y = py(q.f(n)), ok = inside(q, n);
      c.push(el('line', { x1: x, x2: x, y1: 14, y2: 188, stroke: '#b08a5b', opacity: .5 }));
      if (y > 14 && y < 188) c.push(el('circle', { cx: x, cy: y, r: 5.5, fill: ok ? '#f2b632' : '#fffdf7', stroke: ok ? '#3b3a36' : '#c2410c', 'stroke-width': ok ? 1.2 : 2 }));
      else { const u = y < 14; c.push(el('path', { d: `M${x - 6} ${u ? 22 : 180} l6 ${u ? -9 : 9} l6 ${u ? 9 : -9}`, fill: 'none', stroke: '#c2410c', 'stroke-width': 2 })); }
      if (n === N) c.push(el('line', { x1: x - 12, x2: x - 12, y1: 6, y2: 196, stroke: '#1d4ed8', 'stroke-width': 2.6 }));
      if (n === bad) c.push(el('circle', { cx: x, cy: Math.min(180, Math.max(20, y)), r: 12, fill: 'none', stroke: '#c2410c', 'stroke-width': 2 }));
      if (i % 3 === (N - from) % 3) c.push(t(x, 214, num(n, 0), 12));
    }
    svg.replaceChildren(...c); out.textContent = num(N, 0);
  }
  function move(d) { N = Math.min(100000, Math.max(1, d === 0 ? 1 : N + d)); bad = 0; draw(); }
  function show(i) {
    k = (i + bets.length) % bets.length; N = 1; bad = 0; say.textContent = ''; const q = bets[k];
    ask.textContent = vi ? `Lượt ${k + 1}. Chỗ được cá: vạch ${q.L}. Oliver nói: "${near(q.e)}." Bạn nói sợi thừng nào?` : `Round ${k + 1}. The bet is on mark ${q.L}. Oliver says: "${near(q.e)}." Which rope do you say?`; draw();
  }
  function answer() {
    const q = bets[k]; bad = 0;
    for (let n = N; n <= Math.min(far, N + 20000); n++) if (!inside(q, n)) { bad = n; break; }
    if (bad) { say.textContent = vi ? `Oliver thắng lượt này. Đèn ở thừng ${num(bad, 0)} treo ở ${place(q, bad)}, nằm ngoài dải xanh.` : `Oliver wins this one. The lamp at rope ${num(bad, 0)} hangs at ${place(q, bad)}, outside the strip.`; draw(); return; }
    let m = N; while (m > 1 && inside(q, m - 1)) m--;

    say.textContent = (vi ? `Bạn thắng. Từ thừng ${num(N, 0)} trở đi không có đèn nào nằm ngoài.` : `You win. From rope ${num(N, 0)} on no lamp is outside.`) + (m < N ? (vi ? ` Thừng ${num(m, 0)} cũng được, nhưng luật không đòi sợi nhỏ nhất.` : ` Rope ${num(m, 0)} would do as well, but the bet does not ask for the first one.`) : (vi ? ' Đó còn là sợi đầu tiên dùng được.' : ' It is even the first one that works.')); draw();
  }
  function none() {
    const q = bets[k];
    if (q.goes) say.textContent = vi ? 'Có đấy. Hãy đi xa hơn dọc theo hàng đèn.' : 'There is one. Go further along the row.';
    else { say.textContent = vi ? `Đúng. Sau sợi thừng nào cũng vẫn còn đèn nằm ngoài, nên hàng này không đi về vạch ${q.L}.` : `Right. Behind each rope there are still lamps outside, so this row does not go to mark ${q.L}.`; }
  }
  const steps = [-100, -10, -1, 1, 10, 100, 1000].map(d => button((d > 0 ? '+' : '−') + num(Math.abs(d), 0), () => move(d)));
  box.append(ask, svg, el('div', { class: 'row' }, el('span', {}, vi ? 'Thừng' : 'Rope', ' ', out), ...steps),
    el('div', { class: 'row' }, button(vi ? 'Từ sợi này trở đi' : 'From this rope on', answer), button(vi ? 'Không có sợi nào' : 'There is no such rope', none)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => show(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => show(k + 1))));
  show(0);
});
