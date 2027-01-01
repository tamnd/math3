// Two plays: an arrow that is hidden in the fog, and a board that must fit at a stake.
Tales.start('foggy-arrow', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#26282b', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#7d858c';
  const X = 320, Y = 190, R = 150, rad = w => w * Math.PI / 180;
  let up, steep, w = 0, seen = [], found = false, word = '';
  const svg = el('svg', { viewBox: '0 0 640 380', role: 'img', 'aria-label': vi ? 'Một cây cọc trong sương mù, bắc ở phía trên. Một mũi tên cho biết hướng bạn chọn.' : 'A post in the fog, with north at the top. An arrow shows the direction that you choose.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const slope = v => steep * Math.cos(rad(v - up));
  const at = (v, r) => [X + r * Math.cos(rad(v)), Y - r * Math.sin(rad(v))];
  const text = (x, y, s, fill = INK, size = 17) => el('text', { x, y, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 700, fill }, s);
  function draw() {
    const kids = [el('circle', { cx: X, cy: Y, r: R + 20, fill: '#e6ebef' })];
    for (let v = 0; v < 360; v += 15) kids.push(el('circle', { cx: at(v, R)[0], cy: at(v, R)[1], r: 2.5, fill: GREY }));
    [[0, vi ? 'đông' : 'E'], [90, vi ? 'bắc' : 'N'], [180, vi ? 'tây' : 'W'], [270, vi ? 'nam' : 'S']].forEach(([v, s]) => kids.push(text(at(v, R + (v % 180 || !vi ? 32 : 44))[0], at(v, R + 32)[1] + 6, s, GREY)));
    kids.push(Tales.arrow(X, Y, ...at(w, R - 12), BLUE, 4));
    seen.forEach(v => {
      const [x, y] = at(v, R * .62);
      kids.push(el('line', { x1: X, y1: Y, x2: at(v, R - 12)[0], y2: at(v, R - 12)[1], stroke: INK, 'stroke-width': 1.5, 'stroke-dasharray': '5 4' }),
        el('rect', { x: x - 26, y: y - 14, width: 52, height: 22, rx: 4, fill: '#fff', opacity: .9 }), text(x, y + 4, num(slope(v), 0)));
    });
    if (found) kids.push(Tales.arrow(X, Y, ...at(up, R - 12), ORANGE, 7));
    kids.push(el('circle', { cx: X, cy: Y, r: 7, fill: '#b3261e' }));
    svg.replaceChildren(...kids);
  }
  function show() {
    const list = seen.map(v => `${v}°: ${num(slope(v), 0)}`).join('; ');
    say.textContent = (vi ? `Hướng đang chọn: ${w}°. Đã đo ${seen.length} lần${list ? ' (' + list + ')' : ''}. ` : `Chosen direction: ${w}°. Measurements: ${seen.length}${list ? " (" + list + ")" : ""}. `) + word;
    draw();
  }
  function fog() {
    const k = [15, 30, 45, 60, 75][Math.floor(Math.random() * 5)];
    up = k + 90 * Math.floor(Math.random() * 4); steep = [120, 200, 260, 340][Math.floor(Math.random() * 4)];
    seen = []; found = false; word = vi ? 'Lối nào lên dốc nhất?' : 'Which way is the steepest way up?'; show();
  }
  function measure() {
    if (found) return;
    if (!seen.includes(w)) seen.push(w);
    word = vi ? 'Số vừa ghi là độ dốc, tính bằng mét mỗi kilômét.' : 'The number is the slope, in metres for a kilometre.'; show();
  }
  function decide() {
    if (found) return;
    found = w === up;
    const n = seen.length;
    if (!found) word = vi ? 'Chưa phải. Có một hướng dốc hơn.' : 'No. There is a steeper direction.';
    else {
      word = vi ? `Đúng! Mũi tên chỉ về ${up}°, dài ${steep}. ` : `Yes! The arrow points to ${up}°, and its length is ${steep}. `;
      word += n < 2 ? (vi ? 'Lần này bạn gặp may.' : 'This time you were lucky.') : n === 2 ? (vi ? 'Mà bạn chỉ đo hai lần.' : 'And you measured only twice.') : (vi ? 'Lần sau bạn thử đo ít lần hơn xem.' : 'Can you do the next one with fewer measurements?');
    }
    show();
  }
  const button = (label, f) => el('button', { type: 'button', onclick: f }, label);
  const name = vi ? 'Hướng, tính bằng độ, từ đông quay về phía bắc' : 'Direction in degrees, turned from east towards north';
  box.append(svg, say, el('div', { class: 'row' },
    el('label', {}, vi ? 'Hướng ' : 'Direction ', el('input', { type: 'range', name: 'direction', min: 0, max: 345, step: 15, value: 0, 'aria-label': name, oninput: e => { w = +e.target.value; show(); } })),
    button(vi ? 'Đo độ dốc' : 'Measure the slope', measure), button(vi ? 'Lên lối này!' : 'This way is up!', decide), button(vi ? 'Sương mù khác' : 'Another fog', fog)));
  fog();
});

Tales.start('fitting-board', (box, lang) => {
  const { el, num } = Tales, vi = lang === 'vi', INK = '#26282b', BLUE = '#2a6fbb', ORANGE = '#d9730d', GREY = '#7d858c';
  const X = 70, Y = 250, W = 540, H = 70;
  let a = 0, b = 0, d = 1;
  // the snow has the height xy, and the stake is at (-1, 2)
  const gap = v => { const h = d * Math.cos(v), k = d * Math.sin(v); return Math.abs((2 - a) * h - (1 + b) * k + h * k) / d; };
  const svg = el('svg', { viewBox: '0 0 640 310', role: 'img', 'aria-label': vi ? 'Biểu đồ: với mỗi hướng quanh cọc, khe hở chia cho khoảng cách.' : 'A chart: for each direction around the stake, the gap divided by the distance.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, at = 'middle', fill = GREY) => el('text', { x, y, 'text-anchor': at, 'font-size': 17, fill }, s);
  function show() {
    const way = [], kids = []; let most = 0;
    for (let i = 0; i <= 180; i++) { const q = gap(i * Math.PI / 90); most = Math.max(most, q); way.push(`${X + W * i / 180},${(Y - H * Math.min(q, 3.1)).toFixed(1)}`); }
    for (let j = 0; j <= 3; j++) kids.push(el('line', { x1: X, x2: X + W, y1: Y - H * j, y2: Y - H * j, stroke: j ? '#dde2e6' : GREY, 'stroke-width': 1.5 }), text(X - 10, Y - H * j + 6, num(j, 0), 'end'));
    (vi ? ['đông', 'bắc', 'tây', 'nam', 'đông'] : ['east', 'north', 'west', 'south', 'east']).forEach((s, i) => kids.push(text(X + W * i / 4, Y + 26, s, i === 4 ? 'end' : i ? 'middle' : 'start')));
    kids.push(text(X, 20, vi ? 'khe hở chia cho khoảng cách' : 'gap divided by distance', 'start', INK), el('polyline', { points: way.join(' '), fill: 'none', stroke: most < .1 ? BLUE : ORANGE, 'stroke-width': 4, 'stroke-linejoin': 'round' }));
    svg.replaceChildren(...kids);
    const fits = a === 2 && b === -1, digits = d === 1 ? 2 : 3;
    let s = vi ? `Ván có độ dốc ${num(a, 1)} về đông và ${num(b, 1)} về bắc. Đi vòng quanh cọc, cách cọc ${num(d, 2)}: số lớn nhất là ${num(most, digits)}. ` : `The board has the tilts ${num(a, 1)} to the east and ${num(b, 1)} to the north. All around the stake, at the distance ${num(d, 2)}, the largest number is ${num(most, digits)}. `;
    if (d === 1) s += vi ? 'Giờ hãy đổi khoảng cách nhỏ đi.' : 'Now make the distance smaller.';
    else if (fits) s += vi ? 'Khoảng cách nhỏ đi mười lần thì số này cũng nhỏ đi mười lần. Tấm ván vừa khít.' : 'With a distance ten times smaller the number is ten times smaller too. The board fits.';
    else s += vi ? 'Lại gần mà con số không về 0. Tấm ván này chưa vừa.' : 'The number does not go to 0 when one comes near. This board does not fit.';
    say.textContent = s;
  }
  const slider = (label, key, value, set) => {
    const out = el('span', {}, num(value, 1));
    return el('label', {}, label + ' ', el('input', { type: 'range', name: key, min: -3, max: 3, step: .5, value, 'aria-label': label, oninput: e => { set(+e.target.value); out.textContent = num(+e.target.value, 1); show(); } }), ' ', out);
  };
  const near = v => el('button', { type: 'button', 'aria-label': (vi ? 'Khoảng cách ' : 'Distance ') + num(v, 2), onclick: () => { d = v; show(); } }, num(v, v === 1 ? 0 : v === .1 ? 1 : 2));
  box.append(svg, say, el('div', { class: 'row' }, slider(vi ? 'Độ dốc về đông' : 'Tilt to the east', 'east', a, v => { a = v; }), slider(vi ? 'Độ dốc về bắc' : 'Tilt to the north', 'north', b, v => { b = v; })),
    el('div', { class: 'row' }, el('span', {}, vi ? 'Khoảng cách đến cọc:' : 'Distance from the stake:'), near(1), near(.1), near(.01)));
  show();
});
