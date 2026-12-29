Tales.start('lamp-wall', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', C = ['', '#e8c25a', '#a9c48a', '#7fa8c4', '#c2410c'], F = ['#d98a5b', '#7fa8c4', '#e8c25a', '#a9c48a'], N = 96;
  const best = [0];
  for (let m = 1; m <= N; m++) { best[m] = 9; for (let a = 1; a * a <= m; a++) best[m] = Math.min(best[m], best[m - a * a] + 1); }
  let w = 10, n = 0;
  const svg = el('svg', { viewBox: '0 0 360 420', role: 'img', 'aria-label': vi ? 'Bức tường đèn từ 1 đến 96' : 'The wall of lamps from 1 to 96' });
  const plan = el('svg', { viewBox: '0 0 360 118', role: 'img', 'aria-label': vi ? 'Các mặt sàn của số đã chọn' : 'The floors of the chosen number' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  function floors(m) {
    for (let k = best[m], a = Math.floor(Math.sqrt(m)); a > 0; a--) { const r = m - a * a; if (best[r] === k - 1) return r ? [a, ...floors(r)] : [a]; }
    return [];
  }
  function choose(m) {
    n = m; draw();
    const f = floors(m).sort((p, q) => q - p), s = `${m} = ${f.map(a => a * a).join(' + ')}. `, k = f.length;
    let t = s + (vi ? `Cần ${k} mặt sàn, vậy là ${k} ngọn đèn. ` : `It needs ${k} ${k === 1 ? 'floor and one lamp' : `floors and ${k} lamps`}. `);
    if (k === 4) {
      if (m % 8 === 7) t += vi ? `Đếm theo tám thì còn thừa 7.` : `Counted by eights, it leaves 7.`;
      else t += vi ? `Đếm theo tám chỉ thừa ${m % 8}. Nhưng ${m} = 4 · ${m / 4}: đó là số ${m / 4} mặc áo khoác.` : `Counted by eights, it only leaves ${m % 8}. But ${m} = 4 · ${m / 4}: it is ${m / 4} in a coat.`;
    }
    say.textContent = t;
  }
  function width(k) {
    w = k; draw();
    say.textContent = k === 8 ? (vi ? 'Tám đèn một hàng: mười hai đèn đỏ đứng thẳng một cột. Còn ba đèn đỏ đứng ở cột khác. Bạn chạm vào chúng xem.' : 'Eight in a row: twelve red lamps stand in one column. Three red ones stand in another. Touch them.')
      : (vi ? `${k} đèn một hàng: đèn đỏ nằm rải rác, chưa thẳng cột.` : `${k} in a row: the red lamps are scattered, and they do not fill one column.`);
  }
  function draw() {
    const kids = [], d = Math.min(360 / w, 420 / Math.ceil(N / w)), r = d * 0.45, x0 = (360 - w * d) / 2;
    for (let m = 1; m <= N; m++) {
      const x = x0 + ((m - 1) % w + 0.5) * d, y = (Math.floor((m - 1) / w) + 0.5) * d, red = best[m] === 4;
      kids.push(el('circle', { cx: x, cy: y, r, fill: C[best[m]], stroke: m === n ? '#000' : red ? '#fff' : INK, 'stroke-width': m === n ? 4 : red ? 2.5 : 0.8, style: 'cursor:pointer', onclick: () => choose(m) }),
        el('text', { x, y: y + d * 0.17, 'text-anchor': 'middle', 'font-size': d * 0.48, 'font-weight': 700, fill: red ? '#fff' : INK, style: 'pointer-events:none' }, String(m)));
    }
    svg.setAttribute('viewBox', `0 0 360 ${Math.ceil(N / w) * d}`); svg.replaceChildren(...kids);
    const f = n ? floors(n).sort((p, q) => q - p) : [], sum = f.reduce((s, a) => s + a, 0), U = Math.min(15, (352 - 10 * f.length) / Math.max(sum, 1), 112 / Math.max(f[0] || 1, 1)), tiles = [];
    let x = 4;
    f.forEach((a, k) => { for (let i = 0; i < a; i++) for (let j = 0; j < a; j++) tiles.push(el('rect', { x: x + i * U, y: 114 - (j + 1) * U, width: U, height: U, fill: F[k], stroke: INK })); x += a * U + 10; });
    plan.replaceChildren(...tiles);
    widths.forEach(([k, b]) => b.setAttribute('aria-pressed', k === w));
  }
  const step = d => choose((n + d + N - 1) % N + 1);
  const nextRed = () => { let m = n; do m = m % N + 1; while (best[m] !== 4); choose(m); };
  const widths = [5, 6, 7, 8, 9, 10, 12].map(k => [k, btn(String(k), () => width(k), vi ? `${k} đèn một hàng` : `${k} lamps in a row`)]);
  const key = el('p', {}, ...[1, 2, 3, 4].flatMap(k => [el('span', { style: `display:inline-block;width:0.9em;height:0.9em;border-radius:50%;background:${C[k]};border:1px solid ${INK};margin:0 0.3em 0 0.7em;vertical-align:-0.1em` }), String(k)]), vi ? ' mặt sàn' : ' floors');
  box.append(el('p', {}, vi ? 'Số đèn trong một hàng:' : 'Lamps in one row:'), el('div', { class: 'row' }, ...widths.map(p => p[1])), key, svg,
    el('div', { class: 'row' }, btn('−', () => step(-1), vi ? 'Số trước' : 'The number before'), btn(vi ? 'Đèn đỏ tiếp theo' : 'The next red lamp', nextRed), btn('+', () => step(1), vi ? 'Số sau' : 'The next number')), say, plan);
  width(10);
  say.textContent = vi ? 'Chạm vào một ngọn đèn để xem các mặt sàn của nó, hoặc đổi số đèn trong một hàng.' : 'Touch a lamp to see its floors, or change the number of lamps in a row.';
});
