Tales.start('lamp-rope', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 270, ROAD = 18, SHUT = 87;
  const f = v => 60 / v, X = v => 42 + (v - 5) * 14.4, Y = m => 226 - m * 16;    // the rope: minutes for a kilometre at v kilometres an hour
  let a = 15, b = 10, p = .5;
  const seen = new Set();
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Sợi dây 60 chia vận tốc, và sợi chỉ căng giữa hai vận tốc' : 'The rope 60 divided by the speed, and the string between two speeds' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (x, y, s, size = 15, c = '#3b3a36', q = 'middle') => el('text', { x, y, 'font-size': size, 'text-anchor': q, fill: c }, s);
  const button = (s, g) => el('button', { type: 'button', onclick: g }, s);
  const clock = m => { const s = Math.round(m * 60), h = 16 + Math.floor(s / 3600), z = k => String(k).padStart(2, '0'); return `${h}.${z(Math.floor(s / 60) % 60)}.${z(s % 60)}`; };
  const span = m => { const s = Math.round(m * 60), u = Math.floor(s / 60), r = s % 60; return [u ? (vi ? `${u} phút` : `${u} ${u === 1 ? 'minute' : 'minutes'}`) : '', r || !u ? (vi ? `${r} giây` : `${r} ${r === 1 ? 'second' : 'seconds'}`) : ''].filter(Boolean).join(' '); };
  function draw() {
    const v = p * a + (1 - p) * b, real = p * f(a) + (1 - p) * f(b), low = f(v), all = ROAD * real, think = ROAD * low, late = all - SHUT, c = [];
    c.push(el('line', { x1: 42, y1: 226, x2: 408, y2: 226, stroke: '#3b3a36', 'stroke-width': 1.6 }));
    for (const k of [5, 10, 15, 20, 25, 30]) c.push(el('line', { x1: X(k), y1: 222, x2: X(k), y2: 230, stroke: '#3b3a36', 'stroke-width': 1.6 }), t(X(k), 246, k, 14));
    for (const k of [4, 8, 12]) c.push(el('line', { x1: 42, y1: Y(k), x2: 408, y2: Y(k), stroke: '#d8d5cc', 'stroke-width': 1 }), t(34, Y(k) + 5, k, 14, '#3b3a36', 'end'));
    let d = ''; for (let k = 0; k <= 100; k++) d += `${k ? 'L' : 'M'}${X(5 + k / 4).toFixed(1)} ${Y(f(5 + k / 4)).toFixed(1)}`;
    c.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 4 }));
    c.push(el('line', { x1: X(a), y1: Y(f(a)), x2: X(b), y2: Y(f(b)), stroke: '#c79a2b', 'stroke-width': 3.6 }), el('line', { x1: X(v), y1: Y(low), x2: X(v), y2: Y(real), stroke: '#c2410c', 'stroke-width': 5 }));
    for (const [k, col] of [[a, '#4d7c5a'], [b, '#c2410c']]) c.push(el('circle', { cx: X(k), cy: Y(f(k)), r: 7, fill: col, stroke: '#fffdf7', 'stroke-width': 2 }));
    c.push(el('circle', { cx: X(v), cy: Y(real), r: 6, fill: '#c79a2b', stroke: '#3b3a36', 'stroke-width': 1.6 }), el('circle', { cx: X(v), cy: Y(low), r: 7, fill: '#f6d66b', stroke: '#3b3a36', 'stroke-width': 1.6 }));
    c.push(t(225, 264, vi ? 'vận tốc, ki-lô-mét một giờ' : 'speed, in kilometres an hour', 14), t(46, 18, vi ? 'phút cho một ki-lô-mét' : 'minutes for a kilometre', 14, '#3b3a36', 'start'));
    c.push(t(404, 50, clock(all), 22, late > 1e-9 ? '#c2410c' : '#4d7c5a', 'end'), t(404, 70, vi ? 'cổng đóng 17.27' : 'gate shuts 17.27', 14, '#3b3a36', 'end'));
    svg.replaceChildren(...c);
    const half = Math.abs(p - .5) < 1e-9, fair = half && a + b === 25, ok = late <= 1e-9;
    let s = vi ? `Sợi chỉ: ${span(all)}, về đến cổng lúc ${clock(all)}. Ngọn đèn: ${span(think)}. ` : `The string: ${span(all)}, at the gate at ${clock(all)}. The lamp: ${span(think)}. `;
    s += a === b || p === 0 || p === 1 ? (vi ? 'Chỉ đi có một vận tốc, nên Oliver tính đúng. ' : 'There is only one speed, so Oliver is right. ') : (vi ? `Oliver tính hụt ${span(all - think)}. ` : `Oliver is wrong by ${span(all - think)}. `);
    s += ok ? (vi ? 'Kịp rồi, có bột!' : 'In time, there is flour!') : (vi ? 'Cổng đã đóng.' : 'The gate is shut.');
    if (fair && ok) {
      seen.add(Math.max(a, b));
      s += a === b ? (vi ? ' Trung bình mười hai rưỡi thì phải đi thật đều mới nhanh nhất.' : ' With a mean of twelve and a half, nothing is faster than to drive evenly.') : (vi ? ' Trung bình đúng mười hai rưỡi! Hai vận tốc còn được phép cách nhau bao xa?' : ' And the mean is twelve and a half! How far apart may the two speeds be?');
      if (seen.size > 2) s += vi ? ' Bạn đã tìm ra cả ba cặp.' : ' You have found all three pairs.';
    }
    say.textContent = s;
    for (const [e, x] of [[ia, a], [ib, b], [ip, p * 100]]) e.value = x;
    ia.setAttribute('aria-valuetext', num(a, 1)); ib.setAttribute('aria-valuetext', num(b, 1));
    la.textContent = num(a, 1); lb.textContent = num(b, 1); lp.textContent = num(ROAD * p, 1) + ' km';
  }
  const slide = (s, attr, g) => { const i = el('input', { type: 'range', style: 'flex:1 1 0;min-width:0;width:0', oninput: e => { g(+e.target.value); draw(); }, ...attr }), o = el('output', { style: 'min-width:4em;text-align:right' }); return [el('label', { style: 'display:flex;gap:.6em;align-items:center;margin:.4em 0' }, s, i, o), i, o]; };
  const V = { min: 5, max: 30, step: .5 };
  const [ra, ia, la] = slide(vi ? 'Vận tốc thứ nhất' : 'First speed', V, x => { a = x; }), [rb, ib, lb] = slide(vi ? 'Vận tốc thứ hai' : 'Second speed', V, x => { b = x; });
  const [rp, ip, lp] = slide(vi ? 'Đoạn đi với vận tốc thứ nhất' : 'Way at the first speed', { min: 0, max: 100, step: 5 }, x => { p = x / 100; });
  const set = (x, y) => () => { a = x; b = y; p = .5; draw(); };
  box.append(svg, say, ra, rb, rp, el('div', { class: 'row' }, button(vi ? 'Thứ Sáu: 15 và 10' : 'Friday: 15 and 10', set(15, 10)), button(vi ? 'Đi đều: 12,5' : 'Evenly: 12.5', set(12.5, 12.5)), button(vi ? 'Rất khác nhau: 20 và 5' : 'Very uneven: 20 and 5', set(20, 5))));
  draw();
});
