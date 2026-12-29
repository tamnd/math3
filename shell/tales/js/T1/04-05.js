Tales.start('turned-chord', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', rings = [5, 7, 11, 13], halls = [3, 5, 7, 11, 13];
  let p = 5, q = 3, open = false, rounds = 0, hits = 0;
  const svg = el('svg', { viewBox: '0 0 360 230', role: 'img', 'aria-label': vi ? 'Vòng đang hát và câu trả lời của hang' : 'The ring that sings and the answer of the hall' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const btn = (label, f, name) => { const b = el('button', { type: 'button', onclick: f }, label); if (name) b.setAttribute('aria-label', name); return b; };
  const is = (a, m) => { a = ((a % m) + m) % m; for (let x = 1; x < m; x++) if (x * x % m === a) return true; return false; };
  function ring(cx, col, turn, kids) {
    const at = i => [Math.sin(2 * Math.PI * i / p), -Math.cos(2 * Math.PI * i / p)], r = p > 7 ? 8 : 11;
    kids.push(el('circle', { cx, cy: 115, r: 58, fill: '#efe6d2', stroke: '#3b3a36', 'stroke-width': 1.6 }));
    for (let i = 0; i < p; i++) {
      const [x, y] = at(i);
      kids.push(el('circle', { cx: (cx + 58 * x).toFixed(1), cy: (115 + 58 * y).toFixed(1), r, fill: i ? col(i) ? '#fffdf7' : '#3b3a36' : '#c9a66b', stroke: '#3b3a36', 'stroke-width': 1.8 }),
        el('text', { x: (cx + 77 * x).toFixed(1), y: (120 + 77 * y).toFixed(1), 'text-anchor': 'middle', 'font-size': 14, 'font-weight': 700, fill: '#3b3a36' }, String(i)));
    }
    const s = turn ? -1 : 1, [dx, dy] = p % 4 === 1 ? [0, -s] : [s, 0], X = t => (cx + t * dx).toFixed(1), Y = t => (115 + t * dy).toFixed(1);
    kids.push(el('line', { x1: X(-24), y1: Y(-24), x2: X(18), y2: Y(18), stroke: '#c8553d', 'stroke-width': 5 }),
      el('polygon', { points: `${X(32)},${Y(32)} ${(cx + 16 * dx - 9 * dy).toFixed(1)},${(115 + 16 * dy + 9 * dx).toFixed(1)} ${(cx + 16 * dx + 9 * dy).toFixed(1)},${(115 + 16 * dy - 9 * dx).toFixed(1)}`, fill: '#c8553d' }));
  }
  function draw() {
    const kids = [], inv = [...Array(p).keys()].find(i => i * q % p === 1);
    ring(92, i => is(i, p), false, kids);
    if (open) { ring(268, i => is(i * inv, p), !is(q, p), kids); kids.push(el('text', { x: 180, y: 28, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: '#c8553d' }, '·' + q)); }
    else kids.push(el('circle', { cx: 268, cy: 115, r: 58, fill: 'none', stroke: '#3b3a36', 'stroke-width': 1.6, 'stroke-dasharray': '5 6' }), el('text', { x: 268, y: 127, 'text-anchor': 'middle', 'font-size': 36, fill: '#3b3a36' }, '?'));
    svg.replaceChildren(...kids);
  }
  function pick(a, b) {
    p = a; q = b; open = false;
    A.forEach((c, i) => c.setAttribute('aria-pressed', rings[i] === p)); B.forEach((c, i) => c.setAttribute('aria-pressed', halls[i] === q));
    if (p === q) { svg.replaceChildren(); say.textContent = vi ? `Hang ${q} bỏ đi từng ${q} một. Hợp âm của chính nó thì mất sạch. Bạn chọn số khác nhé.` : `The hall of ${q} throws away by ${q}. Of its own chord nothing is left. Choose another number.`; return; }
    draw(); say.textContent = vi ? `Vòng ${p} hát, hang ${q} trả lời. Hợp âm trở về y nguyên hay lộn ngược?` : `The ring of ${p} sings, and the hall of ${q} answers. Does the chord come back as it was, or upside down?`;
  }
  function guess(w) {
    if (p === q || open) { say.textContent = vi ? 'Bạn chọn một vòng hoặc một hang khác nhé.' : 'Choose another ring or another hall.'; return; }
    const up = is(q, p), ok = w === up; open = true; rounds++; if (ok) hits++; draw();
    const m = q % p, back = p % 4 === 3, k = (((back ? -p : p) % q) + q) % q, word = y => vi ? (y ? 'mở' : 'đóng') : (y ? 'open' : 'shut');
    say.textContent = (ok ? (vi ? 'Đúng! ' : 'Right! ') : (vi ? 'Không phải. ' : 'No. ')) + (up ? (vi ? 'Nó y nguyên. ' : 'It stays as it was. ') : (vi ? 'Nó lộn ngược. ' : 'It is turned around. '))
      + (vi ? `Trong vòng ${p}, cổng ${m} ${word(up)}. ` : `In the ring of ${p} the gate ${m} is ${word(up)}. `)
      + (back ? (vi ? `Trong hang ${q}, ${p} lùi là cổng ${k}, và cổng ấy cũng ${word(up)}. ` : `In the hall of ${q}, ${p} back is the gate ${k}, and it is ${word(up)} too. `) : (vi ? `Trong hang ${q}, ${p} là cổng ${k}, và cổng ấy cũng ${word(up)}. ` : `In the hall of ${q} the ${p} is the gate ${k}, and it is ${word(up)} too. `))
      + (vi ? `Bạn đúng ${hits} trên ${rounds} lượt.` : `You have ${hits} right out of ${rounds}.`);
  }
  const A = rings.map(n => btn(String(n), () => pick(n, q), vi ? `Vòng ${n}` : `The ring of ${n}`)), B = halls.map(n => btn(String(n), () => pick(p, n), vi ? `Hang ${n}` : `The hall of ${n}`));
  box.append(el('div', { class: 'row' }, el('span', {}, vi ? 'Vòng hát:' : 'Ring that sings:'), ...A), el('div', { class: 'row' }, el('span', {}, vi ? 'Hang trả lời:' : 'Hall that answers:'), ...B), svg, say,
    el('div', { class: 'row' }, btn(vi ? 'Y nguyên' : 'As it was', () => guess(true)), btn(vi ? 'Lộn ngược' : 'Upside down', () => guess(false))));
  pick(5, 3);
});
