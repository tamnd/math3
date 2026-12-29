Tales.start('tomorrow-morning', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', ink = '#3b3a36', red = '#c1440e', gold = '#c8992b';
  const divs = n => { const r = []; for (let d = 1; d <= n; d++) if (n % d === 0) r.push(d); return r; };
  const tau = n => divs(n).length, starts = [10, 100, 5030], W = 20;
  const sum = n => { let s = 0; for (let d = 1; d <= n; d++) s += Math.floor(n / d); return s; };
  const num = n => String(n).replace(/\B(?=(\d{3})+$)/g, vi ? '.' : ',');
  const dec = x => x.toFixed(2).replace('.', vi ? ',' : '.');
  let n = 10, from = 10, cups = sum(10), open = false, tries = 0, good = 0, said = 0;
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img', 'aria-label': vi ? 'Số khách của những ngày gần đây và đường trung bình' : 'The visitors of the last days and the line of the mean' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const nums = starts.map(m => btn(num(m), () => { n = from = m; cups = sum(m); open = false; tries = good = 0; tell(); }, vi ? `Từ ngày ${num(m)}` : `From day ${num(m)}`));
  const few = btn(vi ? 'Ít hơn trung bình' : 'Fewer than the mean', () => guess(-1)), many = btn(vi ? 'Nhiều hơn trung bình' : 'More than the mean', () => guess(1));
  const next = btn(vi ? 'Sang ngày mới' : 'On to the next day', () => { n++; cups += tau(n); open = false; tell(); });
  function guess(g) { said = g; open = true; tries++; if ((tau(n + 1) > cups / n) === (g > 0)) good++; tell(); }
  function tell() {
    nums.forEach((q, i) => q.setAttribute('aria-pressed', starts[i] === from));
    few.disabled = many.disabled = open; next.disabled = !open;
    const m = cups / n, t = n + 1, D = divs(t);
    let s;
    if (!open) s = vi ? `Đến hết ngày ${num(n)}, trung bình mỗi ngày ${dec(m)} khách. Ngày mai là ngày ${num(t)}. Nhiều hơn hay ít hơn?` : `Up to day ${num(n)} the mean is ${dec(m)} visitors. Tomorrow is day ${num(t)}. More or fewer?`;
    else {
      const right = (D.length > m) === (said > 0), list = D.length > 14 ? `${D.slice(0, 11).map(num).join(vi ? '; ' : '; ')}; ... ${num(t)}` : D.map(num).join('; ');
      s = (right ? (vi ? 'Đúng rồi. ' : 'Right. ') : (vi ? 'Không phải rồi. ' : 'No. ')) + (vi ? `Có ${D.length} khách: ${list}. Trung bình thành ${dec((cups + D.length) / t)}. Bạn đoán đúng ${good} trên ${tries}.` : `${D.length} came: ${list}. The mean is now ${dec((cups + D.length) / t)}. You were right ${good} out of ${tries}.`);
      if (D.length === 2) s += vi ? ' Đây là một số nguyên tố.' : ' It is a prime.';
    }
    draw(m, t, D.length); say.textContent = s;
  }
  function draw(m, t, now) {
    const kids = [], x0 = 14, w = 14.6, y0 = 196, a = Math.max(1, t - W + 1), vals = [];
    for (let d = a; d <= t; d++) vals.push(d === t && !open ? null : tau(d));
    const top = Math.max(12, ...vals.filter(Boolean)), k = 168 / top;
    vals.forEach((v, i) => {
      const x = x0 + i * w;
      if (v === null) kids.push(el('rect', { x: x + 1, y: 28, width: w - 3, height: y0 - 28, fill: '#fff3cf', stroke: red, 'stroke-width': 1.6, 'stroke-dasharray': '5 4' }), T(x + w / 2 - .5, 120, '?', 20, red));
      else kids.push(el('rect', { x: x + 1, y: y0 - v * k, width: w - 3, height: v * k, fill: v === 2 ? red : i === vals.length - 1 ? '#ffd76a' : '#9db9d9', stroke: ink, 'stroke-width': .8 }));
    });
    const xe = x0 + vals.length * w, y = y0 - m * k;
    if (open) kids.push(T(xe - w / 2, y0 - now * k - 6, now, 16));
    kids.push(el('path', { d: `M8 ${y0} H${xe + 4}`, stroke: ink, 'stroke-width': 1.6 }), el('path', { d: `M8 ${y} H${xe + 4}`, stroke: gold, 'stroke-width': 3.4 }), T(xe + 24, y + 5, dec(m), 15, '#8a6412'));
    kids.push(T(x0 + w, 216, num(a), 13, '#8d8571'), T(xe - w / 2, 216, num(t), 15));
    svg.replaceChildren(...kids);
  }
  function T(x, y, t, size, c = ink) { return el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill: c }, String(t)); }
  box.append(svg, say, el('div', { class: 'row' }, few, many, next), el('div', { class: 'row' }, el('span', {}, vi ? 'Bắt đầu từ ngày: ' : 'Start on day: '), ...nums));
  tell();
});
