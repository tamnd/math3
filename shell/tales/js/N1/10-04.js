Tales.start('guess-first', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 250, S = 2.7, counts = [5, 10, 20, 50, 100];
  const stair = [[13, 20], [37, 30], [62, 85], [88, 100], [1000, 120]];
  const banks = [
    { name: vi ? 'Cánh đồng' : 'Meadow', f: x => 20 + x * x / 100, up: 100, down: 0 },
    { name: vi ? 'Cầu thang' : 'Staircase', f: x => stair.find(s => x < s[0])[1], up: 100, down: 0 },
    { name: vi ? 'Cái mũi' : 'Nose', f: x => x <= 60 ? 20 + 100 * Math.sin(Math.PI * x / 120) ** 2 : 120 - 70 * ((x - 60) / 40) ** 2, up: 100, down: 70 }];
  let which = 0, ni = 1, guess = 60, t = 0, run = 0, first = 0;
  const big = x => String(Math.round(x)).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const X = x => 12 + x * S, Y = y => 226 - y * 1.7;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Dòng sông, các mẩu vải và cái tủ ở bên phải' : 'The river, the pieces of cloth, and the cupboard on the right' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), info = el('p', {});
  const bs = banks.map((b, k) => el('button', { type: 'button', onclick: () => { which = k; stop(); } }, b.name));
  const range = (max, value, step, on, name) => el('input', { type: 'range', min: 0, max, step, value, style: 'flex:1 1 0;min-width:0;width:0', oninput: e => on(+e.target.value), 'aria-label': name });
  const gs = range(200, guess, 10, v => { guess = v; stop(); }, vi ? 'Bạn đoán bao nhiêu mét ngăn kéo' : 'Your guess for the metres of drawers');
  const ns = range(counts.length - 1, ni, 1, v => { ni = v; draw(); }, vi ? 'Số dải' : 'Number of strips');
  const gl = el('span', { style: 'min-width:7.5em' }), nl = el('span', { style: 'min-width:7.5em' }), go = el('button', { type: 'button', onclick: tidy }, vi ? 'Dọn' : 'Tidy up');
  function stop() { cancelAnimationFrame(run); t = 0; draw(); }
  function tidy() {
    cancelAnimationFrame(run); first = counts[ni];
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = 1; draw(); return; }
    const t0 = performance.now(), move = now => { t = Math.max(0, Math.min(1, (now - t0) / 1400)); draw(); if (t < 1) run = requestAnimationFrame(move); };
    run = requestAnimationFrame(move);
  }
  function draw() {
    const c = [], b = banks[which], n = counts[ni], w = 100 * S / n, all = b.up + b.down, ease = t * t * (3 - 2 * t);
    const pts = []; for (let i = 0; i <= 600; i++) { const x = i / 6; pts.push(`${X(x).toFixed(1)} ${Y(b.f(Math.min(x, 99.9999))).toFixed(1)}`); }
    c.push(el('path', { d: `M${pts.join(' L')} L${X(100)} ${Y(0)} L${X(0)} ${Y(0)} Z`, fill: '#e7eed3' }), el('path', { d: `M8 ${Y(0)} H${W - 6}`, stroke: '#3b3a36', 'stroke-width': 3 }));
    for (let k = 0; k < n; k++) {
      const p = b.f(100 * k / n), q = b.f(Math.min(100 * (k + 1) / n, 99.9999)), lo = Math.min(p, q), hi = Math.max(p, q), back = q < p, x0 = X(100 * k / n), x1 = back ? 356 : 296;
      if (hi - lo < 1e-9) continue;
      if (t > 0) c.push(el('rect', { x: x0, y: Y(hi), width: w, height: Y(lo) - Y(hi), fill: 'none', stroke: '#3b3a36', 'stroke-width': .8, 'stroke-dasharray': '3 3' }));
      c.push(el('rect', { x: x0 + (x1 - x0) * ease, y: Y(hi), width: w, height: Y(lo) - Y(hi), fill: back ? (k % 2 ? '#eab69a' : '#f6dccd') : (k % 2 ? '#bfd0f4' : '#e4ebfb'), stroke: back ? '#c2410c' : '#1d4ed8', 'stroke-width': n > 20 ? .7 : 1.6 }));
    }
    c.push(el('path', { d: `M${pts.join(' L')}`, fill: 'none', stroke: '#3b3a36', 'stroke-width': 2.6 }));
    svg.replaceChildren(...c); bs.forEach((x, k) => x.setAttribute('aria-pressed', k === which));
    gl.textContent = vi ? `Đoán ${guess} m` : `Guess ${guess} m`; nl.textContent = vi ? `${n} dải` : `${n} strips`; gs.setAttribute('aria-valuetext', gl.textContent); ns.setAttribute('aria-valuetext', nl.textContent);
    if (t === 0) { say.textContent = vi ? `${b.name}: xếp chồng hết lên nhau thì được bao nhiêu mét ngăn kéo? Bạn đoán trước đã, rồi bấm "Dọn".` : `${b.name}: how many metres of drawers will there be, one on top of the other? Guess first, then press "Tidy up".`; info.textContent = ''; return; }
    if (t < 1) return;
    const hit = guess === all, tail = n !== first ? (vi ? ' Số dải đổi, vậy mà chiều cao không đổi. Chỉ có cái tủ hẹp đi hay rộng ra.' : ' You have changed the strips, and the height has stayed. Only the cupboard has another width.') : '';
    const why = which === 0 ? (vi ? 'Từ 20 lên 120, không hở chỗ nào.' : 'From 20 up to 120, without a gap.') : which === 1 ? (vi ? 'Mỗi bước nhảy là một ngăn, và gộp lại vẫn là từ 20 lên 120.' : 'The jumps are the drawers, and together they still go from 20 up to 120.') : (vi ? 'Đi ra 100, đi về 70. Đường về cần một cái tủ riêng.' : '100 on the way out and 70 on the way back. The way back needs a cupboard of its own.');
    say.textContent = (vi ? `${all} mét. ` : `${all} metres. `) + (hit ? (vi ? 'Bạn đoán đúng. ' : 'You guessed it. ') : (vi ? `Bạn đoán ${guess}. ` : `You guessed ${guess}. `)) + why + tail;
    info.textContent = vi ? `Khoảng ngờ: cao ${all} m, rộng ${100 / n} m, tức là ${big(all * 100 / n)} mét vuông.` : `Doubt: ${all} m high and ${100 / n} m wide, so ${big(all * 100 / n)} square metres.`;
  }
  box.append(svg, say, info, el('div', { class: 'row' }, ...bs), el('div', { class: 'row' }, gl, gs, go), el('div', { class: 'row' }, nl, ns)); draw();
});
