Tales.start('three-weights', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', t = (en, v) => vi ? v : en, W = 460, H = 300, INK = '#3b3a36', IRON = '#6d7680', PAPER = '#fffdf7', RED = '#c2410c', BLUE = '#1d4ed8', GREEN = '#15803d', ROCK = '#b59a7a', WATER = '#9cc3dd', STONE = '#8b8f86';
  const near = (a, b) => Math.abs(a - b) < 1e-9, r2 = x => Math.round(x * 100) / 100, m = n => { const s = String(r2(n)).replace('-', '−'); return vi ? s.replace('.', ',') : s; }, name = g => g.map(m).join(vi ? '; ' : ', ');
  const L = [x => (x - 3) * (x - 6) / 18, x => x * (6 - x) / 9, x => x * (x - 3) / 18], bed = (d, x) => d.reduce((s, v, i) => s + v * L[i](x), 0), water = d => d[0] + 4 * d[1] + d[2];
  const HOLE = [() => 0, x => x * (x - 3) * (x - 6) / 9, x => x * (6 - x) * (x - 3) ** 2 / 27], MORE = [0, 0, 2.4];
  const TEST = [[1, 1, 1], [0, 1, 2], [0, 1, 0], [1, 4, 1]], POST = [t('Near', 'Gần'), t('Middle', 'Giữa'), t('Far', 'Xa')];
  let j = 0, D = [1, 4, 1], G = [2, 2, 2], q = 0, alone = [false, false, false], dug = []; const done = [false, false, false];
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': t('A slice of the channel with three posts', 'Một lát cắt của con kênh với ba cột đá') });
  const shows = el('p'), say = el('p', { class: 'say', 'aria-live': 'polite' }), rowA = el('div', { class: 'row' });
  const TABS = [t('The depths', 'Độ sâu'), t('The weights', 'Ba trọng số'), t('The hole', 'Cái hố')];
  const tabs = TABS.map((s, i) => el('button', { type: 'button', onclick: () => open(i) }, s));
  const mk = (A, i, s, step, lo, hi, fn) => el('span', { style: 'white-space:nowrap' }, s + ' ', ...[[-step, '−'], [step, '+']].map(([d, c]) => el('button', { type: 'button', 'aria-label': `${s} ${c}`, onclick: () => { if (A[i] + d < lo || A[i] + d > hi) return; A[i] += d; fn(); draw(); } }, c)));
  function moved() {
    const on = D.map((v, i) => v ? i : -1).filter(i => i >= 0), a = m(water(D));
    if (!on.length) say.textContent = t('No water at any post. Then the whole channel is dry. Nothing can hide between the posts, as long as there is no power above the second.', 'Cột nào cũng không có nước. Thế thì cả kênh cạn. Khi không có lũy thừa nào trên bậc hai, giữa các cột chẳng giấu được gì.');
    else if (on.length === 1 && D[on[0]] === 1) {
      alone[on[0]] = true; const n = alone.filter(Boolean).length;
      say.textContent = [t('Only the near lookout sees this channel. It has 1 square. Behind the middle a sandbank stands out of the water, and it counts against.', 'Chỉ trạm gần thấy con kênh này. Nó có 1 ô. Quá giữa kênh có một doi cát nhô khỏi mặt nước, và chỗ ấy bị trừ đi.'), t('Only the middle lookout sees this channel. It has 4 squares.', 'Chỉ trạm giữa thấy con kênh này. Nó có 4 ô.'), t('Only the far lookout sees this channel. It has 1 square, like the near one turned round.', 'Chỉ trạm xa thấy con kênh này. Nó có 1 ô, y như kênh của trạm gần quay ngược lại.')][on[0]] + ' ' + (n === 3 ? t('Now you have all three.', 'Bây giờ bạn có đủ cả ba.') : t(`${n} of 3 found.`, `Đã tìm được ${n} trên 3.`));
      if (n === 3) done[0] = true;
    } else if (on.length === 1) say.textContent = t(`Only one lookout sees it, and there are ${a} squares. Now make the depth there exactly 1.`, `Chỉ một trạm thấy nó, và nó có ${a} ô. Giờ để độ sâu ở đó đúng bằng 1 xem.`);
    else say.textContent = t(`The bed runs through all three posts, and there is only one such bed. It holds ${a} squares.`, `Đáy kênh đi qua cả ba điểm, và chỉ có một đáy như thế. Trong kênh có ${a} ô nước.`);
  }
  const rule = d => d.reduce((s, v, i) => s + v * G[i], 0);
  function weighed() {
    const ok = TEST.map(d => near(rule(d), water(d))), n = ok.filter(Boolean).length;
    if (n === 4) { done[1] = true; say.textContent = t('1, 4, 1. All four are right. And so is each other channel without a power above the second, because each one is mixed from the three lookout channels.', '1; 4; 1. Cả bốn kênh đều đúng. Mọi kênh khác không có lũy thừa trên bậc hai cũng đúng, vì kênh nào cũng pha được từ ba kênh của ba trạm.'); }
    else if (!ok[0]) say.textContent = t(`The flat channel has 6 squares, so the three weights must add up to 6. Now they add up to ${m(G[0] + G[1] + G[2])}.`, `Kênh phẳng có 6 ô, nên ba trọng số phải cộng lại thành 6. Bây giờ chúng cộng lại thành ${m(G[0] + G[1] + G[2])}.`);
    else if (!ok[1]) say.textContent = t('The flat channel is right, but the slanting one is not. Do the two posts at the walls differ in anything?', 'Kênh phẳng đúng rồi, nhưng kênh dốc thì chưa. Hai cột sát tường có gì khác nhau đâu?');
    else say.textContent = t(`Flat and slanting are right. That was easy. But the hump has 4 squares, and only the middle post sees it. You give it ${m(G[1])}.`, `Kênh phẳng và kênh dốc đều đúng. Hai kênh ấy dễ. Nhưng kênh cong có 4 ô, mà chỉ cột giữa thấy nó. Bạn đang cho nó ${m(G[1])}.`);
  }
  function dig(n) {
    q = n; if (n && !dug.includes(n)) dug.push(n); if (dug.length === 2) done[2] = true;
    say.textContent = [t('This is the old channel. Dig, and watch the posts.', 'Đây là kênh cũ. Bạn đào đi, và nhìn ba cái cột.'), t('Degree three. The bed is another one, and the posts still call 1, 4, 1. But what was dug on the left was heaped up on the right. There are still 18 squares, so the rule is still right.', 'Bậc ba. Đáy kênh đã khác, mà ba cột vẫn hô 1; 4; 1. Nhưng đất đào ở bên trái lại đắp sang bên phải. Vẫn là 18 ô, nên quy tắc vẫn đúng.'), t('Degree four. There is a hole on each side, and nothing was heaped up. The posts still call 1, 4, 1. The rule says 18, and there are 20.4 squares. Here three lookouts are not enough.', 'Bậc bốn. Mỗi bên một cái hố, và đất thì mang đi mất. Ba cột vẫn hô 1; 4; 1. Quy tắc nói 18, mà trong kênh có 20,4 ô. Ở đây ba trạm quan sát là không đủ.')][n]; draw();
  }
  function open(i) {
    j = i; rowA.replaceChildren();
    if (i === 0) { D = [1, 4, 1]; rowA.append(...[0, 1, 2].map(x => mk(D, x, POST[x], 1, -1, 5, moved))); say.textContent = t('Set the depths. Find the channel that only the middle lookout sees: 1 there and 0 at the walls. Then the ones of the two others.', 'Bạn chỉnh độ sâu đi. Tìm con kênh chỉ trạm giữa thấy: ở đó là 1, còn sát hai tường là 0. Rồi tìm kênh của hai trạm kia.'); }
    if (i === 1) { G = [2, 2, 2]; rowA.append(...[0, 1, 2].map(x => mk(G, x, POST[x], .5, 0, 6, weighed))); say.textContent = t('This is the mean: each post counts 2. It is right for two channels and wrong for two. Change the weights.', 'Đây là cách lấy trung bình: cột nào cũng tính 2. Hai kênh đúng, hai kênh sai. Bạn đổi trọng số đi.'); }
    if (i === 2) { q = 0; dug = []; rowA.append(...[t('As before', 'Như cũ'), t('Degree three', 'Bậc ba'), t('Degree four', 'Bậc bốn')].map((s, n) => el('button', { type: 'button', onclick: () => dig(n) }, s))); dig(0); return; }
    draw();
  }
  function channel(Q, d, x0, y0, ux, uy, bottom, extra, big) {
    const f = x => bed(d, x) + extra(x), P = Array.from({ length: 61 }, (_, i) => [i / 10, f(i / 10)]), X = x => x0 + x * ux, Y = v => y0 + v * uy, pt = (x, v) => `${X(x).toFixed(1)} ${Y(v).toFixed(1)}`;
    Q.push(el('path', { d: `M${pt(0, 0)} L${P.map(([x, v]) => pt(x, Math.max(0, v))).join(' L')} L${pt(6, 0)} Z`, fill: WATER }));
    Q.push(el('path', { d: `M${X(0)} ${bottom} L${P.map(([x, v]) => pt(x, v)).join(' L')} L${X(6)} ${bottom} Z`, fill: ROCK, stroke: INK, 'stroke-width': big ? 2.4 : 1.4 }));
    Q.push(el('line', { x1: X(0), y1: y0, x2: X(6), y2: y0, stroke: BLUE, 'stroke-width': big ? 2 : 1.2 }));
    return { X, Y };
  }
  const txt = (x, y, s, z, c = INK, a = 'middle') => el('text', { x, y, 'font-size': z, 'font-weight': 700, 'text-anchor': a, fill: c }, s);
  function draw() {
    const Q = [el('rect', { width: W, height: H, fill: '#f6f1e3' })];
    if (j !== 1) {
      const d = j ? [1, 4, 1] : D, { X, Y } = channel(Q, d, 50, 84, 60, 31, 284, HOLE[j ? q : 0], true);
      if (j && q) Q.push(el('path', { d: 'M' + Array.from({ length: 61 }, (_, i) => `${X(i / 10).toFixed(1)} ${Y(bed(d, i / 10)).toFixed(1)}`).join(' L'), fill: 'none', stroke: INK, 'stroke-width': 1.6, 'stroke-dasharray': '6 5' }));
      [0, 3, 6].forEach((x, i) => { const v = d[i]; Q.push(el('rect', { x: X(x) - 6, y: 48, width: 12, height: Math.max(0, Y(v) - 48), fill: STONE, stroke: INK, 'stroke-width': 1.6 }), el('circle', { cx: X(x), cy: Y(v), r: 6, fill: RED, stroke: PAPER, 'stroke-width': 1.6 }), el('rect', { x: X(x) - 19, y: 10, width: 38, height: 34, rx: 5, fill: PAPER, stroke: j === 0 && v === 1 && d.filter(Boolean).length === 1 ? GREEN : INK, 'stroke-width': 2.4 }), txt(X(x), 34, m(v), 20)); });
    } else TEST.forEach((d, i) => {
      const y = 8 + i * 73, ok = near(rule(d), water(d));
      channel(Q, d, 14, y + 12, 19, 10, y + 66, () => 0, false);
      Q.push(txt(150, y + 24, name(d), 16, INK, 'start'), txt(150, y + 54, d.map((v, k) => `${m(G[k])}·${m(v)}`).join(' + ') + ' = ' + m(rule(d)), 16, ok ? GREEN : RED, 'start'), txt(W - 14, y + 54, (ok ? '= ' : '≠ ') + m(water(d)), 18, ok ? GREEN : RED, 'end'));
    });
    svg.replaceChildren(...Q);
    shows.textContent = j === 0 ? t(`The lookouts call ${name(D)}. Squares of water: ${m(water(D))}.`, `Ba trạm hô ${name(D)}. Số ô nước: ${m(water(D))}.`) : j === 1 ? t(`Weights ${name(G)}. On the right is the true number of squares.`, `Trọng số ${name(G)}. Bên phải là số ô đúng.`) : t(`The lookouts call 1, 4, 1. The rule says 18. Squares of water: ${m(18 + MORE[q])}.`, `Ba trạm hô 1; 4; 1. Quy tắc nói 18. Số ô nước: ${m(18 + MORE[q])}.`);
    tabs.forEach((x, i) => { x.setAttribute('aria-pressed', i === j); x.textContent = TABS[i] + (done[i] ? ' ✓' : ''); });
  }
  box.append(el('div', { class: 'row' }, ...tabs), svg, shows, rowA, say); open(0);
});
