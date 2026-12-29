Tales.start('two-days', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 262;
  // each plan is a list of [hour, pole]; two points at the same hour make a jump
  const up = [
    [vi ? 'Như trong sổ' : 'As in the book', [[8, 0], [9 + 2 / 3, 16], [12 + 1 / 6, 32], [14, 48], [16, 64]]],
    [vi ? 'Chạy, rồi nghỉ' : 'Run, then rest', [[8, 0], [9, 30], [13, 30], [15, 64]]],
    [vi ? 'Quay lại tìm găng' : 'Back for the mitten', [[8, 0], [10, 44], [11, 20], [14, 64]]]];
  const down = [
    [vi ? 'Như trong sổ' : 'As in the book', [[8, 64], [9 + 1 / 6, 48], [10 + 1 / 3, 32], [11 + 5 / 12, 16], [12.5, 0]]],
    [vi ? 'Ngủ đến trưa' : 'Sleep until noon', [[12, 64], [15, 0]]],
    [vi ? 'Năm giờ chiều mới đi' : 'Start at five', [[17, 64], [20, 0]]],
    [vi ? 'Đu dây xuống vách đá' : 'Down the crag on a rope', [[8, 64], [10, 40], [10, 12], [11, 0]]]];
  let a = 0, b = 0, t = 8, frame = 0;
  const X = h => 34 + (h - 8) * 30.6, Y = p => 222 - p * 3.2;
  const place = (plan, h) => { for (let i = 1; i < plan.length; i++) { const [s, p] = plan[i - 1], [e, q] = plan[i]; if (h >= s && h <= e && e > s) return p + (h - s) * (q - p) / (e - s); } return null; };
  function meetings() {
    const u = up[a][1], d = down[b][1], from = Math.max(u[0][0], d[0][0]), to = Math.min(u.at(-1)[0], d.at(-1)[0]), out = [];
    if (from >= to) return null;
    const g = h => place(u, h) - place(d, h), n = 1200;
    for (let i = 0; i < n; i++) {
      let s = from + (to - from) * i / n, e = from + (to - from) * (i + 1) / n;
      if (g(s) * g(e) > 0 || g(s) === 0 && i > 0) continue;
      const sign = g(s) <= 0 ? 1 : -1;
      for (let k = 0; k < 40; k++) { const m = (s + e) / 2; if (g(m) * sign < 0) s = m; else e = m; }
      if (Math.abs(g(s)) < .01) out.push([s, place(u, s)]);
    }
    return out;
  }
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Giờ đi sang phải, cọc đi lên trên. Đường xanh là thứ Hai, đường đỏ là thứ Ba' : 'The hours go to the right, the poles go up. The blue line is Monday, the red line is Tuesday' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const text = (x, y, s, at = 'middle', c = '#3b3a36') => el('text', { x, y, 'font-size': 15, 'text-anchor': at, fill: c }, s);
  function draw() {
    const c = [];
    for (const p of [0, 16, 32, 48, 64]) c.push(el('line', { x1: 34, x2: W - 6, y1: Y(p), y2: Y(p), stroke: '#d8d2c2' }), text(28, Y(p) + 5, p, 'end'));
    for (let h = 8; h <= 20; h += 2) c.push(el('line', { x1: X(h), x2: X(h), y1: Y(0), y2: Y(0) + 6, stroke: '#3b3a36' }), text(X(h), Y(0) + 24, h));
    for (const [plan, col] of [[up[a][1], '#1d4ed8'], [down[b][1], '#c2410c']]) {
      const pts = plan.filter(q => q[0] <= t), now = place(plan, t);
      for (let i = 1; i < pts.length; i++) c.push(el('line', { x1: X(pts[i - 1][0]), y1: Y(pts[i - 1][1]), x2: X(pts[i][0]), y2: Y(pts[i][1]), stroke: col, 'stroke-width': 3, 'stroke-linecap': 'round', 'stroke-dasharray': pts[i][0] === pts[i - 1][0] ? '3 6' : 'none' }));
      const last = pts.at(-1);
      if (last && now !== null) c.push(el('line', { x1: X(last[0]), y1: Y(last[1]), x2: X(t), y2: Y(now), stroke: col, 'stroke-width': 3 }));
      const [px, py] = now !== null ? [t, now] : last ? last : plan[0];
      c.push(el('circle', { cx: X(px), cy: Y(py), r: 6, fill: col, stroke: '#fffdf7' }));
    }
    for (const [h, p] of meetings() || []) if (h <= t) c.push(el('circle', { cx: X(h), cy: Y(p), r: 9, fill: 'none', stroke: '#c79a2b', 'stroke-width': 4 }));
    svg.replaceChildren(...c);
  }
  const hour = h => { const m = Math.round(h * 60); return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`; };
  function verdict() {
    const m = meetings();
    if (m === null) return vi ? 'Không gặp. Nhưng lúc thứ Ba bắt đầu đi thì thứ Hai đã tới nơi rồi. Không có giờ nào mà cả hai cùng ở trên đường, nên chẳng có gì để so.' : 'No meeting. But when Tuesday starts, Monday has arrived long ago. There is no hour at which both are on the path, so there is nothing to compare.';
    if (m.length === 0) return vi ? 'Không gặp. Lúc 10 giờ thứ Ba đu dây từ cọc 40 xuống cọc 12, vượt qua đầu thứ Hai. Con đường ấy có một cú nhảy.' : 'No meeting. At 10 Tuesday goes from pole 40 to pole 12 on the rope, over the head of Monday. That way has a jump.';
    const list = m.map(([h, p]) => vi ? `lúc ${hour(h)} gần cọc ${Math.round(p)}` : `at ${hour(h)} near pole ${Math.round(p)}`).join(', ');
    const more = down[b][1].some((q, i, all) => i && q[0] === all[i - 1][0]) ? (vi ? ' Cái dây không giúp được gì: họ đã gặp nhau trước đó.' : ' The rope did not help: they had met before it.') : m.length > 1 ? (vi ? ' Quay lại thì gặp nhiều lần hơn, và số lần luôn là số lẻ.' : ' Who turns back meets more often, and the number is always odd.') : a + b === 0 ? (vi ? ' Đấy là khi ông đi đều chân và không dừng lại ăn xúp.' : ' That is if he walks evenly and does not stop for soup.') : '';
    return (vi ? `Gặp ${m.length} lần: ${list}.` : `${m.length === 1 ? 'One meeting' : m.length + ' meetings'}: ${list}.`) + more;
  }
  function run() {
    cancelAnimationFrame(frame); t = 8; say.textContent = vi ? 'Đồng hồ đang chạy.' : 'The clock is running.';
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { t = 20; draw(); say.textContent = verdict(); return; }
    let start = null;
    const go = now => { start ??= now; t = Math.min(20, 8 + (now - start) / 380); draw(); if (t < 20) frame = requestAnimationFrame(go); else say.textContent = verdict(); };
    frame = requestAnimationFrame(go);
  }
  const reset = () => { cancelAnimationFrame(frame); t = 8; ups.forEach((x, i) => x.setAttribute('aria-pressed', i === a)); downs.forEach((x, i) => x.setAttribute('aria-pressed', i === b)); say.textContent = vi ? 'Hãy chọn hai kế hoạch, rồi cho đồng hồ chạy. Họ có gặp nhau không?' : 'Choose two plans, and then let the clock run. Will they meet?'; draw(); };
  const ups = up.map(([s], i) => button(s, () => { a = i; reset(); })), downs = down.map(([s], i) => button(s, () => { b = i; reset(); }));
  box.append(svg, say, el('div', { class: 'row' }, el('span', {}, vi ? 'Thứ Hai đi lên: ' : 'Monday, up: '), ...ups), el('div', { class: 'row' }, el('span', {}, vi ? 'Thứ Ba đi xuống: ' : 'Tuesday, down: '), ...downs), el('div', { class: 'row' }, button(vi ? 'Cho đồng hồ chạy' : 'Let the clock run', run)));
  reset();
});
