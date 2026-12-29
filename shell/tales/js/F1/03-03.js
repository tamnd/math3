Tales.start('plank-undersides', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 268, INK = '#3b3a36', RED = '#c2410c', T = (en, v) => vi ? v : en;
  const nums = [...Array(12)].map((_, i) => [i + 1]), pairs = nums.flatMap(([a]) => nums.map(([b]) => [a, b])), nights = [[1, 1], [1, 0], [0, 1], [0, 0]];
  const rule = (p, q) => T(`If ${p}, then ${q}.`, `Nếu ${p} thì ${q}.`);
  // P and Q as tests, then as words: P, Q, not P, not Q; or = the words of the fourth slip, and its test
  const planks = [
    { all: nights, p: c => c[0], q: c => c[1], w: [T('it rains', 'trời mưa'), T('the cat is indoors', 'con mèo ở trong nhà'), T('it does not rain', 'trời không mưa'), T('the cat is not indoors', 'con mèo không ở trong nhà')], order: [0, 3, 2, 1],
      at: c => T(`${c[0] ? 'It rains' : 'It does not rain'}, and the cat is ${c[1] ? 'indoors' : 'outside'}`, `${c[0] ? 'Trời mưa' : 'Trời không mưa'}, con mèo ở ${c[1] ? 'trong nhà' : 'ngoài'}`) },
    { all: nums, p: c => c[0] % 4 === 0, q: c => c[0] % 2 === 0, w: [T('4 divides n', 'n chia hết cho 4'), T('n is even', 'n chẵn'), T('4 does not divide n', 'n không chia hết cho 4'), T('n is not even', 'n không chẵn')], order: [1, 2, 0, 3], at: c => `n = ${c[0]}` },
    { all: nums, p: c => c[0] * c[0] % 2 === 0, q: c => c[0] % 2 === 0, w: [T('n · n is even', 'n · n chẵn'), T('n is even', 'n chẵn'), T('n · n is not even', 'n · n không chẵn'), T('n is not even', 'n không chẵn')], order: [0, 2, 1, 3], at: c => `n = ${c[0]}` },
    { all: pairs, p: c => c[0] + c[1] > 10, q: c => c[0] > 5 || c[1] > 5, w: ['a + b > 10', T('a > 5 or b > 5', 'a > 5 hoặc b > 5'), 'a + b ≤ 10', T('a ≤ 5 and b ≤ 5', 'a ≤ 5 và b ≤ 5')], order: [3, 0, 2, 1], at: c => `a = ${c[0]}, b = ${c[1]}`,
      or: T('a ≤ 5 or b ≤ 5', 'a ≤ 5 hoặc b ≤ 5'), orTest: c => c[0] <= 5 || c[1] <= 5 },
  ];
  let k = 0, pick = -1; const done = new Set();
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' }), menu = el('div', { class: 'row' }), slips = el('div', { class: 'row' }), say = el('p', { class: 'say', 'aria-live': 'polite' }), notes = el('p', {});
  const btn = (name, f, on) => { const b = el('button', { type: 'button', onclick: f }, name); if (on !== undefined) b.setAttribute('aria-pressed', on); return b; };
  const txt = (x, y, s, n = 17, c = INK) => el('text', { x, y, 'font-size': n, 'text-anchor': 'middle', fill: c }, s);
  // the slips: 0 converse, 1 inverse, 2 a not in the wrong place, 3 the underside
  function slip(P, i) {
    const [p, q, np, nq] = P.w;
    if (i === 0) return { text: rule(q, p), ok: c => !P.q(c) || P.p(c) };
    if (i === 1) return { text: rule(np, nq), ok: c => P.p(c) || !P.q(c) };
    if (i === 2) return P.or ? { text: rule(P.or, np), ok: c => !P.orTest(c) || !P.p(c) } : { text: rule(p, nq), ok: c => !P.p(c) || !P.q(c) };
    return { text: rule(nq, np), ok: c => P.q(c) || !P.p(c) };
  }
  const holds = (P, c) => !P.p(c) || P.q(c);
  function draw() {
    const P = planks[k], s = pick < 0 ? null : slip(P, pick), open = done.has(k), kids = [el('rect', { width: W, height: H, fill: '#e4ecef' })];
    const board = (y, t, c, dash) => { kids.push(el('rect', { x: 10, y, width: 400, height: 42, rx: 4, fill: c, stroke: INK, 'stroke-dasharray': dash ? '6 5' : '0' }), txt(210, y + 27, t)); };
    board(8, rule(P.w[0], P.w[1]), '#d6b07a'); board(58, open ? slip(P, 3).text : '?', open ? '#c99f66' : '#f3f1ea', !open);
    P.all.forEach((c, i) => {
      const gone = !holds(P, c), bad = s && !gone && !s.ok(c), fill = bad ? RED : gone ? '#cfd3d3' : '#fffdf4';
      if (P.all === nights) {
        const x = 14 + i * 100, ink = bad ? '#fff' : INK;
        kids.push(el('rect', { x, y: 128, width: 92, height: 92, rx: 6, fill, stroke: INK }), txt(x + 46, 166, c[0] ? T('rain', 'mưa') : T('dry', 'tạnh'), 17, ink), txt(x + 46, 196, c[1] ? T('cat in', 'mèo trong') : T('cat out', 'mèo ngoài'), 16, ink));
        if (gone) kids.push(el('path', { d: `M${x + 6} 134 l80 80`, stroke: INK, 'stroke-width': 2 }));
      } else if (P.all === nums) kids.push(el('circle', { cx: 28 + i * 33, cy: 172, r: 15, fill, stroke: INK }), txt(28 + i * 33, 178, c[0], 16, bad ? '#fff' : INK));
      else kids.push(el('rect', { x: 139 + (c[0] - 1) * 12, y: 246 - c[1] * 12, width: 11, height: 11, fill, stroke: '#8b857a', 'stroke-width': .6 }));
    });
    if (P.all === pairs) kids.push(txt(211, 262, 'a = 1 ... 12', 14), txt(92, 180, 'b = 1 ... 12', 14));
    svg.replaceChildren(...kids); svg.setAttribute('aria-label', rule(P.w[0], P.w[1]) + ' ' + (open ? T('The underside is nailed on.', 'Mặt dưới đã được đóng vào.') : T('The underside is empty.', 'Mặt dưới còn trống.')));
    menu.replaceChildren(...planks.map((_, i) => btn(T('Plank ', 'Tấm ') + (i + 1) + (done.has(i) ? ' ✓' : ''), () => { k = i; pick = -1; draw(); talk(); }, i === k)));
    slips.replaceChildren(...P.order.map(i => btn(slip(P, i).text, () => { pick = i; if (i === 3) done.add(k); draw(); talk(); }, i === pick)));
    notes.textContent = T(`Undersides found: ${done.size} of 4.`, `Đã tìm được mặt dưới: ${done.size} trên 4.`);
  }
  function talk() {
    const P = planks[k];
    if (pick < 0) { say.textContent = T('Which slip belongs on the underside? The upper side holds in each case that is not crossed out.', 'Mẩu giấy nào thuộc về mặt dưới? Mặt trên đúng trong mọi trường hợp không bị gạch.'); return; }
    if (pick === 3) { say.textContent = T('Nailed on. It breaks in the same cases as the upper side, and in no other.', 'Đóng vào rồi. Nó gãy ở đúng những trường hợp làm gãy mặt trên, không ở chỗ nào khác.') + (k === 3 ? T(' And "or" has become "and".', ' Và chữ "hoặc" đã thành chữ "và".') : ''); return; }
    const s = slip(P, pick), c = P.all.find(x => holds(P, x) && !s.ok(x));
    if (c) say.textContent = T(`${P.at(c)}: the plank holds, and your slip breaks. All such cases are red.`, `${P.at(c)}: tấm ván chịu được, còn mẩu giấy của bạn thì gãy. Mọi trường hợp như thế có màu đỏ.`);
    else say.textContent = T('No number breaks this slip. It is true, but it is the way back. It needs a reason of its own.', 'Không số nào làm gãy mẩu giấy này. Nó đúng, nhưng nó là đường về. Nó cần một lý do của riêng nó.');
  }
  box.append(menu, svg, slips, say, notes);
  draw(); talk();
});
