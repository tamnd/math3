Tales.start('two-pieces', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, N = 8, K = 16.5;
  const W = [20, 10, 4, 2, 1], P = ['++++++++', '++++----', '++----++', '++--++--', '+--++--+'].map(s => [...s].map(c => c === '+' ? 1 : -1));
  const table = f => Array.from({ length: N * N }, (_, k) => f(Math.floor(k / N), k % N));
  const piece = i => table((r, c) => W[i] * P[i][r] * P[i][c]), sum = (a, b, s = 1) => a.map((x, k) => x + s * b[k]);
  const card = W.map((_, i) => piece(i)).reduce((a, b) => sum(a, b));
  let chosen = [2, 0], t = 0;
  const svg = el('svg', { viewBox: '0 0 460 178', role: 'img', 'aria-label': T('Three squares of dots: the card, what arrives, and the mistakes', 'Ba ô vuông gồm các chấm: tấm thẻ, thứ đến nơi, và chỗ sai') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span'), how = el('span');
  const grey = v => { const q = Math.max(0, Math.min(1, v / 40)); return `rgb(${[[38, 252], [37, 249], [44, 240]].map(([a, b]) => Math.round(a + (b - a) * q)).join(' ')})`; };
  // keep is the heavier chosen piece, thin the lighter one, and stir the heaviest piece that was left out.
  const parts = () => { const [keep, thin] = [...chosen].sort((a, b) => a - b); return { keep, thin, stir: [0, 1, 2, 3, 4].find(i => !chosen.includes(i)) }; };
  function arrives(angle) {
    const { keep, thin, stir } = parts(), c = Math.cos(angle * Math.PI / 180), s = Math.sin(angle * Math.PI / 180), u = P[thin].map((x, i) => c * x + s * P[stir][i]);
    const w = W[thin] * c * c + W[stir] * s * s;
    return sum(piece(keep), table((r, q) => w * u[r] * u[q]));
  }
  const wrong = m => sum(card, m, -1), score = m => wrong(m).reduce((a, x) => a + x * x, 0) / (N * N);
  const range = el('input', { type: 'range', name: 'stir', min: 0, max: 90, step: 5, value: 0, 'aria-label': T('How much is stirred in', 'Khuấy vào bao nhiêu'), oninput: e => { t = +e.target.value; draw(); } });
  const button = (s, f, o = {}) => el('button', { type: 'button', onclick: f, ...o }, s);
  const picks = W.map((w, i) => button(String(w), () => pick(i), { 'aria-label': T(`Piece with the weight ${w}`, `Mảnh nặng ${w}`) }));
  function square(x, m, lift) {
    return [...m.map((v, k) => el('rect', { x: x + K * (k % N), y: 10 + K * Math.floor(k / N), width: K + .3, height: K + .3, fill: grey(lift + v) })), el('rect', { x, y: 10, width: K * N, height: K * N, fill: 'none', stroke: '#3b3a36' })];
  }
  const label = (x, s) => el('text', { x, y: 166, 'text-anchor': 'middle', 'font-size': 15, fill: '#3b3a36' }, s);
  function draw() {
    const m = arrives(t), { thin, stir } = parts(), d = score(m), least = score(arrives(0));
    svg.replaceChildren(el('rect', { width: 460, height: 178, fill: '#fffdf7' }), ...square(14, card, 0), ...square(163, m, 0), ...square(312, wrong(m), 20),
      label(80, T('the card', 'tấm thẻ')), label(229, T('what arrives', 'thứ đến nơi')), label(378, T('mistakes', 'chỗ sai')));
    range.value = t;
    picks.forEach((b, i) => { b.setAttribute('aria-pressed', chosen.includes(i)); });
    how.textContent = T(`Stir the ${W[stir]} into the ${W[thin]}:`, `Khuấy mảnh ${W[stir]} vào mảnh ${W[thin]}:`);
    out.textContent = T(`Wrong by ${num(d, 1)}. Before stirring: ${num(least, 1)}.`, `Sai ${num(d, 1)}. Trước khi khuấy: ${num(least, 1)}.`);
    const best = chosen.includes(0) && chosen.includes(1);
    if (best && !t) say.textContent = T('21. These are the two heaviest. Now stir, and try to get below it.', '21. Đây là hai mảnh nặng nhất. Giờ hãy khuấy, thử xuống dưới số ấy xem.');
    else if (best) say.textContent = t === 90 ? T('Now the 10 is gone and the 4 is in its place. That is no mixture any more, only a worse choice.', 'Giờ mảnh 10 đã mất hẳn, mảnh 4 thế chỗ. Không còn là trộn nữa, chỉ là chọn dở hơn.') : T('Worse than 21. The 10 got thinner, and the little bit of the 4 does not make up for it.', 'Dở hơn 21 rồi. Mảnh 10 loãng ra, mà chút xíu mảnh 4 không bù lại được.');
    else if (!t) say.textContent = T('One can do better than this. Stir, or choose another piece.', 'Còn làm tốt hơn được. Hãy khuấy, hoặc chọn mảnh khác.');
    else if (W[stir] < W[thin]) say.textContent = T('Here stirring hurts, because the piece that you stir in is lighter than the one that gets thinner.', 'Ở đây khuấy chỉ có hại, vì mảnh khuấy vào nhẹ hơn mảnh bị pha loãng.');
    else if (t < 90) say.textContent = T(`It helps, because the ${W[stir]} is heavier than the ${W[thin]}. Go on. Where is it best?`, `Có lợi, vì mảnh ${W[stir]} nặng hơn mảnh ${W[thin]}. Khuấy nữa đi. Chỗ nào là tốt nhất?`);
    else say.textContent = T(`Best at the very end, where nothing of the ${W[thin]} is left. So it was not the mixing that helped. It was the heavier piece.`, `Tốt nhất là ở tận cùng, khi mảnh ${W[thin]} không còn chút nào. Vậy cái có lợi không phải là trộn, mà là mảnh nặng hơn.`);
  }
  function pick(i) {
    if (chosen.includes(i)) { say.textContent = T('This one is chosen already. Press another one, and it takes the place of the one that you chose first.', 'Mảnh này chọn rồi. Hãy bấm mảnh khác, nó sẽ thế chỗ mảnh bạn chọn trước.'); return; }
    chosen = [chosen[1], i]; t = 0; draw();
  }
  box.append(svg, el('div', { class: 'row' }, ...picks), el('div', { class: 'row' }, how), el('div', { class: 'row' }, range), el('div', { class: 'row' }, out), say);
  draw();
});
