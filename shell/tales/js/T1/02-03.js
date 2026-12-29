Tales.start('two-looks', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', rings = [41, 31, 17], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pow = (a, k, n) => { let x = 1; while (k--) x = x * a % n; return x; };
  const order = (a, n) => { let k = 1, x = a; while (x !== 1) { x = x * a % n; k++; } return k; };
  const need = n => [...Array(n - 1).keys()].filter(q => q > 1 && (n - 1) % q === 0 && ![...Array(q).keys()].some(r => r > 1 && q % r === 0)).map(q => (n - 1) / q);
  let n = 41, g = 2, looks = [], shown = 0, over = false, timer = 0;
  const svg = el('svg', { viewBox: '0 0 360 330', role: 'img', 'aria-label': vi ? 'Một vòng phiến đá và đường đi của vũ công' : 'A ring of stones and the way of a dancer' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), beats = el('div', { class: 'row' });
  const btn = (label, f, name) => { const q = el('button', { type: 'button', onclick: f }, label); if (name) q.setAttribute('aria-label', name); return q; };
  const at = i => { const a = 2 * Math.PI * i / (n - 1); return [180 + 146 * Math.sin(a), 165 - 146 * Math.cos(a)]; };
  function fresh() { clearInterval(timer); looks = []; shown = 0; over = false; }
  function ring(m) {
    fresh(); n = m; g = 2; picks.forEach((b, i) => b.setAttribute('aria-pressed', rings[i] === n));
    beats.replaceChildren(...[...Array(n - 1).keys()].filter(d => d && (n - 1) % d === 0).map(d => btn(vi ? `Nhịp ${d}` : `Beat ${d}`, () => look(d))));
    draw(); hello();
  }
  function vest(k) { fresh(); g = (g - 2 + k + n - 3) % (n - 3) + 2; draw(); hello(); }
  function hello() { say.textContent = vi ? `Vũ công ${g} trên vòng ${n - 1} phiến đá. Nhìn vào nhịp nào?` : `Dancer ${g} on the ring of ${n - 1} stones. At which beat do you look?`; }
  function look(d) {
    if (over) return;
    if (!looks.includes(d)) looks.push(d);
    const s = pow(g, d, n), c = looks.length; draw();
    if (s === 1) { over = true; walk(); }
    say.textContent = s === 1 ? (vi ? `Nhịp ${d}: vũ công ${g} đang ở nhà, quá sớm! Bạn đã nhìn ${c} lần. Người này chỉ ghé ${order(g, n)} phiến đá.` : `Beat ${d}: dancer ${g} is at home, too early! You have looked ${c === 1 ? 'once' : c + ' times'}. This dancer sees only ${order(g, n)} stones.`)
      : (vi ? `Nhịp ${d}: vũ công ${g} đứng ở đá ${s}, không ở nhà. Bạn đã nhìn ${c} lần.` : `Beat ${d}: dancer ${g} is on stone ${s}, not at home. You have looked ${c === 1 ? 'once' : c + ' times'}.`);
  }
  function claim() {
    if (over) return;
    over = true; walk();
    const o = order(g, n), c = looks.length, m = need(n), sure = m.every(d => looks.includes(d));
    if (o < n - 1) {
      say.textContent = vi ? `Không phải! Vũ công ${g} về nhà ở nhịp ${o}, và ${n - 1 - o} đứa trẻ vẫn còn chờ. Bạn chưa nhìn đúng nhịp.` : `No! Dancer ${g} is home at beat ${o}, and ${n - 1 - o} children are still waiting. The right look was missing.`;
    } else if (!sure) {
      say.textContent = vi ? `Đúng, nhưng là nhờ may. Với những gì bạn đã nhìn, vũ công vẫn có thể về nhà ở nhịp ${m.find(d => !looks.includes(d))}.` : `Right, but that was luck. After your looks this dancer could still have been home at beat ${m.find(d => !looks.includes(d))}.`;
    } else {
      say.textContent = c > m.length ? (vi ? `Đúng, và chắc chắn! Nhưng nhìn ${c} lần thì hơi nhiều. Trên vòng này có thể nhìn ít hơn.` : `Right, and sure! But ${c} looks are more than you need. On this ring fewer will do.`)
        : (vi ? `Đúng, chắc chắn, và không thừa lần nào! Trên vòng này chỉ cần ${m.length} lần: nhịp ${m.join(', ')}.` : `Right, sure, and no look too many! This ring needs only ${m.length}: beat ${m.join(', ')}.`);
    }
  }
  function walk() {
    const o = order(g, n);
    if (still) { shown = o; draw(); return; }
    timer = setInterval(() => { shown++; draw(); if (shown >= o) clearInterval(timer); }, 70);
  }
  function draw() {
    const kids = [], r = n > 40 ? 10 : n > 20 ? 12 : 15, seen = new Set(), put = [];
    if (shown) { let x = 1, p = at(1), d = `M${p[0].toFixed(1)} ${p[1].toFixed(1)}`; for (let k = 0; k < shown; k++) { x = x * g % n; p = at(x); seen.add(x); d += ` L${p[0].toFixed(1)} ${p[1].toFixed(1)}`; } put.push(el('path', { d, fill: 'none', stroke: '#1d4ed8', 'stroke-width': 1.6, 'stroke-linejoin': 'round' })); }
    kids.push(el('circle', { cx: 180, cy: 165, r: 146, fill: 'none', stroke: '#d8d2c2', 'stroke-width': 1.5 }), ...put);
    const marks = new Set(looks.map(d => pow(g, d, n)));
    for (let i = 1; i < n; i++) {
      const [x, y] = at(i), hot = marks.has(i);
      kids.push(el('circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: hot ? r + 2 : r, fill: i === 1 ? '#c79a2b' : seen.has(i) ? '#ead7b6' : '#fff', stroke: hot ? '#c2410c' : '#3b3a36', 'stroke-width': hot ? 3 : 1.1 }), el('text', { x: x.toFixed(1), y: (y + r * .36).toFixed(1), 'text-anchor': 'middle', 'font-size': r + 1, 'font-weight': 700, fill: '#3b3a36' }, String(i)));
    }
    kids.push(el('path', { d: 'M160 142 L200 142 L210 192 L150 192 Z', fill: '#c2410c', stroke: '#3b3a36', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }), el('text', { x: 180, y: 178, 'text-anchor': 'middle', 'font-size': 28, 'font-weight': 700, fill: '#fffdf7' }, String(g)));
    svg.replaceChildren(...kids);
  }
  const picks = rings.map(m => btn(vi ? `${m - 1} phiến đá` : `${m - 1} stones`, () => ring(m)));
  box.append(el('div', { class: 'row' }, ...picks), svg, say, beats, el('div', { class: 'row' }, btn('−', () => vest(-1), vi ? 'Áo trước' : 'The vest before'), btn('+', () => vest(1), vi ? 'Áo sau' : 'The next vest'), btn(vi ? 'Người này ghé được tất cả' : 'This one sees everyone', claim)));
  ring(41);
});
