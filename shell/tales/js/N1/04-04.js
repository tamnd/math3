Tales.start('boot-tariffs', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', W = 420, H = 262, INK = '#3b3a36', RED = '#c2410c', GOLD = '#a87f1c', GREEN = '#4d7c5a', BLUE = '#1d4ed8', SHOW = 13;
  const cards = [                                                             // first price, paid for signing, and the part that is taken in half hour n
    { name: vi ? 'Xanh' : 'Green', c: GREEN, first: 1.5, sign: 0, part: () => .5, from: () => 2 },
    { name: vi ? 'Đỏ' : 'Red', c: RED, first: 1, sign: 0, part: n => (n - 1) / n, from: () => Infinity },
    { name: vi ? 'Vàng' : 'Yellow', c: GOLD, first: 1, sign: 1, part: n => 1 / n, from: () => 2 },
    { name: vi ? 'Lam' : 'Blue', c: BLUE, first: .5, sign: 0, part: n => n / (2 * n - 2), from: r => Math.floor(2 * r / (2 * r - 1) + 1e-9) + 1 }];
  const fences = [.6, .9, .99], big = x => x.toLocaleString(vi ? 'vi-VN' : 'en-US');
  let card = cards[0], r = .9, n = 1, price = 1.5, total = 1.5;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Mỗi chấm là phần lấy của giá trước, đường đứt là hàng rào' : 'Each dot is the part of the last price that is taken, and the dashed line is the fence' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  const t = (x, y, s, size = 15, a = 'middle', fill = INK) => el('text', { x, y, 'font-size': size, 'text-anchor': a, fill }, s);
  const rule = (y, c, w, dash = 'none') => el('line', { x1: 40, x2: W - 8, y1: y, y2: y, stroke: c, 'stroke-width': w, 'stroke-dasharray': dash });
  const ceiling = () => n + 1 >= card.from(r) ? total + price * r / (1 - r) : null;                    // from the next half hour on every part lies below the fence
  function draw() {
    const Y = v => 26 + (1 - v) * 120, from = Math.max(2, n - SHOW + 1), X = k => 60 + (k - from) * 27, c = [];
    c.push(rule(Y(1), INK, 2), rule(Y(0), INK, 2), rule(Y(r), INK, 2, '7 5'), t(34, Y(1) + (r > .95 ? -3 : 5), '1', 15, 'end'), t(34, Y(0) + 5, '0', 15, 'end'));
    c.push(t(34, Y(r) + (r > .8 ? 15 : 5), num(r, 2), 15, 'end'));
    for (let k = from; k <= Math.max(n, 2) && k < from + SHOW; k++) {
      if (k <= n) c.push(el('circle', { cx: X(k), cy: Y(card.part(k)), r: 6.5, fill: card.c, stroke: card.part(k) > r ? INK : 'none', 'stroke-width': 2 }));
    }
    if (n > 1) c.push(t(X(from), 166, big(from), 14), n > from ? t(X(n), 166, big(n), 14) : '');
    const top = ceiling();
    c.push(t(12, 194, (vi ? `Nửa giờ thứ ${big(n)}: ` : `Half hour ${big(n)}: `) + (price < 5e-7 ? (vi ? 'gần như 0' : 'next to nothing') : num(price, price < .01 ? 6 : 3)), 16, 'start'));
    c.push(t(12, 220, (vi ? 'Tất cả: ' : 'In all: ') + num(total, 4), 17, 'start', card.c), t(12, 246, (vi ? 'Trần: ' : 'Ceiling: ') + (top === null ? '?' : num(top, 4)), 17, 'start'));
    svg.replaceChildren(...c.filter(Boolean));
  }
  function word(was) {
    const start = card.from(r), over = Math.floor(1 / (1 - r) + 1e-9) + 1;
    if (card === cards[1]) {
      if (n >= over) say.textContent = vi ? `Từ nửa giờ thứ ${big(over)}, thẻ đỏ đã nhảy qua hàng rào này.` : `In half hour ${big(over)} the red card has jumped over this fence.`;
      else say.textContent = vi ? 'Chấm nào cũng còn dưới rào. Nhưng có mãi thế không?' : 'All dots are below the fence. But will that last?';
    } else if (n + 1 < start) say.textContent = vi ? 'Còn chấm nằm trên rào. Cứ cho thêm vài nửa giờ.' : 'Some dots are still over the fence. Let some more half hours pass.';
    else say.textContent = vi ? 'Từ đây các chấm đều dưới rào. Vậy có trần, và nó còn hạ dần xuống.' : 'From here on all dots stay below the fence. So there is a ceiling, and it still comes down.';
    if (was === 0) say.textContent = vi ? 'Hãy cho nửa giờ trôi qua, và nhìn các chấm.' : 'Let the half hours pass, and look at the dots.';
  }
  function go(k) { for (let i = 0; i < k; i++) { n++; price *= card.part(n); total += price; } draw(); word(); }
  const top = cards.map((c, i) => button(c.name, () => pick(i)));
  const mid = fences.map(f => button((vi ? 'Rào ' : 'Fence ') + num(f, 2), () => { fence(f); word(); }));
  function fence(f) { r = f; mid.forEach((b, i) => b.setAttribute('aria-pressed', fences[i] === f)); draw(); }
  function pick(i) { card = cards[i]; n = 1; price = card.first; total = card.first + card.sign; top.forEach((b, j) => b.setAttribute('aria-pressed', j === i)); fence(r); word(0); }
  function none() {
    if (card === cards[1]) say.textContent = vi ? 'Đúng. Rào nào nó cũng nhảy qua, nên câu hỏi ngồi im. Còn các giá là hàng số hôm thứ Ba: 1, 1/2, 1/3.' : 'Right. It jumps over each fence, so the question keeps quiet. But the prices are the row of Tuesday: 1, 1/2, 1/3.';
    else say.textContent = vi ? 'Có đấy. Hãy tìm một hàng rào mà sau đó không chấm nào vượt qua.' : 'There is one. Look for a fence that no dot gets over after some time.';
  }
  box.append(svg, say, el('div', { class: 'row' }, ...top), el('div', { class: 'row' }, ...mid),
    el('div', { class: 'row' }, ...[1, 10, 1000].map(k => button('+' + big(k), () => go(k))), button(vi ? 'Không có trần' : 'No ceiling', none)));
  pick(0);
});
