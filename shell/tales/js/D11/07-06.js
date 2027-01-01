// The wheel of seven arrows: name the good start, then let the little man climb.
Tales.start('good-start', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', INK = '#3b3a36', UP = '#2f7d5b', DOWN = '#b4442e', MARK = '#d9730d', WET = '#7fb2d9', GREY = '#8a8a8a';
  const WHEELS = [[-1, 1, 1, -1, -1, 1, 1], [1, -1, 1, 1, 1, -1, -1], [1, 1, -1, 1, -1, -1, 1], [1, 1, -1, 1, 1, -1, 1], [1, -1, 1, -1, -1, 1, -1]];
  let wheel = 0, start = 0, climbs = 0, path = null;
  const svg = el('svg', { viewBox: '0 0 640 350', role: 'img', 'aria-label': vi ? 'Bên trái là bánh xe có bảy mũi tên. Bên phải là đường leo của người tí hon.' : 'On the left a wheel with seven arrows. On the right the climb of the little man.' });
  const say = el('p', { class: 'say', 'aria-live': 'polite' });
  const text = (x, y, s, size = 19, at = 'middle', more = {}) => el('text', { x, y, 'text-anchor': at, 'font-size': size, fill: INK, ...more }, s);
  const line = (x1, y1, x2, y2, stroke, w) => el('line', { x1, y1, x2, y2, stroke, 'stroke-width': w, 'stroke-linecap': 'round' });
  function draw() {
    const kids = [], cx = 142, cy = 178, r = 104, w = WHEELS[wheel];
    kids.push(el('circle', { cx, cy, r, fill: '#fff', stroke: INK, 'stroke-width': 6 }));
    w.forEach((a, k) => {
      const spoke = (-90 + 360 * (k + 0.5) / 7) * Math.PI / 180, mid = (-90 + 360 * k / 7) * Math.PI / 180;
      const x = cx + 72 * Math.cos(mid), y = cy + 72 * Math.sin(mid), X = cx + (r + 20) * Math.cos(mid), Y = cy + (r + 20) * Math.sin(mid);
      kids.push(line(cx, cy, cx + (r - 4) * Math.cos(spoke), cy + (r - 4) * Math.sin(spoke), GREY, 2), arrow(x, y + 16 * a, x, y - 16 * a, a > 0 ? UP : DOWN, 4));
      if (k === start) kids.push(el('circle', { cx: X, cy: Y, r: 15, fill: 'none', stroke: MARK, 'stroke-width': 3.5 }));
      kids.push(text(X, Y + 7, k + 1, 20, 'middle', { 'font-weight': 700 }));
    });
    kids.push(el('circle', { cx, cy, r: 9, fill: INK }));
    const x0 = 352, y0 = 212, u = 38, v = 36;
    for (let k = -3; k <= 5; k++) kids.push(line(x0, y0 - k * v, x0 + 7 * u, y0 - k * v, k ? '#dddddd' : WET, k ? 1.5 : 7), text(x0 - 12, y0 - k * v + 6, num(k, 0), 18, 'end'));
    if (path) {
      path.forEach((h, i) => { if (i) kids.push(line(x0 + (i - 1) * u, y0 - path[i - 1] * v, x0 + i * u, y0 - h * v, INK, 3.5)); });
      path.forEach((h, i) => kids.push(el('circle', { cx: x0 + i * u, cy: y0 - h * v, r: 6, fill: i && h <= 0 ? MARK : INK })));
    } else kids.push(el('circle', { cx: x0, cy: y0, r: 6, fill: INK }));
    svg.replaceChildren(...kids);
  }
  function tell() {
    const up = WHEELS[wheel].filter(a => a > 0).length, place = start + 1;
    let s = vi ? `Bánh xe ${wheel + 1}: ${up} lên, ${7 - up} xuống. Bắt đầu ở vị trí ${place}. ` : `Wheel ${wheel + 1}: ${up} up, ${7 - up} down. Start at place ${place}. `;
    if (!path) s += vi ? 'Bạn đoán xem: chỗ này có tốt không?' : 'Guess: is this start good?';
    else {
      const wet = path.findIndex((h, i) => i && h <= 0), list = path.slice(1).map(h => num(h, 0)).join(vi ? '; ' : ', ');
      s += vi ? `Các độ cao: ${list}. ` : `The heights: ${list}. `;
      s += wet < 0 ? (vi ? 'Chỗ này tốt. ' : 'This start is good. ') : (vi ? `Sau mũi tên thứ ${wet}, anh không còn ở phía trên mặt sàn. ` : `After arrow ${wet} he is not above the floor. `);
      s += vi ? `Số lần leo trên bánh xe này: ${climbs}. ` : `Climbs on this wheel: ${climbs}. `;
      s += wet < 0 ? (vi ? 'Còn chỗ tốt nào nữa không?' : 'Is there another good start?') : (vi ? 'Từ các độ cao này, bạn có nói được chỗ tốt ở đâu không?' : 'Can you name a good start from these heights?');
    }
    say.textContent = s;
  }
  const show = () => { draw(); tell(); };
  const button = (label, name, f) => el('button', { type: 'button', 'aria-label': name, onclick: () => { f(); show(); } }, label);
  const go = d => () => { start = (start + d + 7) % 7; path = null; };
  const climb = () => { path = [0]; for (let i = 0; i < 7; i++) path.push(path[i] + WHEELS[wheel][(start + i) % 7]); climbs++; };
  box.append(svg, say, el('div', { class: 'row' },
    button(vi ? 'Lùi một chỗ' : 'One place back', vi ? 'Lùi chỗ bắt đầu lại một vị trí' : 'Move the start one place back', go(-1)),
    button(vi ? 'Tiến một chỗ' : 'One place on', vi ? 'Đưa chỗ bắt đầu tiến một vị trí' : 'Move the start one place on', go(1)),
    button(vi ? 'Leo' : 'Climb', vi ? 'Cho người tí hon leo một vòng' : 'Let the little man climb one round', climb),
    button(vi ? 'Bánh xe khác' : 'Next wheel', vi ? 'Lấy bánh xe tiếp theo' : 'Take the next wheel', () => { wheel = (wheel + 1) % 5; start = climbs = 0; path = null; })));
  show();
});
