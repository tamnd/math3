// The play: a lantern with less and less oil, from house to house until one is past stone 1000.
Tales.start('last-light', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a', LIGHT = '#f6e7b0', LAMP = '#f6c945';
  const TOP = 4200, PARTS = [1, 2, 4, 10];
  const OIL = vi ? ['cả quãng', 'một nửa', 'một phần tư', 'một phần mười'] : ['the whole', 'a half', 'a quarter', 'a tenth'];
  const prime = Array(TOP).fill(true); prime[0] = prime[1] = false;
  for (let d = 2; d * d < TOP; d++) if (prime[d]) for (let m = d * d; m < TOP; m += d) prime[m] = false;
  const show = v => vi && v < 10000 ? String(v) : v.toLocaleString('en-US');
  let n = 113, start = 113, oil = 3, fills = 0;
  const reach = () => n + Math.floor(n / PARTS[oil]);
  const after = v => { let q = v + 1; while (!prime[q]) q++; return q; };
  const lit = () => { const out = []; for (let q = n + 1; q <= reach(); q++) if (prime[q]) out.push(q); return out; };
  const svg = el('svg', { viewBox: '0 0 640 230', role: 'img', 'aria-label': vi ? 'Con đường từ mốc đang đứng. Phần có ánh sáng tô vàng, các nhà là những ngôi nhà nhỏ.' : 'The road from the stone where you stand. The part with light is yellow, and the houses are small houses.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, fill = INK, at = 'middle') => el('text', { x, y, 'text-anchor': at, 'font-size': 17, 'font-weight': 700, fill }, s);
  function draw() {
    const houses = lit(), next = after(n), end = Math.max(reach(), next), X = q => 50 + 530 * (q - n) / Math.max(end - n, 1), Y = 150;
    const w = Math.max(5, Math.min(26, 530 / Math.max(end - n, 1) * 1.6)), kids = [];
    const house = (q, wall, lamp) => {
      const x = X(q), h = w * .9;
      kids.push(el('polygon', { points: `${x - w * .65},${Y - h} ${x},${Y - h - w * .6} ${x + w * .65},${Y - h}`, fill: INK }), el('rect', { x: x - w / 2, y: Y - h, width: w, height: h, fill: wall }));
      if (w > 9) kids.push(el('rect', { x: x - w * .2, y: Y - h * .72, width: w * .4, height: w * .4, fill: lamp }));
    };
    kids.push(el('rect', { x: 50, y: 40, width: Math.max(X(reach()) - 50, 1), height: 110, fill: LIGHT }), el('line', { x1: 20, x2: 620, y1: Y, y2: Y, stroke: INK, 'stroke-width': 3 }));
    if (end - n <= 60) for (let q = n; q <= end; q++) kids.push(el('line', { x1: X(q), x2: X(q), y1: Y, y2: Y + 7, stroke: INK, 'stroke-width': 1.5 }));
    kids.push(el('line', { x1: X(reach()), x2: X(reach()), y1: 40, y2: Y, stroke: ORANGE, 'stroke-width': 3, 'stroke-dasharray': '7 5' }));
    houses.forEach(q => house(q, BLUE, LAMP));
    if (!houses.length) house(next, GREY, INK);
    kids.push(el('circle', { cx: 50, cy: Y - 14, r: 9, fill: LAMP, stroke: INK, 'stroke-width': 2.5 }));
    kids.push(text(50, Y + 32, show(n)), text(X(reach()), 30, (vi ? 'đèn tắt sau mốc ' : 'light up to stone ') + show(reach()), INK, X(reach()) > 320 ? 'end' : 'start'));
    const far = houses.length ? houses[houses.length - 1] : next;
    if (X(far) > 110) kids.push(text(X(far), Y + 32, show(far), houses.length ? BLUE : INK));
    if (houses.length > 1 && X(houses[0]) > 110 && X(far) - X(houses[0]) > 60) kids.push(text(X(houses[0]), Y + 32, show(houses[0]), BLUE));
    kids.push(text(320, 215, vi ? `số lần rót dầu: ${fills}` : `fillings: ${fills}`));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const houses = lit(), next = after(n), steps = reach() - n, at = prime[n] ? (vi ? 'nhà' : 'house') : (vi ? 'mốc' : 'stone');
    let s = vi ? `Đang ở ${at} ${show(n)}, dầu đủ cho ${show(steps)} bước. ` : `You are at ${at} ${show(n)} with oil for ${show(steps)} ${steps === 1 ? 'step' : 'steps'}. `;
    if (n > 1000) s += vi ? `Đã qua mốc 1000 sau ${fills} lần rót. Lần rót ít nhất mà bạn làm được là bao nhiêu?` : `You are past stone 1,000 after ${fills} fillings. Can it be done with fewer?`;
    else if (!houses.length) s += vi ? `Đèn tắt sau mốc ${show(reach())}, mà nhà kế tiếp ở mãi mốc ${show(next)}.` : `The light goes out at stone ${show(reach())}, and the next house is at ${show(next)}.`;
    else if (houses.length === 1) s += vi ? `Trong vùng sáng có đúng một nhà: ${show(next)}.` : `There is just one house in the light: ${show(next)}.`;
    else s += vi ? `Trong vùng sáng có ${houses.length} nhà, từ ${show(next)} đến ${show(houses[houses.length - 1])}.` : `There are ${houses.length} houses in the light, from ${show(next)} to ${show(houses[houses.length - 1])}.`;
    say.textContent = s;
  }
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const out = el('span', {}, show(n));
  const slide = el('input', { type: 'range', name: 'stone', min: 2, max: 1000, step: 1, value: n, 'aria-label': vi ? 'Mốc xuất phát' : 'The stone where you start', oninput: e => { n = start = +e.target.value; fills = 0; all(); } });
  const near = button(vi ? 'Đến nhà gần nhất' : 'To the nearest house', vi ? 'Rót dầu rồi đi đến nhà gần nhất' : 'Fill the lantern and go to the nearest house', () => go(lit()[0]));
  const last = button(vi ? 'Đến nhà xa nhất' : 'To the farthest house', vi ? 'Rót dầu rồi đi đến nhà xa nhất còn sáng' : 'Fill the lantern and go to the farthest house in the light', () => go(lit().pop()));
  const go = q => { if (!q || n > 1000) return; n = q; fills++; all(); };
  const cans = OIL.map((name, i) => button(name, (vi ? 'Dầu đủ cho: ' : 'Oil for: ') + name, () => { oil = i; n = start; fills = 0; all(); }));
  const again = button(vi ? 'Làm lại' : 'Start again', vi ? 'Trở về mốc xuất phát' : 'Go back to the stone where you started', () => { n = start; fills = 0; all(); });
  function all() {
    cans.forEach((c, i) => c.setAttribute('aria-pressed', i === oil));
    cans.forEach((c, i) => { c.style.fontWeight = i === oil ? 700 : 400; });
    near.disabled = last.disabled = !lit().length || n > 1000;
    slide.value = start; out.textContent = show(start);
    draw(); tell();
  }
  box.append(svg, say,
    el('div', { class: 'row' }, near, last),
    el('p', {}, vi ? 'Lượng dầu, so với quãng đã đi:' : 'Oil for this part of the way so far:'),
    el('div', { class: 'row' }, ...cans),
    el('div', { class: 'row' }, el('label', {}, (vi ? 'Mốc xuất phát ' : 'Start at stone '), slide, ' ', out), again));
  all();
});
