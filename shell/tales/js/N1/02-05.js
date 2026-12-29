Tales.start('dark-lamp', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 296;
  const ropes = [1, 2, 3, 4, 5, 6, 8, 10, 13, 17, 22, 28, 36, 47, 60];
  const pairs = [
    { a: n => 20 - 12 / n, c: n => 20 + 9 / n, gap: 20, sure: true },
    { a: n => 17 - 9 / n, c: n => 22 + 8 / n, gap: 19.5, sure: false },
    { a: n => 27 - 20 / n, c: n => 27 + (n % 2 ? 6 : 11) / n, gap: 27, sure: true }];
  const x = m => 20 + (m - 5) * 11, y = i => 24 + i * 14.6, last = ropes.length - 1;
  let k = 0, way = [];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Hai ngọn đèn khép lại dần, con thuyền tối ở giữa, và thanh xà có khe hở ở dưới' : 'Two lights that close in, the dark boat between them, and the beam with its gap below' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const t = (a, b, s, size = 12, fill = '#3b3a36') => el('text', { x: a, y: b, 'font-size': size, 'text-anchor': 'middle', fill }, s);
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const place = (i, u) => { const p = pairs[k], n = ropes[i], a = p.a(n), c = p.c(n); return a + (c - a) * u; };
  const steer = [button(vi ? '← Sang trái' : '← Left', () => go(.03)), button(vi ? 'Ở giữa' : 'Middle', () => go(.5)), button(vi ? 'Sang phải →' : 'Right →', () => go(.97))];
  function go(u) { if (way.length <= last) { way.push(place(way.length, u)); tell(); draw(); } }
  function fresh() { way = [place(0, .8)]; tell(); draw(); }
  function draw() {
    const p = pairs[k], done = way.length > last, i = way.length - 1, c = [];
    c.push(el('rect', { x: 0, y: 0, width: W, height: H, fill: '#e3e9ee' }));
    const L = [], R = []; for (let j = 0; j <= i; j++) { L.push(`${x(p.a(ropes[j]))},${y(j)}`); R.push(`${x(p.c(ropes[j]))},${y(j)}`); }
    c.push(el('polygon', { points: [...L, ...R.slice().reverse()].join(' '), fill: '#3b3a36', opacity: .16 }));
    for (let j = 0; j <= last; j++) c.push(el('line', { x1: 24, x2: W - 6, y1: y(j), y2: y(j), stroke: '#b9b6ad', 'stroke-width': .7 }), t(11, y(j) + 4, String(ropes[j]), 11));
    c.push(el('polyline', { points: L.join(' '), fill: 'none', stroke: '#c2410c', 'stroke-width': 2 }), el('polyline', { points: R.join(' '), fill: 'none', stroke: '#1d4ed8', 'stroke-width': 2 }));
    c.push(el('polyline', { points: way.map((m, j) => `${x(m)},${y(j)}`).join(' '), fill: 'none', stroke: '#2b2a33', 'stroke-width': 2 }));
    for (const [m, col] of [[p.a(ropes[i]), '#c2410c'], [p.c(ropes[i]), '#1d4ed8']]) c.push(el('circle', { cx: x(m), cy: y(i), r: 9, fill: '#f2b632', opacity: .45 }), el('circle', { cx: x(m), cy: y(i), r: 4.5, fill: '#f2b632', stroke: col, 'stroke-width': 2 }));
    c.push(el('rect', { x: x(way[i]) - 16.5, y: y(i) - 5, width: 33, height: 10, rx: 5, fill: '#2b2a33', opacity: .85 }));
    const g = 250;
    for (let m = 0; m <= 41; m += 5) if (m >= 5) c.push(t(x(m), H - 8, String(m), 12));
    if (done) c.push(el('rect', { x: 20, y: g, width: x(p.gap - 2) - 20, height: 12, rx: 4, fill: '#8b6a45', stroke: '#3b3a36' }), el('rect', { x: x(p.gap + 2), y: g, width: W - 6 - x(p.gap + 2), height: 12, rx: 4, fill: '#8b6a45', stroke: '#3b3a36' }));
    else c.push(el('rect', { x: 20, y: g, width: W - 26, height: 12, rx: 4, fill: '#8b6a45', stroke: '#3b3a36' }), t(W / 2, g + 11, '?', 13, '#fffdf7'));
    svg.replaceChildren(...c); steer.forEach(b => { b.disabled = done; });
  }
  function tell() {
    const p = pairs[k], i = way.length - 1, n = ropes[i], a = p.a(n), c = p.c(n), room = num(c - a, 2);
    if (i < last) { say.textContent = vi ? `Sợi thừng ${n}. Hai ngọn đèn cách nhau ${room} m. Bạn muốn đi phía nào?` : `Rope ${n}. The two lights are ${room} m apart. Where do you want to go?`; return; }
    const off = Math.abs(way[i] - p.gap), hit = off <= .5;
    if (p.sure) say.textContent = vi ? `Bạn lọt qua khe. Oliver đặt khe ở ${num(p.gap, 0)}. Bạn chỉ lệch được ${num(off, 2)} m, mà muốn đâm vào xà thì phải lệch hơn 0,5 m.` : `You went through. Oliver had put the gap at ${num(p.gap, 0)}. You got only ${num(off, 2)} m away from it, and to hit the beam you would need more than 0.5 m.`;
    else say.textContent = hit ? (vi ? 'Lần này bạn lọt qua khe, nhưng chỉ là may. Hai ngọn đèn đi về hai chỗ khác nhau, 17 và 22. Hãy thử lại và rẽ sang một bên.' : 'You went through this time, but that was luck. The two lights go to two different places, 17 and 22. Try again and turn to one side.')
      : (vi ? `Bạn thắng, và con thuyền vỡ. Bạn ở vạch ${num(way[i], 2)}, còn khe ở 19,5. Hai ngọn đèn đi về 17 và 22, nên Oliver chỉ đoán được thôi. Đáng lẽ cậu phải rung chuông.` : `You win, and the boat is broken. You are at mark ${num(way[i], 2)}, and the gap is at 19.5. The lights go to 17 and 22, so Oliver could only guess. He should have rung the bell.`);
  }
  box.append(svg, el('div', { class: 'row' }, ...steer), say,
    el('div', { class: 'row' }, button(vi ? 'Đi lại từ đầu' : 'Start again', fresh), button(vi ? 'Cặp đèn khác' : 'Another pair of lights', () => { k = (k + 1) % pairs.length; fresh(); })));
  fresh();
});
