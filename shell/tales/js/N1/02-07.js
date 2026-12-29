Tales.start('fog-line', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 250, X = 34, B = 214;
  const rows = [
    { name: vi ? 'Ngọn đồi' : 'The hill', rule: '√n', f: n => Math.sqrt(n), first: m => m * m + 1 },
    { name: vi ? 'Cần cẩu' : 'The crane', rule: '0, 2, 0, 4, 0, 6', f: n => n % 2 ? 0 : n, first: () => null },
    { name: vi ? 'Ngọn đồi mệt' : 'The tired hill', rule: '8 − 8/n', f: n => 8 - 8 / n, first: m => m < 8 ? Math.floor(8 / (8 - m)) + 1 : null },
  ];
  let k = 0, asked = 0, bad = 0, wins = 0;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Một hàng đèn và mặt sương' : 'A row of lamps and the top of the fog' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), score = el('p', {}), high = el('b', {}), rule = el('b', {});
  const fog = el('input', { type: 'range', min: 1, max: 40, step: 1, value: 6, 'aria-label': vi ? 'Độ cao của sương' : 'Height of the fog' });
  const box2 = el('input', { type: 'number', inputmode: 'numeric', min: 1, max: 99999, value: 10, style: 'width:6em;font:inherit', 'aria-label': vi ? 'Số của ngọn đèn' : 'Number of the lamp' });
  const t = (x, y, s, fill = '#3b3a36', anchor = 'middle') => el('text', { x, y, 'font-size': 15, 'text-anchor': anchor, fill }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const kind = rows.map((r, i) => button(r.name, () => { k = i; clear(); }));
  function clear() { asked = 0; bad = 0; say.textContent = vi ? `Sương nói: "${fog.value} mét." Từ ngọn đèn số mấy trở đi, ngọn nào cũng cao hơn thế?` : `The fog says: "${fog.value} metres." From which lamp on are all of them higher?`; draw(); }
  function draw() {
    const r = rows[k], m = +fog.value, last = Math.max(24, Math.ceil(Math.max(asked, bad) * 1.35)), top = Math.max(m * 1.35, 8.6), dx = (W - X - 10) / last, u = (B - 16) / top, shapes = [];
    const px = n => X + n * dx, py = h => B - u * h, jump = Math.max(1, Math.ceil(last / 180));
    shapes.push(el('rect', { x: X, y: py(m), width: W - X - 10, height: B - py(m), fill: '#dfe6ea' }), el('line', { x1: X, x2: W - 10, y1: py(m), y2: py(m), stroke: '#1d4ed8', 'stroke-width': 2.4 }), t(X - 6, py(m) + 5, num(m, 0), '#1d4ed8', 'end'));
    if (asked) shapes.push(el('rect', { x: px(asked), y: 16, width: W - 10 - px(asked), height: B - 16, fill: '#3f7d5a', opacity: .15 }), el('line', { x1: px(asked), x2: px(asked), y1: 16, y2: B, stroke: '#3f7d5a', 'stroke-width': 2, 'stroke-dasharray': '6 4' }), t(px(asked), B + 20, num(asked, 0), '#2f6547'));
    const dot = (n, fill, size) => { const h = r.f(n); if (h <= top) shapes.push(el('circle', { cx: px(n), cy: py(h), r: size, fill, stroke: '#3b3a36', 'stroke-width': .8 })); else shapes.push(el('path', { d: `M${px(n) - 3} 14 l3 -7 l3 7 Z`, fill })); };
    for (let n = 1; n <= last; n += k === 1 ? jump | 1 : jump) dot(n, r.f(n) > m ? '#f2b632' : '#3b3a36', last > 60 ? 2.4 : 3.6);
    if (bad) { dot(bad, '#c2410c', 6); }
    shapes.push(el('line', { x1: X, x2: W - 10, y1: B, y2: B, stroke: '#3b3a36', 'stroke-width': 2 }));
    svg.replaceChildren(...shapes); high.textContent = `${num(m, 0)} m`; rule.textContent = r.rule;
    kind.forEach((q, i) => q.setAttribute('aria-pressed', String(i === k)));
    score.textContent = wins ? (vi ? `Số lượt thắng liên tiếp: ${wins}` : `Rounds won in a row: ${wins}`) : '';
  }
  function name() {
    const r = rows[k], m = +fog.value, n = Math.min(99999, Math.max(1, Math.floor(+box2.value || 1))), first = r.first(m);
    box2.value = n; asked = n; bad = 0;
    if (first !== null && n >= first) { wins++; say.textContent = vi ? `Sương tìm mãi mà không thấy ngọn nào. Ngọn số ${num(n, 0)} ở ${num(r.f(n), 2)} mét, và không ngọn nào sau nó thấp hơn. Bạn thắng.` : `The fog looks and looks, and it finds none. Lamp ${num(n, 0)} hangs at ${num(r.f(n), 2)} metres, and no lamp after it is lower. You win.`; }
    else { wins = 0; bad = k === 0 ? m * m : k === 1 ? n + 1 - n % 2 : first === null ? n + 1 : first - 1; if (bad < n) bad = n; say.textContent = vi ? `Sương tìm được ngọn số ${num(bad, 0)}. Nó ở ${num(r.f(bad), 2)} mét, tức là không cao hơn ${num(m, 0)}.` : `The fog has found lamp ${num(bad, 0)}. It hangs at ${num(r.f(bad), 2)} metres, and that is not above ${num(m, 0)}.`; }
    draw();
  }
  function none() {
    const r = rows[k], m = +fog.value; asked = 0; bad = 0;
    if (r.first(m) === null) { wins++; say.textContent = k === 1 ? (vi ? 'Đúng. Cần cẩu vượt qua độ cao ấy hết lần này đến lần khác, nhưng ngay sau đó lại nằm dưới đất.' : 'Right. The crane gets over this height again and again, but right after it, it is on the ground.') : (vi ? 'Đúng. Hàng này không bao giờ lên tới 8 mét.' : 'Right. This row never reaches 8 metres.'); }
    else { wins = 0; say.textContent = vi ? 'Có đấy. Hàng này có một ngọn như thế ở độ cao này. Hãy tính thử.' : 'There is one. At this height the row has such a lamp. Do the sum.'; }
    draw();
  }
  fog.addEventListener('input', clear);
  box2.addEventListener('keydown', e => { if (e.key === 'Enter') name(); });
  box.append(el('div', { class: 'row' }, ...kind), el('p', {}, vi ? 'Độ cao của ngọn đèn số n: ' : 'Height of lamp n: ', rule), svg, el('div', { class: 'row' }, el('label', {}, vi ? 'Sương cao ' : 'Fog ', fog, ' ', high)),
    el('div', { class: 'row' }, el('label', {}, vi ? 'Từ ngọn số ' : 'From lamp ', box2), button(vi ? 'Cá!' : 'Name it', name), button(vi ? 'Không có ngọn nào' : 'There is none', none)), say, score);
  clear();
});
