Tales.start('repair-shop', (box, lang) => {
  const { el, num, arrow } = Tales, vi = lang === 'vi', T = (e, v) => vi ? v : e, rad = Math.PI / 180;
  // m: the rows. lost: the rod that is swallowed. out: the line that is reached. k: hands on the right field.
  const shops = [
    { m: [1.5, 4.5, 1.5, 4.5], lost: [-3, 1], hears: [1, 3], out: [1, 1], never: [-1, 1], k: 9, name: T('The racks from the hall', 'Ba cái giá trong sảnh'), done: T('One wheel turns, 6.71, and one stands still.', 'Một bánh quay, 6,71, một bánh đứng yên.') },
    { m: [3, 0, 4, 0], lost: [0, 1], hears: [1, 0], out: [3, 4], never: [-4, 3], k: 11, name: T('A machine for washing lines', 'Máy căng dây phơi'), done: T('It hears nothing of up and down. Its wheels are 5 and 0.', 'Chiều lên xuống thì nó không nghe thấy gì. Hai bánh của nó là 5 và 0.') },
    { m: [1, 2, 2, 4], lost: [-2, 1], hears: [1, 2], out: [1, 2], never: [-2, 1], k: 11, name: T('A machine from the harbour', 'Máy ở bến cảng'), done: T('What it hears and what comes out lie on the same line here. That happens when the table is the same along its rows and along its columns.', 'Ở đây thứ nó nghe được và thứ đi ra nằm trên cùng một đường. Chuyện ấy xảy ra khi bảng đọc theo hàng hay theo cột đều như nhau.') },
    { m: [2, 2, 1, 1.1], lost: null, k: 17, name: T('A machine of an owner who complains', 'Máy của một ông chủ hay phàn nàn'), done: '' }];
  let g = 0, a = 20, open = false;
  const svg = el('svg', { viewBox: '0 0 460 226', role: 'img', 'aria-label': T('On the left the rod that goes in, on the right the rod that comes out', 'Bên trái là thanh đi vào, bên phải là thanh đi ra') });
  const say = el('p', { class: 'say', 'aria-live': 'polite' }), out = el('span');
  const input = el('input', { type: 'range', name: 'rod', min: 0, max: 179, step: 1, value: a, 'aria-label': T('Direction of the rod', 'Hướng của thanh'), oninput: () => { a = +input.value; draw(); } });
  const least = m => { const p = m[0] ** 2 + m[2] ** 2, q = m[0] * m[1] + m[2] * m[3], r = m[1] ** 2 + m[3] ** 2; return ((Math.atan2(2 * q, p - r) / 2 / rad + 90) % 180 + 180) % 180; };
  const L = 3;
  const angle = () => Math.abs(a - least(shops[g].m)) <= .6 ? least(shops[g].m) : a;
  const sent = () => { const f = angle() * rad, p = [L * Math.cos(f), L * Math.sin(f)], m = shops[g].m; return [p, [m[0] * p[0] + m[1] * p[1], m[2] * p[0] + m[3] * p[1]]]; };
  function grid(x0, cx, k) {
    const r = [el('rect', { x: x0, y: 8, width: 210, height: 210, rx: 6, fill: '#f4f0e4', stroke: '#d8d2c2' })];
    for (let i = -Math.floor(104 / k); i <= 104 / k; i++) r.push(el('path', { d: `M${cx + k * i} 8 V218 M${x0} ${113 - k * i} H${x0 + 210}`, stroke: i ? '#e0d9c6' : '#b9b19c', 'stroke-width': 1 }));
    return r;
  }
  function through(cx, d, colour, dash) { const h = 100 / Math.max(Math.abs(d[0]), Math.abs(d[1])); return el('path', { d: `M${cx - h * d[0]} ${113 + h * d[1]} L${cx + h * d[0]} ${113 - h * d[1]}`, stroke: colour, 'stroke-width': 2.4, 'stroke-dasharray': dash, fill: 'none' }); }
  function draw() {
    const s = shops[g], [p, q] = sent(), n = Math.hypot(...q), parts = [el('rect', { width: 460, height: 226, fill: '#fffdf7' }), ...grid(8, 113, 26), ...grid(242, 347, s.k)];
    if (open && s.lost) parts.push(through(113, s.hears, '#1d4ed8', 'none'), through(113, s.lost, '#c2410c', '3 5'), through(347, s.out, '#1d4ed8', 'none'), through(347, s.never, '#c2410c', '3 5'));
    parts.push(arrow(113, 113, 113 + 26 * p[0], 113 - 26 * p[1], '#3b3a36', 5));
    if (n > .4) parts.push(arrow(347, 113, 347 + s.k * q[0], 113 - s.k * q[1], '#3b3a36', 5));
    else if (n > .01) parts.push(el('circle', { cx: 347 + s.k * q[0], cy: 113 - s.k * q[1], r: 2.4, fill: '#3b3a36' }));
    for (const x of [113, 347]) parts.push(el('circle', { cx: x, cy: 113, r: 4, fill: '#c79a2b', stroke: '#3b3a36', 'fill-opacity': x === 347 && n < .4 ? .35 : 1 }));
    svg.replaceChildren(...parts);
    out.textContent = T(`The rod points at ${num(angle(), 0)}° and is 3 hands long. What comes out is ${num(n, 2)} hands long.`, `Thanh chỉ hướng ${num(angle(), 0)}° và dài 3 ô. Thanh đi ra dài ${num(n, 2)} ô.`);
  }
  function swallowed() {
    const s = shops[g], n = Math.hypot(...sent()[1]);
    if (s.lost && n < .001) { open = true; draw(); say.textContent = `${T('Yes, this one is swallowed.', 'Đúng, thanh này bị nuốt mất.')} ${s.done} ${T('Blue is what it hears and where it comes out. Dashed red is what it swallows and what never comes out. Both times the lines are square.', 'Xanh là thứ nó nghe được và nơi mọi thứ đi ra. Đỏ nét đứt là thứ nó nuốt và nơi không gì ra tới. Bên nào hai đường cũng vuông góc.')}`; }
    else if (!s.lost && n < .3) say.textContent = T('Look closer. Something has come out, and it is 0.19 hands long. That is very short, but it is not nothing. What do you tell the owner?', 'Nhìn kỹ hơn đi. Vẫn có một thứ đi ra, dài 0,19 ô. Ngắn lắm, nhưng không phải là không có gì. Bạn sẽ bảo ông chủ thế nào?');
    else say.textContent = T('No, something still comes out. Turn the rod until what comes out gets shorter.', 'Chưa, vẫn có thứ đi ra. Hãy xoay thanh sao cho thứ đi ra ngắn dần lại.');
  }
  function nothing() {
    const s = shops[g];
    say.textContent = s.lost ? T('But it does swallow one. Look for the place where the rod on the right turns round and points the other way. Between the two it must have been nought.', 'Nhưng nó có nuốt một thanh đấy. Hãy tìm chỗ mà thanh bên phải bỗng quay ngược sang hướng kia. Ở giữa hai hướng ấy nó phải qua số không.')
      : T('That is right. This machine is well. Its small wheel stands at 0.06 and not at 0, so its rank is two and there is a way back. The way back has to make some rods sixteen times longer, and so each small mistake grows with them.', 'Đúng rồi. Máy này không hỏng. Bánh nhỏ của nó đứng ở 0,06 chứ không phải ở 0, nên hạng của nó là hai và vẫn có đường về. Có điều đường về phải kéo vài thanh dài ra mười sáu lần, nên sai số nhỏ nào cũng lớn theo.');
  }
  const nudge = d => () => { a = (a + d + 180) % 180; input.value = a; draw(); }, button = (t, f, o = {}) => el('button', { type: 'button', onclick: f, ...o }, t);
  function begin() { a = 20; input.value = a; open = false; draw(); say.textContent = `${shops[g].name}. ${T('Which rod does it swallow?', 'Nó nuốt thanh nào?')}`; }
  box.append(svg, el('div', { class: 'row' }, out), el('div', { class: 'row' }, button('−', nudge(-1), { 'aria-label': T('Turn back by one degree', 'Xoay lại một độ') }), input, button('+', nudge(1), { 'aria-label': T('Turn on by one degree', 'Xoay thêm một độ') })), say,
    el('div', { class: 'row' }, button(T('It swallows this rod', 'Nó nuốt thanh này'), swallowed), button(T('It swallows nothing', 'Nó không nuốt gì'), nothing), button(T('Next machine', 'Máy khác'), () => { g = (g + 1) % shops.length; begin(); })));
  begin();
});
