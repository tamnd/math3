Tales.start('pond-maker', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, minus = n => String(n).replace('-', '−');
  const R = Math.sqrt(0.2 / Math.PI), CX = 0.7, CY = 0.3, sizes = [10, 20, 40];
  const gates = [
    { m: [3, 1, 1, 2], why: T('The number of the gate is five, and it is right for the egg too.', 'Con số của cánh cổng là năm, và với quả trứng nó vẫn đúng.') },
    { m: [2, 0, 0, 2], why: T('Twice as long and twice as wide. That is four times the water surface, not two times.', 'Dài gấp đôi và rộng gấp đôi. Mặt nước gấp bốn chứ không gấp hai.') },
    { m: [1, 0, 2, 1], why: T('This gate only slides the page. The pond gets long, and it stays as large as it was.', 'Cánh cổng này chỉ xô nghiêng trang sách. Cái ao dài ra mà vẫn rộng như cũ.') },
    { m: [1, 2, 3, 1], why: T('The number is minus five. The page has been turned over, and the size is still five times eighty.', 'Con số là trừ năm. Trang sách đã bị lật, còn diện tích vẫn là năm lần tám mươi.') },
    { m: [2, 1, 2, 1], why: T('Both arrows lie on each other. The pond has become a line, and a line has no room for water.', 'Hai mũi tên chồn lên nhau. Cái ao thành một đường kẻ, mà đường kẻ thì chẳng chứa được nước.') }];
  let r = 0, n = 0, open = false;
  const num = () => gates[r].m[0] * gates[r].m[3] - gates[r].m[2] * gates[r].m[1], size = () => 80 * Math.abs(num());
  const svg = el('svg', { viewBox: '0 0 440 250', role: 'img', 'aria-label': T('A round pond on a page of the book, and the pond that the gate makes of it', 'Cái ao tròn trên trang sách, và cái ao mà cánh cổng làm ra từ nó') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  function cells(k) {
    const out = [];
    for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) {
      const q = [[a, b], [a + 1, b], [a + 1, b + 1], [a, b + 1]].map(p => [p[0] / k, p[1] / k]);
      const near = [[a, CX], [b, CY]].map(([lo, c]) => lo < c * k && c * k < lo + 1 ? 0 : Math.min(Math.abs(lo / k - c), Math.abs((lo + 1) / k - c)));
      if (near[0] ** 2 + near[1] ** 2 < R * R) out.push({ q, whole: q.every(p => (p[0] - CX) ** 2 + (p[1] - CY) ** 2 <= R * R) });
    }
    return out;
  }
  function draw() {
    const [a, b, c, d] = gates[r].m, w = a + c, h = b + d, k = Math.min(218 / w, 214 / h), x0 = 208 + (222 - k * w) / 2, y0 = 125 + k * h / 2;
    const P = p => [16 + p[0] * 140, 195 - p[1] * 140], Q = p => [x0 + (a * p[0] + c * p[1]) * k, y0 - (b * p[0] + d * p[1]) * k];
    const poly = (f, pts, o) => el('polygon', { points: pts.map(p => f(p).map(v => v.toFixed(1)).join(',')).join(' '), ...o });
    const page = [[0, 0], [1, 0], [1, 1], [0, 1]], ring = Array.from({ length: 72 }, (_, i) => [CX + R * Math.cos(i * Math.PI / 36), CY + R * Math.sin(i * Math.PI / 36)]);
    const g = [el('rect', { width: 440, height: 250, fill: '#b9cf97' })], small = cells(sizes[n]);
    for (const f of [P, Q]) {
      if (f === Q && !open) { g.push(el('text', { x: 318, y: 142, 'font-size': 48, 'text-anchor': 'middle', fill: '#5d7a3f' }, '?')); break; }
      g.push(poly(f, page, { fill: '#eef4e0', stroke: '#1f2430' }));
      if (open) small.forEach(s => g.push(poly(f, s.q, { fill: s.whole ? '#8fc1dc' : '#dcebf2', stroke: '#fff', 'stroke-width': n === 2 ? 0.4 : 0.8 })));
      g.push(poly(f, ring, { fill: open ? 'none' : '#8fc1dc', stroke: '#2f6d92', 'stroke-width': 2.4 }));
      const o = f([0, 0]);
      g.push(Tales.arrow(...o, ...f([1, 0]), '#1d4ed8', 5), Tales.arrow(...o, ...f([0, 1]), '#c2410c', 3));
    }
    g.push(el('rect', { x: 164, y: 14, width: 40, height: 26, rx: 4, fill: '#c9a13b', stroke: '#1f2430' }), el('text', { x: 184, y: 33, 'font-size': 17, 'text-anchor': 'middle', fill: '#1f2430' }, minus(num())));
    svg.replaceChildren(...g);
    guess.forEach(b => { b.disabled = open; }); finer.disabled = !open || n === 2; coarser.disabled = !open || n === 0;
  }
  function count() {
    const small = cells(sizes[n]), one = 400 / sizes[n] ** 2, low = small.filter(s => s.whole).length, f = v => String(v);
    return T(`${low} squares lie wholly in the water, ${small.length - low} are cut. So the ring has between ${f(low * one)} and ${f(small.length * one)} square paces, and the pond on the hill has between ${f(low * one * Math.abs(num()))} and ${f(small.length * one * Math.abs(num()))}.`,
      `Có ${low} ô nằm trọn trong nước, ${small.length - low} ô bị bờ cắt. Vậy cái vòng rộng từ ${f(low * one)} đến ${f(small.length * one)} bước vuông, còn cái ao trên đồi rộng từ ${f(low * one * Math.abs(num()))} đến ${f(small.length * one * Math.abs(num()))}.`);
  }
  function answer(v) {
    open = true; draw();
    say.textContent = `${v === size() ? T('Right.', 'Đúng.') : T(`No, it is ${size()}.`, `Chưa đúng, là ${size()}.`)} ${gates[r].why} ${count()}`;
  }
  function start() {
    open = false; n = 0; draw();
    const [a, b, c, d] = gates[r].m;
    say.textContent = T(`Gate ${r + 1} of ${gates.length}. It sends the blue side to (${a}, ${b}) and the red side to (${c}, ${d}). The ring has 80 square paces. How many has the pond?`, `Cổng ${r + 1} trên ${gates.length}. Nó đưa cạnh xanh tới (${a}, ${b}) và cạnh đỏ tới (${c}, ${d}). Cái vòng rộng 80 bước vuông. Cái ao rộng bao nhiêu?`);
  }
  const guess = [0, 80, 160, 320, 400].map(v => el('button', { type: 'button', onclick: () => answer(v) }, String(v)));
  const step = d => () => { n += d; draw(); say.textContent = count(); };
  const finer = el('button', { type: 'button', onclick: step(1) }, T('Smaller squares', 'Ô nhỏ hơn')), coarser = el('button', { type: 'button', onclick: step(-1) }, T('Larger squares', 'Ô to hơn'));
  box.append(svg, say, el('div', { class: 'row' }, ...guess), el('div', { class: 'row' }, finer, coarser, el('button', { type: 'button', onclick: () => { r = (r + 1) % gates.length; start(); } }, T('Next gate', 'Cổng khác'))));
  start();
});
