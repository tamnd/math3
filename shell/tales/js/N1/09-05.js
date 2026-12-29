Tales.start('through-the-sieve', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 480, H = 270, INK = '#3b3a36', RED = '#c2410c', GREEN = '#3f7d4f', WOOD = '#a9794a';
  const near = x => x < 0.02 ? x ** 3 / 6 - x ** 5 / 120 : x - Math.sin(x);
  // s: the thing, n: the holes are x to the power n wide, q: what is left after the division, crumb: does it fall through
  const cards = [
    { s: '1000 x³', n: 2, q: x => 1000 * x, crumb: true, en: 'Divided by x² it is 1000 x, and that goes to nothing.', vi: 'Chia cho x² thì được 1000 x, và cái ấy về không.' },
    { s: 'x² : 1000', n: 2, q: () => 0.001, crumb: false, en: 'Divided by x² it is a thousandth, at each place. It is tiny, but it stays.', vi: 'Chia cho x² thì ở đâu cũng được một phần nghìn. Bé tí, nhưng nó nằm lại.' },
    { s: 'x − sin x', n: 2, q: x => near(x) / x ** 2, crumb: true, en: 'Beside x² it is about a sixth of x, and that goes to nothing.', vi: 'Đặt cạnh x² thì nó cỡ một phần sáu của x, và cái ấy về không.' },
    { s: 'x − sin x', n: 3, q: x => near(x) / x ** 3, crumb: false, en: 'The same thing, but a finer sieve. A sixth stays.', vi: 'Vẫn thứ ấy, nhưng cái rây mau hơn. Còn lại một phần sáu.' },
    { s: 'x² · √x', n: 2, q: x => Math.sqrt(x), crumb: true, en: 'The root of x is left. It goes to nothing slowly, but it goes.', vi: 'Còn lại căn của x. Nó về không chậm, nhưng nó về.' },
    { s: 'x³ + x² : 1000000', n: 2, q: x => x + 1e-6, crumb: false, en: 'At first it looks like a crumb. But a millionth stays, however near you go.', vi: 'Lúc đầu trông như vụn. Nhưng còn lại một phần triệu, lại gần mấy cũng thế.' }];
  let k = 0, step = 0, said = null;
  const sup = n => ({ 2: '²', 3: '³' })[n], digits = '⁰¹²³⁴⁵⁶⁷⁸⁹';
  const place = j => j < 4 ? (vi ? (10 ** -j).toFixed(j).replace('.', ',') : (10 ** -j).toFixed(j)) : `10⁻${digits[j]}`;
  function show(q) {
    if (q >= 1) return String(Math.round(q * 100) / 100).replace('.', vi ? ',' : '.');
    const d = Math.max(3, Math.min(10, 3 - Math.floor(Math.log10(q)))), s = q.toFixed(d).replace(/0+$/, '');
    return vi ? s.replace('.', ',') : s;
  }
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': vi ? 'Cái rây và thứ nằm trên nó' : 'The sieve and the thing on it' });
  const ask = el('p', {}), say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (s, f) => el('button', { type: 'button', onclick: f }, s);
  function draw() {
    const c = cards[k], q = c.q(10 ** -step), r = Math.max(2, Math.min(62, 30 + 8 * Math.log10(q))), gone = said !== null && c.crumb, s = [];
    s.push(el('rect', { x: 20, y: 142, width: 210, height: 24, rx: 4, fill: WOOD, stroke: INK, 'stroke-width': 1.8 }));
    for (const x of [20, 128]) s.push(el('path', { d: `M${x + 4} 169 H${x + 98}`, stroke: INK, 'stroke-width': 4, 'stroke-dasharray': '8 7' }));
    s.push(el('path', { d: 'M102 188 H148 M102 182 V194 M148 182 V194', stroke: INK, 'stroke-width': 1.8, fill: 'none' }), el('text', { x: 125, y: 212, 'text-anchor': 'middle', 'font-size': 19, fill: INK }, 'x' + sup(c.n)));
    if (gone) for (const [x, y, d] of [[112, 224, 4], [138, 236, 3], [122, 252, 2.4]]) s.push(el('circle', { cx: x, cy: y, r: d, fill: '#e9c98e', stroke: INK, 'stroke-width': 1 }));
    else s.push(el('circle', { cx: 125, cy: (142 - r).toFixed(1), r: r.toFixed(1), fill: '#e9c98e', stroke: said !== null ? RED : INK, 'stroke-width': 2 }));
    s.push(el('text', { x: 262, y: 22, 'font-size': 15, fill: INK }, vi ? 'chỗ x' : 'place x'), el('text', { x: 350, y: 22, 'font-size': 15, fill: INK }, vi ? `chia cho x${sup(c.n)}` : `divided by x${sup(c.n)}`));
    for (let j = 0; j <= step; j++) {
      const y = 46 + 24 * j, now = j === step;
      if (now) s.push(el('rect', { x: 252, y: y - 18, width: 220, height: 24, fill: '#f3dcae' }));
      s.push(el('text', { x: 262, y, 'font-size': 17, fill: INK }, place(j)), el('text', { x: 350, y, 'font-size': 17, fill: now ? RED : INK }, show(c.q(10 ** -j))));
    }
    svg.replaceChildren(...s);
  }
  function walk(d) { step = Math.max(0, Math.min(9, step + d)); draw(); }
  function guess(w) {
    const c = cards[k], ok = w === c.crumb; said = w; step = Math.max(step, 6); draw();
    say.style.color = ok ? GREEN : RED;
    say.textContent = (ok ? (vi ? 'Đúng rồi. ' : 'Right. ') : (vi ? 'Không phải. ' : 'No. ')) + (c.crumb ? (vi ? 'Đây là vụn. ' : 'It is a crumb. ') : (vi ? 'Đây là bánh. ' : 'It is bread. ')) + c[vi ? 'vi' : 'en'];
  }
  function go(m) {
    k = (m + cards.length) % cards.length; step = 0; said = null; say.textContent = '';
    ask.textContent = vi ? `Thứ ${k + 1} trong ${cards.length}: ${cards[k].s}. Lỗ rây rộng x${sup(cards[k].n)}. Nó lọt qua không?` : `Thing ${k + 1} of ${cards.length}: ${cards[k].s}. The holes are x${sup(cards[k].n)} wide. Will it fall through?`;
    draw();
  }
  box.append(ask, svg, el('div', { class: 'row' }, button(vi ? 'Lại gần mười lần' : 'Ten times nearer', () => walk(1)), button(vi ? 'Lùi lại' : 'Back', () => walk(-1))),
    el('div', { class: 'row' }, button(vi ? 'Vụn, nó lọt' : 'Crumb, it falls', () => guess(true)), button(vi ? 'Bánh, nó nằm lại' : 'Bread, it stays', () => guess(false))), say,
    el('div', { class: 'row' }, button(vi ? 'Thứ trước' : 'Thing before', () => go(k - 1)), button(vi ? 'Thứ sau' : 'Next thing', () => go(k + 1))),
    el('p', {}, el('small', {}, vi ? 'Hình được phóng to sao cho lỗ rây lúc nào cũng rộng như nhau. Thứ nằm trên rây thì vẽ co bớt: nhỏ đi mười lần thì hình chỉ nhỏ đi một chút.' : 'The picture is enlarged, so that the holes always look the same. The thing is drawn on a squeezed scale: ten times less looks only a little smaller.')));
  go(0);
});
