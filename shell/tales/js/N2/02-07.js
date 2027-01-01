// One play: the goat tries four ways to each of two posts, and the reader looks for the way that breaks the demand for ever.
Tales.start('goat-way', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#3b3a36', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#8a8a8a', WOOD = '#8a6237';
  const RULES = [(x, y) => x * y ** 3 / (x * x + y ** 6), (x, y) => x * x * y * y / (x * x + y ** 4)];
  const PLACE = vi ? ['sau kho cỏ', 'bên giếng'] : ['behind the barn', 'at the well'];
  const WAY = ['', 'x = y', 'x = y²', 'x = y³', 'x = y⁴'], LAST = 3, seen = new Set();
  let post = 0, bend = 1, step = 0;
  const far = j => 0.5 / 10 ** j, height = j => RULES[post](far(j) ** bend, far(j)), word = y => `1/${Math.round(1 / y)}`;
  const svg = el('svg', { viewBox: '0 0 640 330', role: 'img', 'aria-label': vi ? 'Bên trái: bản đồ phóng to quanh cây cọc và lối đi của con dê. Bên phải: độ cao ở mỗi bước, và dải xanh của mức bác đưa ra.' : 'On the left a magnified map round the post with the way of the goat. On the right the heights of the steps and the blue strip of the demand.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', fill = INK, bold = 400) => el('text', { x, y, 'text-anchor': at, 'font-size': 16, 'font-weight': bold, fill }, s);
  const line = (x1, y1, x2, y2, stroke = GREY, w = 1.3) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w });
  function draw() {
    // the left map always shows the square from the post to the goat's number y, so it is magnified ten times more at each step
    const y = far(step), pts = [], S = 220, X0 = 40, Y0 = 275;
    for (let k = 0; k <= 100; k++) { const v = k / 100; pts.push(`${(X0 + S * (v * y) ** bend / y).toFixed(1)},${(Y0 - S * v).toFixed(1)}`); }
    const gx = X0 + S * y ** bend / y, U = 330, B = 210, at = j => 380 + 70 * j;
    const kids = [
      el('rect', { x: X0, y: Y0 - S, width: S, height: S, fill: '#dcebd0' }),
      el('polyline', { points: pts.join(' '), fill: 'none', stroke: ORANGE, 'stroke-width': 3.5 }),
      el('rect', { x: X0 - 3, y: Y0 - 8, width: 6, height: 16, fill: WOOD }),
      el('circle', { cx: gx, cy: Y0 - S, r: 7, fill: INK }),
      text(X0 + S / 2, 28, WAY[bend], 'middle', ORANGE, 700),
      text(X0 - 8, Y0 - S + 5, 'y', 'end'), text(X0 + S + 12, Y0 + 5, 'x', 'start'),
      text(X0 + S / 2, 308, (vi ? 'cạnh ô vuông: ' : 'side of the square: ') + word(y)),
      el('rect', { x: 350, y: B - U * 0.1, width: 270, height: U * 0.2, fill: '#dbe7f5' }),
      line(350, B, 620, B), line(350, B - U * 0.5, 620, B - U * 0.5, '#dddddd'),
      text(342, B + 5, '0', 'end'), text(342, B - U * 0.1 + 5, num(0.1, 1), 'end'), text(342, B + U * 0.1 + 5, num(-0.1, 1), 'end'), text(342, B - U * 0.5 + 5, num(0.5, 1), 'end'),
      text(485, 28, (vi ? 'độ cao ' : 'height ') + PLACE[post], 'middle', INK, 700), text(485, 308, 'y')];
    for (let j = 0; j <= LAST; j++) kids.push(text(at(j), 275, word(far(j))));
    for (let j = 0; j <= step; j++) { const h = height(j); kids.push(el('circle', { cx: at(j), cy: B - U * h, r: 7, fill: h >= 0.1 ? ORANGE : BLUE })); }
    svg.replaceChildren(...kids);
  }
  function tell() {
    const h = height(step), kept = h < 0.1, size = h >= 0.00005 ? num(h, h < 0.01 ? 4 : 3) : vi ? 'chưa đến 0,0001' : 'less than 0.0001';
    let s = vi ? `Con dê ở ${PLACE[post]}, trên lối ${WAY[bend]}, tại y = ${word(far(step))}. Độ cao: ${size}. ` : `The goat is ${PLACE[post]}, on the way ${WAY[bend]}, at y = ${word(far(step))}. Height: ${size}. `;
    s += kept ? (vi ? 'Chưa đến một phần mười: đạt mức bác đưa ra. ' : 'This is less than a tenth, as demanded. ') : (vi ? 'Quá một phần mười: không đạt mức bác đưa ra. ' : 'This is more than a tenth and breaks the demand. ');
    if (step >= 2 && kept) seen.add(post + '-' + bend);
    const all = [1, 2, 3, 4].every(k => seen.has(post + '-' + k));
    if (!kept && step >= 2) s += vi ? 'Đến gần hơn cũng vậy thôi: tìm được rồi! Ở đây không có cái bàn nào. Cây cọc kia thì sao?' : 'Coming nearer does not help: you have found it! No table fits here. What about the other post?';
    else if (!kept) s += vi ? 'Lại gần hơn nữa thì sao?' : 'And nearer to the post?';
    else if (all) s += vi ? 'Cả bốn lối đều vô hại. Nhưng bốn lối chưa phải là mọi lối: hãy tìm một chặn trên.' : 'All four ways are harmless. But four ways are not all ways: look for a bound.';
    else if (step >= 2) s += vi ? 'Lối này vô hại. Hãy thử lối khác.' : 'This way is harmless. Try another one.';
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: f }, label);
  const out = el('span', {}, WAY[bend]);
  const slider = el('input', { type: 'range', name: 'bend', min: 1, max: 4, step: 1, value: 1, 'aria-label': vi ? 'Lối đi cong nhiều hay ít' : 'How much the way bends', oninput: e => { bend = +e.target.value; step = 0; out.textContent = WAY[bend]; show(); } });
  const posts = PLACE.map((name, k) => button(name[0].toUpperCase() + name.slice(1), (vi ? 'Chọn cây cọc ' : 'Choose the post ') + name, () => { post = k; step = 0; show(); }));
  box.append(svg, say,
    el('div', { class: 'row' }, ...posts),
    el('div', { class: 'row' }, el('label', {}, vi ? 'Lối đi ' : 'The way ', slider, ' ', out)),
    el('div', { class: 'row' },
      button(vi ? 'Gần hơn mười lần' : 'Ten times nearer', vi ? 'Cho con dê đến gần cây cọc hơn mười lần' : 'Send the goat ten times nearer to the post', () => { step = Math.min(LAST, step + 1); show(); }),
      button(vi ? 'Trở ra' : 'Back out', vi ? 'Cho con dê trở ra y bằng một phần hai' : 'Send the goat back to y equal to one half', () => { step = 0; show(); })));
  show();
});
