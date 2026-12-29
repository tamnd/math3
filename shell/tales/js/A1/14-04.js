Tales.start('cat-wheels', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e;
  const wed = [...'0010001000001101100000111110000010101000001111100100011100010011111001011111110101111111100110110000'].map(Number);
  const LEFT = [40, 50, 60, 70], RIGHT = [49, 59, 69, 79], EYE = 35, evenings = [[-1, -1], [1, 1], [1, -1], [-1, 1]];
  const names = T(['Monday', 'Tuesday', 'Wednesday', 'Thursday'], ['Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm']);
  let tail = 0, wink = 0, third = 0;
  const S = 360, H = 480, u = 27, X = 45, Y = 14, svg = el('svg', { viewBox: `0 0 ${S} ${H}`, role: 'img', 'aria-label': T('A cat on squared paper, in black, white and grey, and three wheels below it', 'Con mèo trên giấy kẻ ô, đen, trắng và xám, bên dưới là ba bánh xe') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  // 1 on a slider is the place of an evening: a shadow of √2 for the tail and of 1/2 for the wink
  const slider = (label, f, get) => { const i = el('input', { type: 'range', min: -2, max: 2, step: 0.1, value: 0, 'aria-label': label, oninput: () => { f(+i.value); draw(); } }); return { row: el('label', { style: 'display:block' }, `${label} `, i), put: () => { i.value = get(); } }; };
  const sliders = [slider(T('Tail wheel', 'Bánh xe đuôi'), v => { tail = v; }, () => tail), slider(T('Wink wheel', 'Bánh xe nháy mắt'), v => { wink = v; }, () => wink), slider(T('Third wheel', 'Bánh xe thứ ba'), v => { third = v; }, () => third)];
  const nights = evenings.map((e, k) => el('button', { type: 'button', onclick: () => { [tail, wink] = e; draw(); } }, names[k]));
  const middle = el('button', { type: 'button', onclick: () => { tail = wink = third = 0; draw(); } }, T('The average cat', 'Con mèo trung bình'));
  const shade = v => { const t = Math.min(1, Math.max(0, v)); return `rgb(${[255, 253, 247].map((a, k) => Math.round(a + ([47, 46, 43][k] - a) * t)).join()})`; };
  function wheel(x, r, turn, name) {
    const g = [el('circle', { cx: x, cy: 380, r, fill: '#f2dfae', stroke: '#3b3a36', 'stroke-width': r > 30 ? 4 : 2.5 })];
    for (let k = 0; k < 8; k++) g.push(el('line', { x1: x, y1: 380, x2: x + r * Math.cos(turn + k * Math.PI / 4), y2: 380 + r * Math.sin(turn + k * Math.PI / 4), stroke: k ? '#3b3a36' : '#c2410c', 'stroke-width': k ? 1.8 : 3.4 }));
    return [...g, el('text', { x, y: 458, 'text-anchor': 'middle', 'font-size': 16, fill: '#3b3a36' }, name)];
  }
  function draw() {
    const kids = [el('rect', { width: S, height: H, fill: '#e4eee6' }), el('rect', { x: X - 9, y: Y - 7, width: 10 * u + 18, height: 10 * u + 16, fill: '#fffdf7', stroke: '#3b3a36', 'stroke-width': 1.5 })];
    wed.forEach((c, i) => {
      const v = LEFT.includes(i) ? 0.5 - tail / 2 : RIGHT.includes(i) ? 0.5 + tail / 2 : i === EYE ? 0.5 + wink / 2 : c, bad = v > 1.001 || v < -0.001;
      kids.push(el('rect', { x: X + u * (i % 10), y: Y + u * Math.floor(i / 10), width: u, height: u, fill: shade(v), stroke: bad ? '#c2410c' : '#c9c1ac', 'stroke-width': bad ? 2.5 : 0.8 }));
    });
    kids.push(...wheel(90, 58, tail, '√8'), ...wheel(200, 58 / Math.sqrt(8), wink, '1'), ...wheel(290, 20, third, '0'));
    svg.replaceChildren(...kids);
    sliders.forEach(s => s.put());
    const at = evenings.findIndex(e => e[0] === tail && e[1] === wink), out = Math.max(Math.abs(tail), Math.abs(wink)) > 1;
    nights.forEach((b, k) => b.setAttribute('aria-pressed', k === at));
    const what = at >= 0 ? T(`This is ${names[at]}.`, `Đây là ${names[at].toLowerCase()}.`) : tail === 0 && wink === 0 ? T('This is the average cat. He was here on no evening.', 'Đây là con mèo trung bình. Không buổi tối nào có nó.') : out ? T('Too far. The squares with a red rim would have to be blacker than black or whiter than white.', 'Quá tay rồi. Những ô viền đỏ phải đen hơn cả đen hoặc trắng hơn cả trắng.') : T('No evening was like this.', 'Không buổi tối nào như thế này.');
    const still = third ? T(' The third wheel turns, and nothing moves.', ' Bánh xe thứ ba quay, và không có gì động đậy.') : '';
    say.textContent = `${T('Tail', 'Đuôi')}: ${num(tail * Math.SQRT2, 2)}. ${T('Wink', 'Nháy mắt')}: ${num(wink / 2, 2)}. ${what}${still}`;
  }
  box.append(svg, say, ...sliders.map(s => s.row), el('div', { class: 'row' }, ...nights, middle));
  draw();
});
