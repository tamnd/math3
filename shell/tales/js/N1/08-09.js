// The play: two places are chosen, the curve goes through them, and the instants with the mean speed are marked.
Tales.start('better-ride', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2563a8', RED = '#c2410c', GREY = '#8a8577', MEAN = 0.3;
  let first = 4, second = 8, smooth = true;
  const svg = el('svg', { viewBox: '0 0 640 380', role: 'img', 'aria-label': vi ? 'Quãng đường theo thời gian. Đường đứt nét là chuyến đi đều, các chấm đỏ là lúc vận tốc đúng bằng 18.' : 'The place over the time. The dashed line is the even ride, the red dots are the instants with the speed 18.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), X = t => 74 + 17.6 * t, Y = y => 312 - 27 * y;
  const line = (x1, y1, x2, y2, c, w, dash = '') => el('line', { x1, y1, x2, y2, stroke: c, 'stroke-width': w, 'stroke-dasharray': dash, 'stroke-linecap': 'round' });
  const text = (x, y, s, c = INK, at = 'middle', bold = 400) => el('text', { x, y, fill: c, 'font-size': 16, 'text-anchor': at, 'font-weight': bold }, s);
  const dot = (t, y, c, r = 8) => el('circle', { cx: X(t), cy: Y(y), r, fill: c, stroke: '#fff', 'stroke-width': 1.5 });
  // three cubic pieces of ten minutes with one slope and one bend at the joints; with corners the pieces are straight
  function ride() {
    const y = [0, first, second, 9], a = (second - 2 * first) * 0.06, b = (9 - 2 * second + first) * 0.06, m = smooth ? [0, (4 * a - b) / 15, (4 * b - a) / 15, 0] : [0, 0, 0, 0];
    const at = (k, u) => { const v = 10 - u; return (m[k] * v ** 3 + m[k + 1] * u ** 3) / 60 + (y[k] / 10 - m[k] * 10 / 6) * v + (y[k + 1] / 10 - m[k + 1] * 10 / 6) * u; };
    const speed = (k, u) => { const v = 10 - u; return (m[k + 1] * u * u - m[k] * v * v) / 20 + (y[k + 1] - y[k]) / 10 - (m[k + 1] - m[k]) * 10 / 6; };
    return { at, speed };
  }
  function draw() {
    const { at, speed } = ride(), kids = [], pts = [], hits = [], fast = [], whole = [];
    for (let y = 0; y <= 9; y += 3) kids.push(line(X(0), Y(y), X(30), Y(y), '#e4dfd0', 1.2), text(X(0) - 12, Y(y) + 5, String(y), INK, 'end'));
    for (let t = 0; t <= 30; t += 10) kids.push(line(X(t), Y(0), X(t), Y(9), '#e4dfd0', 1.2), text(X(t), Y(0) + 46, String(t)));
    kids.push(line(X(0), Y(0), X(30), Y(0), INK, 1.8), text(X(25), Y(0) + 46, vi ? 'phút' : 'min'), text(X(0), 22, 'km'), line(X(0), Y(0), X(30), Y(9), GREY, 2.5, '9 7'));
    for (let k = 0; k < 3; k++) {
      let before = null;
      for (let i = 0; i <= 500; i++) {
        const u = i / 50, v = speed(k, u), gap = v - MEAN; fast.push(60 * v);
        if (i % 10 === 0) pts.push(`${X(10 * k + u).toFixed(1)} ${Y(at(k, u)).toFixed(1)}`);
        if (Math.abs(gap) > 1e-9) { if (before && before * gap < 0) hits.push([k, u - 0.01]); before = gap; }
        else if (smooth && i === 500 && k < 2 && Math.abs(speed(k, 9.9) - MEAN) > 1e-9) hits.push([k, u]);
      }
      if (before === null) whole.push(k);
    }
    // a zero exactly at a joint is counted once
    const seen = hits.filter(([k, u], i) => i === 0 || 10 * k + u - (10 * hits[i - 1][0] + hits[i - 1][1]) > 0.1);
    kids.push(el('path', { d: 'M' + pts.join(' L'), fill: 'none', stroke: BLUE, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    for (const k of whole) kids.push(line(X(10 * k), Y(at(k, 0)), X(10 * k + 10), Y(at(k, 10)), RED, 7));
    for (const [k, u] of seen) { const t = 10 * k + u, y = at(k, u); kids.push(line(X(t - 3.4), Y(y - 1.02), X(t + 3.4), Y(y + 1.02), RED, 3), dot(t, y, RED, 7)); }
    kids.push(dot(0, 0, INK, 6), dot(30, 9, INK, 6), dot(10, first, INK), dot(20, second, INK));
    svg.replaceChildren(...kids);
    ways.forEach((b, i) => b.setAttribute('aria-pressed', String(smooth === (i === 0))));
    ones.textContent = `${num(first, 1)} km`; twos.textContent = `${num(second, 1)} km`;
    const list = seen.map(([k, u]) => num(10 * k + u, 1)).join(vi ? ' và ' : ' and ');
    const speeds = smooth ? (vi ? `Vận tốc đi từ ${num(Math.min(...fast), 1)} đến ${num(Math.max(...fast), 1)} km/h. ` : `The speed runs from ${num(Math.min(...fast), 1)} to ${num(Math.max(...fast), 1)} km/h. `)
      : (vi ? `Ba vận tốc là ${num(6 * first, 0)}, ${num(6 * (second - first), 0)} và ${num(6 * (9 - second), 0)} km/h. ` : `The three speeds are ${num(6 * first, 0)}, ${num(6 * (second - first), 0)} and ${num(6 * (9 - second), 0)} km/h. `);
    let end;
    if (whole.length === 3) end = vi ? 'Suốt cả chuyến đều đúng 18.' : 'It is exactly 18 the whole time.';
    else if (whole.length) end = vi ? 'Có mười phút chạy đúng 18.' : 'For ten minutes it is exactly 18.';
    else if (seen.length) end = (vi ? `Đúng 18 ở phút ${list}.` : `It is exactly 18 after ${list} minutes.`);
    else end = vi ? 'Không lần nào đúng 18! Nhưng ở chỗ gãy góc xe phải đổi vận tốc đột ngột, mà chẳng con ngựa nào làm nổi.' : 'It is never exactly 18! But at the corners the speed has to jump, and no pony can do that.';
    say.textContent = speeds + end;
  }
  const slider = (label, value, set) => el('input', { type: 'range', min: 0, max: 9, step: 0.5, value, 'aria-label': label, oninput: e => { set(+e.target.value); draw(); } });
  const ones = el('b'), twos = el('b'), names = vi ? ['Sau 10 phút ', 'Sau 20 phút '] : ['After 10 minutes ', 'After 20 minutes '];
  const ways = (vi ? ['không gãy góc', 'có gãy góc'] : ['smooth', 'with corners']).map((s, i) => el('button', { type: 'button', onclick: () => { smooth = i === 0; draw(); } }, s));
  box.append(svg, say, el('div', { class: 'row' }, el('label', {}, names[0], ones, ' ', slider(names[0], first, x => { first = x; }))),
    el('div', { class: 'row' }, el('label', {}, names[1], twos, ' ', slider(names[1], second, x => { second = x; }))), el('div', { class: 'row' }, ...ways));
  draw();
});
