Tales.start('open-bands', (box, lang) => {
  const { el } = Tales, vi = lang === 'vi', W = 420, H = 372, WANT = [0, 7, 5];
  const BLUE = '#2c5688', RED = '#b8352a', ROD = '#b5c46a', EDGE = '#5f6d22', INK = '#2b2b2b';
  const parts = [{ x: 6, w: 112, c: '#d3e3f5', e: BLUE }, { x: 124, w: 146, c: '#f8d6cf', e: '#8f2d22' }, { x: 276, w: 138, c: '#f7ecd2', e: '#8a6238' }];
  let first, now, past, took;
  const sum = ([a, b, c]) => 100 * a + 10 * b + c;
  const count = (n, i) => vi ? `${n} ${['bó to', 'bó đỏ', 'que lẻ'][i]}` : `${n} ${[['big bundle', 'big bundles'], ['red bundle', 'red bundles'], ['loose rod', 'loose rods']][i][n === 1 ? 0 : 1]}`;
  const words = v => `${v.map(count).join(', ')}. ${100 * v[0]} + ${10 * v[1]} + ${v[2]} = ${sum(v)}.`;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const button = (name, f) => el('button', { type: 'button', onclick: f }, name);
  const back = button(vi ? 'Lùi một bước' : 'One move back', () => { const p = past.pop(); now = p.now; took = p.took; show(vi ? 'Lùi lại một bước.' : 'One move back.'); });
  const starts = [[0, 9, 2], [1, 0, 5], [1, 3, 2]].map(v => ({ v, b: button(String(sum(v)), () => begin(v)) }));
  function begin(v) {
    first = v; now = [...v]; past = []; took = false;
    starts.forEach(s => s.b.setAttribute('aria-pressed', String(s.v === v)));
    show(vi ? `Bà Greta cần ${sum(WANT)} que: bảy bó đỏ và năm que lẻ. Đoán trước nhé: phải tháo dây nào?` : `Greta wants ${sum(WANT)} rods: seven red bundles and five loose ones. Guess first: what has to open?`);
  }
  function move(next, words, take = took) { past.push({ now, took }); now = next; took = take; show(words); }
  function open(i) {
    if (!now[i]) { show(i ? (vi ? 'Không có dây đỏ nào ở đây.' : 'There is no red band here.') : (vi ? 'Không có dây xanh nào ở đây.' : 'There is no blue band here.')); return; }
    const next = [...now]; next[i] -= 1; next[i + 1] += 10;
    move(next, i ? (vi ? 'Tách! Mười que lẻ lăn ra.' : 'Pling! Ten loose rods roll out.') : (vi ? 'Bung! Mười bó đỏ lăn ra.' : 'Plong! Ten red bundles roll out.'));
  }
  function tie(i) {
    if (now[i] < 10) { show(vi ? `Muốn buộc thì phải có mười. Ở đây có ${count(now[i], i)}.` : `One needs ten to tie them. Here there are ${count(now[i], i)}.`); return; }
    const next = [...now]; next[i] -= 10; next[i - 1] += 1;
    move(next, i === 2 ? (vi ? 'Mười que lẻ được buộc dây đỏ.' : 'Ten loose rods have a red band.') : (vi ? 'Mười bó đỏ được buộc dây xanh.' : 'Ten red bundles have a blue band.'));
  }
  function take() {
    const short = [1, 2].filter(i => now[i] < WANT[i]);
    if (took) { show(vi ? 'Bà Greta có đủ que rồi.' : 'Greta has her rods already.'); return; }
    if (short.length) { show(vi ? `Chưa lấy được. Bà cần ${short.map(i => count(WANT[i], i)).join(' và ')}, ở đây có ${short.map(i => count(now[i], i)).join(' và ')}.` : `Not yet. She wants ${short.map(i => count(WANT[i], i)).join(' and ')}, and here there are ${short.map(i => count(now[i], i)).join(' and ')}.`); return; }
    move(now.map((n, i) => n - WANT[i]), vi ? `Bà Greta lấy ${sum(WANT)} que. Bây giờ số ở trên mới thay đổi.` : `Greta takes ${sum(WANT)} rods. Only now does the number above change.`, true);
  }
  function show(text) {
    say.textContent = `${text} ${words(now)}`; back.disabled = !past.length;
    svg.setAttribute('aria-label', `${sum(now)}: ${now.map(count).join(', ')}`); draw();
  }
  const stick = (x, y, w, h) => el('rect', { x, y, width: w, height: h, rx: w / 2, fill: ROD, stroke: EDGE, 'stroke-width': w > 5 ? 1.4 : .8 });
  function thing(f, ...kids) { const g = el('g', { onclick: f }, ...kids); g.style.cursor = 'pointer'; return g; }
  function draw() {
    const kids = [el('rect', { width: W, height: H, rx: 8, fill: '#c69a68' }), el('text', { x: W / 2, y: 46, 'font-size': 42, 'font-weight': 700, 'text-anchor': 'middle', fill: INK }, String(sum(now)))];
    parts.forEach(p => kids.push(el('rect', { x: p.x, y: 62, width: p.w, height: 304, rx: 8, fill: p.c, stroke: p.e, 'stroke-width': 3 })));
    for (let i = 0; i < now[0]; i++) {
      const y = 74 + 92 * i, bars = [];
      for (let j = 0; j < 10; j++) bars.push(stick(14 + 9.7 * j, y, 8.6, 78));
      kids.push(thing(() => open(0), ...bars, el('rect', { x: 11, y: y + 18, width: 102, height: 8, fill: RED }), el('rect', { x: 9, y: y + 34, width: 106, height: 18, rx: 5, fill: '#3a72b8', stroke: BLUE, 'stroke-width': 2 })));
    }
    for (let i = 0; i < now[1]; i++) {
      const x = 130 + 34.5 * (i % 4), y = 70 + 73 * Math.floor(i / 4), bars = [];
      for (let j = 0; j < 4; j++) bars.push(stick(x + 1 + 7 * j, y, 7, 62));
      kids.push(thing(() => open(1), el('rect', { x: x - 1, y, width: 32, height: 66, fill: '#f8d6cf' }), ...bars, el('rect', { x: x - 1, y: y + 24, width: 32, height: 13, rx: 4, fill: RED, stroke: '#7c1f17', 'stroke-width': 1.6 })));
    }
    const rows = Math.ceil(now[2] / 10), step = Math.min(70, 292 / Math.max(rows, 1)), loose = [];
    for (let i = 0; i < now[2]; i++) loose.push(stick(283 + 12.8 * (i % 10), 69 + step * Math.floor(i / 10), step > 30 ? 8 : 6, step - Math.min(8, step * .22)));
    if (loose.length) kids.push(thing(() => tie(2), ...loose));
    svg.replaceChildren(...kids);
  }
  const row = (...b) => el('div', { class: 'row' }, ...b);
  box.append(svg, say, row(button(vi ? 'Tháo một dây xanh' : 'Open a blue band', () => open(0)), button(vi ? 'Tháo một dây đỏ' : 'Open a red band', () => open(1))),
    row(button(vi ? 'Buộc mười que lẻ' : 'Tie ten loose rods', () => tie(2)), button(vi ? 'Buộc mười bó đỏ' : 'Tie ten red bundles', () => tie(1))),
    row(button(vi ? `Đưa bà Greta ${sum(WANT)} que` : `Give Greta ${sum(WANT)} rods`, take), back, button(vi ? 'Làm lại từ đầu' : 'Start again', () => begin(first))),
    row(el('span', {}, vi ? 'Bắt đầu với:' : 'Start with:'), ...starts.map(s => s.b)));
  begin(starts[0].v);
});
