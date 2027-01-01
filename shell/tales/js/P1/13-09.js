// The play of the workshop of P1 Chapter 13: twenty fences around the share of the empty bowls. The first fences are those of the picture.
Tales.start('twenty-fences', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', TRUE = 11 / 15, SIZES = [100, 400, 1600];
  let state = 700, guess = -1, size = 0, rows = [];
  const fair = () => { state = 16807 * state % 2147483647; return state / 2147483647; };
  const drunk = () => { let here = fair() < 0.4, any = here; for (let k = 0; k < 2; k++) { here = fair() < (here ? 1 / 2 : 1 / 3); any = any || here; } return any; };
  const fence = n => { let c = 0; for (let k = 0; k < n; k++) if (drunk()) c++; const q = c / n; return [q, 1.96 * Math.sqrt(q * (1 - q) / (n - 1))]; };
  const miss = ([q, e]) => Math.abs(q - TRUE) > e;
  const seen = SIZES.map(() => [0, 0]);
  const svg = el('svg', { viewBox: '0 0 640 400', role: 'img', 'aria-label': vi ? 'Hai mươi hàng rào xếp từ trên xuống và đường thẳng đứng ở 11/15.' : 'Twenty fences below each other and an upright line at 11/15.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const x = q => 50 + (q - 0.5) * 1230;
  function build() {
    rows = Array.from({ length: 20 }, () => fence(SIZES[size]));
    seen[size][0] += 20; seen[size][1] += rows.filter(miss).length;
  }
  function draw() {
    const kids = [];
    for (const q of [0.5, 0.6, 0.7, 0.8, 0.9]) kids.push(el('line', { x1: x(q), x2: x(q), y1: 8, y2: 352, stroke: '#ddd' }), el('text', { x: x(q), y: 374, 'text-anchor': 'middle', 'font-size': 17, fill: '#777' }, num(q, 1)));
    rows.forEach((r, k) => {
      const y = 18 + 17 * k, out = guess >= 0 && miss(r), c = out ? ORANGE : BLUE, a = x(r[0] - r[1]), b = x(r[0] + r[1]);
      kids.push(el('line', { x1: a, x2: b, y1: y, y2: y, stroke: c, 'stroke-width': out ? 5 : 2.6 }), ...[a, b].map(p => el('line', { x1: p, x2: p, y1: y - 5, y2: y + 5, stroke: c, 'stroke-width': 2.2 })));
    });
    kids.push(el('line', { x1: x(TRUE), x2: x(TRUE), y1: 4, y2: 356, stroke: INK, 'stroke-width': 2 }), el('text', { x: x(TRUE), y: 394, 'text-anchor': 'middle', 'font-size': 18, 'font-weight': 700, fill: INK }, '11/15'));
    svg.replaceChildren(...kids);
  }
  const GUESS = vi ? ['Ít hơn', 'Cũng chừng ấy', 'Nhiều hơn'] : ['Fewer', 'About as many', 'More'];
  function tell() {
    if (guess < 0) {
      say.textContent = vi ? 'Mỗi hàng rào ở đây được dựng từ 100 lượt. Nếu mỗi hàng rào có 400 lượt, thì về lâu dài, số hàng rào trượt khỏi 11/15 sẽ ít hơn, cũng chừng ấy, hay nhiều hơn?' : 'Each fence here comes from 100 rounds. If each gets 400 rounds, will fewer fences miss 11/15 in the long run, about as many, or more?';
      return;
    }
    const n = SIZES[size], wide = rows.reduce((s, r) => s + r[1], 0) / 20, lost = rows.filter(miss).length;
    const all = SIZES.map((m, k) => [m, ...seen[k]]).filter(r => r[1]);
    say.textContent = vi
      ? `Bạn đoán: ${GUESS[guess].toLowerCase()}. Lần này mỗi hàng rào có ${n} lượt, xê dịch chừng ${num(wide, 3)}, và ${lost} trong 20 hàng rào trượt. Tính đến giờ: ${all.map(([m, a, b]) => `với ${m} lượt, trượt ${b} trên ${a}`).join('; ')}. Hãy dựng thêm nhiều lần với cả ba cỡ rồi so sánh.`
      : `Your guess: ${GUESS[guess].toLowerCase()}. Each fence now has ${n} rounds and a give or take of about ${num(wide, 3)}, and ${lost} of 20 miss. So far: ${all.map(([m, a, b]) => `with ${m} rounds ${b} of ${a} missed`).join('; ')}. Build many more of all three sizes and compare.`;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const guesses = GUESS.map((g, k) => button(g, (vi ? 'Tôi đoán: ' : 'My guess: ') + g, () => { guess = k; show(); }));
  const builders = SIZES.map((n, k) => button(vi ? `20 hàng rào, ${n} lượt` : `20 fences, ${n} rounds`, vi ? `Dựng 20 hàng rào mới, mỗi hàng rào ${n} lượt` : `Build 20 new fences from ${n} rounds each`, () => { size = k; build(); show(); }));
  const first = el('div', { class: 'row' }, ...guesses), second = el('div', { class: 'row' }, ...builders);
  function show() { first.hidden = guess >= 0; first.style.display = guess >= 0 ? 'none' : ''; second.style.display = guess >= 0 ? '' : 'none'; draw(); tell(); }
  box.append(svg, say, first, second);
  build(); show();
});
