Tales.start('teeth-and-strips', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 440, H = 270, NS = [8, 12, 16, 24], BS = [12, 16, 24, 36], GS = [20, 40, 60];
  const rounds = [{ gate: 1 }, { gate: 1.5 }, { gate: .5 }, { w: 40, h: 5, side: 1, want: 45 }, { w: 30, h: 10, side: 2, want: 80 }, { w: 40, h: 5, side: -1, want: 35 }];
  let k = 0, a = 0, b = 3, g = 1, q = 0;
  const r = () => rounds[k], drum = () => NS[a] / BS[b], speed = () => drum() * GS[g] / 20, show = x => num(+x.toFixed(2), (String(+x.toFixed(2)).split('.')[1] || '').length);
  const eq = x => (Math.abs(x - +x.toFixed(2)) < 1e-9 ? '= ' : '≈ ') + show(x);
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai bánh răng, cái tang và cửa máng' : 'Two toothed wheels, the drum and the gate' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' }), shows = [el('b', {}), el('b', {}), el('b', {})];
  const button = (s, f, l) => el('button', { type: 'button', onclick: f, ...(l ? { 'aria-label': l } : {}) }, s);
  function gear(x, y, n, m, turn) {
    const R = n * m / 2, t = m * .9, p = [];
    for (let i = 0; i < n; i++) for (const [d, s] of [[-.27, R - t], [-.15, R + t], [.15, R + t], [.27, R - t]]) { const u = 2 * Math.PI * (i + d) / n + turn; p.push(`${(x + s * Math.cos(u)).toFixed(1)} ${(y + s * Math.sin(u)).toFixed(1)}`); }
    return [el('path', { d: `M${p.join(' L')} Z`, fill: '#cfa56d', stroke: '#3b3a36', 'stroke-width': 1.4 }), el('circle', { cx: x + (R - 2.4 * t) * Math.cos(turn), cy: y + (R - 2.4 * t) * Math.sin(turn), r: 3.6, fill: '#c2410c' })];
  }
  function draw() {
    const m = 4, n = NS[a], N = BS[b], x = 62, X = x + (n + N) * m / 2, y = 112, c = [], up = Math.min(100, speed() * q / 4 * 6), t = q / 4 * 2 * Math.PI;
    c.push(...gear(x, y, n, m, t), ...gear(X, y, N, m, Math.PI + Math.PI / N - t * n / N));
    const R = GS[g] * .42; c.push(el('circle', { cx: X, cy: y, r: R, fill: '#b08d57', stroke: '#c2410c', 'stroke-width': 4 }), el('path', { d: `M${X} ${y - R} L380 24 V${150 - up}`, fill: 'none', stroke: '#c2410c', 'stroke-width': 3 }));
    c.push(el('rect', { x: 330, y: 150 - up, width: 100, height: 100, fill: '#cfa56d', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('rect', { x: 330, y: 250 - up, width: 100, height: up, fill: '#8fb3cf' }), el('line', { x1: 316, x2: 440, y1: 250, y2: 250, stroke: '#3b3a36', 'stroke-width': 2 }));
    c.push(el('text', { x: 316, y: 246, 'text-anchor': 'end', 'font-size': 17, fill: '#3b3a36' }, `${show(speed() * q / 4)} cm`)); svg.replaceChildren(...c);
    [[NS[a], vi ? 'răng ở tay quay' : 'teeth on the crank'], [BS[b], vi ? 'răng ở tang' : 'teeth on the drum'], [GS[g], vi ? 'cm dây một vòng' : 'cm of rope a turn']].forEach(([v, s], i) => { shows[i].textContent = `${v} ${s}`; });
  }
  const chain = () => `${NS[a]}/${BS[b]} · ${GS[g]} · 1/20 ${eq(speed())}`;
  const set = f => () => { f(); q = 0; say.textContent = ''; draw(); };
  function turn() { q++; draw(); say.textContent = vi ? `${show(q / 4)} vòng tay quay, ${show(drum() * q / 4)} vòng tang, ${show(speed() * q / 4)} cm cửa máng.` : `${show(q / 4)} turns of the crank, ${show(drum() * q / 4)} turns of the drum, ${show(speed() * q / 4)} cm of the gate.`; }
  function test() {
    const { w, h, side, want, gate } = r(), s = speed();
    if (gate) { const ok = Math.abs(s - gate) < 1e-9; say.textContent = `${chain()}. ` + (ok ? (vi ? 'Đúng tốc độ đã đặt.' : 'That is what was ordered.') : vi ? `Cửa lên ${s > gate ? 'nhanh quá' : 'chậm quá'}.` : `The gate goes too ${s > gate ? 'fast' : 'slowly'}.`); return; }
    const top = w * s, edge = h * side, sum = top + edge, ok = Math.abs(sum - want) < 1e-9;
    say.textContent = (vi ? `Cửa lên ${show(s)}. Dải trên ${w} · ${show(s)} ${eq(top)}, dải bên ${h} · ${side < 0 ? '(−1)' : side} = ${show(edge)}, cộng lại ${show(sum)}. ` : `The gate goes at ${show(s)}. Top strip ${w} · ${show(s)} ${eq(top)}, side strip ${h} · ${side < 0 ? '(−1)' : side} = ${show(edge)}, together ${show(sum)}. `)
      + (ok ? (vi ? 'Đúng, và bếp khô.' : 'That is right, and the kitchen stays dry.') : sum > want ? (vi ? 'Nhiều quá, bếp ướt.' : 'Too much, the kitchen gets wet.') : vi ? 'Còn ít quá.' : 'That is too little.');
  }
  function go(n) {
    k = (n + rounds.length) % rounds.length; q = 0; a = 0; b = 3; g = 1; say.textContent = ''; const { gate, w, h, side, want } = r();
    ask.textContent = (vi ? `Lượt ${k + 1}. ` : `Round ${k + 1}. `) + (gate ? (vi ? `Tay quay mỗi giây một vòng. Cửa phải lên ${show(gate)} cm mỗi giây.` : `The crank turns once a second. The gate has to rise by ${show(gate)} cm a second.`)
      : vi ? `Cái lỗ rộng ${w} cm, cao ${h} cm. Mỗi giây ván bên ${side < 0 ? 'đi vào' : 'đi ra'} ${Math.abs(side)} cm. Mỗi giây cái lỗ phải to thêm ${want} cm².` : `The hole is ${w} cm wide and ${h} cm high. The side board goes ${side < 0 ? 'in' : 'out'} by ${Math.abs(side)} cm a second. The hole has to grow by ${want} cm² a second.`); draw();
  }
  const change = vi ? 'Đổi' : 'Change', what = vi ? ['đổi bánh ở tay quay', 'đổi bánh ở tang', 'đổi tang'] : ['change the wheel on the crank', 'change the wheel on the drum', 'change the drum'];
  const steps = [() => { a = (a + 1) % 4; }, () => { b = (b + 1) % 4; }, () => { g = (g + 1) % 3; }];
  box.append(ask, svg, ...steps.map((f, i) => el('div', { class: 'row' }, button(change, set(f), what[i]), shows[i])),
    el('div', { class: 'row' }, button(vi ? 'Quay một phần tư vòng' : 'A quarter turn', turn), button(vi ? 'Mở cửa máng' : 'Open the gate', test)), say,
    el('div', { class: 'row' }, button(vi ? 'Lượt trước' : 'Round before', () => go(k - 1)), button(vi ? 'Lượt sau' : 'Next round', () => go(k + 1))));
  go(0);
});
