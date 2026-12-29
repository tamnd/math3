Tales.start('floor-tiles', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', GREEN = '#4d7c5a';
  const COLOURS = ['#1d4ed8', '#c79a2b', '#c2410c', '#6b5b8c'];
  let rulers = [10, 11, 12], x = 8, loud = false;
  const floor = at => rulers.reduce((s, b) => s + (b - at) ** 2, 0), best = () => rulers.reduce((s, b) => s + b, 0) / rulers.length;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Một đoạn dài và những hình vuông lát trên các sai số.' : 'A length, and square floors on its errors.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const unit = () => loud ? 5.4 : 62, X = v => loud ? 44 + 5.4 * v : 320 + 62 * (v - 11);
  const text = (px, py, s, c, size = 16) => el('text', { x: px, y: py, fill: c, 'font-size': size, 'text-anchor': 'middle' }, s);
  function draw() {
    const kids = [el('line', { x1: 24, x2: 616, y1: 250, y2: 250, stroke: INK, 'stroke-width': 2 })];
    rulers.map((b, i) => [Math.abs(b - x), b, i]).sort((p, q) => q[0] - p[0]).forEach(([e, b, i]) => {
      const w = e * unit(), h = Math.min(w, 215);
      kids.push(el('rect', { x: Math.min(X(b), X(x)), y: 250 - h, width: w, height: h, fill: COLOURS[i], opacity: 0.6, stroke: '#fff', 'stroke-width': 1.5 }));
    });
    rulers.forEach((b, i) => { kids.push(el('circle', { cx: X(b), cy: 250, r: loud ? 4 : 7, fill: COLOURS[i] })); if (!loud || i > 2 || i === 1) kids.push(text(X(b), 276, loud && i === 1 ? '10, 11, 12' : num(b, 0), COLOURS[i])); });
    kids.push(el('line', { x1: X(x), x2: X(x), y1: 26, y2: 262, stroke: GREEN, 'stroke-width': 4 }), text(X(x), 20, num(x, 2), GREEN, 19));
    kids.push(text(320, 316, (vi ? 'Mặt sàn: ' : 'The floor: ') + num(floor(x), 2) + (vi ? ' viên' : ' tiles'), INK, 21));
    svg.replaceChildren(...kids);
    slider.setAttribute('aria-valuetext', num(x, 2));
    const d = Math.abs(x - best());
    if (!loud) say.textContent = d < 0.001 ? (vi ? 'Hai viên. Không ai làm cho nhỏ hơn được. Bây giờ mời ông Edmund vào.' : 'Two tiles. Nobody can do it with less. Now ask Edmund to come in.') : d < 0.3 ? (vi ? 'Gần lắm rồi.' : 'You are near.') : (vi ? 'Có mặt sàn nào nhỏ hơn không?' : 'Is there a smaller floor?');
    else say.textContent = d < 0.13 ? (vi ? 'Đây là mặt sàn nhỏ nhất, và chẳng cái thước nào nói gần con số này. Một người nói to đã kéo cả bốn đi.' : 'This is the smallest floor, and no ruler said anything near this number. One loud witness has pulled the answer away from the other three.') : (vi ? 'Ông Edmund nói một trăm. Bây giờ mặt sàn nhỏ nhất ở đâu?' : 'Edmund says a hundred. Where is the smallest floor now?');
  }
  const slider = el('input', { type: 'range', min: 7, max: 15, step: 0.25, value: 8, 'aria-label': vi ? 'Chiều dài' : 'The length', oninput: () => { x = +slider.value; draw(); } });
  const button = (label, name, act) => el('button', { type: 'button', 'aria-label': name, onclick: act }, label);
  const move = d => () => { x = Math.max(+slider.min, Math.min(+slider.max, x + d)); slider.value = x; draw(); };
  const edmund = el('button', { type: 'button', onclick: () => { loud = !loud; rulers = loud ? [10, 11, 12, 100] : [10, 11, 12]; slider.max = loud ? 60 : 15; if (!loud && x > 15) x = 15; slider.value = x; name(); draw(); } });
  const name = () => { edmund.textContent = loud ? (vi ? 'Mời ông Edmund ra' : 'Edmund goes out') : (vi ? 'Mời ông Edmund vào' : 'Edmund comes in'); };
  name();
  box.append(svg, say, el('div', { class: 'row' }, button('−', vi ? 'Ngắn hơn một chút' : 'A little shorter', move(-0.25)), slider, button('+', vi ? 'Dài hơn một chút' : 'A little longer', move(0.25))), el('div', { class: 'row' }, edmund)); draw();
});
