Tales.start('gates', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#2e2d29', RED = '#c2410c', BLUE = '#1d4ed8', GOLD = '#c79a2b', INF = Infinity, H = Math.PI / 2;
  const X0 = 270, U = 50, TOP = 26, LOW = 232;
  const n = x => { const r = Math.round(x * 100) / 100 || 0, d = Number.isInteger(r) ? 0 : Number.isInteger(r * 10) ? 1 : 2; return num(r, d).replace('-', '−'); };
  // a pair of pieces that lie on both sides of 0 in the same way: from r to s
  const both = (r, s) => r === 0 ? [[-s, s]] : [[-s, -r], [r, s]];
  function cubic(a, b) {   // x^3 - x has no formula that is worth the trouble: go along the road and halve
    const f = x => x ** 3 - x, inside = x => f(x) >= a - 1e-9 && f(x) <= b + 1e-9, out = []; let from = null, old = -3;
    const edge = (p, q) => { const s = inside(p); for (let i = 0; i < 40; i++) { const m = (p + q) / 2; if (inside(m) === s) p = m; else q = m; } return (p + q) / 2; };
    for (let i = 1; i <= 3000; i++) { const x = -3 + i / 500; if (inside(x) !== inside(old)) { const e = edge(old, x); if (from === null) from = e; else { out.push([from, e]); from = null; } } old = x; }
    return out;
  }
  const cannot = vi ? 'Hai đầu của con đường đi về hai nơi khác nhau, nên cổng không biết đặt chiếc cúc ở đâu. ' : 'The two ends of the road go to two different places, so the gate does not know where to put the button. ', far = vi ? 'Cả hai đầu của con đường đều chạy ra khỏi mọi phòng. Xa đến Xa, và đèn bật sáng. Phòng nào cũng đóng được.' : 'Both ends of the road run out of every room. Far goes to Far, and the lamp goes on. Every room shuts.';
  const gates = [
    { name: 'x²', f: x => x * x, y: [-1, 9], step: .5, room: [0, 4], ends: [INF, INF], back: (a, b) => b < 0 ? [] : both(Math.sqrt(Math.max(a, 0)), Math.sqrt(b)), far },
    { name: 'x³ − x', f: x => x ** 3 - x, y: [-6, 6], step: .5, room: [-6, 6], ends: [-INF, INF], back: cubic, far },
    { name: '1/(1 + x²)', f: x => 1 / (1 + x * x), y: [-.1, 1.1], step: .05, room: [.1, 1], ends: [0, 0], back: (a, b) => b <= 0 || a > 1 ? [] : both(b >= 1 ? 0 : Math.sqrt(1 / b - 1), a <= 0 ? INF : Math.sqrt(Math.max(0, 1 / a - 1))),
      far: vi ? 'Cả hai đầu của con đường đều về 0. Xa rơi vào một con số bình thường. Phòng nào bắt đầu ở 0 hay thấp hơn 0 và lên quá 0 thì không đóng được.' : 'Both ends of the road go to 0. Far lands at an ordinary number. A room that begins at 0 or below it and goes higher than 0 does not shut.' },
    { name: 'eˣ', f: Math.exp, y: [-1, 8], step: .5, room: [1, 8], ends: [0, INF], back: (a, b) => b <= 0 ? [] : [[a <= 0 ? -INF : Math.log(a), Math.log(b)]], far: cannot + (vi ? 'Đầu bên trái về 0, đầu bên phải đến Xa.' : 'The left end goes to 0, the right end goes to Far.') },
    { name: 'arctan x', f: Math.atan, y: [-2, 2], step: .25, room: [-1, 1], ends: [-H, H], back: (a, b) => a >= H || b <= -H ? [] : [[a <= -H ? -INF : Math.tan(a), b >= H ? INF : Math.tan(b)]], far: cannot + (vi ? 'Đầu bên trái về −1,57, đầu bên phải về 1,57.' : 'The left end goes to −1.57, the right end goes to 1.57.') },
  ];
  let g = gates[0], sent = false;
  const btn = (s, f) => el('button', { type: 'button', onclick: () => { f(); draw(); } }, s), input = i => el('input', { type: 'range', oninput: () => slide(i) }), low = input(0), high = input(1);
  function slide(i) { const v = Math.round(+[low, high][i].value / g.step) * g.step; g.room[i] = Math.round(v * 100) / 100; if (g.room[0] > g.room[1]) g.room[1 - i] = g.room[i]; sent = false; draw(); }
  const pick = gates.map(q => btn(q.name, () => { g = q; sent = false; })), send = btn(vi ? 'Gửi chiếc cúc' : 'Send the button', () => { sent = !sent; });
  const svg = el('svg', { viewBox: '0 0 540 268', role: 'img', 'aria-label': vi ? 'Đường cong của cánh cổng, căn phòng, và phần mặt đất trở về' : 'The curve of the gate, the room, and the part of the ground that comes back' }), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const label = (x, y, s, anchor = 'middle', fill = INK) => el('text', { x, y, 'font-size': 14, 'text-anchor': anchor, fill }, s);
  function words(p) {
    const w = p.map(([a, b]) => { if (a === -INF && b === INF) return vi ? 'cả con đường' : 'the whole road'; if (b === INF) return vi ? `mọi thứ từ ${n(a)} trở đi` : `everything from ${n(a)} on`; if (a === -INF) return vi ? `mọi thứ cho đến ${n(b)}` : `everything up to ${n(b)}`; return a === b ? (vi ? `chỗ ${n(a)}` : `the place ${n(a)}`) : (vi ? `từ ${n(a)} đến ${n(b)}` : `from ${n(a)} to ${n(b)}`); });
    return w.length < 2 ? w[0] : w.slice(0, -1).join(', ') + (vi ? ' và ' : ' and ') + w.at(-1);
  }
  function draw() {
    const [y0, y1] = g.y, Y = v => LOW - (v - y0) / (y1 - y0) * (LOW - TOP), px = x => X0 + U * Math.max(-5.2, Math.min(5.2, x)), [a, b] = g.room, back = g.back(a, b), kids = [];
    kids.push(el('defs', {}, el('clipPath', { id: 'gates-plot' }, el('rect', { x: 10, y: TOP - 6, width: 520, height: LOW - TOP + 12 }))));
    kids.push(el('rect', { x: 10, y: Y(b) - 1.5, width: 520, height: Math.max(3, Y(a) - Y(b) + 3), fill: GOLD, opacity: .28 }), el('line', { x1: X0, y1: TOP - 8, x2: X0, y2: LOW, stroke: INK, 'stroke-width': 1 }), el('line', { x1: 10, y1: Y(0), x2: 530, y2: Y(0), stroke: INK, 'stroke-width': 1.6 }));
    kids.push(el('polyline', { points: Array.from({ length: 521 }, (_, i) => { const x = (i - 260) / 50; return `${(X0 + U * x).toFixed(1)},${Math.max(-900, Math.min(1200, Y(g.f(x)))).toFixed(1)}`; }).join(' '), fill: 'none', stroke: RED, 'stroke-width': 3, 'clip-path': 'url(#gates-plot)' }));
    for (let x = -4; x <= 4; x++) if (x) kids.push(label(X0 + U * x, Y(0) + 20, n(x)));
    kids.push(label(44, Y(b) - 5, n(b), 'middle', '#7a5a10')); if (a < b) kids.push(label(44, Y(a) + 17, n(a), 'middle', '#7a5a10'));
    for (const [l, r] of back) {
      const y = Y(0), x1 = px(l) + (l === -INF ? 16 : 0), x2 = px(r) - (r === INF ? 16 : 0); kids.push(el('line', { x1, y1: y, x2, y2: y, stroke: BLUE, 'stroke-width': 7 }));
      for (const e of [l, r]) {
        if (Math.abs(e) === INF) { const s = Math.sign(e), t = px(e); kids.push(el('polygon', { points: `${t},${y} ${t - s * 20},${y - 10} ${t - s * 20},${y + 10}`, fill: BLUE })); }
        else if (Math.abs(e) <= 5.2) kids.push(el('line', { x1: px(e), y1: y, x2: px(e), y2: Y(g.f(e)), stroke: BLUE, 'stroke-width': 1.4, 'stroke-dasharray': '4 4' }), el('circle', { cx: px(e), cy: y, r: 6, fill: BLUE }));
      }
    }
    if (sent) g.ends.forEach((e, i) => {   // each end of the road takes the button along
      const s = i ? 1 : -1, x = X0 + s * 246, y = e === INF ? TOP - 8 : e === -INF ? LOW + 4 : Y(e);
      if (Math.abs(e) === INF) kids.push(el('circle', { cx: x, cy: y, r: 17, fill: '#ffd45e', opacity: .6 }));
      kids.push(el('circle', { cx: x, cy: y, r: 9, fill: '#8f7bbd', stroke: INK, 'stroke-width': 1.8 }), ...[-1, 1].flatMap(u => [-1, 1].map(v => el('circle', { cx: x + 2.8 * u, cy: y + 2.8 * v, r: 1.3, fill: INK }))));
    });
    svg.replaceChildren(...kids);
    const ok = back.every(p => p.every(Number.isFinite)), room = a === b ? (vi ? `Phòng chỉ có số ${n(a)}: ` : `The room has only the number ${n(a)}: `) : (vi ? `Phòng từ ${n(a)} đến ${n(b)}: ` : `The room from ${n(a)} to ${n(b)}: `);
    say.textContent = sent ? g.far : !back.length ? room + (vi ? 'chẳng có gì trở về. Phòng trống thì lúc nào cũng đóng được.' : 'nothing comes back. An empty room always shuts.') : room + (vi ? `${words(back)} trở về. ` : `${words(back)} ${back.length > 1 ? 'come' : 'comes'} back. `) + (ok ? (vi ? 'Cửa đóng được.' : 'The door shuts.') : (vi ? 'Không có điểm cuối. Cửa không đóng được.' : 'It has no end. The door does not shut.'));
    [low, high].forEach((s, i) => { s.min = y0; s.max = y1; s.step = g.step; s.value = g.room[i]; s.setAttribute('aria-valuetext', n(g.room[i])); });
    pick.forEach((p, i) => p.setAttribute('aria-pressed', gates[i] === g)); send.setAttribute('aria-pressed', sent);
  }
  const row = (s, i) => el('label', { class: 'row' }, s, i);
  box.append(el('div', { class: 'row' }, ...pick), svg, say, row(vi ? 'Đầu dưới của phòng' : 'Lower end of the room', low), row(vi ? 'Đầu trên của phòng' : 'Upper end of the room', high), el('div', { class: 'row' }, send)); draw();
});
