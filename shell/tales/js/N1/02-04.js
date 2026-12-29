Tales.start('half-each', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 232;
  const sign = n => n % 2 ? -1 : 1;
  const pairs = [
    { a: n => 4 / n * sign(n), b: n => -6 / n * sign(n), ea: n => 4 / n, eb: n => 6 / n, gap: n => 10 / n },
    { a: n => -4 / n, b: n => 2 / Math.sqrt(n), ea: n => 4 / n, eb: n => 2 / Math.sqrt(n), gap: n => 4 / n + 2 / Math.sqrt(n) },
    { a: n => 2 * sign(n), b: n => 2 * sign(n), ea: () => 2, eb: () => 2, gap: () => 0 }];
  const nears = [1, .5, .1], x = m => 20 + m * 18.5;
  let k = 0, near = 1, best = {};
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai con thuyền, sợi dây treo đèn giữa chúng, và thanh chia mức gần' : 'Two boats, the rope with lanterns between them, and the bar that shares out the nearness' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), record = el('p', {}), ropeOut = el('b', {}, '1'), shareOut = el('b', {});
  const t = (a, b, s, size = 13, fill = '#3b3a36') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': 'middle', fill }, s);
  const rope = el('input', { type: 'range', min: 1, max: 60, step: 1, value: 1, 'aria-label': vi ? 'Sợi thừng ngang sông số' : 'Number of the rope across the river' });
  const share = el('input', { type: 'range', min: 5, max: 95, step: 5, value: 50, 'aria-label': vi ? 'Phần của thuyền xanh, tính theo phần trăm' : 'Share of the blue boat in percent' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const first = (err, s) => { if (err(1e7) >= s - 1e-9) return 0; let l = 0, r = 1e7; while (r - l > 1) { const m = Math.floor((l + r) / 2); if (err(m) < s - 1e-9) r = m; else l = m; } return r; };
  const nearButtons = nears.map(e => button(vi ? `${num(e, e < .5 ? 1 : e < 1 ? 1 : 0)} m` : `${num(e, e < 1 ? 1 : 0)} m`, () => { near = e; tell(); draw(); }));
  function draw() {
    const p = pairs[k], n = +rope.value, s = +share.value / 100, A = 8 + p.a(n), B = 14 + p.b(n), c = [];
    ropeOut.textContent = n; shareOut.textContent = `${share.value} : ${100 - share.value}`;
    c.push(el('path', { d: `M${x(9.3)} 146 C${x(10)} 122 ${x(12)} 122 ${x(12.7)} 146 Z`, fill: '#dcc48e' }), el('line', { x1: x(0), x2: x(21), y1: 146, y2: 146, stroke: '#3b3a36', 'stroke-width': 2 }));
    for (let m = 0; m <= 21; m++) { c.push(el('line', { x1: x(m), x2: x(m), y1: 146, y2: m % 2 ? 151 : 156, stroke: '#3b3a36' })); if (m % 2 === 0) c.push(t(x(m), 171, String(m), 12)); }
    for (const [L, w, col] of [[8, near * s, '#1d4ed8'], [14, near * (1 - s), '#c2410c']]) c.push(el('rect', { x: x(L - w), y: 20, width: x(2 * w) - x(0), height: 126, fill: col, opacity: .22 }), el('line', { x1: x(L), x2: x(L), y1: 20, y2: 146, stroke: col, 'stroke-dasharray': '6 5' }));
    const gap = B - A, y = 96, d = gap < 7 ? Math.sqrt(Math.max(0, (7 / Math.max(gap, .5) - 1) * 3 / 8)) * gap * 18.5 : 0, deep = Math.min(d, 60), snap = gap > 7;
    if (!snap) {
      let path = `M${x(A)} ${y - 26}`; for (let i = 1; i <= 16; i++) path += ` L${x(A + gap * i / 16)} ${y - 26 + 4 * deep * (i / 16) * (1 - i / 16)}`;
      c.push(el('path', { d: path, fill: 'none', stroke: '#3b3a36', 'stroke-width': 2 }));
      for (let i = 1; i <= 5; i++) c.push(el('circle', { cx: x(A + gap * i / 6), cy: y - 20 + 4 * deep * (i / 6) * (1 - i / 6), r: 4.5, fill: gap < 5 ? '#fffdf7' : '#f2b632', stroke: '#3b3a36' }));
    } else c.push(el('path', { d: `M${x(A)} ${y - 26} q6 20 4 44 M${x(B)} ${y - 26} q-6 20 -4 44`, fill: 'none', stroke: '#3b3a36', 'stroke-width': 2 }));
    for (const [m, col] of [[A, '#1d4ed8'], [B, '#c2410c']]) c.push(el('line', { x1: x(m), x2: x(m), y1: y - 28, y2: y + 26, stroke: '#7a5c36', 'stroke-width': 3 }), el('path', { d: `M${x(m) - 17} ${y + 26} h34 l-6 17 h-22 Z`, fill: col }));
    c.push(t(x((A + B) / 2), 16, num(gap, 2), 15, '#2f6f4f'));
    const x0 = 90, w = 240, ua = Math.abs(p.a(n)) / near * w, ub = Math.abs(p.b(n)) / near * w;
    c.push(el('rect', { x: x0, y: 186, width: w * s, height: 13, fill: '#1d4ed8', opacity: .35 }), el('rect', { x: x0 + w * s, y: 186, width: w * (1 - s), height: 13, fill: '#c2410c', opacity: .35 }), el('rect', { x: x0, y: 186, width: w, height: 13, fill: 'none', stroke: '#3b3a36' }));
    c.push(el('rect', { x: x0, y: 205, width: Math.min(ua, 326), height: 9, fill: '#1d4ed8' }), el('rect', { x: x0 + Math.min(ua, 326), y: 205, width: Math.max(0, Math.min(ub, 326 - ua)), height: 9, fill: '#c2410c' }), el('line', { x1: x0 + w, x2: x0 + w, y1: 180, y2: 220, stroke: '#3b3a36', 'stroke-width': 2 }));
    if (ua + ub > 326) c.push(t(x0 + 322, 229, '→', 14));
    svg.replaceChildren(...c); nearButtons.forEach((q, i) => q.setAttribute('aria-pressed', String(nears[i] === near)));
  }
  function tell() {
    const p = pairs[k], s = +share.value / 100, a = first(p.ea, near * s), b = first(p.eb, near * (1 - s)), key = `${k}/${near}`;
    if (!a || !b) { say.textContent = vi ? 'Không thuyền nào hứa được: mỗi thuyền luôn lệch hai mét. Vậy mà khoảng giữa luôn đúng 6 mét. Các quy tắc không đọc ngược được.' : 'No boat can promise anything, for each is always wrong by two metres. And yet the piece between them is always 6 metres. The rules cannot be read backwards.'; record.textContent = ''; return; }
    const N = Math.max(a, b), g = first(p.gap, near), old = best[key];
    if (!old || N < old.N) best[key] = { N, s: share.value };
    say.textContent = vi ? `Thuyền xanh hứa từ thừng ${num(a, 0)}, thuyền đỏ từ thừng ${num(b, 0)}. Vậy sợi dây yên tâm từ thừng ${num(N, 0)}. ` + (g < N ? `Thật ra từ thừng ${num(g, 0)} đã đủ gần.` : 'Không cách chia nào cho được sợi sớm hơn.')
      : `The blue boat promises it from rope ${num(a, 0)} on, the red one from rope ${num(b, 0)} on. So for the rope between them it is ${num(N, 0)}. ` + (g < N ? `In truth it is near enough from rope ${num(g, 0)} on.` : 'No other share gives an earlier one.');
    record.textContent = vi ? `Cách chia tốt nhất đã thử: ${best[key].s} : ${100 - best[key].s}, thừng ${num(best[key].N, 0)}.` : `Best share so far: ${best[key].s} : ${100 - best[key].s}, rope ${num(best[key].N, 0)}.`;
  }
  rope.addEventListener('input', draw); share.addEventListener('input', () => { tell(); draw(); });
  box.append(el('div', { class: 'row' }, el('span', {}, vi ? 'Dây cần gần đến:' : 'The rope needs:'), ...nearButtons), svg,
    el('div', { class: 'row' }, el('label', {}, vi ? 'Thừng ngang sông ' : 'Rope across the river ', rope, ' ', ropeOut)),
    el('div', { class: 'row' }, el('label', {}, vi ? 'Chia xanh : đỏ ' : 'Share blue : red ', share, ' ', shareOut)), say, record,
    el('div', { class: 'row' }, button(vi ? 'Cặp thuyền khác' : 'Another pair of boats', () => { k = (k + 1) % pairs.length; tell(); draw(); })));
  tell(); draw();
});
